import os
import pickle
import logging
from sklearn.metrics.pairwise import cosine_similarity
from src.model.JobModel import Job
from src.model.ResumeModel import Resume
from src.model.UserModel import User
from src.service.ClassificationService import classification_service
from flask import jsonify

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RecommendationService:
    def __init__(self):
        self.model_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'files', 'rf_classifier_job_recommendation.pkl')
        self.vectorizer_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'files', 'tfidf_vectorizer_job_recommendation.pkl')
        self.model = None
        self.vectorizer = None
        self._load_models()

    def _load_models(self):
        """Load the trained model and vectorizer from .pkl files."""
        try:
            if os.path.exists(self.model_path) and os.path.exists(self.vectorizer_path):
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                with open(self.vectorizer_path, 'rb') as f:
                    self.vectorizer = pickle.load(f)
                logger.info("Recommendation models loaded successfully.")
            else:
                logger.warning(f"Recommendation model files not found at {self.model_path} or {self.vectorizer_path}")
        except Exception as e:
            logger.error(f"Error loading recommendation models: {str(e)}")

    def find_candidates_for_job(self, job_id):
        """
        Find suitable candidates for a specific job from the 'Open to Work' pool.
        
        Strategy:
        1. Get Job Description.
        2. Predict Job Category.
        3. Fetch 'Open to Work' resumes that match the category.
        4. Calculate similarity scores.
        """
        if not self.model or not self.vectorizer:
            return jsonify({'message': 'Recommendation models not available'}), 503

        # 1. Get Job
        job = Job.query.get(job_id)
        if not job:
            return jsonify({'message': 'Job not found'}), 404

        # 2. Predict Job Category
        # We combine title and description for better context
        job_text = f"{job.title} {job.job_description}"
        predicted_category = classification_service.predict_category(job_text)
        
        if not predicted_category:
            logger.warning(f"Could not predict category for job {job_id}")
            # Fallback: Proceed without category filtering or return error? 
            # Let's proceed but we might get poor results. 
            # Better to return empty or try to match all.
            # For now, let's try to match all if category fails, but log it.
        
        logger.info(f"Job {job_id} predicted category: {predicted_category}")

        # 3. Fetch Candidates
        # We want users who are open_to_work=True
        # And have a resume (general resume usually has job_id=None)
        # We removed strict category filtering to ensure we find candidates even if classification mismatches.
        
        query = Resume.query.join(User).filter(
            User.is_open_to_work == True,
            Resume.job_id == None  # General resume
        )
        
        # if predicted_category:
        #     query = query.filter(Resume.category == predicted_category)
            
        candidates = query.all()
        
        if not candidates:
            return jsonify({'message': 'No suitable candidates found in this category', 'candidates': []}), 200

        # 4. Calculate Scores
        results = []
        
        try:
            # Vectorize Job Description
            job_vector = self.vectorizer.transform([job_text])
            
            # Vectorize Candidate Resumes (Batch processing)
            resume_texts = [c.resume_text for c in candidates]
            resume_vectors = self.vectorizer.transform(resume_texts)
            
            # Calculate Cosine Similarity
            # cosine_similarity returns a matrix, we want the first row (job vs all resumes)
            similarity_scores = cosine_similarity(job_vector, resume_vectors)[0]
            
            logger.info(f"Similarity scores: {similarity_scores}")

            # Combine results
            for i, candidate in enumerate(candidates):
                score = float(similarity_scores[i])
                # Convert to percentage
                match_percentage = round(score * 100, 2)
                
                logger.info(f"Candidate {candidate.user.username}: {match_percentage}%")

                # Optional: Filter by threshold (e.g. > 10%)
                if match_percentage > 10:
                    results.append({
                        'user_id': candidate.user_id,
                        'username': candidate.user.username,
                        'email': candidate.user.email,
                        'resume_id': candidate.id,
                        'match_score': match_percentage,
                        'category': candidate.category,
                        'title': candidate.user.title, # Assuming User model has title
                        'location': candidate.user.location,
                        'summary': candidate.summary
                    })
            
            # Sort by score descending
            results.sort(key=lambda x: x['match_score'], reverse=True)
            
            return jsonify({
                'job_category': predicted_category,
                'candidates': results,
                'count': len(results)
            }), 200

        except Exception as e:
            logger.error(f"Error during recommendation calculation: {str(e)}")
            return jsonify({'message': 'Error calculating recommendations'}), 500

recommendation_service = RecommendationService()
