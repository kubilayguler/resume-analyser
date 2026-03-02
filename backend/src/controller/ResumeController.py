from flask_jwt_extended import jwt_required, get_jwt_identity
from flask import jsonify
import traceback

from src.service.ResumeService import create_resume, get_resume_by_user_and_job, analyze_resume_with_method, download_resume


@jwt_required()
def create_resume_endpoint():
	try:
		print("=== create_resume_endpoint called ===")
		return create_resume()
	except Exception as e:
		print(f"Error in create_resume_endpoint: {str(e)}")
		print(f"Traceback: {traceback.format_exc()}")
		return jsonify({'message': 'Internal server error', 'error': str(e)}), 500


@jwt_required()
def download_resume_endpoint(resume_id):
	"""
	Download resume file
	GET /resumes/<resume_id>/download
	"""
	try:
		print(f"=== download_resume_endpoint called for resume_id={resume_id} ===")
		return download_resume(resume_id)
	except Exception as e:
		print(f"Error in download_resume_endpoint: {str(e)}")
		print(f"Traceback: {traceback.format_exc()}")
		return jsonify({'message': 'Internal server error', 'error': str(e)}), 500


@jwt_required()
def get_resume_by_job_endpoint(job_id):
	"""
	Get existing resume for current user and specific job
	GET /resumes/job/<job_id>
	"""
	try:
		user_id = int(get_jwt_identity())
		print(f"=== get_resume_by_job_endpoint called for user_id={user_id}, job_id={job_id} ===")
		return get_resume_by_user_and_job(user_id, job_id)
	except Exception as e:
		print(f"Error in get_resume_by_job_endpoint: {str(e)}")
		print(f"Traceback: {traceback.format_exc()}")
		return jsonify({'message': 'Internal server error', 'error': str(e)}), 500

@jwt_required()
def get_general_resume_endpoint():
	"""
	Get existing general resume for current user (job_id=None)
	GET /resumes/general
	"""
	try:
		user_id = int(get_jwt_identity())
		print(f"=== get_general_resume_endpoint called for user_id={user_id} ===")
		return get_resume_by_user_and_job(user_id, None)
	except Exception as e:
		print(f"Error in get_general_resume_endpoint: {str(e)}")
		print(f"Traceback: {traceback.format_exc()}")
		return jsonify({'message': 'Internal server error', 'error': str(e)}), 500



@jwt_required()
def analyze_resume_endpoint(job_id):
	"""
	Analyze a resume using Gemini API
	POST /resumes/analyze/<job_id>
	"""
	try:
		user_id = int(get_jwt_identity())
		
		print(f"=== analyze_resume_endpoint called for user_id={user_id}, job_id={job_id} ===")
		return analyze_resume_with_method(user_id, job_id, 'gemini')
	except Exception as e:
		print(f"Error in analyze_resume_endpoint: {str(e)}")
		print(f"Traceback: {traceback.format_exc()}")
		return jsonify({'message': 'Internal server error', 'error': str(e)}), 500

