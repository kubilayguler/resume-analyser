from flask import request, jsonify
from flask_jwt_extended import get_jwt_identity

from src.config.db import db
from src.model.JobModel import Job
from src.model.ResumeModel import Resume
from src.service.file_utils import extract_text_from_file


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

	if not job_id_raw:
		print("job_id is missing")
		return jsonify({'message': 'job_id is required'}), 400

	try:
		job_id = int(job_id_raw)
	except (TypeError, ValueError):
		return jsonify({'message': 'job_id must be an integer'}), 400

	job = Job.query.get(job_id)
	if not job:
		return jsonify({'message': 'Job not found'}), 404

	cv_file = files.get('cv_file')

	if cv_file is None or cv_file.filename == '':
		return jsonify({'message': 'cv_file is required'}), 400

	try:
		resume_text = extract_text_from_file(cv_file.stream, cv_file.filename)
	except ValueError as exc:
		return jsonify({'message': str(exc)}), 400
	except Exception:
		return jsonify({'message': 'Failed to process the uploaded file'}), 400

	# Check if user already has a resume for this job
	existing_resume = Resume.query.filter_by(user_id=user_id, job_id=job.id).first()
	
	if existing_resume:
		# Update existing resume
		print(f"Updating existing resume id={existing_resume.id}")
		existing_resume.resume_text = resume_text
		existing_resume.original_filename = cv_file.filename
		existing_resume.mime_type = cv_file.mimetype or ''
		existing_resume.updated_at = db.func.now()
		
		db.session.commit()
		
		response_data = serialize_resume(existing_resume)
		
		return jsonify({'message': 'Resume updated successfully', 'resume': response_data}), 200
	else:
		# Create new resume
		print(f"Creating new resume for user_id={user_id}, job_id={job.id}")
		resume = Resume(
			user_id=user_id,
			job_id=job.id,
			resume_text=resume_text,
			original_filename=cv_file.filename,
			mime_type=cv_file.mimetype or ''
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
		'created_at': resume.created_at.isoformat() if resume.created_at else None,
		'updated_at': resume.updated_at.isoformat() if resume.updated_at else None,
	}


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
