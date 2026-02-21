'use client';
import { forwardRef } from 'react';

const inputBase = `w-full px-3.5 py-2.5 bg-white border border-surface-200 rounded-lg text-body text-surface-900
    placeholder:text-surface-400 transition-base
    focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
    hover:border-surface-300 disabled:bg-surface-50 disabled:text-surface-400 disabled:cursor-not-allowed`;

export const FormInput = forwardRef(function FormInput({ label, error, hint, id, className = '', ...props }, ref) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            {label && <label htmlFor={id} className="block text-body-sm font-medium text-surface-700">{label}</label>}
            <input ref={ref} id={id} className={`${inputBase} ${error ? 'border-danger focus:ring-danger' : ''}`} {...props} />
            {hint && !error && <p className="text-caption text-surface-400">{hint}</p>}
            {error && <p className="text-caption text-danger">{error}</p>}
        </div>
    );
});

export function FormSelect({ label, error, id, children, className = '', ...props }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            {label && <label htmlFor={id} className="block text-body-sm font-medium text-surface-700">{label}</label>}
            <select id={id} className={`${inputBase} cursor-pointer ${error ? 'border-danger focus:ring-danger' : ''}`} {...props}>
                {children}
            </select>
            {error && <p className="text-caption text-danger">{error}</p>}
        </div>
    );
}

export function FormTextarea({ label, error, id, className = '', rows = 4, ...props }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            {label && <label htmlFor={id} className="block text-body-sm font-medium text-surface-700">{label}</label>}
            <textarea id={id} rows={rows} className={`${inputBase} resize-vertical ${error ? 'border-danger focus:ring-danger' : ''}`} {...props} />
            {error && <p className="text-caption text-danger">{error}</p>}
        </div>
    );
}

export function FormCheckbox({ label, id, className = '', ...props }) {
    return (
        <label htmlFor={id} className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${className}`}>
            <input
                type="checkbox"
                id={id}
                className="w-4 h-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500 focus:ring-2 cursor-pointer"
                {...props}
            />
            <span className="text-body-sm text-surface-700">{label}</span>
        </label>
    );
}
