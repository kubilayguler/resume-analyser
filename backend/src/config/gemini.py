import os
import json
import time
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY environment variable not set. Gemini analysis will fail.")

try:
    from google import genai
    # Configure client at module level
    client = genai.Client(api_key=GEMINI_API_KEY)
except ImportError:
    print("WARNING: google-genai package not installed. Gemini analysis will fail.")
    client = None
except Exception as e:
    print(f"WARNING: Failed to configure Gemini API: {e}")
    client = None

def analyze_resume_with_gemini(resume_text: str) -> dict:
    """
    Analyzes a resume using Google Gemini API with retry logic
    
    Args:
        resume_text: The text content of the resume
        
    Returns:
        dict with extracted information
    """
    if not client:
        return {'error': 'Gemini client not initialized. Please check your API key.'}
    
    max_retries = 2
    retry_delay = 2  # seconds
    
    for attempt in range(max_retries):
        try:
            prompt = f"""
        Analyze the following resume and extract key information. 
        Return the response as a valid JSON object with the following structure:
        {{
            "skills": ["skill1", "skill2", ...],
            "experience": [
                {{"company": "...", "position": "...", "duration": "...", "description": "..."}},
                ...
            ],
            "education": [
                {{"institution": "...", "degree": "...", "field": "...", "year": "..."}},
                ...
            ],
            "languages": ["language1", "language2", ...],
            "certifications": ["cert1", "cert2", ...],
            "contact_info": {{"name": "...", "email": "...", "phone": "...", "location": "..."}},
            "summary": "A concise professional summary (2-4 sentences) highlighting key qualifications and career goals."
        }}
        
        Resume:
        {resume_text}
        
        Important: Return ONLY valid JSON, no additional text or markdown formatting.
        """
            
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt
            )
            
            response_text = response.text
            
            # Try to find JSON in the response
            start_idx = response_text.find('{')
            end_idx = response_text.rfind('}') + 1
            
            if start_idx != -1 and end_idx > start_idx:
                json_str = response_text[start_idx:end_idx]
                result = json.loads(json_str)
                return result
            else:
                raise ValueError("No valid JSON found in response")
                
        except json.JSONDecodeError as e:
            print(f"Error parsing Gemini response: {e}")
            return {
                'error': 'Failed to parse Gemini response',
                'raw_response': response_text if 'response_text' in locals() else 'No response'
            }
        except Exception as e:
            error_str = str(e)
            print(f"Error analyzing resume with Gemini (attempt {attempt + 1}/{max_retries}): {error_str}")
            
            # Check if it's a rate limit error
            if '429' in error_str or 'RESOURCE_EXHAUSTED' in error_str:
                if attempt < max_retries - 1:
                    print(f"Rate limit hit, waiting {retry_delay} seconds before retry...")
                    time.sleep(retry_delay)
                    retry_delay *= 2  # Exponential backoff
                    continue
                else:
                    return {
                        'error': 'Gemini API rate limit exceeded. Please try again in a few minutes.',
                        'error_type': 'rate_limit',
                        'details': 'The API quota has been exhausted. Please check your plan limits or wait a moment.'
                    }
            
            # Other errors
            return {
                'error': error_str,
                'error_type': 'api_error'
            }
