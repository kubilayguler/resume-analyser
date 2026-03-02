from flask import Flask, jsonify
from flask_migrate import Migrate
from flask_cors import CORS
from dotenv import load_dotenv
from src.config.db import init_db
from src.config.jwt import init_jwt
from src.controller.UserController import register_user, login_user, get_user_profile, update_user_profile
from src.controller.JobController import (
    create_job_endpoint,
    get_jobs_endpoint,
    get_job_by_id_endpoint,
    update_job_endpoint,
    delete_job_endpoint,
    get_employer_jobs_endpoint,
    get_job_applicants_endpoint,
    get_job_recommendations_endpoint
)
from src.controller.ResumeController import (
    create_resume_endpoint, 
    get_resume_by_job_endpoint, 
    analyze_resume_endpoint, 
    get_general_resume_endpoint,
    download_resume_endpoint
)
from src.controller.ClassificationController import predict_category_endpoint

load_dotenv()

app = Flask(__name__)

# Configure file upload settings
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB max file size

# Enable CORS - Allow all origins for Docker environment
CORS(app, resources={r"/*": {"origins": "*"}}, support_credentials=True, expose_headers=["Content-Disposition"])

db = init_db(app)
jwt = init_jwt(app)
migrate = Migrate(app, db)

# JWT error handlers
@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    print("JWT token expired")
    return jsonify({'message': 'Token has expired'}), 422

@jwt.invalid_token_loader
def invalid_token_callback(error):
    print(f"Invalid JWT token: {error}")
    return jsonify({'message': 'Invalid token'}), 422

@jwt.unauthorized_loader
def missing_token_callback(error):
    print(f"Missing JWT token: {error}")
    return jsonify({'message': 'Authorization token is missing'}), 401

# User routes
app.add_url_rule('/register', view_func=register_user, methods=['POST'])
app.add_url_rule('/login', view_func=login_user, methods=['POST'])
app.add_url_rule('/profile', view_func=get_user_profile, methods=['GET'])
app.add_url_rule('/profile', view_func=update_user_profile, methods=['PUT'])

# Job routes
app.add_url_rule('/jobs', view_func=create_job_endpoint, methods=['POST'])
app.add_url_rule('/jobs/my-jobs', view_func=get_employer_jobs_endpoint, methods=['GET'])
app.add_url_rule('/jobs/<int:job_id>/applicants', view_func=get_job_applicants_endpoint, methods=['GET'])
app.add_url_rule('/jobs/<int:job_id>/recommendations', view_func=get_job_recommendations_endpoint, methods=['POST'])
app.add_url_rule('/jobs', view_func=get_jobs_endpoint, methods=['GET'])
app.add_url_rule('/jobs/<int:job_id>', view_func=get_job_by_id_endpoint, methods=['GET'])
app.add_url_rule('/jobs/<int:job_id>', view_func=update_job_endpoint, methods=['PUT'])
app.add_url_rule('/jobs/<int:job_id>', view_func=delete_job_endpoint, methods=['DELETE'])

# Resume routes
app.add_url_rule('/resumes', view_func=create_resume_endpoint, methods=['POST'])
app.add_url_rule('/resumes/<int:resume_id>/download', view_func=download_resume_endpoint, methods=['GET'])
app.add_url_rule('/resumes/job/<int:job_id>', view_func=get_resume_by_job_endpoint, methods=['GET'])
app.add_url_rule('/resumes/general', view_func=get_general_resume_endpoint, methods=['GET'])
app.add_url_rule('/resumes/analyze/<int:job_id>', view_func=analyze_resume_endpoint, methods=['POST'])

# Classification routes
app.add_url_rule('/predict-category', view_func=predict_category_endpoint, methods=['POST'])

if __name__ == '__main__':
    app.run(debug=True)
