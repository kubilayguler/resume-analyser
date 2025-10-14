'use client';

import { useState, useCallback, useEffect } from 'react';
import { useLoading } from '@/contexts/LoadingContext';
import { useAuth } from '@/contexts/AuthContext';
import { uploadResume, getResumeByJob } from '@/lib/api';
import { Resume } from '@/types/resume';

interface DragDropProps {
    jobId: number;
}

const DragDrop = ({ jobId }: DragDropProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [uploadedResume, setUploadedResume] = useState<Resume | null>(null);
    const [isUpdate, setIsUpdate] = useState<boolean>(false);
    const { setIsLoading } = useLoading();
    const { token } = useAuth();

    // Fetch existing resume on component mount
    useEffect(() => {
        const fetchExistingResume = async () => {
            if (!token) return;

            try {
                const result = await getResumeByJob(jobId, token);
                setUploadedResume(result.resume);
                setIsUpdate(true);
                console.log('Existing resume found:', result.resume);
            } catch (err) {
                // No existing resume, this is fine
                console.log('No existing resume found for this job');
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
            formData.append('job_id', jobId.toString());

            const result = await uploadResume(formData, token);

            const successMessage = isUpdate
                ? 'Resume updated successfully!'
                : 'Application submitted successfully!';

            setSuccess(successMessage);
            setUploadedResume(result.resume);
            setIsUpdate(true);
            setFile(null);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to submit application. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full">
            {/* Info banner for existing resume */}
            {uploadedResume && !file && !success && (
                <div className="mb-4 bg-blue-900 bg-opacity-20 border border-blue-500 text-blue-400 px-4 py-3 rounded-lg flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p>
                        You have already submitted a resume for this job. Upload a new file to update it.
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
            {error && <p className="mt-3 text-red-400 bg-red-900 bg-opacity-20 py-2 px-4 rounded-lg text-center">{error}</p>}
            {success && <p className="mt-3 text-green-400 bg-green-900 bg-opacity-20 py-2 px-4 rounded-lg text-center">{success}</p>}
            {file && !success && (
                <button
                    onClick={handleSubmit}
                    className="mt-6 w-full bg-tertiary text-text-primary py-3 rounded-lg hover:bg-opacity-80 transition-all font-semibold text-lg"
                >
                    {isUpdate ? 'Update Resume' : 'Submit Application'}
                </button>
            )}
        </div>
    );
};

export default DragDrop;
