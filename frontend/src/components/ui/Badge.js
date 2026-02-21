const badgeVariants = {
    default: 'bg-surface-100 text-surface-700',
    primary: 'bg-primary-50 text-primary-700',
    success: 'bg-emerald-50 text-emerald-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
    info: 'bg-blue-50 text-blue-700',
};

export function Badge({ children, variant = 'default', className = '' }) {
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-medium ${badgeVariants[variant] || badgeVariants.default} ${className}`}>
            {children}
        </span>
    );
}

const tagVariants = {
    default: 'bg-surface-100 text-surface-600 border-surface-200',
    primary: 'bg-primary-50 text-primary-600 border-primary-200',
    accent: 'bg-accent-50 text-accent-600 border-accent-200',
};

export function Tag({ children, variant = 'default', onRemove, className = '' }) {
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-caption font-medium border ${tagVariants[variant] || tagVariants.default} ${className}`}>
            {children}
            {onRemove && (
                <button onClick={onRemove} className="ml-0.5 hover:text-danger transition-base">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            )}
        </span>
    );
}
