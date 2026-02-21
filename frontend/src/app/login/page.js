'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Button from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormInput';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/language';

export default function LoginPage() {
    const { t } = useLang();
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = await login(phone, password);
            router.push(user.role === 'tailor' ? '/dashboard' : '/tailors');
        } catch (err) {
            setError(t('login_error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-12 bg-surface-50">
                <div className="w-full max-w-md">
                    {/* Card */}
                    <div className="bg-white rounded-2xl shadow-elevated border border-surface-100 p-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-50 text-primary-600 text-xl mb-4">
                                ✂️
                            </div>
                            <h1 className="text-h2 text-surface-900">{t('login_title')}</h1>
                            <p className="text-body-sm text-surface-500 mt-1">{t('login_subtitle')}</p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <FormInput
                                label={t('login_phone')}
                                type="text"
                                placeholder={t('login_phone_placeholder')}
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                                id="phone"
                            />

                            <FormInput
                                label={t('login_password')}
                                type="password"
                                placeholder={t('login_password_placeholder')}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                id="password"
                            />

                            {error && (
                                <div className="flex items-center gap-2 px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-body-sm text-danger">
                                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {error}
                                </div>
                            )}

                            <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
                                {loading ? t('login_loading') : t('login_button')}
                            </Button>
                        </form>

                        {/* Footer */}
                        <p className="text-center text-body-sm text-surface-500 mt-6">
                            {t('login_no_account')}{' '}
                            <Link href="/register" className="text-primary-600 font-semibold hover:text-primary-700 transition-base">
                                {t('login_signup_link')}
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
