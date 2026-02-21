'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import CategoryTabs from '@/components/ui/CategoryTabs';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function AdminTailorsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [tailors, setTailors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (authLoading) return;
        if (!user || user.role !== 'admin') { router.push('/login'); return; }
        api.getTailors()
            .then(d => setTailors(Array.isArray(d) ? d : (d.results || [])))
            .catch(() => setTailors([]))
            .finally(() => setLoading(false));
    }, [user, authLoading]);

    const filtered = filter === 'all' ? tailors
        : filter === 'approved' ? tailors.filter(t => t.is_approved)
            : tailors.filter(t => !t.is_approved);

    const toggleApproval = async (tailorId, current) => {
        try {
            await api.updateTailorApproval(tailorId, !current);
            setTailors(prev => prev.map(t => t.id === tailorId ? { ...t, is_approved: !current } : t));
        } catch { alert('Failed'); }
    };

    if (authLoading || loading) return (<><Navbar /><PageSpinner /></>);

    const tabs = [
        { value: 'all', label: 'All', count: tailors.length },
        { value: 'approved', label: 'Approved', count: tailors.filter(t => t.is_approved).length },
        { value: 'pending', label: 'Pending', count: tailors.filter(t => !t.is_approved).length },
    ];

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 min-h-screen bg-surface-50">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-h2 text-surface-900">Admin — Tailors</h1>
                        <div className="flex gap-2">
                            <Button variant="ghost" size="sm" href="/admin/portfolio">Portfolio</Button>
                            <Button variant="ghost" size="sm" href="/admin/requests">Requests</Button>
                        </div>
                    </div>

                    <div className="mb-6">
                        <CategoryTabs tabs={tabs} activeTab={filter} onChange={setFilter} />
                    </div>

                    {filtered.length === 0 ? (
                        <EmptyState icon="👥" title="No tailors" />
                    ) : (
                        <div className="space-y-3">
                            {filtered.map(tailor => (
                                <Card key={tailor.id}>
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <Avatar name={tailor.user_name} size="md" />
                                            <div>
                                                <Link href={`/tailors/${tailor.id}`} className="text-body font-semibold text-surface-900 hover:text-primary-600 transition-base">
                                                    {tailor.user_name}
                                                </Link>
                                                <p className="text-body-sm text-surface-500">{tailor.city_name || 'No location'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Badge variant={tailor.is_approved ? 'success' : 'warning'}>
                                                {tailor.is_approved ? 'Approved' : 'Pending'}
                                            </Badge>
                                            <Button
                                                variant={tailor.is_approved ? 'outline' : 'primary'}
                                                size="sm"
                                                onClick={() => toggleApproval(tailor.id, tailor.is_approved)}
                                            >
                                                {tailor.is_approved ? 'Revoke' : 'Approve'}
                                            </Button>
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
