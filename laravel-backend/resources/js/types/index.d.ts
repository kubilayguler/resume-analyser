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
    created_at: string;
    user?: Pick<User, 'id' | 'username' | 'email'>;
    job?: Pick<Job, 'id' | 'title' | 'company'>;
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
    auth: {
        user: User | null;
    };
    flash: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
}

export type FlashProps = {
    success?: string;
    error?: string;
};
