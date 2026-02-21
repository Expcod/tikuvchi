'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { useLang } from '@/lib/language';

const statusMap = {
    new: { label: 'New', variant: 'primary' },
    viewed: { label: 'Viewed', variant: 'warning' },
    closed: { label: 'Closed', variant: 'default' },
};

export default function MyRequestsPage() {
    const { t } = useLang();
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user) { router.push('/login'); return; }
        api.getRequests()
            .then(d => setRequests(Array.isArray(d) ? d : (d.results || [])))
            .catch(() => setRequests([]))
            .finally(() => setLoading(false));
    }, [user, authLoading]);

    if (authLoading || loading) return (<><Navbar /><PageSpinner /></>);

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 min-h-screen bg-surface-50">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <h1 className="text-h2 text-surface-900 mb-6">{t('dash_tab_requests')}</h1>

                    {requests.length === 0 ? (
                        <EmptyState
                            icon="📬"
                            title={t('dash_no_requests')}
                            action={t('hero_browse')}
                            actionHref="/tailors"
                        />
                    ) : (
                        <div className="space-y-4">
                            {requests.map(req => {
                                const status = statusMap[req.status] || statusMap.new;
                                return (
                                    <Card key={req.id}>
                                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                                            <div>
                                                <h3 className="text-body font-semibold text-surface-900">{req.customer_name}</h3>
                                                <p className="text-body-sm text-surface-500">{req.customer_phone}</p>
                                            </div>
                                            <Badge variant={status.variant}>{status.label}</Badge>
                                        </div>
                                        <p className="text-body text-surface-600 mb-3">{req.message}</p>
                                        <div className="flex flex-wrap items-center gap-4 text-body-sm text-surface-400">
                                            {req.desired_date && (
                                                <span className="flex items-center gap-1">
                                                    📅 {req.desired_date}
                                                </span>
                                            )}
                                            {req.portfolio_item_title && (
                                                <span className="flex items-center gap-1">
                                                    🎯 {req.portfolio_item_title}
                                                </span>
                                            )}
                                            <span>{new Date(req.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
}
