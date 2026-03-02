'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLoading } from '@/contexts/LoadingContext';
import { useRouter } from 'next/navigation';
import DragDrop from '@/components/DragDrop';

export default function ProfilePage() {
    const { user, token, isAuthenticated, isLoading: authLoading } = useAuth();
    const { setIsLoading } = useLoading();
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [formData, setFormData] = useState({
        title: '',
        bio: '',
        location: '',
        phone: '',
        linkedin_url: '',
        is_open_to_work: false
    });
    const [hasChanges, setHasChanges] = useState(false);
    const [activeField, setActiveField] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading) return;

        if (!isAuthenticated) {
            router.push('/login');
            return;
        }
        if (token) {
            fetchProfile();
        }
    }, [isAuthenticated, token, authLoading]);

    // Warn user before leaving if there are unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (hasChanges) {
                e.preventDefault();
                e.returnValue = '';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [hasChanges]);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/profile', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
                setFormData({
                    title: data.title || '',
                    bio: data.bio || '',
                    location: data.location || '',
                    phone: data.phone || '',
                    linkedin_url: data.linkedin_url || '',
                    is_open_to_work: data.is_open_to_work || false
                });
                setHasChanges(false);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setHasChanges(true);
    };

    const handleUpdate = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                const data = await res.json();
                setProfile(data.user);
                setHasChanges(false);
                setActiveField(null);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const EditIcon = ({ field }: { field: string }) => (
        <button
            onClick={() => setActiveField(activeField === field ? null : field)}
            className="ml-2 text-tertiary hover:text-text-primary transition-colors"
        >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
            </svg>
        </button>
    );

    if (!profile) return null;

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-primary border border-secondary rounded-xl p-6 shadow-lg mb-6">
                    <div className="flex justify-between items-start mb-8 border-b border-secondary pb-6">
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-text-primary mb-2">{profile.username}</h1>
                            <div className="flex items-center mb-1">
                                {activeField === 'title' ? (
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => handleInputChange('title', e.target.value)}
                                        className="bg-background border border-tertiary rounded px-2 py-1 text-text-primary w-full max-w-xs"
                                        placeholder="Add a title"
                                        autoFocus
                                    />
                                ) : (
                                    <p className="text-text-secondary text-lg">{formData.title || 'No title set'}</p>
                                )}
                                <EditIcon field="title" />
                            </div>
                            <div className="flex items-center">
                                {activeField === 'location' ? (
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => handleInputChange('location', e.target.value)}
                                        className="bg-background border border-tertiary rounded px-2 py-1 text-text-primary w-full max-w-xs"
                                        placeholder="Add location"
                                        autoFocus
                                    />
                                ) : (
                                    <p className="text-text-secondary text-sm">{formData.location || 'No location set'}</p>
                                )}
                                <EditIcon field="location" />
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <div className="flex items-center gap-2 bg-secondary/30 px-3 py-1.5 rounded-lg border border-secondary">
                                <input
                                    type="checkbox"
                                    id="openToWork"
                                    checked={formData.is_open_to_work}
                                    onChange={(e) => handleInputChange('is_open_to_work', e.target.checked)}
                                    className="w-4 h-4 accent-tertiary cursor-pointer"
                                />
                                <label htmlFor="openToWork" className="text-sm text-text-primary cursor-pointer select-none">
                                    Open to Work
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <div className="flex items-center mb-2">
                                <h3 className="text-lg font-semibold text-text-primary">About</h3>
                                <EditIcon field="bio" />
                            </div>
                            {activeField === 'bio' ? (
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) => handleInputChange('bio', e.target.value)}
                                    className="w-full px-4 py-2 bg-background border border-tertiary rounded-lg text-text-primary h-32 focus:outline-none focus:ring-1 focus:ring-tertiary"
                                    placeholder="Tell us about yourself..."
                                    autoFocus
                                />
                            ) : (
                                <p className="text-text-secondary whitespace-pre-wrap">{formData.bio || 'No bio provided.'}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-secondary">
                            <div>
                                <h3 className="text-sm font-semibold text-text-secondary mb-2">Contact Information</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between group">
                                        <div>
                                            <span className="text-xs text-text-secondary block">Email</span>
                                            <span className="text-text-primary">{profile.email}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between group">
                                        <div className="flex-1">
                                            <span className="text-xs text-text-secondary block">Phone</span>
                                            {activeField === 'phone' ? (
                                                <input
                                                    type="text"
                                                    value={formData.phone}
                                                    onChange={(e) => handleInputChange('phone', e.target.value)}
                                                    className="w-full bg-background border border-tertiary rounded px-2 py-1 text-text-primary text-sm mt-1"
                                                    placeholder="Add phone number"
                                                    autoFocus
                                                />
                                            ) : (
                                                <span className="text-text-primary">{formData.phone || 'Not set'}</span>
                                            )}
                                        </div>
                                        <EditIcon field="phone" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-text-secondary mb-2">Social Links</h3>
                                <div className="flex items-center justify-between group">
                                    <div className="flex-1">
                                        <span className="text-xs text-text-secondary block">LinkedIn</span>
                                        {activeField === 'linkedin_url' ? (
                                            <input
                                                type="text"
                                                value={formData.linkedin_url}
                                                onChange={(e) => handleInputChange('linkedin_url', e.target.value)}
                                                className="w-full bg-background border border-tertiary rounded px-2 py-1 text-text-primary text-sm mt-1"
                                                placeholder="Add LinkedIn URL"
                                                autoFocus
                                            />
                                        ) : (
                                            formData.linkedin_url ? (
                                                <a href={formData.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-info-text hover:underline truncate block">
                                                    {formData.linkedin_url}
                                                </a>
                                            ) : (
                                                <span className="text-text-secondary">Not set</span>
                                            )
                                        )}
                                    </div>
                                    <EditIcon field="linkedin_url" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {hasChanges && (
                        <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
                            <div className="bg-secondary border border-tertiary rounded-lg shadow-2xl p-4 flex items-center gap-4">
                                <span className="text-text-primary font-medium">You have unsaved changes</span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            setFormData({
                                                title: profile.title || '',
                                                bio: profile.bio || '',
                                                location: profile.location || '',
                                                phone: profile.phone || '',
                                                linkedin_url: profile.linkedin_url || '',
                                                is_open_to_work: profile.is_open_to_work || false
                                            });
                                            setHasChanges(false);
                                            setActiveField(null);
                                        }}
                                        className="px-4 py-2 rounded-lg text-text-secondary hover:bg-primary transition-colors"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        onClick={handleUpdate}
                                        className="px-4 py-2 bg-tertiary text-text-primary rounded-lg hover:bg-opacity-80 transition-colors font-medium shadow-lg shadow-tertiary/20"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="bg-primary border border-secondary rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-bold text-text-primary mb-4">General Resume</h2>
                    <p className="text-text-secondary mb-6">Upload your general resume here. This will be visible to employers if you are "Open to Work".</p>
                    <DragDrop isProfileMode={true} />
                </div>
            </div>
        </div>
    );
}
