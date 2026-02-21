'use client';
import Link from 'next/link';

const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 shadow-btn hover:shadow-elevated active:bg-primary-800',
    secondary: 'bg-white text-surface-700 border border-surface-200 hover:bg-surface-50 hover:border-surface-300 shadow-btn',
    outline: 'bg-transparent text-primary-600 border border-primary-300 hover:bg-primary-50 hover:border-primary-400',
    ghost: 'bg-transparent text-surface-600 hover:bg-surface-100 hover:text-surface-900',
    danger: 'bg-danger text-white hover:bg-red-600 shadow-btn',
    success: 'bg-success text-white hover:bg-emerald-600 shadow-btn',
};

const sizes = {
    sm: 'px-3 py-1.5 text-body-sm rounded-md gap-1.5',
    md: 'px-4 py-2 text-body-sm rounded-lg gap-2',
    lg: 'px-6 py-3 text-body rounded-lg gap-2',
};

export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    href,
    className = '',
    disabled = false,
    loading = false,
    icon,
    ...props
}) {
    const baseClasses = 'inline-flex items-center justify-center font-medium transition-base focus-ring cursor-pointer select-none';
    const variantClasses = variants[variant] || variants.primary;
    const sizeClasses = sizes[size] || sizes.md;
    const disabledClasses = disabled || loading ? 'opacity-50 cursor-not-allowed pointer-events-none' : '';

    const classes = `${baseClasses} ${variantClasses} ${sizeClasses} ${disabledClasses} ${className}`.trim();

    if (href) {
        return (
            <Link href={href} className={classes} {...props}>
                {icon && <span className="shrink-0">{icon}</span>}
                {loading ? <Spinner size="sm" /> : children}
            </Link>
        );
    }

    return (
        <button className={classes} disabled={disabled || loading} {...props}>
            {icon && <span className="shrink-0">{icon}</span>}
            {loading ? <Spinner size="sm" /> : children}
        </button>
    );
}

function Spinner({ size = 'sm' }) {
    const s = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
    return (
        <svg className={`${s} animate-spin`} fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
    );
}
