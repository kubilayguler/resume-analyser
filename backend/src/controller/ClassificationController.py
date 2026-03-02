from flask import request, jsonify
from src.service.ClassificationService import classification_service

def predict_category_endpoint():
    try:
        data = request.get_json()
        if not data or 'text' not in data:
            return jsonify({'error': 'No text provided'}), 400
        
        text = data['text']
        category = classification_service.predict_category(text)
        
        if category:
            return jsonify({'category': category}), 200
        else:
            return jsonify({'error': 'Could not predict category'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500
