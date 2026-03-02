'use client';

import { useState, useCallback, useEffect } from 'react';
import { useLoading } from '@/contexts/LoadingContext';
import { useAuth } from '@/contexts/AuthContext';
import { uploadResume, getResumeByJob } from '@/lib/api';
import { Resume } from '@/types/resume';

interface DragDropProps {
    jobId?: number;
    isProfileMode?: boolean;
}

const DragDrop = ({ jobId, isProfileMode = false }: DragDropProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [uploadedResume, setUploadedResume] = useState<Resume | null>(null);
    const [isUpdate, setIsUpdate] = useState<boolean>(false);
    const [showPreview, setShowPreview] = useState(false);
    const { setIsLoading } = useLoading();
    const { token } = useAuth();

    // Fetch existing resume on component mount
    useEffect(() => {
        const fetchExistingResume = async () => {
            if (!token) return;

            try {
                let result;
                if (jobId) {
                    result = await getResumeByJob(jobId, token);
                } else {
                    // Fetch general resume
                    const response = await fetch('/api/resumes/general', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (response.status === 404) {
                        // No general resume found, which is expected for new users
                        return;
                    }
                    if (!response.ok) throw new Error('Failed to fetch resume');
                    result = await response.json();
                }

                if (result && result.resume) {
                    setUploadedResume(result.resume);
                    setIsUpdate(true);
                    console.log('Existing resume found:', result.resume);
                }
            } catch (_err) {
                // No existing resume, this is fine
                console.log('No existing resume found');
            }
        };

        fetchExistingResume();
    }, [jobId, token]);

    const handleFile = useCallback((selectedFile: File) => {
        const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (selectedFile && validTypes.includes(selectedFile.type)) {
            setFile(selectedFile);
            setError('');
            setSuccess('');
        } else {
            setFile(null);
            setError('Invalid file type. Please upload a PDF or DOCX file.');
            setSuccess('');
        }
    }, []);

    const handleDrop = useCallback(
        (event: React.DragEvent<HTMLDivElement>) => {
            event.preventDefault();
            event.stopPropagation();
            if (event.dataTransfer.files && event.dataTransfer.files[0]) {
                handleFile(event.dataTransfer.files[0]);
            }
        },
        [handleFile]
    );

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            handleFile(event.target.files[0]);
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
    };

    const removeFile = () => {
        setFile(null);
    };

    const handleSubmit = async () => {
        if (!file || !token) {
            setError('Please login and select a file to submit your application.');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const formData = new FormData();
            formData.append('cv_file', file);
            if (jobId) {
                formData.append('job_id', jobId.toString());
            }

            const result = await uploadResume(formData, token);

            const successMessage = isUpdate
                ? 'Resume updated successfully!'
                : 'Resume uploaded successfully!';

            setSuccess(successMessage);
            setUploadedResume(result.resume);
            setIsUpdate(true);
            setFile(null);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to upload resume. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full">
            {/* Info banner for existing resume */}
            {uploadedResume && !file && !success && (
                <div className="mb-4 bg-info-bg border border-info-border text-info-text px-4 py-3 rounded-lg flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p>
                        You have already submitted a resume. Upload a new file to update it.
                    </p>
                </div>
            )}

            <div
                className="border-2 border-dashed border-tertiary rounded-xl p-10 text-center cursor-pointer hover:border-opacity-80 hover:bg-secondary hover:bg-opacity-30 transition-all"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => document.getElementById('file-upload')?.click()}
            >
                <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    accept=".pdf,.docx"
                    onChange={handleChange}
                />
                {file ? (
                    <div className="flex flex-col items-center">
                        <svg className="w-12 h-12 mb-3 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="font-semibold text-text-primary mb-1">File selected:</p>
                        <p className="text-tertiary">{file.name}</p>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                removeFile();
                            }}
                            className="mt-4 bg-red-600 text-text-primary px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
                        >
                            Remove
                        </button>
                    </div>
                ) : (
                    <div>
                        <svg className="w-16 h-16 mx-auto mb-4 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-text-primary text-lg mb-2">Drag & drop your resume here</p>
                        <p className="text-text-secondary text-sm mb-3">(PDF or DOCX only)</p>
                        <p className="text-tertiary font-medium">or click to select a file</p>
                    </div>
                )}
            </div>
            {error && <p className="mt-3 text-error-text bg-error-bg border border-error-border py-2 px-4 rounded-lg text-center">{error}</p>}
            {success && <p className="mt-3 text-success-text bg-success-bg border border-success-border py-2 px-4 rounded-lg text-center">{success}</p>}
            {file && !success && (
                <button
                    onClick={handleSubmit}
                    className="mt-6 w-full bg-tertiary text-text-primary py-3 rounded-lg hover:bg-opacity-80 transition-all font-semibold text-lg"
                >
                    {isUpdate ? 'Update Resume' : 'Upload Resume'}
                </button>
            )}

            {uploadedResume && (
                <div className="mt-4 p-4 bg-primary rounded-lg border border-tertiary/30 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <svg className="w-8 h-8 text-success-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <p className="text-text-primary font-medium">Resume Uploaded</p>
                            <p className="text-sm text-text-secondary">{uploadedResume.original_filename}</p>
                            {uploadedResume.category && (
                                <p className="text-sm text-tertiary font-semibold mt-1">
                                    Category: {uploadedResume.category}
                                </p>
                            )}
                            <p className="text-xs text-text-secondary">Last updated: {new Date(uploadedResume.updated_at || uploadedResume.created_at || '').toLocaleDateString()}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowPreview(true)}
                        className="px-3 py-1.5 text-sm border border-tertiary text-tertiary rounded hover:bg-tertiary hover:text-text-primary transition-colors"
                    >
                        Preview CV
                    </button>
                </div>
            )}

            {/* Resume Preview Modal */}
            {showPreview && uploadedResume && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-secondary rounded-lg shadow-xl w-full max-w-4xl h-[85vh] flex flex-col border border-tertiary relative">
                        <div className="flex justify-between items-center p-4 border-b border-tertiary/30">
                            <h3 className="text-xl font-bold text-text-primary">Resume Preview</h3>
                            <button
                                onClick={() => setShowPreview(false)}
                                className="text-text-secondary hover:text-text-primary text-2xl"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="flex-1 overflow-auto p-6 bg-white text-black font-mono whitespace-pre-wrap">
                            {uploadedResume.resume_text}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DragDrop;
