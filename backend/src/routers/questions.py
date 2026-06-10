import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import json
import re

from src.config.llm import client

router = APIRouter(prefix="/generate-questions", tags=["Assessment"])


class GenerateQuestionsRequest(BaseModel):
    # Accept either a free-form topic OR separate job_title/job_description
    topic: Optional[str] = None
    job_title: Optional[str] = None
    job_description: Optional[str] = None
    count: int = 5


class QuestionOption(BaseModel):
    label: str
    value: str


class GeneratedQuestion(BaseModel):
    question_text: str
    question_type: str                      # multiple_choice | open_text
    options: Optional[list[QuestionOption]] = None
    correct_answer: Optional[str] = None


class GenerateQuestionsResponse(BaseModel):
    questions: list[GeneratedQuestion]


def _generate_sync(job_title: str, job_description: str, count: int) -> list[dict]:
    if not client:
        raise RuntimeError("OpenRouter client not initialized.")

    mc_count = max(1, count - 1)
    open_count = count - mc_count

    prompt = f"""
You are an expert technical interviewer. Generate {count} assessment questions for the following job.

Job Title: {job_title}
Job Description: {job_description}

Generate:
- {mc_count} multiple-choice questions (each with 4 answer options and one correct answer)
- {open_count} open-text question(s) where the candidate writes a free-form answer

Return ONLY a valid JSON array with this structure (no markdown, no extra text):
[
  {{
    "question_text": "...",
    "question_type": "multiple_choice",
    "options": [{{"label": "A. ...", "value": "A"}}, {{"label": "B. ...", "value": "B"}}, {{"label": "C. ...", "value": "C"}}, {{"label": "D. ...", "value": "D"}}],
    "correct_answer": "A"
  }},
  {{
    "question_text": "...",
    "question_type": "open_text",
    "options": null,
    "correct_answer": null
  }}
]

Rules:
- Questions must be relevant to the job role.
- Multiple-choice options must be plausible and professional.
- Open-text questions should ask for problem-solving or reasoning.
- All text must be in English.
"""

    completion = client.chat.completions.create(
        model="openrouter/auto",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        extra_body={
            "route": "fallback"
        }
    )
    text = completion.choices[0].message.content.strip()

    # Strip markdown code fences if present
    text = re.sub(r'^```(?:json)?\s*', '', text)
    text = re.sub(r'\s*```$', '', text)

    start = text.find('[')
    end = text.rfind(']') + 1
    if start == -1 or end == 0:
        raise ValueError("No JSON array in OpenRouter response")

    return json.loads(text[start:end])


@router.post("", response_model=GenerateQuestionsResponse)
async def generate_questions(body: GenerateQuestionsRequest):
    # Support both topic-only and job_title+job_description input
    title = body.topic or body.job_title or ""
    description = body.job_description or body.topic or ""

    if not title.strip():
        raise HTTPException(status_code=400, detail="topic or job_title is required.")

    count = max(1, min(body.count, 20))

    try:
        questions_raw = await asyncio.to_thread(
            _generate_sync, title, description, count
        )
        questions = [GeneratedQuestion(**q) for q in questions_raw]
        return GenerateQuestionsResponse(questions=questions)
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse AI response: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
