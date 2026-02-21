'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import { Badge, Tag } from '@/components/ui/Badge';
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar';
import Spinner, { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { useLang } from '@/lib/language';

function PortfolioGridContent() {
    const { t } = useLang();
    const searchParams = useSearchParams();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        category: searchParams.get('category') || '',
    });

    useEffect(() => { loadItems(); }, [filters]);

    const loadItems = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.category) params.category = filters.category;
            const data = await api.getPortfolioItems(params);
            setItems(Array.isArray(data) ? data : (data.results || []));
        } catch { setItems([]); }
        finally { setLoading(false); }
    };

    return (
        <>
            <FilterBar>
                <div className="flex w-full justify-between items-center">
                    <FilterSelect
                        value={filters.category}
                        onChange={e => setFilters({ ...filters, category: e.target.value })}
                        placeholder={t('tailors_all_categories')}
                        options={[
                            { value: 'clothes', label: t('cat_clothes') },
                            { value: 'suits', label: t('cat_suits') },
                            { value: 'curtains', label: t('cat_curtains') },
                            { value: 'accessories', label: t('cat_accessories') },
                        ]}
                    />
                </div>
            </FilterBar>

            <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-h2 text-surface-900">Kiyimlar Do'koni</h1>
                    {!loading && items.length > 0 && (
                        <span className="text-body-sm text-surface-500">
                            {items.length} ta mahsulot topildi
                        </span>
                    )}
                </div>

                {loading ? (
                    <Spinner className="py-20" />
                ) : items.length === 0 ? (
                    <EmptyState
                        icon="👗"
                        title="Mahsulotlar topilmadi"
                        description="Hozircha bu turkumda mahsulotlar mavjud emas."
                    />
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {items.map(item => (
                            <Link key={item.id} href={`/portfolio/${item.id}`}>
                                <Card hover padding="p-0" className="overflow-hidden group h-full flex flex-col">
                                    <div className="aspect-[3/4] bg-surface-100 overflow-hidden relative">
                                        {item.images && item.images.length > 0 ? (
                                            <img
                                                src={item.images[0].image}
                                                alt={item.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-surface-300 text-4xl">📸</div>
                                        )}
                                        {/* Status badges */}
                                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                                            {item.is_ready_to_sell && <Badge variant="success" size="sm">Tayyor</Badge>}
                                            {item.is_made_to_order && <Badge variant="primary" size="sm">Buyurtmaga</Badge>}
                                        </div>
                                    </div>

                                    <div className="p-4 flex flex-col flex-grow">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="text-body-lg font-bold text-surface-900 line-clamp-2">{item.title}</h3>
                                        </div>
                                        <p className="text-body-sm text-surface-500 mb-2 truncate">
                                            by <span className="text-primary-600 font-medium hover:underline">{item.tailor_name}</span>
                                        </p>

                                        <div className="mt-auto space-y-2 pt-3 border-t border-surface-100">
                                            {item.price_service_and_material || item.price_service_only ? (
                                                <div className="text-h3 text-surface-900">
                                                    {Number(item.price_service_and_material || item.price_service_only).toLocaleString()} UZS
                                                </div>
                                            ) : (
                                                <div className="text-body-sm text-surface-500 italic">Kelishilgan narxda</div>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

export default function PortfolioPage() {
    return (
        <>
            <Navbar />
            <div className="pt-16 min-h-screen flex flex-col">
                <div className="flex-grow">
                    <Suspense fallback={<PageSpinner />}>
                        <PortfolioGridContent />
                    </Suspense>
                </div>
                <Footer />
            </div>
        </>
    );
}
