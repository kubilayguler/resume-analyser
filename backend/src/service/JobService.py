from flask import request, jsonify
from flask_jwt_extended import get_jwt_identity

from src.config.db import db
from src.model.JobModel import Job
from src.model.UserModel import User
from src.model.ResumeModel import Resume


def create_job():
	data = request.get_json(silent=True) or {}
	required_fields = ('title', 'job_description', 'location', 'company')

	if not all(field in data and data[field] for field in required_fields):
		return jsonify({'message': 'Missing required fields'}), 400

	user_id = int(get_jwt_identity())
	user = User.query.get(user_id)
	if not user or user.role != 'EMPLOYER':
		return jsonify({'message': 'Only employers can create jobs'}), 403

	job = Job(
		user_id=user_id,
		title=data['title'].strip(),
		job_description=data['job_description'].strip(),
		location=data['location'].strip(),
		company=data['company'].strip(),
		category=data.get('category', '').strip() if data.get('category') else None
	)

	db.session.add(job)
	db.session.commit()

	return jsonify({'message': 'Job created successfully', 'job': serialize_job(job)}), 201


def get_employer_jobs():
	user_id = int(get_jwt_identity())
	try:
		page = int(request.args.get('page', 1))
		per_page = int(request.args.get('per_page', 10))
	except ValueError:
		return jsonify({'message': 'page and per_page must be integers'}), 400

	query = Job.query.filter_by(user_id=user_id).order_by(Job.created_at.desc())
	pagination = query.paginate(page=page, per_page=per_page, error_out=False)

	return jsonify({
		'items': [serialize_job(job) for job in pagination.items],
		'total': pagination.total,
		'page': pagination.page,
		'per_page': pagination.per_page,
		'pages': pagination.pages
	}), 200


def get_all_jobs():
	try:
		page = int(request.args.get('page', 1))
		per_page = int(request.args.get('per_page', 10))
		
		# Filters
		keyword = request.args.get('keyword')
		location = request.args.get('location')
		job_type = request.args.get('type') # e.g. Full-time, Part-time
		is_remote = request.args.get('is_remote') # 'true' or 'false'
		
	except ValueError:
		return jsonify({'message': 'page and per_page must be integers'}), 400

	if page < 1 or per_page < 1:
		return jsonify({'message': 'page and per_page must be positive integers'}), 400

	query = db.session.query(Job, User).join(User, Job.user_id == User.id)

	# Apply filters
	if keyword:
		search = f"%{keyword}%"
		query = query.filter(db.or_(Job.title.ilike(search), Job.job_description.ilike(search), Job.company.ilike(search)))
	
	if location:
		query = query.filter(Job.location.ilike(f"%{location}%"))
		
	# Note: Job model currently doesn't have 'type' or 'is_remote' fields explicitly shown in previous read_file
	# Assuming we might want to filter by description for now if fields don't exist, 
	# OR we should add them. For now, I will filter by description for 'remote' if requested.
	if is_remote == 'true':
		query = query.filter(Job.location.ilike("%Remote%") | Job.job_description.ilike("%Remote%"))

	query = query.order_by(Job.created_at.desc())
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
	if 'category' in data:
		job.category = data['category'].strip() if data['category'] else None
	if 'is_active' in data:
		job.is_active = bool(data['is_active'])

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


def get_job_applicants(job_id: int):
	job = Job.query.get(job_id)
	if not job:
		return jsonify({'message': 'Job not found'}), 404

	current_user_id = int(get_jwt_identity())
	if job.user_id != current_user_id:
		return jsonify({'message': 'Unauthorized'}), 403

	try:
		page = int(request.args.get('page', 1))
		per_page = int(request.args.get('per_page', 10))
	except ValueError:
		return jsonify({'message': 'page and per_page must be integers'}), 400

	query = Resume.query.filter_by(job_id=job_id).order_by(Resume.created_at.desc())
	pagination = query.paginate(page=page, per_page=per_page, error_out=False)
	
	applicants = []
	for resume in pagination.items:
		user = User.query.get(resume.user_id)
		applicants.append({
			'resume_id': resume.id,
			'user_id': user.id,
			'username': user.username,
			'email': user.email,
			'phone': user.phone,
			'linkedin_url': user.linkedin_url,
			'match_score': resume.analysis_data.get('match', {}).get('overall_score') if resume.analysis_data else None,
			'created_at': resume.created_at.isoformat() if resume.created_at else None,
			'summary': resume.summary
		})

	return jsonify({
		'items': applicants,
		'total': pagination.total,
		'page': pagination.page,
		'per_page': pagination.per_page,
		'pages': pagination.pages
	}), 200


def serialize_job(job: Job) -> dict:
	return {
		'id': job.id,
		'user_id': job.user_id,
		'title': job.title,
		'job_description': job.job_description,
		'location': job.location,
		'company': job.company,
		'category': job.category,
		'is_active': job.is_active,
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
		'category': job.category,
		'is_active': job.is_active,
		'created_at': job.created_at.isoformat() if job.created_at else None,
		'updated_at': job.updated_at.isoformat() if job.updated_at else None
	}
