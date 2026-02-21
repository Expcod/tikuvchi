const avatarSizes = {
    sm: 'w-8 h-8 text-caption',
    md: 'w-10 h-10 text-body-sm',
    lg: 'w-14 h-14 text-h3',
    xl: 'w-20 h-20 text-h1',
};

const avatarColors = [
    'bg-primary-100 text-primary-700',
    'bg-accent-100 text-accent-600',
    'bg-emerald-100 text-emerald-700',
    'bg-amber-100 text-amber-700',
    'bg-rose-100 text-rose-700',
    'bg-violet-100 text-violet-700',
];

function getColorIndex(name) {
    if (!name) return 0;
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return Math.abs(hash) % avatarColors.length;
}

export default function Avatar({ name, src, size = 'md', className = '' }) {
    const sizeClass = avatarSizes[size] || avatarSizes.md;
    const colorClass = avatarColors[getColorIndex(name)];
    const initial = name?.charAt(0)?.toUpperCase() || '?';

    if (src) {
        return (
            <div className={`${sizeClass} rounded-full overflow-hidden shrink-0 ${className}`}>
                <img src={src} alt={name || 'Avatar'} className="w-full h-full object-cover" />
            </div>
        );
    }

    return (
        <div className={`${sizeClass} ${colorClass} rounded-full flex items-center justify-center font-semibold shrink-0 ${className}`}>
            {initial}
        </div>
    );
}
