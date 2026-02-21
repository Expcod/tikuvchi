'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function AdminPortfolioPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user || user.role !== 'admin') { router.push('/login'); return; }
        api.getPortfolioItems()
            .then(d => setItems(Array.isArray(d) ? d : (d.results || [])))
            .catch(() => setItems([]))
            .finally(() => setLoading(false));
    }, [user, authLoading]);

    if (authLoading || loading) return (<><Navbar /><PageSpinner /></>);

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 min-h-screen bg-surface-50">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-h2 text-surface-900">Admin — Portfolio Moderation</h1>
                        <div className="flex gap-2">
                            <Button variant="ghost" size="sm" href="/admin/tailors">Tailors</Button>
                            <Button variant="ghost" size="sm" href="/admin/requests">Requests</Button>
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <EmptyState icon="📸" title="No portfolio items" />
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {items.map(item => (
                                <Card key={item.id} padding="p-0" className="overflow-hidden">
                                    <div className="aspect-[4/3] bg-surface-100 overflow-hidden">
                                        {item.images?.length > 0 ? (
                                            <img src={item.images[0].image} alt={item.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-surface-300 text-4xl">📸</div>
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <h3 className="text-body font-semibold text-surface-900 mb-1">{item.title}</h3>
                                        <p className="text-body-sm text-surface-500 mb-2">by {item.tailor_name}</p>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="primary">{item.category}</Badge>
                                            {item.is_ready_to_sell && <Badge variant="success">Ready</Badge>}
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
}
