'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import api from '@/lib/api';
import { useLang } from '@/lib/language';

export default function HomePage() {
    const { t } = useLang();
    const [featured, setFeatured] = useState([]);
    const [loading, setLoading] = useState(true);

    const CATEGORIES = [
        { key: 'clothes', icon: '👗', title: t('cat_clothes'), desc: t('cat_clothes_desc'), color: 'bg-pink-50 text-pink-600' },
        { key: 'suits', icon: '🤵', title: t('cat_suits'), desc: t('cat_suits_desc'), color: 'bg-indigo-50 text-indigo-600' },
        { key: 'curtains', icon: '🪟', title: t('cat_curtains'), desc: t('cat_curtains_desc'), color: 'bg-amber-50 text-amber-600' },
        { key: 'accessories', icon: '👑', title: t('cat_accessories'), desc: t('cat_accessories_desc'), color: 'bg-emerald-50 text-emerald-600' },
    ];

    const STATS = [
        { value: '500+', label: 'Tailors' },
        { value: '14', label: 'Regions' },
        { value: '1000+', label: 'Portfolio Items' },
        { value: '4.9★', label: 'Satisfaction' },
    ];

    useEffect(() => {
        api.getFeaturedItems()
            .then(data => setFeatured(Array.isArray(data) ? data : (data.results || [])))
            .catch(() => setFeatured([]))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <Navbar />

            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-100 rounded-full opacity-40 blur-3xl" />
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-100 rounded-full opacity-40 blur-3xl" />
                </div>

                <div className="relative max-w-container mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 lg:pt-40 lg:pb-28">
                    <div className="max-w-3xl mx-auto text-center">
                        <h1 className="text-display text-surface-900 mb-6 animate-slide-up">
                            {t('hero_title_1')}{' '}
                            <span className="text-gradient">{t('hero_title_2')}</span>
                        </h1>

                        <p className="text-body-lg text-surface-500 mb-8 max-w-2xl mx-auto animate-slide-up">
                            {t('hero_desc')}
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up">
                            <Button variant="primary" size="lg" href="/tailors">
                                {t('hero_browse')}
                            </Button>
                            <Button variant="secondary" size="lg" href="/register">
                                {t('hero_become')}
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="relative -mt-10 z-10 max-w-container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl shadow-elevated border border-surface-100 py-8 px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        {STATS.map(stat => (
                            <div key={stat.label}>
                                <div className="text-h2 font-bold text-primary-600">{stat.value}</div>
                                <div className="text-body-sm text-surface-500 mt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center mb-12">
                    <h2 className="text-h1 text-surface-900 mb-3">{t('cat_title')}</h2>
                    <p className="text-body-lg text-surface-500">{t('cat_subtitle')}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {CATEGORIES.map(cat => (
                        <Link key={cat.key} href={`/portfolio?category=${cat.key}`}>
                            <Card hover className="text-center group">
                                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl ${cat.color} text-2xl mb-4 group-hover:scale-110 transition-transform duration-200`}>
                                    {cat.icon}
                                </div>
                                <h3 className="text-h3 text-surface-900 mb-1.5">{cat.title}</h3>
                                <p className="text-body-sm text-surface-500">{cat.desc}</p>
                            </Card>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Featured Works */}
            <section className="bg-white py-20">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-h1 text-surface-900 mb-3">{t('feat_title')}</h2>
                        <p className="text-body-lg text-surface-500">{t('feat_subtitle')}</p>
                    </div>

                    {loading ? (
                        <Spinner className="py-12" />
                    ) : featured.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-5xl mb-4">✨</div>
                            <p className="text-body text-surface-500">{t('feat_empty')}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {featured.slice(0, 6).map(item => (
                                <Link key={item.id} href={`/tailors/${item.tailor_id || item.tailor}`}>
                                    <Card hover padding="p-0" className="overflow-hidden group">
                                        <div className="aspect-[4/3] bg-surface-100 overflow-hidden">
                                            {item.images && item.images.length > 0 ? (
                                                <img
                                                    src={item.images[0].image}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-surface-300 text-4xl">📸</div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className="text-body font-semibold text-surface-900 mb-1">{item.title}</h3>
                                            <p className="text-body-sm text-primary-600 mb-2">{t('feat_by')} {item.tailor_name}</p>
                                            <div className="flex items-center justify-between">
                                                {item.price_service_only && (
                                                    <span className="text-body-sm font-semibold text-surface-900">
                                                        {t('feat_from')} {Number(item.price_service_only).toLocaleString()} UZS
                                                    </span>
                                                )}
                                                <Badge variant="primary">{item.category}</Badge>
                                            </div>
                                        </div>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA */}
            <section className="bg-gradient-to-r from-primary-600 to-primary-700 py-16">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-h1 text-white mb-4">Ready to get started?</h2>
                    <p className="text-body-lg text-primary-100 mb-8 max-w-xl mx-auto">
                        Join our growing community of tailors and customers across Uzbekistan.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Button variant="secondary" size="lg" href="/register" className="bg-white text-primary-700 hover:bg-primary-50">
                            {t('hero_become')}
                        </Button>
                        <Button variant="outline" size="lg" href="/tailors" className="border-white/40 text-white hover:bg-white/10">
                            {t('hero_browse')}
                        </Button>
                    </div>
                </div>
            </section>

            <Footer />
        </>
    );
}
