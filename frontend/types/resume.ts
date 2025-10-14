/**
 * Resume Types
 */

export interface Resume {
    id: number;
    user_id: number;
    job_id: number;
    resume_text: string;
    original_filename: string;
    mime_type: string;
    created_at: string;
    updated_at: string;
}

export interface ResumeUploadResponse {
    message: string;
    resume: Resume;
}

export interface ResumeByJobResponse {
    message: string;
    resume: Resume;
}
