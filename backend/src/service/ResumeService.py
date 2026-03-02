import os
import uuid
from flask import request, jsonify, send_file
from flask_jwt_extended import get_jwt_identity
from werkzeug.utils import secure_filename

from src.config.db import db
from src.model.JobModel import Job
from src.model.ResumeModel import Resume
from src.model.UserModel import User
from src.service.file_utils import extract_text_from_file
from src.service.ClassificationService import classification_service
from src.config.gemini import analyze_resume_with_gemini
from src.utils.similarity import compute_detailed_match

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'uploads')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

def create_resume():
	print("create_resume function called")
	user_id_str = get_jwt_identity()
	user_id = int(user_id_str)
	print(f"User ID: {user_id}")

	form = request.form
	files = request.files
	print(f"Form data: {dict(form)}")
	print(f"Files: {list(files.keys())}")

	job_id_raw = form.get('job_id')
	print(f"Job ID raw: {job_id_raw}")

	job_id = None
	if job_id_raw:
		try:
			job_id = int(job_id_raw)
			job = Job.query.get(job_id)
			if not job:
				return jsonify({'message': 'Job not found'}), 404
		except (TypeError, ValueError):
			return jsonify({'message': 'job_id must be an integer'}), 400

	cv_file = files.get('cv_file')

	if cv_file is None or cv_file.filename == '':
		return jsonify({'message': 'cv_file is required'}), 400

	try:
		# Save file
		filename = secure_filename(cv_file.filename)
		unique_filename = f"{uuid.uuid4()}_{filename}"
		file_path = os.path.join(UPLOAD_FOLDER, unique_filename)
		cv_file.save(file_path)
		
		# Extract text (read from saved file to avoid stream issues)
		with open(file_path, 'rb') as f:
			resume_text = extract_text_from_file(f, filename)
			
		# Predict category
		category = classification_service.predict_category(resume_text)
		
		# Analyze with Gemini
		analysis_result = analyze_resume_with_gemini(resume_text)
		summary = None
		if 'error' not in analysis_result:
			summary = analysis_result.get('summary')
			
			# Calculate match score if job_id is present
			if job_id:
				try:
					job = Job.query.get(job_id)
					if job:
						job_description = job.job_description if hasattr(job, 'job_description') else ""
						match_result = compute_detailed_match(analysis_result, job_description)
						analysis_result['match'] = match_result
						print(f"Match computed successfully: {match_result.get('match_percentage')}%")
				except Exception as match_error:
					print(f"Error computing match: {str(match_error)}")
					# Continue even if match fails
					analysis_result['match'] = {
						'overall_score': 0.0,
						'match_percentage': 0,
						'note': f'Match calculation failed: {str(match_error)}'
					}
			
	except ValueError as exc:
		return jsonify({'message': str(exc)}), 400
	except Exception as e:
		print(f"Error processing file: {e}")
		return jsonify({'message': 'Failed to process the uploaded file'}), 400

	# Check if user already has a resume for this job (or general resume if job_id is None)
	existing_resume = Resume.query.filter_by(user_id=user_id, job_id=job_id).first()
	
	if existing_resume:
		# Update existing resume
		print(f"Updating existing resume id={existing_resume.id}")
		
		# Delete old file if exists
		if existing_resume.file_path and os.path.exists(existing_resume.file_path):
			try:
				os.remove(existing_resume.file_path)
			except Exception as e:
				print(f"Error deleting old file: {e}")

		existing_resume.resume_text = resume_text
		existing_resume.original_filename = cv_file.filename
		existing_resume.file_path = file_path
		existing_resume.mime_type = cv_file.mimetype or ''
		existing_resume.category = category
		existing_resume.analysis_data = analysis_result
		existing_resume.summary = summary
		existing_resume.updated_at = db.func.now()
		
		db.session.commit()
		
		response_data = serialize_resume(existing_resume)
		
		return jsonify({'message': 'Resume updated successfully', 'resume': response_data}), 200
	else:
		# Create new resume
		print(f"Creating new resume for user_id={user_id}, job_id={job_id}")
		resume = Resume(
			user_id=user_id,
			job_id=job_id,
			resume_text=resume_text,
			original_filename=cv_file.filename,
			file_path=file_path,
			mime_type=cv_file.mimetype or '',
			category=category,
			analysis_data=analysis_result,
			summary=summary
		)

		db.session.add(resume)
		db.session.commit()

		response_data = serialize_resume(resume)

		return jsonify({'message': 'Resume uploaded successfully', 'resume': response_data}), 201


