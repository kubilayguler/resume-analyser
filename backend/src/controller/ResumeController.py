from flask_jwt_extended import jwt_required, get_jwt_identity
from flask import jsonify
import traceback

from src.service.ResumeService import create_resume, get_resume_by_user_and_job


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
