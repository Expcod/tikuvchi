'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Button from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormInput';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/language';

export default function RegisterPage() {
    const { t } = useLang();
    const [role, setRole] = useState('customer');
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register({ full_name: fullName, phone, password, role });
            router.push(role === 'tailor' ? '/dashboard' : '/tailors');
        } catch (err) {
            setError(t('reg_error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-12 bg-surface-50">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl shadow-elevated border border-surface-100 p-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-50 text-primary-600 text-xl mb-4">
                                ✂️
                            </div>
                            <h1 className="text-h2 text-surface-900">{t('reg_title')}</h1>
                            <p className="text-body-sm text-surface-500 mt-1">{t('reg_subtitle')}</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Role selector */}
                            <div className="space-y-1.5">
                                <label className="block text-body-sm font-medium text-surface-700">{t('reg_iam')}</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { value: 'customer', icon: '🛍️', label: t('reg_customer') },
                                        { value: 'tailor', icon: '✂️', label: t('reg_tailor') },
                                    ].map(opt => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setRole(opt.value)}
                                            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-base
                                                ${role === opt.value
                                                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                                                    : 'border-surface-200 bg-white text-surface-600 hover:border-surface-300'
                                                }`}
                                        >
                                            <span className="text-2xl">{opt.icon}</span>
                                            <span className="text-body-sm font-semibold">{opt.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <FormInput
                                label={t('reg_fullname')}
                                type="text"
                                placeholder={t('reg_fullname_placeholder')}
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                                id="fullname"
                            />

                            <FormInput
                                label={t('reg_phone')}
                                type="text"
                                placeholder={t('reg_phone_placeholder')}
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                                id="reg-phone"
                            />

                            <FormInput
                                label={t('reg_password')}
                                type="password"
                                placeholder={t('reg_password_placeholder')}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                id="reg-password"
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
                                {loading ? t('reg_loading') : t('reg_button')}
                            </Button>
                        </form>

                        <p className="text-center text-body-sm text-surface-500 mt-6">
                            {t('reg_has_account')}{' '}
                            <Link href="/login" className="text-primary-600 font-semibold hover:text-primary-700 transition-base">
                                {t('reg_login_link')}
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
