'use client';
import { AuthProvider } from '@/contexts/AuthContext';
import { LoadingProvider } from '@/contexts/LoadingContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import Navbar from '@/components/Navbar';
import { Inter } from 'next/font/google';
import "./globals.css";

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-background`}>

        <AuthProvider>
          <LoadingProvider>
            <LoadingSpinner />
            <Navbar />
            <main className="pt-16 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</main>
          </LoadingProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
