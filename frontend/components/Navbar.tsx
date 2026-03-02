'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useRef, useEffect } from 'react';
import NavbarItem from './NavbarItem';

const Navbar = () => {
    const { isAuthenticated, logout, user, theme, toggleTheme } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <nav className="bg-gradient-to-r from-navbar-start to-navbar-end w-full h-16 fixed top-0 z-50 text-text-primary shadow-lg">
            <div className="container max-w-6xl mx-auto px-6 h-full flex justify-between items-center">
                <div className='flex flex-row items-center gap-8 min-w-[120px]'>
                    <Link href="/" className="text-2xl font-bold text-text-primary hover:text-tertiary transition-colors whitespace-nowrap">
                        KubiCV
                    </Link>
                </div>

                <div className="flex items-center gap-6">
                    {isAuthenticated && (
                        <div>
                            {user && user.role === 'EMPLOYER' && (
                                <NavbarItem href="/employer/dashboard">
                                    Dashboard
                                </NavbarItem>
                            )}
                        </div>
                    )}
                    <NavbarItem href="/jobs">
                        Jobs
                    </NavbarItem>
                    <div>
                        {/* Settings Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <NavbarItem
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            >
                                Settings
                                <svg className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </NavbarItem>

                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-secondary rounded-lg shadow-xl py-2 text-text-primary border border-tertiary/20 animate-fadeIn z-50">
                                    <Link
                                        href="/profile"
                                        className="flex items-center gap-2 px-4 py-2 hover:bg-tertiary/10 transition-colors"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        My Profile
                                    </Link>

                                    <button
                                        onClick={() => toggleTheme()}
                                        className="flex w-full items-center gap-2 text-left px-4 py-2 hover:bg-tertiary/10 transition-colors text-text-primary"
                                    >
                                        {theme === 'dark' ? (
                                            <>
                                                <svg className="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                                </svg>
                                                Light Mode
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-4 h-4 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                                </svg>
                                                Dark Mode
                                            </>
                                        )}
                                    </button>

                                    <div className="border-t border-tertiary/20 my-1"></div>
                                    <button
                                        onClick={() => {
                                            setIsDropdownOpen(false);
                                            logout();
                                        }}
                                        className="flex w-full items-center gap-2 text-left px-4 py-2 text-error-text hover:bg-error-bg transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {!isAuthenticated && (
                        <Link
                            href="/login"
                            className="bg-tertiary hover:brightness-90 text-text-primary font-semibold py-1.5 px-4 rounded-lg transition-all shadow-sm"
                        >
                            Sign in
                        </Link>
                    )}
                </div>
            </div>
        </nav >
    );
};

export default Navbar;
