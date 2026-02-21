'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import CategoryTabs from '@/components/ui/CategoryTabs';
import Avatar from '@/components/ui/Avatar';
import { FormInput, FormSelect, FormTextarea, FormCheckbox } from '@/components/ui/FormInput';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/language';

const statusMap = {
    new: { label: 'New', variant: 'primary' },
    viewed: { label: 'Viewed', variant: 'warning' },
    closed: { label: 'Closed', variant: 'default' },
};

export default function DashboardPage() {
    const { t } = useLang();
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [tab, setTab] = useState('profile');
    const [profile, setProfile] = useState(null);
    const [portfolioItems, setPortfolioItems] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [regions, setRegions] = useState([]);
    const [cities, setCities] = useState([]);
    const [profileForm, setProfileForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (authLoading) return;
        if (!user || user.role !== 'tailor') { router.push('/login'); return; }
        loadData();
    }, [user, authLoading]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [profileData, regionsData] = await Promise.all([
                api.getMyProfile().catch(() => null),
                api.getRegions().catch(() => []),
            ]);
            setRegions(Array.isArray(regionsData) ? regionsData : (regionsData.results || []));
            if (profileData) {
                setProfile(profileData);
                setProfileForm({
                    phone_display: profileData.phone_display || '',
                    address: profileData.address || '',
                    city: profileData.city || '',
                    works_at: profileData.works_at || 'home',
                    working_hours_from: profileData.working_hours_from || '',
                    working_hours_to: profileData.working_hours_to || '',
                    is_24_7: profileData.is_24_7 || false,
                    custom_tailoring: profileData.custom_tailoring || false,
                    alterations: profileData.alterations || false,
                    curtains: profileData.curtains || false,
                    accessories: profileData.accessories || false,
                    base_price_min: profileData.base_price_min || '',
                    base_price_max: profileData.base_price_max || '',
                    notes: profileData.notes || '',
                });
                if (profileData.city_info) {
                    api.getCities(profileData.city_info.region)
                        .then(d => setCities(Array.isArray(d) ? d : (d.results || [])))
                        .catch(() => { });
                }
                api.getPortfolioItems({ tailor: profileData.id })
                    .then(d => setPortfolioItems(Array.isArray(d) ? d : (d.results || [])))
                    .catch(() => { });
                api.getRequests()
                    .then(d => setRequests(Array.isArray(d) ? d : (d.results || [])))
                    .catch(() => { });
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleRegionChange = async (regionId) => {
        if (regionId) {
            const d = await api.getCities(regionId).catch(() => []);
            setCities(Array.isArray(d) ? d : (d.results || []));
        } else { setCities([]); }
        setProfileForm(prev => ({ ...prev, city: '' }));
    };

    const saveProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        try {
            const data = { ...profileForm };
            if (!data.working_hours_from) delete data.working_hours_from;
            if (!data.working_hours_to) delete data.working_hours_to;
            if (!data.base_price_min) delete data.base_price_min;
            if (!data.base_price_max) delete data.base_price_max;
            if (!data.city) delete data.city;
            if (profile) await api.updateProfile(data);
            else await api.createProfile(data);
            setMessage(t('dash_saved'));
            loadData();
        } catch { setMessage(t('dash_save_error')); }
        finally { setSaving(false); }
    };

    const updateRequestStatus = async (id, status) => {
        try {
            await api.updateRequestStatus(id, status);
            setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
        } catch { alert(t('dash_save_error')); }
    };

    if (authLoading || loading) return (<><Navbar /><PageSpinner /></>);

    const tabs = [
        { value: 'profile', label: t('dash_tab_profile'), icon: '👤' },
        { value: 'portfolio', label: t('dash_tab_portfolio'), count: portfolioItems.length },
        { value: 'requests', label: t('dash_tab_requests'), count: requests.length },
    ];

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 min-h-screen bg-surface-50">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                        <div className="flex items-center gap-4">
                            <Avatar name={user?.full_name} size="xl" />
                            <div>
                                <h1 className="text-h2 text-surface-900">{t('dash_title')}</h1>
                                {profile && (
                                    <Badge variant={profile.is_approved ? 'success' : 'warning'} className="mt-1">
                                        {profile.is_approved ? t('dash_approved') : t('dash_pending')}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="mb-8">
                        <CategoryTabs tabs={tabs} activeTab={tab} onChange={setTab} />
                    </div>

                    {/* Profile Tab */}
                    {tab === 'profile' && (
                        <Card className="max-w-2xl">
                            <form onSubmit={saveProfile} className="space-y-5">
                                <FormInput
                                    label={t('dash_phone_display')}
                                    value={profileForm.phone_display || ''}
                                    onChange={e => setProfileForm({ ...profileForm, phone_display: e.target.value })}
                                    placeholder="+998..."
                                />

                                <FormTextarea
                                    label={t('dash_address')}
                                    value={profileForm.address || ''}
                                    onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                                    placeholder={t('dash_address_placeholder')}
                                    rows={2}
                                />

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <FormSelect
                                        label={t('dash_region')}
                                        onChange={e => handleRegionChange(e.target.value)}
                                        defaultValue=""
                                    >
                                        <option value="">{t('dash_select_region')}</option>
                                        {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                    </FormSelect>
                                    <FormSelect
                                        label={t('dash_city')}
                                        value={profileForm.city || ''}
                                        onChange={e => setProfileForm({ ...profileForm, city: e.target.value })}
                                    >
                                        <option value="">{t('dash_select_city')}</option>
                                        {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </FormSelect>
                                </div>

                                <FormSelect
                                    label={t('dash_works_at')}
                                    value={profileForm.works_at || 'home'}
                                    onChange={e => setProfileForm({ ...profileForm, works_at: e.target.value })}
                                >
                                    <option value="home">{t('dash_home')}</option>
                                    <option value="salon">{t('dash_salon')}</option>
                                    <option value="both">{t('dash_both')}</option>
                                </FormSelect>

                                {/* Working Hours */}
                                <div className="space-y-1.5">
                                    <label className="block text-body-sm font-medium text-surface-700">{t('dash_hours')}</label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="time"
                                            value={profileForm.working_hours_from || ''}
                                            onChange={e => setProfileForm({ ...profileForm, working_hours_from: e.target.value })}
                                            disabled={profileForm.is_24_7}
                                            className="px-3 py-2.5 bg-white border border-surface-200 rounded-lg text-body text-surface-900 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-surface-50 disabled:text-surface-400"
                                        />
                                        <span className="text-surface-400">—</span>
                                        <input
                                            type="time"
                                            value={profileForm.working_hours_to || ''}
                                            onChange={e => setProfileForm({ ...profileForm, working_hours_to: e.target.value })}
                                            disabled={profileForm.is_24_7}
                                            className="px-3 py-2.5 bg-white border border-surface-200 rounded-lg text-body text-surface-900 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-surface-50 disabled:text-surface-400"
                                        />
                                        <FormCheckbox
                                            label="24/7"
                                            checked={profileForm.is_24_7 || false}
                                            onChange={e => setProfileForm({ ...profileForm, is_24_7: e.target.checked })}
                                        />
                                    </div>
                                </div>

                                {/* Services */}
                                <div className="space-y-1.5">
                                    <label className="block text-body-sm font-medium text-surface-700">{t('dash_services_offered')}</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <FormCheckbox label={t('svc_custom')} checked={profileForm.custom_tailoring || false} onChange={e => setProfileForm({ ...profileForm, custom_tailoring: e.target.checked })} />
                                        <FormCheckbox label={t('svc_alterations')} checked={profileForm.alterations || false} onChange={e => setProfileForm({ ...profileForm, alterations: e.target.checked })} />
                                        <FormCheckbox label={t('svc_curtains')} checked={profileForm.curtains || false} onChange={e => setProfileForm({ ...profileForm, curtains: e.target.checked })} />
                                        <FormCheckbox label={t('svc_accessories')} checked={profileForm.accessories || false} onChange={e => setProfileForm({ ...profileForm, accessories: e.target.checked })} />
                                    </div>
                                </div>

                                {/* Price Range */}
                                <div className="space-y-1.5">
                                    <label className="block text-body-sm font-medium text-surface-700">{t('dash_price_range')}</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="number"
                                            placeholder="Min"
                                            value={profileForm.base_price_min || ''}
                                            onChange={e => setProfileForm({ ...profileForm, base_price_min: e.target.value })}
                                            className="px-3.5 py-2.5 bg-white border border-surface-200 rounded-lg text-body text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        />
                                        <input
                                            type="number"
                                            placeholder="Max"
                                            value={profileForm.base_price_max || ''}
                                            onChange={e => setProfileForm({ ...profileForm, base_price_max: e.target.value })}
                                            className="px-3.5 py-2.5 bg-white border border-surface-200 rounded-lg text-body text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        />
                                    </div>
                                </div>

                                <FormTextarea
                                    label={t('dash_notes')}
                                    value={profileForm.notes || ''}
                                    onChange={e => setProfileForm({ ...profileForm, notes: e.target.value })}
                                    placeholder={t('dash_notes_placeholder')}
                                    rows={3}
                                />

                                {message && (
                                    <div className={`px-3 py-2.5 rounded-lg text-body-sm ${message.includes(t('dash_save_error')) ? 'bg-red-50 text-danger border border-red-200' : 'bg-emerald-50 text-success border border-emerald-200'}`}>
                                        {message}
                                    </div>
                                )}

                                <Button type="submit" variant="primary" loading={saving}>
                                    {saving ? t('dash_saving') : t('dash_save')}
                                </Button>
                            </form>
                        </Card>
                    )}

                    {/* Portfolio Tab */}
                    {tab === 'portfolio' && (
                        <div>
                            <div className="mb-6">
                                <Button variant="primary" href="/dashboard/portfolio/new">
                                    {t('dash_add_item')}
                                </Button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {portfolioItems.map(item => (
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
                                            <Badge variant="primary" className="mb-3">{item.category}</Badge>
                                            <div className="pt-3 border-t border-surface-100">
                                                <Button variant="secondary" size="sm" href={`/dashboard/portfolio/${item.id}/edit`}>
                                                    {t('dash_edit')}
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                                {/* Add new card */}
                                <Link href="/dashboard/portfolio/new" className="border-2 border-dashed border-surface-200 rounded-xl flex flex-col items-center justify-center min-h-[280px] text-surface-400 hover:text-primary-500 hover:border-primary-300 transition-base">
                                    <svg className="w-10 h-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                                    </svg>
                                    <span className="text-body-sm font-medium">{t('dash_add_new')}</span>
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Requests Tab */}
                    {tab === 'requests' && (
                        <div>
                            {requests.length === 0 ? (
                                <EmptyState icon="📬" description={t('dash_no_requests')} />
                            ) : (
                                <div className="space-y-4">
                                    {requests.map(req => {
                                        const status = statusMap[req.status] || statusMap.new;
                                        return (
                                            <Card key={req.id}>
                                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                                                    <div>
                                                        <h3 className="text-body font-semibold text-surface-900">{req.customer_name}</h3>
                                                        <p className="text-body-sm text-surface-500">{req.customer_phone}</p>
                                                    </div>
                                                    <Badge variant={status.variant}>{status.label}</Badge>
                                                </div>
                                                <p className="text-body text-surface-600 mb-3">{req.message}</p>
                                                <div className="flex flex-wrap items-center gap-4 text-body-sm text-surface-400 mb-4">
                                                    {req.desired_date && <span>📅 {t('dash_desired_date')} {req.desired_date}</span>}
                                                    {req.portfolio_item_title && <span>🎯 {t('dash_related_item')} {req.portfolio_item_title}</span>}
                                                    <span>{new Date(req.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    {req.status === 'new' && (
                                                        <Button variant="secondary" size="sm" onClick={() => updateRequestStatus(req.id, 'viewed')}>
                                                            {t('dash_mark_viewed')}
                                                        </Button>
                                                    )}
                                                    {req.status !== 'closed' && (
                                                        <Button variant="ghost" size="sm" onClick={() => updateRequestStatus(req.id, 'closed')}>
                                                            {t('dash_close')}
                                                        </Button>
                                                    )}
                                                </div>
                                            </Card>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
}
