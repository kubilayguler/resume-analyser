"""
Semantic similarity calculation using Sentence-BERT embeddings
"""
import os
import logging
from typing import Dict, List, Optional

# Lazy loading to avoid slow imports at module level
_model = None

def get_model():
    """Lazy load the sentence transformer model"""
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            logging.info("Loading sentence-transformers model...")
            _model = SentenceTransformer('all-MiniLM-L6-v2')
            logging.info("Model loaded successfully")
        except Exception as e:
            logging.error(f"Failed to load sentence-transformers model: {e}")
            raise
    return _model


def get_embedding(text: str) -> List[float]:
    """
    Get the embedding vector for a given text

    Args:
        text: Input text

    Returns:
        List of floats representing the embedding vector
    """
    if not text:
        return []

    try:
        model = get_model()
        embedding = model.encode(text)
        return [float(x) for x in embedding.tolist()]
    except Exception as e:
        logging.error(f"Error computing embedding: {e}")
        return []


def compute_cosine_similarity(text1: str, text2: str) -> float:
    """
    Compute cosine similarity between two texts using SBERT embeddings
    
    Args:
        text1: First text
        text2: Second text
        
    Returns:
        Similarity score between 0 and 1
    """
    if not text1 or not text2:
        return 0.0
    
    try:
        from sklearn.metrics.pairwise import cosine_similarity
        
        model = get_model()
        embeddings = model.encode([text1, text2])
        score = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
        return float(score)
    except Exception as e:
        logging.error(f"Error computing similarity: {e}")
        return 0.0


def preprocess_cv_text(analysis_data: dict) -> str:
    """
    Convert structured CV analysis data to formatted text for embedding
    
    Args:
        analysis_data: Structured CV data from Gemini analysis
        
    Returns:
        Formatted text representation
    """
    sections = []
    
    # Skills section
    skills = analysis_data.get("skills", [])
    if skills:
        sections.append(f"Skills: {', '.join(skills)}")
    
    # Experience section
    experiences = analysis_data.get("experience", [])
    if experiences:
        exp_texts = []
        for exp in experiences:
            parts = []
            if exp.get("position"):
                parts.append(exp["position"])
            if exp.get("company"):
                parts.append(f"at {exp['company']}")
            if exp.get("duration"):
                parts.append(f"({exp['duration']})")
            if exp.get("description"):
                parts.append(f"- {exp['description']}")
            exp_texts.append(" ".join(parts))
        sections.append(f"Experience: {' | '.join(exp_texts)}")
    
    # Education section
    education = analysis_data.get("education", [])
    if education:
        edu_texts = []
        for edu in education:
            parts = []
            if edu.get("degree"):
                parts.append(edu["degree"])
            if edu.get("field"):
                parts.append(f"in {edu['field']}")
            if edu.get("institution"):
                parts.append(f"from {edu['institution']}")
            if edu.get("year"):
                parts.append(f"({edu['year']})")
            edu_texts.append(" ".join(parts))
        sections.append(f"Education: {' | '.join(edu_texts)}")
    
    # Certifications
    certifications = analysis_data.get("certifications", [])
    if certifications:
        sections.append(f"Certifications: {', '.join(certifications)}")
    
    # Languages
    languages = analysis_data.get("languages", [])
    if languages:
        sections.append(f"Languages: {', '.join(languages)}")
    
    return "\n".join(sections)


def preprocess_job_text(job_description: str) -> str:
    """
    Preprocess job description text
    
    Args:
        job_description: Raw job description text
        
    Returns:
        Cleaned job description
    """
    if not job_description:
        return ""
    
    # Basic cleaning - remove extra whitespace
    cleaned = " ".join(job_description.split())
    return cleaned


def compute_detailed_match(cv_analysis: dict, job_description: str) -> dict:
    """
    Compute detailed semantic similarity match between CV and job description
    
    Args:
        cv_analysis: Structured CV analysis data from Gemini
        job_description: Job description text
        
    Returns:
        Dictionary with match scores and details
    """
    try:
        # Debug logging
        logging.info(f"CV Analysis keys: {list(cv_analysis.keys())}")
        logging.info(f"Job description length: {len(job_description) if job_description else 0}")
        
        # Preprocess texts
        cv_text = preprocess_cv_text(cv_analysis)
        job_text = preprocess_job_text(job_description)
        
        logging.info(f"CV text length: {len(cv_text)}")
        logging.info(f"Job text length: {len(job_text)}")
        logging.info(f"CV text preview: {cv_text[:200] if cv_text else 'EMPTY'}")
        
        if not cv_text or not job_text:
            return {
                "overall_score": 0.0,
                "match_percentage": 0,
                "details": {
                    "skills_match_score": 0.0,
                    "experience_match_score": 0.0,
                    "education_match_score": 0.0
                },
                "matched_skills": [],
                "note": "Insufficient data for matching"
            }
        
        # Overall similarity
        overall_score = compute_cosine_similarity(cv_text, job_text)
        
        # Skills similarity
        cv_skills = cv_analysis.get("skills", [])
        cv_skills_text = ", ".join(cv_skills) if cv_skills else ""
        skills_score = compute_cosine_similarity(cv_skills_text, job_text) if cv_skills_text else 0.0
        
        # Experience similarity
        experiences = cv_analysis.get("experience", [])
        cv_exp_text = " ".join([exp.get("description", "") for exp in experiences])
        exp_score = compute_cosine_similarity(cv_exp_text, job_text) if cv_exp_text else 0.0
        
        # Education similarity
        education = cv_analysis.get("education", [])
        cv_edu_text = " ".join([f"{edu.get('degree', '')} {edu.get('field', '')}" for edu in education])
        edu_score = compute_cosine_similarity(cv_edu_text, job_text) if cv_edu_text else 0.0
        
        # Find matched skills (simple keyword matching for now)
        job_lower = job_text.lower()
        matched_skills = [skill for skill in cv_skills if skill.lower() in job_lower]
        
        return {
            "overall_score": round(float(overall_score), 3),
            "match_percentage": int(overall_score * 100),
            "details": {
                "skills_match_score": round(float(skills_score), 3),
                "experience_match_score": round(float(exp_score), 3),
                "education_match_score": round(float(edu_score), 3)
            },
            "matched_skills": matched_skills,
            "note": f"Semantic similarity analysis - {len(matched_skills)} skills matched"
        }
        
    except Exception as e:
        logging.error(f"Error in compute_detailed_match: {e}")
        import traceback
        traceback.print_exc()
        return {
            "overall_score": 0.0,
            "match_percentage": 0,
            "details": {
                "skills_match_score": 0.0,
                "experience_match_score": 0.0,
                "education_match_score": 0.0
            },
            "matched_skills": [],
            "note": f"Error: {str(e)}"
        }
