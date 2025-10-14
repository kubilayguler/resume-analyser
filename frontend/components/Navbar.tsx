'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';

const Navbar = () => {
    const { isAuthenticated, logout, user } = useAuth();

    return (
        <nav className="bg-gradient-to-r from-blue-900 to-navbar  w-full h-16 fixed top-0 z-50 text-text-primary items-center flex shadow-lg">
            <div className="container max-w-6xl mx-auto px-6 flex justify-between items-center">
                <div className='flex flex-row items-center gap-8'>
                    <Link href="/" >
                        <Image src="/logo.png" alt="Logo" width={128} height={128} />
                    </Link>
                </div>


                <div>
                    {isAuthenticated ? (
                        <div className="flex items-center gap-4">
                            {user && (
                                <span className="text-sm text-text-secondary">Hi, <span className="font-semibold text-text-primary">{user.username}</span></span>
                            )}
                            <Link href="/profile" className="text-text-primary hover:text-tertiary transition-colors">
                                Profile
                            </Link>
                            <button
                                onClick={logout}
                                className="bg-red-600 hover:bg-red-700 text-text-primary font-medium py-2 px-4 rounded-lg transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="bg-white hover:bg-neutral-300 hover:bg-opacity-80 text-gray-900 font-medium py-2 px-4 rounded-lg transition-all"
                        >
                            Sign in
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
