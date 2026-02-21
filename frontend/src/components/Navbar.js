'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/language';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { t, lang, toggleLang } = useLang();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-surface-200/60">
            <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 text-h3 font-bold text-primary-600 hover:text-primary-700 transition-base">
                        <span>✂️</span>
                        <span>Tikuvchi</span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-2">
                        <Link href="/tailors" className="px-3 py-2 rounded-lg text-body-sm font-medium text-surface-600 hover:text-surface-900 hover:bg-surface-100 transition-base">
                            {t('nav_browse')}
                        </Link>

                        {user ? (
                            <>
                                {user.role === 'tailor' && (
                                    <Link href="/dashboard" className="px-3 py-2 rounded-lg text-body-sm font-medium text-surface-600 hover:text-surface-900 hover:bg-surface-100 transition-base">
                                        {t('nav_dashboard')}
                                    </Link>
                                )}
                                {user.role === 'customer' && (
                                    <Link href="/my-requests" className="px-3 py-2 rounded-lg text-body-sm font-medium text-surface-600 hover:text-surface-900 hover:bg-surface-100 transition-base">
                                        {t('dash_tab_requests')}
                                    </Link>
                                )}
                                <div className="flex items-center gap-3 ml-2 pl-3 border-l border-surface-200">
                                    <div className="flex items-center gap-2">
                                        <Avatar name={user.full_name} size="sm" />
                                        <span className="text-body-sm font-medium text-surface-700">{user.full_name}</span>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={logout}>
                                        {t('nav_logout')}
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-2 ml-2 pl-3 border-l border-surface-200">
                                <Button variant="ghost" size="sm" href="/login">
                                    {t('nav_login')}
                                </Button>
                                <Button variant="primary" size="sm" href="/register">
                                    {t('nav_signup')}
                                </Button>
                            </div>
                        )}

                        <button
                            onClick={toggleLang}
                            className="ml-1 h-8 px-2.5 rounded-full flex items-center justify-center text-xs font-semibold tracking-wide text-surface-500 hover:text-surface-700 hover:bg-surface-100 border border-surface-200 transition-base"
                            title={lang === 'uz' ? 'Switch to English' : "O'zbekchaga o'tish"}
                        >
                            {lang === 'uz' ? 'ENG' : '🇺🇿 UZ'}
                        </button>
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="md:hidden p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100 transition-base"
                    >
                        {menuOpen ? (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="md:hidden bg-white border-t border-surface-100 animate-fade-in">
                    <div className="px-4 py-3 space-y-1">
                        <Link href="/tailors" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-body-sm font-medium text-surface-600 hover:bg-surface-50">
                            {t('nav_browse')}
                        </Link>
                        {user ? (
                            <>
                                {user.role === 'tailor' && (
                                    <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-body-sm font-medium text-surface-600 hover:bg-surface-50">
                                        {t('nav_dashboard')}
                                    </Link>
                                )}
                                {user.role === 'customer' && (
                                    <Link href="/my-requests" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-body-sm font-medium text-surface-600 hover:bg-surface-50">
                                        {t('dash_tab_requests')}
                                    </Link>
                                )}
                                <div className="flex items-center gap-2 px-3 py-2.5">
                                    <Avatar name={user.full_name} size="sm" />
                                    <span className="text-body-sm text-surface-700">{user.full_name}</span>
                                </div>
                                <button onClick={() => { logout(); setMenuOpen(false); }} className="block w-full text-left px-3 py-2.5 rounded-lg text-body-sm font-medium text-danger hover:bg-red-50">
                                    {t('nav_logout')}
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-body-sm font-medium text-surface-600 hover:bg-surface-50">
                                    {t('nav_login')}
                                </Link>
                                <Link href="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-body-sm font-medium text-primary-600 hover:bg-primary-50">
                                    {t('nav_signup')}
                                </Link>
                            </>
                        )}
                        <button
                            onClick={() => { toggleLang(); setMenuOpen(false); }}
                            className="flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-lg text-body-sm text-surface-500 hover:bg-surface-50"
                        >
                            {lang === 'uz' ? 'ENG — English' : "🇺🇿 O'zbekcha"}
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
}
