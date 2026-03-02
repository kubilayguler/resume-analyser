import Link from 'next/link';
import { ReactNode } from 'react';

interface NavbarItemProps {
    href?: string;
    onClick?: () => void;
    children: ReactNode;
    className?: string;
}

const NavbarItem = ({ href, onClick, children, className = '' }: NavbarItemProps) => {
    const baseStyles = "flex items-center gap-0.5 text-text-primary hover:text-tertiary transition-colors font-medium focus:outline-none py-1 px-2 rounded-lg hover:bg-white/10 cursor-pointer";

    if (href) {
        return (
            <Link href={href} className={`${baseStyles} ${className}`}>
                {children}
            </Link>
        );
    }

    return (
        <button onClick={onClick} className={`${baseStyles} ${className}`}>
            {children}
        </button>
    );
};

export default NavbarItem;
