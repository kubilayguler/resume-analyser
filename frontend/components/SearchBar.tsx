import { useState } from 'react';

interface SearchBarProps {
    onSearch: (filters: any) => void;
}

const SearchBar = ({ onSearch }: SearchBarProps) => {
    const [keyword, setKeyword] = useState('');
    const [location, setLocation] = useState('');
    const [isRemote, setIsRemote] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch({ keyword, location, is_remote: isRemote });
    };

    return (
        <form onSubmit={handleSubmit} className="bg-primary p-4 rounded-xl shadow-lg border border-secondary mb-8">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-tertiary rounded-lg leading-5 bg-background text-text-primary placeholder-text-secondary focus:outline-none focus:ring-1 focus:ring-tertiary sm:text-sm"
                            placeholder="Search jobs by title, company, or keywords..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex-1">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-tertiary rounded-lg leading-5 bg-background text-text-primary placeholder-text-secondary focus:outline-none focus:ring-1 focus:ring-tertiary sm:text-sm"
                            placeholder="City, state, or zip code"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex items-center">
                    <label className="inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            className="form-checkbox h-5 w-5 text-tertiary rounded border-gray-300 focus:ring-tertiary bg-background"
                            checked={isRemote}
                            onChange={(e) => setIsRemote(e.target.checked)}
                        />
                        <span className="ml-2 text-text-primary">Remote Only</span>
                    </label>
                </div>
                <button
                    type="submit"
                    className="bg-tertiary text-text-primary px-6 py-2 rounded-lg hover:bg-opacity-80 transition-colors font-medium shadow-lg shadow-tertiary/20"
                >
                    Search
                </button>
            </div>
        </form>
    );
};

export default SearchBar;
