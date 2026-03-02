'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLoading } from '@/contexts/LoadingContext';

export default function Register() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'JOB_SEEKER'
    });
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const router = useRouter();
    const { setIsLoading } = useLoading();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setMessage('Passwords do not match');
            return;
        }
        setIsLoading(true);
        setMessage('');
        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role
                })
            });
            if (response.ok) {
                const data: { message: string } = await response.json();
                setIsSuccess(true);
                setMessage(data.message || 'Registration successful!');
                setTimeout(() => {
                    router.push('/login');
                }, 1500);
            } else {
                const errorData = await response.json();
                setMessage(errorData.message || 'Registration failed');
            }
        } catch (_error) {
            setMessage('An error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background text-text-primary py-12 px-4">
            <div className="bg-primary p-8 rounded-xl shadow-2xl w-full max-w-md border border-secondary">
                <h1 className="text-3xl font-bold mb-8 text-center">Register</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2 text-text-secondary">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-secondary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-tertiary transition-all"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-text-secondary">E-mail</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-secondary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-tertiary transition-all"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-text-secondary">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-secondary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-tertiary transition-all"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-text-secondary">Confirm Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-secondary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-tertiary transition-all"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-text-secondary">I am a...</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-secondary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-tertiary transition-all"
                        >
                            <option value="JOB_SEEKER">Job Seeker</option>
                            <option value="EMPLOYER">Employer</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-tertiary text-text-primary py-3 rounded-lg hover:bg-opacity-80 transition-all font-medium text-lg">
                        Register
                    </button>
                </form>
                {message && (
                    <p className={`mt-4 text-center py-2 rounded-lg border ${isSuccess ? 'text-success-text bg-success-bg border-success-border' : 'text-error-text bg-error-bg border-error-border'}`}>
                        {message}
                    </p>
                )}
                <p className="mt-6 text-center text-text-secondary">
                    Already have an account? <Link href="/login" className="text-tertiary hover:underline font-medium">Log In</Link>
                </p>
            </div>
        </div>
    );
}