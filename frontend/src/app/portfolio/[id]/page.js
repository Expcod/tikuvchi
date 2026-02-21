'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import ImageGallery from '@/components/ui/ImageGallery';
import Avatar from '@/components/ui/Avatar';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import TryOnFeature from '@/components/TryOnFeature';
import api from '@/lib/api';
import { useLang } from '@/lib/language';

export default function PortfolioDetailPage() {
    const { id } = useParams();
    const { t } = useLang();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getPortfolioItems()
            .then(data => {
                const items = Array.isArray(data) ? data : (data.results || []);
                const found = items.find(i => String(i.id) === String(id));
                setItem(found || null);
            })
            .catch(() => setItem(null))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return (<><Navbar /><PageSpinner /></>);
    if (!item) return (
        <>
            <Navbar />
            <div className="pt-20">
                <EmptyState icon="📸" title="Portfolio item not found" action={t('hero_browse')} actionHref="/tailors" />
            </div>
        </>
    );

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 max-w-container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-body-sm text-surface-400 mb-6">
                    <Link href="/tailors" className="hover:text-primary-600 transition-base">{t('nav_browse')}</Link>
                    <span>/</span>
                    <Link href={`/tailors/${item.tailor_id || item.tailor}`} className="hover:text-primary-600 transition-base">
                        {item.tailor_name || 'Tailor'}
                    </Link>
                    <span>/</span>
                    <span className="text-surface-700">{item.title}</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Image Gallery */}
                    <div>
                        <ImageGallery images={item.images || []} alt={item.title} />
                    </div>

                    {/* Details */}
                    <div>
                        <div>
                            <h1 className="text-display text-surface-900 mb-2">{item.title}</h1>
                            <div className="flex flex-wrap items-center gap-3 mb-6">
                                <Badge variant="primary">{item.category}</Badge>
                                <span className="text-body-sm text-surface-500">•</span>
                                <Link href={`/tailors/${item.tailor_id || item.tailor}`} className="flex items-center gap-2 group">
                                    <Avatar name={item.tailor_name} size="sm" />
                                    <span className="text-body font-medium text-surface-700 group-hover:text-primary-600 transition-colors">
                                        {item.tailor_name}
                                    </span>
                                </Link>
                                {item.tailor_phone && (
                                    <>
                                        <span className="text-body-sm text-surface-500">•</span>
                                        <span className="text-body font-medium text-surface-700">📞 {item.tailor_phone}</span>
                                    </>
                                )}
                            </div>
                        </div>

                        {item.description && (
                            <p className="text-body text-surface-600 mb-6 leading-relaxed">{item.description}</p>
                        )}

                        {/* Pricing and other details */}
                        <Card className="mb-6">
                            <div className="space-y-3">
                                {item.price_service_only && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-body-sm text-surface-500">{t('td_service_price')}</span>
                                        <span className="text-h3 text-surface-900">{Number(item.price_service_only).toLocaleString()} UZS</span>
                                    </div>
                                )}
                                {item.price_service_and_material && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-body-sm text-surface-500">{t('td_with_material')}</span>
                                        <span className="text-h3 text-surface-900">{Number(item.price_service_and_material).toLocaleString()} UZS</span>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-4 text-body text-surface-700 mt-4">
                                <div className="flex justify-between items-center py-2 border-b border-surface-100">
                                    <span className="text-surface-500">{t('td_production')}</span>
                                    <span className="font-medium text-surface-900">
                                        {item.is_made_to_order ? t('td_made_to_order') : ''}
                                        {item.is_made_to_order && item.is_ready_to_sell ? ', ' : ''}
                                        {item.is_ready_to_sell ? t('td_ready') : ''}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-surface-100">
                                    <span className="text-surface-500">Sotuvda mavjud</span>
                                    <span className="font-medium text-surface-900">{item.quantity_in_stock || 0} ta</span>
                                </div>
                                {item.pickup_address && (
                                    <div className="flex justify-between items-center py-2 border-b border-surface-100">
                                        <span className="text-surface-500">Olib ketish manzili</span>
                                        <span className="font-medium text-surface-900 text-right">{item.pickup_address}</span>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Tailor info */}
                        <Card className="mb-6">
                            <div className="flex items-center gap-3">
                                <Avatar name={item.tailor_name} size="md" />
                                <div>
                                    <p className="text-body font-semibold text-surface-900">{item.tailor_name}</p>
                                    <p className="text-body-sm text-surface-500">{t('feat_by')} {item.tailor_name}</p>
                                </div>
                                <Button variant="secondary" size="sm" href={`/tailors/${item.tailor_id || item.tailor}`} className="ml-auto">
                                    View Profile
                                </Button>
                            </div>
                        </Card>

                        <Button variant="primary" size="lg" href={`/tailors/${item.tailor_id || item.tailor}`} className="w-full">
                            {t('td_send_request')}
                        </Button>

                        {/* AI Try-On Integration Conditional Render */}
                        <TryOnFeature portfolioItem={item} />

                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
}
