import os
import pickle
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ClassificationService:
    def __init__(self):
        self.model_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'files', 'rf_classifier_categorization.pkl')
        self.vectorizer_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'files', 'tfidf_vectorizer_categorization.pkl')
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
                logger.info("Classification models loaded successfully.")
            else:
                logger.warning(f"Model files not found at {self.model_path} or {self.vectorizer_path}")
        except Exception as e:
            logger.error(f"Error loading classification models: {str(e)}")

    def predict_category(self, text):
        """
        Predict the category of the given resume text.
        
        Args:
            text (str): The resume text to classify.
            
        Returns:
            str: The predicted category, or None if prediction fails.
        """
        if not self.model or not self.vectorizer:
            logger.warning("Models are not loaded. Cannot predict category.")
            return None

        try:
            # Transform the text using the loaded vectorizer
            # Ensure text is in a list as vectorizers expect iterable of strings
            text_vectorized = self.vectorizer.transform([text])
            
            # Predict the category
            prediction = self.model.predict(text_vectorized)
            
            # Return the first prediction (since we passed a list of one)
            return prediction[0]
        except Exception as e:
            logger.error(f"Error predicting category: {str(e)}")
            return None

# Singleton instance
classification_service = ClassificationService()
