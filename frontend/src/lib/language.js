'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import translations from './translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState('uz');

    useEffect(() => {
        const saved = localStorage.getItem('tikuvchi_lang');
        if (saved && (saved === 'uz' || saved === 'en')) {
            setLang(saved);
        }
    }, []);

    const toggleLang = () => {
        const next = lang === 'uz' ? 'en' : 'uz';
        setLang(next);
        localStorage.setItem('tikuvchi_lang', next);
    };

    const t = (key) => translations[lang]?.[key] || translations['en']?.[key] || key;

    return (
        <LanguageContext.Provider value={{ lang, toggleLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLang() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error('useLang must be used within LanguageProvider');
    return ctx;
}
