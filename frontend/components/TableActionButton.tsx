import { ReactNode } from 'react';

interface TableActionButtonProps {
    onClick: (e: React.MouseEvent) => void;
    icon: ReactNode;
    label: string;
    className?: string;
    variant?: 'default' | 'danger' | 'success';
}

const TableActionButton = ({ onClick, icon, label, className = '', variant = 'default' }: TableActionButtonProps) => {
    const baseStyles = "group relative p-2 rounded-lg transition-all duration-200 hover:bg-white/10 focus:outline-none";

    let colorClass = "text-text-primary hover:text-tertiary";
    if (variant === 'danger') colorClass = "text-error-text hover:text-red-400";
    if (variant === 'success') colorClass = "text-success-text hover:text-green-400";

    return (
        <button
            onClick={onClick}
            className={`${baseStyles} ${colorClass} ${className}`}
            aria-label={label}
        >
            {icon}

            {/* Tooltip */}
            <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                {label}
                <svg className="absolute text-gray-900 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255">
                    <polygon className="fill-current" points="0,0 127.5,127.5 255,0" />
                </svg>
            </span>
        </button>
    );
};

export default TableActionButton;
