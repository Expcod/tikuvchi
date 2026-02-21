'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import api from '@/lib/api';
import { useLang } from '@/lib/language';
import Spinner from '@/components/ui/Spinner';

export default function LocationSelectPage() {
    const { t } = useLang();
    const router = useRouter();
    const [regions, setRegions] = useState([]);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getRegions()
            .then(d => setRegions(Array.isArray(d) ? d : (d.results || [])))
            .catch(() => setRegions([]))
            .finally(() => setLoading(false));
    }, []);

    const selectRegion = async (region) => {
        setSelectedRegion(region);
        try {
            const d = await api.getCities(region.id);
            setCities(Array.isArray(d) ? d : (d.results || []));
        } catch { setCities([]); }
    };

    const selectCity = (cityId) => {
        router.push(`/tailors?city=${cityId}`);
    };

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 min-h-screen bg-surface-50">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center mb-10">
                        <h1 className="text-h1 text-surface-900 mb-3">
                            📍 Choose Your Location
                        </h1>
                        <p className="text-body-lg text-surface-500">
                            Find skilled tailors in your area
                        </p>
                    </div>

                    {loading ? (
                        <Spinner className="py-20" />
                    ) : !selectedRegion ? (
                        <>
                            <h2 className="text-h3 text-surface-700 mb-4">{t('tailors_all_regions')}</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                                {regions.map(region => (
                                    <button key={region.id} onClick={() => selectRegion(region)}>
                                        <Card hover className="text-center">
                                            <div className="text-2xl mb-2">🏙️</div>
                                            <h3 className="text-body font-semibold text-surface-900">{region.name}</h3>
                                        </Card>
                                    </button>
                                ))}
                            </div>
                            <div className="text-center mt-8">
                                <Button variant="secondary" href="/tailors">
                                    Skip — Show all tailors
                                </Button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-3 mb-6">
                                <button onClick={() => { setSelectedRegion(null); setCities([]); }} className="text-body-sm text-primary-600 hover:text-primary-700 font-medium transition-base flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                    Back
                                </button>
                                <h2 className="text-h3 text-surface-700">{selectedRegion.name} — {t('tailors_all_cities')}</h2>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                                {cities.map(city => (
                                    <button key={city.id} onClick={() => selectCity(city.id)}>
                                        <Card hover className="text-center">
                                            <h3 className="text-body font-semibold text-surface-900">{city.name}</h3>
                                        </Card>
                                    </button>
                                ))}
                            </div>
                            {cities.length === 0 && (
                                <p className="text-center text-body text-surface-500 py-8">No cities found in this region.</p>
                            )}
                        </>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
}
