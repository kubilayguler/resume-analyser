from flask import request, jsonify
from flask_jwt_extended import get_jwt_identity

from src.config.db import db
from src.model.JobModel import Job
from src.model.UserModel import User


def create_job():
	data = request.get_json(silent=True) or {}
	required_fields = ('title', 'job_description', 'location', 'company')

	if not all(field in data and data[field] for field in required_fields):
		return jsonify({'message': 'Missing required fields'}), 400

	user_id = int(get_jwt_identity())

	job = Job(
		user_id=user_id,
		title=data['title'].strip(),
		job_description=data['job_description'].strip(),
		location=data['location'].strip(),
		company=data['company'].strip()
	)

	db.session.add(job)
	db.session.commit()

	return jsonify({'message': 'Job created successfully', 'job': serialize_job(job)}), 201


def get_all_jobs():
	try:
		page = int(request.args.get('page', 1))
		per_page = int(request.args.get('per_page', 10))
	except ValueError:
		return jsonify({'message': 'page and per_page must be integers'}), 400

	if page < 1 or per_page < 1:
		return jsonify({'message': 'page and per_page must be positive integers'}), 400

	query = db.session.query(Job, User).join(User, Job.user_id == User.id).order_by(Job.created_at.desc())
	pagination = query.paginate(page=page, per_page=per_page, error_out=False)

	return jsonify({
		'items': [serialize_job_with_user(job, user) for job, user in pagination.items],
		'total': pagination.total,
		'page': pagination.page,
		'per_page': pagination.per_page,
		'pages': pagination.pages
	})


def get_job_by_id(job_id: int):
	result = db.session.query(Job, User).join(User, Job.user_id == User.id).filter(Job.id == job_id).first()

	if not result:
		return jsonify({'message': 'Job not found'}), 404

	job, user = result
	return jsonify({'job': serialize_job_with_user(job, user)})


def update_job(job_id: int):
	job = Job.query.get(job_id)

	if not job:
		return jsonify({'message': 'Job not found'}), 404

	current_user_id = int(get_jwt_identity())

	if job.user_id != current_user_id:
		return jsonify({'message': 'Unauthorized'}), 403

	data = request.get_json(silent=True) or {}

	if 'title' in data and data['title']:
		job.title = data['title'].strip()
	if 'job_description' in data and data['job_description']:
		job.job_description = data['job_description'].strip()
	if 'location' in data and data['location']:
		job.location = data['location'].strip()
	if 'company' in data and data['company']:
		job.company = data['company'].strip()

	db.session.commit()

	return jsonify({'message': 'Job updated successfully', 'job': serialize_job(job)})


def delete_job(job_id: int):
	job = Job.query.get(job_id)

	if not job:
		return jsonify({'message': 'Job not found'}), 404

	current_user_id = int(get_jwt_identity())

	if job.user_id != current_user_id:
		return jsonify({'message': 'Unauthorized'}), 403

	db.session.delete(job)
	db.session.commit()

	return jsonify({'message': 'Job deleted successfully'})


def serialize_job(job: Job) -> dict:
	return {
		'id': job.id,
		'user_id': job.user_id,
		'title': job.title,
		'job_description': job.job_description,
		'location': job.location,
		'company': job.company,
		'created_at': job.created_at.isoformat() if job.created_at else None,
		'updated_at': job.updated_at.isoformat() if job.updated_at else None
	}


def serialize_job_with_user(job: Job, user: User) -> dict:
	return {
		'id': job.id,
		'user_id': job.user_id,
		'username': user.username,
		'title': job.title,
		'job_description': job.job_description,
		'location': job.location,
		'company': job.company,
		'created_at': job.created_at.isoformat() if job.created_at else None,
		'updated_at': job.updated_at.isoformat() if job.updated_at else None
	}