def serialize_resume(resume: Resume) -> dict:
	return {
		'id': resume.id,
		'user_id': resume.user_id,
		'job_id': resume.job_id,
		'resume_text': resume.resume_text,
		'original_filename': resume.original_filename,
		'mime_type': resume.mime_type,
		'analysis_data': resume.analysis_data,
		'analysis_method': resume.analysis_method,
		'category': resume.category,
		'summary': resume.summary,
		'created_at': resume.created_at.isoformat() if resume.created_at else None,
		'updated_at': resume.updated_at.isoformat() if resume.updated_at else None,
	}


def download_resume(resume_id: int):
	resume = Resume.query.get(resume_id)
	if not resume:
		return jsonify({'message': 'Resume not found'}), 404
	
	if not resume.file_path or not os.path.exists(resume.file_path):
		return jsonify({'message': 'File not found on server'}), 404
		
	return send_file(
		resume.file_path,
		as_attachment=True,
		download_name=resume.original_filename,
		mimetype=resume.mime_type
	)


def get_resume_by_user_and_job(user_id: int, job_id: int):
	"""
	Get existing resume for a user and job combination
	"""
	resume = Resume.query.filter_by(user_id=user_id, job_id=job_id).first()
	
	if not resume:
		return jsonify({'message': 'No resume found for this job'}), 404
	
	response_data = serialize_resume(resume)
	
	return jsonify({
		'message': 'Resume found',
		'resume': response_data
	}), 200


def analyze_resume_with_method(user_id: int, job_id: int, method: str = 'gemini'):
	"""
	Analyze a resume using Gemini API and compute job match score
	
	Args:
		user_id: User ID
		job_id: Job ID
		method: Always 'gemini' (parameter kept for compatibility)
	
	Returns:
		JSON response with analysis results and match score
	"""
	from src.config.gemini import analyze_resume_with_gemini
	from src.utils.similarity import compute_detailed_match
	from src.model.JobModel import Job
	
	# Get the resume
	resume = Resume.query.filter_by(user_id=user_id, job_id=job_id).first()
	
	if not resume:
		return jsonify({'message': 'No resume found for this job'}), 404
	
	if not resume.resume_text:
		return jsonify({'message': 'Resume has no text content'}), 400
	
	# Get the job
	job = Job.query.filter_by(id=job_id).first()
	if not job:
		return jsonify({'message': 'Job not found'}), 404
	
	try:
		# Perform analysis with Gemini
		analysis_result = analyze_resume_with_gemini(resume.resume_text)
		
		# Check for errors in analysis
		if 'error' in analysis_result:
			return jsonify({
				'message': 'Analysis failed',
				'method': 'gemini',
				'error': analysis_result.get('error')
			}), 500
		
		# Compute semantic similarity match with job description
		try:
			job_description = job.job_description if hasattr(job, 'job_description') else ""
			match_result = compute_detailed_match(analysis_result, job_description)
			analysis_result['match'] = match_result
			print(f"Match computed successfully: {match_result.get('match_percentage')}%")
		except Exception as match_error:
			print(f"Error computing match: {str(match_error)}")
			import traceback
			traceback.print_exc()
			# Continue even if match fails
			analysis_result['match'] = {
				'overall_score': 0.0,
				'match_percentage': 0,
				'note': f'Match calculation failed: {str(match_error)}'
			}
		
		# Update resume with analysis data (including match)
		resume.analysis_data = analysis_result
		resume.analysis_method = 'gemini'
		
		# Extract and save summary if available
		if 'summary' in analysis_result:
			resume.summary = analysis_result['summary']
			
		resume.updated_at = db.func.now()
		
		db.session.commit()
		
		return jsonify({
			'message': 'Resume analyzed successfully',
			'analysis': analysis_result,
			'method': 'gemini',
			'resume_id': resume.id
		}), 200
		
	except Exception as e:
		print(f"Error analyzing resume: {str(e)}")
		import traceback
		traceback.print_exc()
		return jsonify({
			'message': 'Error analyzing resume',
			'error': str(e)
		}), 500

