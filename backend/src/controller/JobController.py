from flask_jwt_extended import jwt_required

from src.service.JobService import (
	create_job,
	get_all_jobs,
	get_job_by_id,
	update_job,
	delete_job,
	get_employer_jobs,
	get_job_applicants,
)
from src.service.RecommendationService import recommendation_service


@jwt_required()
def create_job_endpoint():
	return create_job()


@jwt_required()
def get_employer_jobs_endpoint():
	return get_employer_jobs()


@jwt_required()
def get_job_applicants_endpoint(job_id: int):
	return get_job_applicants(job_id)


def get_jobs_endpoint():
	return get_all_jobs()


def get_job_by_id_endpoint(job_id: int):
	return get_job_by_id(job_id)


@jwt_required()
def update_job_endpoint(job_id: int):
	return update_job(job_id)


@jwt_required()
def delete_job_endpoint(job_id: int):
	return delete_job(job_id)

@jwt_required()
def get_job_recommendations_endpoint(job_id: int):
    return recommendation_service.find_candidates_for_job(job_id)
