'use client';
import { useState } from 'react';

export default function ImageGallery({ images = [], alt = 'Gallery image' }) {
    const [activeIndex, setActiveIndex] = useState(0);

    if (!images.length) {
        return (
            <div className="aspect-[4/3] bg-surface-100 rounded-xl flex items-center justify-center text-surface-400">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </div>
        );
    }

    const mainImage = images[activeIndex]?.image || images[activeIndex];

    return (
        <div className="space-y-3">
            {/* Main image */}
            <div className="aspect-[4/3] bg-surface-100 rounded-xl overflow-hidden">
                <img
                    src={mainImage}
                    alt={`${alt} ${activeIndex + 1}`}
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {images.map((img, i) => {
                        const src = img?.image || img;
                        return (
                            <button
                                key={i}
                                onClick={() => setActiveIndex(i)}
                                className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-base
                                    ${i === activeIndex ? 'border-primary-500 ring-2 ring-primary-200' : 'border-transparent hover:border-surface-300'}`}
                            >
                                <img src={src} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
