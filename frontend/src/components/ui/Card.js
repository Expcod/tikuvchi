export default function Card({
    children,
    className = '',
    hover = false,
    padding = 'p-5',
    ...props
}) {
    const hoverClasses = hover
        ? 'hover:-translate-y-1 hover:shadow-elevated cursor-pointer'
        : '';

    return (
        <div
            className={`bg-white rounded-xl border border-surface-200 shadow-card transition-base ${padding} ${hoverClasses} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

export function CardHeader({ children, className = '' }) {
    return <div className={`mb-4 ${className}`}>{children}</div>;
}

export function CardBody({ children, className = '' }) {
    return <div className={className}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
    return <div className={`mt-4 pt-4 border-t border-surface-100 ${className}`}>{children}</div>;
}
