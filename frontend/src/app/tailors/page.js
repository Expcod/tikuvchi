'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { Tag } from '@/components/ui/Badge';
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar';
import Spinner, { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { useLang } from '@/lib/language';

function TailorsContent() {
    const { t } = useLang();
    const searchParams = useSearchParams();
    const [tailors, setTailors] = useState([]);
    const [regions, setRegions] = useState([]);
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        region: '', city: '',
        category: searchParams.get('category') || '',
        service: searchParams.get('service') || '',
    });

    useEffect(() => {
        api.getRegions().then(d => setRegions(Array.isArray(d) ? d : (d.results || []))).catch(() => { });
        loadTailors();
    }, []);

    useEffect(() => { loadTailors(); }, [filters]);

    const loadTailors = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.city) params.city = filters.city;
            if (filters.category) params.category = filters.category;
            if (filters.service) params.service = filters.service;
            const data = await api.getTailors(params);
            setTailors(Array.isArray(data) ? data : (data.results || []));
        } catch { setTailors([]); }
        finally { setLoading(false); }
    };

    const handleLocateMe = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }
        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const data = await api.getNearestTailors(latitude, longitude, 15);
                    setTailors(Array.isArray(data) ? data : (data.results || []));
                    // Highlight that filters are sort of bypassed
                    setFilters({ region: '', city: '', category: '', service: '' });
                } catch (error) {
                    alert('Error finding nearest tailors');
                } finally {
                    setLoading(false);
                }
            },
            () => {
                alert('Unable to retrieve your location. Please check browser permissions.');
                setLoading(false);
            }
        );
    };

    const handleRegionChange = async (regionId) => {
        setFilters(f => ({ ...f, region: regionId, city: '' }));
        if (regionId) {
            const d = await api.getCities(regionId).catch(() => []);
            setCities(Array.isArray(d) ? d : (d.results || []));
        } else { setCities([]); }
    };

    const svcLabels = {
        custom_tailoring: t('svc_custom'),
        alterations: t('svc_alterations'),
        curtains: t('svc_curtains'),
        accessories: t('svc_accessories'),
    };

    return (
        <>
            {/* Filter Bar */}
            <FilterBar>
                <FilterSelect
                    value={filters.region}
                    onChange={e => handleRegionChange(e.target.value)}
                    placeholder={t('tailors_all_regions')}
                    options={regions.map(r => ({ value: r.id, label: r.name }))}
                />
                <FilterSelect
                    value={filters.city}
                    onChange={e => setFilters({ ...filters, city: e.target.value })}
                    placeholder={t('tailors_all_cities')}
                    options={cities.map(c => ({ value: c.id, label: c.name }))}
                />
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
                <FilterSelect
                    value={filters.service}
                    onChange={e => setFilters({ ...filters, service: e.target.value })}
                    placeholder={t('tailors_all_services')}
                    options={[
                        { value: 'custom_tailoring', label: t('svc_custom') },
                        { value: 'alterations', label: t('svc_alterations') },
                        { value: 'curtains', label: t('svc_curtains') },
                        { value: 'accessories', label: t('svc_accessories') },
                    ]}
                />

                <Button
                    variant="outline"
                    onClick={handleLocateMe}
                    className="whitespace-nowrap flex items-center gap-2 border-primary-500 text-primary-700 hover:bg-primary-50"
                >
                    📍 Nearest Tailors
                </Button>
            </FilterBar>

            {/* Content */}
            <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-h2 text-surface-900">{t('tailors_title')}</h1>
                    {!loading && tailors.length > 0 && (
                        <span className="text-body-sm text-surface-500">
                            {tailors.length} {tailors.length === 1 ? t('tailors_found_single') : t('tailors_found')}
                        </span>
                    )}
                </div>

                {loading ? (
                    <Spinner className="py-20" />
                ) : tailors.length === 0 ? (
                    <EmptyState
                        icon="🔍"
                        title={t('tailors_empty')}
                        description=""
                    />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {tailors.map(tailor => (
                            <Link key={tailor.id} href={`/tailors/${tailor.id}`}>
                                <Card hover className="group">
                                    <div className="flex items-start gap-3.5 mb-4">
                                        <Avatar name={tailor.user_name} size="lg" />
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-body font-semibold text-surface-900 truncate group-hover:text-primary-600 transition-base">
                                                {tailor.user_name}
                                            </h3>
                                            {tailor.city_name && (
                                                <p className="text-body-sm text-surface-500 flex items-center gap-1 mt-0.5">
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {tailor.city_info?.name || tailor.city_name || "Location"}
                                                    {tailor.distance ? ` · ${Math.round(tailor.distance * 10) / 10} km` : ''}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-1.5 mb-3">
                                        {tailor.custom_tailoring && <Tag variant="primary">{t('svc_custom')}</Tag>}
                                        {tailor.alterations && <Tag variant="primary">{t('svc_alterations')}</Tag>}
                                        {tailor.curtains && <Tag variant="primary">{t('svc_curtains')}</Tag>}
                                        {tailor.accessories && <Tag variant="primary">{t('svc_accessories')}</Tag>}
                                    </div>

                                    {tailor.base_price_min && (
                                        <div className="text-body-sm font-semibold text-surface-800">
                                            {Number(tailor.base_price_min).toLocaleString()} UZS
                                            {tailor.base_price_max ? ` — ${Number(tailor.base_price_max).toLocaleString()} UZS` : '+'}
                                        </div>
                                    )}
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

export default function TailorsPage() {
    return (
        <>
            <Navbar />
            <div className="pt-16">
                <Suspense fallback={<PageSpinner />}>
                    <TailorsContent />
                </Suspense>
            </div>
            <Footer />
        </>
    );
}
