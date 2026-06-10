export interface User {
    id: number;
    username: string;
    email: string;
    role: 'JOB_SEEKER' | 'EMPLOYER';
    title?: string;
    bio?: string;
    location?: string;
    phone?: string;
    linkedin_url?: string;
    is_open_to_work?: boolean;
    created_at?: string;
}

export interface Job {
    id: number;
    user_id: number;
    title: string;
    company: string;
    location: string;
    job_description: string;
    requirements?: string;
    salary_min?: number;
    salary_max?: number;
    category?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    employer?: Pick<User, 'id' | 'username' | 'email'>;
    resumes_count?: number;
    has_applied?: boolean;
    applications_count?: number;
    ai_match_count?: number;
    interviews_count?: number;
    assessments_count?: number;
    shortlisted_count?: number;
    rejected_count?: number;
    updated_at?: string;
    status?: string; // 'DRAFT' | 'ACTIVE' | 'CLOSED'
}

export interface Resume {
    id: number;
    user_id: number;
    job_id?: number;
    original_filename: string;
    file_path: string;
    file_size: number;
    mime_type: string;
    category?: string;
    summary?: string;
    analysis_data?: Record<string, unknown>;
    is_analyzed: boolean;
    is_general: boolean;
    applicant_status?: 'applied' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired' | 'interview' | 'assessment';
    created_at: string;
    user?: Pick<User, 'id' | 'username' | 'email'>;
    job?: Pick<Job, 'id' | 'title' | 'company'>;
}

export interface AssessmentQuestion {
    id: number;
    assessment_id: number;
    question_text: string;
    question_type: 'multiple_choice' | 'open_text';
    options: { label: string; value: string }[] | null;
    correct_answer: string | null;
    order: number;
}

export interface Assessment {
    id: number;
    title: string;
    description: string | null;
    time_limit_minutes: number;
    created_at: string;
    updated_at: string;
    job?: Pick<Job, 'id' | 'title' | 'company'> | null;
    questions?: AssessmentQuestion[];
    questions_count?: number;
    submissions_count?: number;
}

export interface AssessmentSubmission {
    id: number;
    assessment_id: number;
    user_id: number;
    score: number | null;
    answers: Record<string, string>;
    started_at: string;
    submitted_at: string;
    user?: Pick<User, 'id' | 'username' | 'email'>;
}

export interface InterviewQuestion {
    id: number;
    video_interview_id: number;
    question_text: string;
    time_limit_seconds: number;
    order: number;
    responses?: InterviewResponse[];
}

export interface InterviewResponse {
    id: number;
    interview_question_id: number;
    user_id: number;
    file_path: string;
    duration_seconds: number | null;
    submitted_at: string;
    user?: Pick<User, 'id' | 'username' | 'email'>;
}

export interface VideoInterview {
    id: number;
    title: string;
    description: string | null;
    created_at: string;
    updated_at: string;
    job?: Pick<Job, 'id' | 'title' | 'company'> | null;
    questions?: InterviewQuestion[];
    questions_count?: number;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

export interface PageProps {
    [key: string]: unknown;
    auth: {
        user: User | null;
    };
    flash: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    notifications_unread?: number;
}

export type FlashProps = {
    success?: string;
    error?: string;
};

