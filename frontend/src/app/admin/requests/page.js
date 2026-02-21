'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import CategoryTabs from '@/components/ui/CategoryTabs';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';

const statusMap = {
    new: { label: 'New', variant: 'primary' },
    viewed: { label: 'Viewed', variant: 'warning' },
    closed: { label: 'Closed', variant: 'default' },
};

export default function AdminRequestsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (authLoading) return;
        if (!user || user.role !== 'admin') { router.push('/login'); return; }
        api.getRequests()
            .then(d => setRequests(Array.isArray(d) ? d : (d.results || [])))
            .catch(() => setRequests([]))
            .finally(() => setLoading(false));
    }, [user, authLoading]);

    const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);

    if (authLoading || loading) return (<><Navbar /><PageSpinner /></>);

    const tabs = [
        { value: 'all', label: 'All', count: requests.length },
        { value: 'new', label: 'New', count: requests.filter(r => r.status === 'new').length },
        { value: 'viewed', label: 'Viewed', count: requests.filter(r => r.status === 'viewed').length },
        { value: 'closed', label: 'Closed', count: requests.filter(r => r.status === 'closed').length },
    ];

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 min-h-screen bg-surface-50">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-h2 text-surface-900">Admin — Requests</h1>
                        <div className="flex gap-2">
                            <Button variant="ghost" size="sm" href="/admin/tailors">Tailors</Button>
                            <Button variant="ghost" size="sm" href="/admin/portfolio">Portfolio</Button>
                        </div>
                    </div>

                    <div className="mb-6">
                        <CategoryTabs tabs={tabs} activeTab={filter} onChange={setFilter} />
                    </div>

                    {filtered.length === 0 ? (
                        <EmptyState icon="📬" title="No requests" />
                    ) : (
                        <div className="space-y-3">
                            {filtered.map(req => {
                                const status = statusMap[req.status] || statusMap.new;
                                return (
                                    <Card key={req.id}>
                                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                                            <div>
                                                <h3 className="text-body font-semibold text-surface-900">{req.customer_name}</h3>
                                                <p className="text-body-sm text-surface-500">{req.customer_phone}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={status.variant}>{status.label}</Badge>
                                                {req.tailor_name && <span className="text-body-sm text-surface-400">→ {req.tailor_name}</span>}
                                            </div>
                                        </div>
                                        <p className="text-body text-surface-600 mb-3">{req.message}</p>
                                        <div className="flex flex-wrap items-center gap-4 text-body-sm text-surface-400">
                                            {req.desired_date && <span>📅 {req.desired_date}</span>}
                                            {req.portfolio_item_title && <span>🎯 {req.portfolio_item_title}</span>}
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
