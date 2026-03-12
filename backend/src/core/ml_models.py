import os
import pickle
import logging

logger = logging.getLogger(__name__)

class ClassificationModel:
    def __init__(self):
        self.model = None
        self.vectorizer = None
        self.is_loaded = False

    def load_models(self):
        """Load the trained model and vectorizer from .pkl files."""
        try:
            # Locate the files directory
            current_dir = os.path.dirname(__file__)  # backend/src/core
            backend_dir = os.path.dirname(os.path.dirname(current_dir))  # backend
            files_dir = os.path.join(backend_dir, 'files')

            model_path = os.path.join(files_dir, 'rf_classifier_categorization.pkl')
            vectorizer_path = os.path.join(files_dir, 'tfidf_vectorizer_categorization.pkl')
            
            if os.path.exists(model_path) and os.path.exists(vectorizer_path):
                with open(model_path, 'rb') as f:
                    self.model = pickle.load(f)
                with open(vectorizer_path, 'rb') as f:
                    self.vectorizer = pickle.load(f)
                
                self.is_loaded = True
                logger.info(f"Classification models loaded successfully from {files_dir}")
                print(f"Classification models loaded successfully from {files_dir}")
            else:
                logger.warning(f"Model files not found at {model_path} or {vectorizer_path}")
                print(f"Model files not found at {files_dir}")
        except Exception as e:
            logger.error(f"Error loading classification models: {str(e)}")
            print(f"Error loading classification models: {str(e)}")

    def predict(self, text: str) -> str:
        if not self.is_loaded:
            return None
        
        try:
            # Transform and predict
            text_vectorized = self.vectorizer.transform([text])
            prediction = self.model.predict(text_vectorized)
            return prediction[0]
        except Exception as e:
            logger.error(f"Prediction error: {e}")
            return None

# Global instance
classification_model = ClassificationModel()
