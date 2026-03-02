'use client';

import { createContext, useState, useEffect, ReactNode, useContext, useMemo } from 'react';
import { useRouter } from 'next/navigation';

type Theme = 'light' | 'dark';

interface User {
    id: number;
    username: string;
    email: string;
    role: string;
}

interface AuthContextType {
    token: string | null;
    user: User | null;
    login: (token: string, user: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
    isLoading: boolean;
    theme: Theme;
    toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// JWT token'ın geçerlilik süresi check et
const isTokenExpired = (token: string): boolean => {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) return true;

        const payload = JSON.parse(atob(parts[1]));
        const expiryTime = payload.exp * 1000; // Convert to milliseconds
        return Date.now() >= expiryTime;
    } catch (error) {
        console.error('Error checking token expiration:', error);
        return true; // If we can't parse, assume expired
    }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [token, setToken] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [theme, setTheme] = useState<Theme>('dark');
    const router = useRouter();

    useEffect(() => {
        const initializeAuth = () => {
            const storedToken = localStorage.getItem('token');
            if (storedToken) {
                // Check if token is expired
                if (isTokenExpired(storedToken)) {
                    console.log('Token expired on app load, logging out...');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    setToken(null);
                    setUser(null);
                    // Only redirect if we are on a protected route? 
                    // For now, let the components handle redirection based on auth state
                } else {
                    setToken(storedToken);
                }
            }
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser) as User;
                    setUser(parsedUser);
                } catch (error) {
                    console.error('Failed to parse stored user', error);
                    localStorage.removeItem('user');
                }
            }

            const storedTheme = localStorage.getItem('theme') as Theme;
            if (storedTheme) {
                setTheme(storedTheme);
            }

            setIsLoading(false);
        };

        initializeAuth();
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    // Token expiration check interval
    useEffect(() => {
        if (!token) return;

        const checkTokenExpiration = () => {
            if (isTokenExpired(token)) {
                console.log('Token expired, logging out...');
                logout();
            }
        };

        // Check every minute
        const interval = setInterval(checkTokenExpiration, 60000);

        return () => clearInterval(interval);
    }, [token]);

    const login = (newToken: string, newUser: User) => {
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
        // Delay navigation to allow state update to propagate
        setTimeout(() => {
            if (newUser.role === 'EMPLOYER') {
                router.push('/employer/dashboard');
            } else {
                router.push('/jobs');
            }
        }, 100);
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    const isAuthenticated = useMemo(() => !!token && !isTokenExpired(token || ''), [token]);

    return (
        <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated, isLoading, theme, toggleTheme }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};