'use client';

export default function Pagination({ currentPage, totalPages, onPageChange, className = '' }) {
    if (totalPages <= 1) return null;

    const getPages = () => {
        const pages = [];
        const delta = 2;
        const left = Math.max(2, currentPage - delta);
        const right = Math.min(totalPages - 1, currentPage + delta);

        pages.push(1);
        if (left > 2) pages.push('...');
        for (let i = left; i <= right; i++) pages.push(i);
        if (right < totalPages - 1) pages.push('...');
        if (totalPages > 1) pages.push(totalPages);

        return pages;
    };

    const btnBase = 'w-9 h-9 flex items-center justify-center rounded-lg text-body-sm font-medium transition-base';

    return (
        <div className={`flex items-center justify-center gap-1.5 ${className}`}>
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`${btnBase} text-surface-500 hover:bg-surface-100 disabled:opacity-40 disabled:cursor-not-allowed`}
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
            </button>

            {getPages().map((page, i) => (
                page === '...' ? (
                    <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-surface-400 text-body-sm">
                        ···
                    </span>
                ) : (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={`${btnBase} ${page === currentPage
                            ? 'bg-primary-600 text-white shadow-btn'
                            : 'text-surface-600 hover:bg-surface-100'
                            }`}
                    >
                        {page}
                    </button>
                )
            ))}

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`${btnBase} text-surface-500 hover:bg-surface-100 disabled:opacity-40 disabled:cursor-not-allowed`}
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </button>
        </div>
    );
}
