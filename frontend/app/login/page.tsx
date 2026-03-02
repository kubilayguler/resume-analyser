'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useLoading } from '@/contexts/LoadingContext';

export default function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [message, setMessage] = useState('');
    const { login } = useAuth();
    const { setIsLoading } = useLoading();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage('');
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (response.ok) {
                const data: {
                    access_token: string;
                    user: { id: number; username: string; email: string; };
                    message?: string;
                } = await response.json();
                login(data.access_token, data.user);
            } else {
                const errorData = await response.json();
                setMessage(errorData.message || 'Login failed');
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
                <h1 className="text-3xl font-bold mb-8 text-center">Sign in</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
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
                    <button type="submit" className="w-full bg-tertiary text-text-primary py-3 rounded-lg hover:bg-opacity-80 transition-all font-medium text-lg">
                        Login
                    </button>
                </form>
                {message && <p className="mt-4 text-center text-error-text bg-error-bg border border-error-border py-2 rounded-lg">{message}</p>}
                <p className="mt-6 text-center text-text-secondary">
                    Don&apos;t have an account? <Link href="/register" className="text-tertiary hover:underline font-medium">Register</Link>
                </p>
            </div>
        </div>
    );
}