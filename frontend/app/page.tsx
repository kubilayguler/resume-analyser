import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-text-primary text-center px-4">
      <h1 className="text-5xl md:text-6xl font-bold mb-6">Shape Your Career</h1>
      <p className="text-lg md:text-xl text-text-secondary mb-10 max-w-2xl px-4">
        Find the most suitable job postings for you, apply and get one step closer to your dream career. Discover the one that suits you best among thousands of listings.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/login" className="bg-tertiary hover:bg-blue-600 text-text-primary px-8 py-3 rounded-lg hover:bg-opacity-80 transition-all text-lg font-semibold">
          Get Started
        </Link>
        <Link href="/jobs" className="bg-transparent border-2 border-tertiary text-tertiary px-8 py-3 rounded-lg hover:bg-blue-600 hover:border-blue-600 hover:text-text-primary transition-all text-lg font-semibold">
          View Listings
        </Link>
      </div>
    </div>
  );
}
