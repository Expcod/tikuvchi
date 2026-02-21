'use client';

export default function CategoryTabs({ tabs, activeTab, onChange, className = '' }) {
    return (
        <div className={`flex gap-1 overflow-x-auto pb-1 scrollbar-hide ${className}`}>
            {tabs.map(tab => (
                <button
                    key={tab.value}
                    onClick={() => onChange(tab.value)}
                    className={`px-4 py-2 rounded-lg text-body-sm font-medium whitespace-nowrap transition-base
                        ${activeTab === tab.value
                            ? 'bg-primary-600 text-white shadow-btn'
                            : 'text-surface-500 hover:text-surface-700 hover:bg-surface-100'
                        }`}
                >
                    {tab.icon && <span className="mr-1.5">{tab.icon}</span>}
                    {tab.label}
                    {tab.count !== undefined && (
                        <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-caption
                            ${activeTab === tab.value ? 'bg-white/20' : 'bg-surface-100'}`}>
                            {tab.count}
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
}
