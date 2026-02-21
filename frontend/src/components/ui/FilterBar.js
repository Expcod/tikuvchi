'use client';

export default function FilterBar({ children, className = '' }) {
    return (
        <div className={`sticky top-16 z-40 bg-white/80 backdrop-blur-md border-b border-surface-200 py-3 ${className}`}>
            <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center gap-3">
                    {children}
                </div>
            </div>
        </div>
    );
}

export function FilterSelect({ value, onChange, options = [], placeholder, className = '' }) {
    return (
        <select
            value={value}
            onChange={onChange}
            className={`px-3 py-2 bg-white border border-surface-200 rounded-lg text-body-sm text-surface-700 
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                hover:border-surface-300 transition-base cursor-pointer min-w-[160px] ${className}`}
        >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
        </select>
    );
}
