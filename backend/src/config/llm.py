import os
import json
import re
from dotenv import load_dotenv
from openai import OpenAI

# Load the .env file from the backend root directory
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env')
load_dotenv(dotenv_path=env_path)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

if not OPENROUTER_API_KEY:
    print("WARNING: OPENROUTER_API_KEY environment variable not set. LLM analysis will fail.")

client = None
if OPENROUTER_API_KEY:
    try:
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=OPENROUTER_API_KEY,
        )
    except Exception as e:
        print(f"WARNING: Failed to configure OpenRouter API: {e}")

def analyze_resume_with_llm(resume_text: str) -> dict:
    """
    Analyzes a resume using OpenRouter API (Qwen model) with retry logic
    
    Args:
        resume_text: The text content of the resume
        
    Returns:
        dict with extracted information
    """
    if not client:
        return {'error': 'OpenRouter client not initialized. Please check your API key.'}

    free_models = [
#        "meta-llama/llama-3.3-70b-instruct:free",
#        "qwen/qwen-2.5-72b-instruct:free",
        "google/gemma-2-9b-it:free"
    ]

    last_error = None
    response_text = None

    for attempt in range(2): # Try up to 2 times for parse errors
        try:
            print("Attempting with OpenRouter auto-routing among free models...")
            prompt = f"""
        You are an expert HR analyst. Analyze the resume below and extract structured information.
        IMPORTANT: Always respond in English. If the resume is in another language, translate all extracted content to English.

        Return ONLY a valid JSON object — no markdown, no extra text, just raw JSON — with this exact structure:
        {{
            "skills": ["skill1", "skill2"],
            "keywords": ["keyword1", "keyword2"],
            "experience": [
                {{"company": "...", "position": "...", "duration": "...", "description": "..."}}
            ],
            "education": [
                {{"institution": "...", "degree": "...", "field": "...", "year": "..."}}
            ],
            "languages": ["English", "Turkish"],
            "certifications": ["cert1"],
            "contact_info": {{"name": "...", "email": "...", "phone": "...", "location": "..."}},
            "years_of_experience": 0,
            "experience_level": "junior",
            "strengths": ["strength1", "strength2"],
            "improvement_areas": ["area1", "area2"],
            "references": [{{"name": "...", "role": "...", "contact": "..."}}],
            "summary": "2-4 sentence professional summary written as a recruiter: mention career level, key technical skills, and years of experience."
        }}

        Rules:
        - All arrays default to [] if no data found — never use null for arrays.
        - "years_of_experience" must be an integer (estimate from the experience dates). IF NONE OR UNKNOWN, EXACTLY 0. NEVER LEAVE THIS BLANK. MUST NOT BE NULL.
        - "experience_level" must be exactly one of: "entry", "junior", "mid", "senior", "lead", "executive".
        - "keywords" should be 5-15 ATS-relevant terms (job titles, technologies, domain terms).
        - "skills" should list specific technical and soft skills.
        - "strengths" should list 3-5 standout qualities or accomplishments visible in the resume.
        - "improvement_areas" should list 2-4 honest gaps or areas the candidate could develop.
        - "references" should only be populated if the resume explicitly lists references — default to [].
        - "summary" must always be present and non-empty.

        Resume:
        {resume_text}
        """
            
            completion = client.chat.completions.create(
                model="openrouter/auto",
                messages=[
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                response_format={"type": "json_object"},
                max_tokens=3000,
                temperature=0.3,
                extra_body={
                    "models": free_models,
                    "route": "fallback"
                }
            )
            
            response_text = completion.choices[0].message.content
            
            # Remove Markdown code blocks if they exist
            if "```" in response_text:
                pattern = re.compile(r'```(?:json)?\s*(.*?)\s*```', re.DOTALL | re.IGNORECASE)
                match = pattern.search(response_text)
                if match:
                    response_text = match.group(1)
            
            # Try to find JSON in the response
            start_idx = response_text.find('{')
            end_idx = response_text.rfind('}') + 1
            
            if start_idx != -1 and end_idx > start_idx:
                json_str = response_text[start_idx:end_idx]
                
                # Fix common JSON formatting errors exactly as asked
                json_str = json_str.replace('\r\n', '\n')
                # Fix empty "years_of_experience": ,
                json_str = re.sub(r'"years_of_experience"\s*:\s*,', '"years_of_experience": 0,', json_str)
                # Fix empty "years_of_experience": }
                json_str = re.sub(r'"years_of_experience"\s*:\s*}', '"years_of_experience": 0}', json_str)
                # Fix empty "years_of_experience": ""
                json_str = re.sub(r'"years_of_experience"\s*:\s*""', '"years_of_experience": 0', json_str)
                # Fix empty "years_of_experience": null
                json_str = re.sub(r'"years_of_experience"\s*:\s*null', '"years_of_experience": 0', json_str)

                result = json.loads(json_str)
                return result
            else:
                print(f"No JSON object found. Raw response:\n{response_text}")
                continue # try again
                
        except json.JSONDecodeError as e:
            last_error = str(e)
            print(f"JSONDecodeError on attempt {attempt}. Raw response:\n{response_text}")
            continue # try again
        except Exception as e:
            last_error = str(e)
            print(f"Exception on attempt {attempt}: {e}")   
            continue # try again
            
    # If all models failed, provide fallback skills and summary if possible
    skills = []
    summary = ""
    try:
        if response_text:
            skills, summary = _extract_fallback(response_text)
    except Exception:
        pass
    if skills or summary:
        return {"skills": skills, "summary": summary, "experience": [], "education": []}

    return {'error': 'Analysis failed after trying all free models.', 'details': str(last_error)}

def _extract_fallback(text: str):
    skills = []
    summary = ""
    # Try array of strings format
    skills_match = re.search(r'(?i)"skills"\s*:\s*\[(.*?)\]', text, re.DOTALL)
    if skills_match:
        skills_raw = skills_match.group(1)
        skills = re.findall(r'"([^"]+)"', skills_raw)
        if not skills:
            skills = [s.strip() for s in skills_raw.replace('"', '').replace("'", "").split(',') if s.strip()]
    
    # Try summary format
    summary_match = re.search(r'(?i)"summary"\s*:\s*"(.*?)"(?:\s*,|\s*\})', text, re.DOTALL)
    if summary_match:
        summary = summary_match.group(1).replace('\\"', '"').replace('\\n', '\n').strip()
        
    return skills, summary
