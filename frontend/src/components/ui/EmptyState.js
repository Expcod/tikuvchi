import Button from './Button';

export default function EmptyState({
    icon = '📭',
    title,
    description,
    action,
    actionHref,
    onAction,
    className = '',
}) {
    return (
        <div className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}>
            <div className="text-5xl mb-4">{icon}</div>
            {title && <h3 className="text-h3 text-surface-800 mb-2">{title}</h3>}
            {description && <p className="text-body text-surface-500 max-w-md mb-6">{description}</p>}
            {action && (
                <Button
                    variant="primary"
                    href={actionHref}
                    onClick={onAction}
                >
                    {action}
                </Button>
            )}
        </div>
    );
}
