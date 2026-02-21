'use client';
import Link from 'next/link';
import { useLang } from '@/lib/language';

export default function Footer() {
    const { t } = useLang();

    return (
        <footer className="bg-white border-t border-surface-200 mt-auto">
            <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="md:col-span-2">
                        <Link href="/" className="text-h3 font-bold text-primary-600 flex items-center gap-2">
                            <span>✂️</span>
                            <span>Tikuvchi</span>
                        </Link>
                        <p className="mt-3 text-body-sm text-surface-500 max-w-sm">
                            Marketplace connecting customers with skilled tailors in Uzbekistan.
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="text-body-sm font-semibold text-surface-900 mb-3">Platform</h4>
                        <ul className="space-y-2">
                            <li><Link href="/tailors" className="text-body-sm text-surface-500 hover:text-primary-600 transition-base">{t('nav_browse')}</Link></li>
                            <li><Link href="/register" className="text-body-sm text-surface-500 hover:text-primary-600 transition-base">{t('nav_signup')}</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-body-sm font-semibold text-surface-900 mb-3">Account</h4>
                        <ul className="space-y-2">
                            <li><Link href="/login" className="text-body-sm text-surface-500 hover:text-primary-600 transition-base">{t('nav_login')}</Link></li>
                            <li><Link href="/dashboard" className="text-body-sm text-surface-500 hover:text-primary-600 transition-base">{t('nav_dashboard')}</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 pt-6 border-t border-surface-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-caption text-surface-400">{t('footer_text')}</p>
                </div>
            </div>
        </footer>
    );
}
