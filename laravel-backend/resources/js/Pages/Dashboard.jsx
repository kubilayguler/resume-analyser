import { Head } from '@inertiajs/react';

export default function Dashboard({ auth }) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-indigo-600 mb-2">
                        ResumeAnalyser
                    </h1>
                    <p className="text-gray-500">
                        Laravel {'{'}12{'}'} + Inertia.js + React — çalışıyor ✅
                    </p>
                    {auth?.user && (
                        <p className="mt-4 text-sm text-gray-700">
                            Hoşgeldin, <strong>{auth.user.username}</strong> ({auth.user.role})
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}
