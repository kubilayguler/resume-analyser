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
    analysis_data?: AnalysisResult | null;
    analysis_method?: string | null;
    category?: string | null;
    created_at: string;
    updated_at: string;
}

export interface AnalysisResult {
    skills?: string[];
    experience?: Experience[];
    education?: Education[];
    languages?: string[];
    certifications?: string[];
    contact_info?: ContactInfo;
    summary?: string;
    match?: MatchResult;
    error?: string;
    [key: string]: unknown;
}

export interface MatchResult {
    overall_score: number;
    match_percentage: number;
    details: {
        skills_match_score: number;
        experience_match_score: number;
        education_match_score: number;
    };
    matched_skills: string[];
    note: string;
}

export interface Experience {
    company?: string;
    position?: string;
    duration?: string;
    description?: string;
}

export interface Education {
    institution?: string;
    degree?: string;
    field?: string;
    year?: string;
}

export interface ContactInfo {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
}

export interface ResumeUploadResponse {
    message: string;
    resume: Resume;
}

export interface ResumeByJobResponse {
    message: string;
    resume: Resume;
}

export interface AnalysisResponse {
    message: string;
    analysis: AnalysisResult;
    method: string;
    resume_id: number;
}

