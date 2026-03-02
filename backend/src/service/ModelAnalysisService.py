import os

def load_model():
    """Load the trained spaCy NER model"""
    try:
        import spacy
        
        # Model dizinini kontrol et - backend/model-best
        current_dir = os.path.dirname(__file__)  # backend/src/service
        backend_dir = os.path.dirname(os.path.dirname(current_dir))  # backend
        MODEL_PATH = os.path.join(backend_dir, 'model-best')
        
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model path not found: {MODEL_PATH}")
        
        nlp = spacy.load(MODEL_PATH)
        return nlp
    except ImportError:
        print("WARNING: spacy package not installed. Model-best analysis will fail.")
        raise
    except Exception as e:
        print(f"Error loading model: {e}")
        raise


def analyze_resume_with_model(resume_text: str) -> dict:
    """
    Analyzes a resume using the trained spaCy NER model
    
    Args:
        resume_text: The text content of the resume
        
    Returns:
        dict with extracted information from NER model
    """
    try:
        nlp = load_model()
        doc = nlp(resume_text)
        
        # Extract entities by label
        entities_by_label = {}
        for ent in doc.ents:
            if ent.label_ not in entities_by_label:
                entities_by_label[ent.label_] = []
            entities_by_label[ent.label_].append(ent.text)
        
        # Format the result
        result = {
            'skills': list(set(entities_by_label.get('SKILL', []))),
            'experience': entities_by_label.get('EXPERIENCE', []),
            'education': entities_by_label.get('EDUCATION', []),
            'languages': list(set(entities_by_label.get('LANGUAGE', []))),
            'certifications': entities_by_label.get('CERTIFICATION', []),
            'contact_info': {
                'name': entities_by_label.get('PERSON', [None])[0],
                'email': entities_by_label.get('EMAIL', [None])[0],
                'phone': entities_by_label.get('PHONE', [None])[0],
            },
            'all_entities': entities_by_label
        }
        
        return result
        
    except Exception as e:
        print(f"Error analyzing resume with model: {e}")
        return {
            'error': str(e),
            'method': 'model-best'
        }
