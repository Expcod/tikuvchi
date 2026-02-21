'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/ui/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Avatar from '@/components/ui/Avatar';
import { Badge, Tag } from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { FormInput, FormSelect, FormTextarea } from '@/components/ui/FormInput';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { useLang } from '@/lib/language';

export default function TailorDetailPage() {
    const { id } = useParams();
    const { t } = useLang();
    const [tailor, setTailor] = useState(null);
    const [portfolio, setPortfolio] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [reqForm, setReqForm] = useState({ customer_name: '', customer_phone: '', message: '', desired_date: '', portfolio_item: '' });
    const [reqSent, setReqSent] = useState(false);
    const [reqError, setReqError] = useState('');
    const [reqLoading, setReqLoading] = useState(false);

    useEffect(() => {
        Promise.all([
            api.getTailor(id),
            api.getPortfolioItems({ tailor: id }),
        ]).then(([t, p]) => {
            setTailor(t);
            setPortfolio(Array.isArray(p) ? p : (p.results || []));
        }).catch(() => { }).finally(() => setLoading(false));
    }, [id]);

    const submitRequest = async (e) => {
        e.preventDefault();
        setReqError('');
        setReqLoading(true);
        try {
            const data = { ...reqForm, tailor: id };
            if (!data.desired_date) delete data.desired_date;
            if (!data.portfolio_item) delete data.portfolio_item;
            await api.submitRequest(data);
            setReqSent(true);
        } catch {
            setReqError(t('req_error'));
        } finally {
            setReqLoading(false);
        }
    };

    const worksAtLabel = (v) => ({
        home: t('td_works_home'),
        salon: t('td_works_salon'),
        both: t('td_works_both'),
    }[v] || v);

    if (loading) return (<><Navbar /><PageSpinner /></>);
    if (!tailor) return (
        <>
            <Navbar />
            <div className="pt-20">
                <EmptyState icon="😕" title={t('td_not_found')} action={t('hero_browse')} actionHref="/tailors" />
            </div>
        </>
    );

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 max-w-container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Profile Header */}
                <Card className="mb-8">
                    <div className="flex flex-col sm:flex-row items-start gap-5">
                        <Avatar name={tailor.user_name} size="xl" />
                        <div className="flex-1">
                            <h1 className="text-h1 text-surface-900">{tailor.user_name}</h1>
                            {tailor.city_name && (
                                <p className="text-body text-surface-500 flex items-center gap-1.5 mt-1">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {tailor.city_name}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-1.5 mt-3">
                                {tailor.custom_tailoring && <Tag variant="primary">{t('svc_custom')}</Tag>}
                                {tailor.alterations && <Tag variant="primary">{t('svc_alterations')}</Tag>}
                                {tailor.curtains && <Tag variant="primary">{t('svc_curtains')}</Tag>}
                                {tailor.accessories && <Tag variant="primary">{t('svc_accessories')}</Tag>}
                            </div>
                        </div>
                        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
                            {t('td_send_request')}
                        </Button>
                    </div>
                </Card>

                {/* Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    <Card>
                        <p className="text-caption text-surface-400 uppercase tracking-wide font-medium">{t('td_works_at')}</p>
                        <p className="text-body font-semibold text-surface-800 mt-1">{worksAtLabel(tailor.works_at)}</p>
                    </Card>
                    <Card>
                        <p className="text-caption text-surface-400 uppercase tracking-wide font-medium">{t('td_hours')}</p>
                        <p className="text-body font-semibold text-surface-800 mt-1">
                            {tailor.is_24_7 ? '24/7' : (tailor.working_hours_from && tailor.working_hours_to) ? `${tailor.working_hours_from} — ${tailor.working_hours_to}` : t('td_hours_contact')}
                        </p>
                    </Card>
                    {(tailor.base_price_min || tailor.base_price_max) && (
                        <Card>
                            <p className="text-caption text-surface-400 uppercase tracking-wide font-medium">{t('td_price_range')}</p>
                            <p className="text-body font-semibold text-primary-600 mt-1">
                                {tailor.base_price_min ? Number(tailor.base_price_min).toLocaleString() : '?'} — {tailor.base_price_max ? Number(tailor.base_price_max).toLocaleString() : '?'} UZS
                            </p>
                        </Card>
                    )}
                    {tailor.address && (
                        <Card>
                            <p className="text-caption text-surface-400 uppercase tracking-wide font-medium">{t('td_address')}</p>
                            <p className="text-body font-semibold text-surface-800 mt-1">{tailor.address}</p>
                        </Card>
                    )}
                </div>

                {tailor.notes && (
                    <Card className="mb-10">
                        <p className="text-caption text-surface-400 uppercase tracking-wide font-medium mb-2">{t('td_notes')}</p>
                        <p className="text-body text-surface-600">{tailor.notes}</p>
                    </Card>
                )}

                {/* Portfolio */}
                <div className="mb-8">
                    <h2 className="text-h2 text-surface-900 mb-6">{t('td_portfolio')}</h2>
                    {portfolio.length === 0 ? (
                        <EmptyState icon="📸" description={t('td_no_portfolio')} />
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {portfolio.map(item => (
                                <Link key={item.id} href={`/portfolio/${item.id}`}>
                                    <Card hover padding="p-0" className="overflow-hidden group">
                                        <div className="aspect-[4/3] bg-surface-100 overflow-hidden">
                                            {item.images?.length > 0 ? (
                                                <img src={item.images[0].image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-surface-300 text-4xl">📸</div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className="text-body font-semibold text-surface-900 mb-1">{item.title}</h3>
                                            {item.description && <p className="text-body-sm text-surface-500 line-clamp-2 mb-2">{item.description}</p>}
                                            <div className="flex items-center flex-wrap gap-2">
                                                {item.price_service_only && (
                                                    <span className="text-body-sm text-surface-700">
                                                        {t('td_service_price')} {Number(item.price_service_only).toLocaleString()} UZS
                                                    </span>
                                                )}
                                                <Badge variant="primary">{item.category}</Badge>
                                                {item.is_ready_to_sell && <Badge variant="success">{t('td_ready_to_sell')}</Badge>}
                                            </div>
                                        </div>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Request Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); setReqSent(false); }}
                title={reqSent ? null : `${t('req_title')} ${tailor.user_name}`}
            >
                {reqSent ? (
                    <div className="text-center py-8">
                        <div className="text-5xl mb-4">✅</div>
                        <h2 className="text-h2 text-surface-900 mb-2">{t('req_sent_title')}</h2>
                        <p className="text-body text-surface-500 mb-6">{t('req_sent_desc')}</p>
                        <Button variant="primary" onClick={() => { setShowModal(false); setReqSent(false); }}>
                            {t('req_sent_close')}
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={submitRequest} className="space-y-4">
                        <FormInput
                            label={t('req_your_name')}
                            value={reqForm.customer_name}
                            onChange={e => setReqForm({ ...reqForm, customer_name: e.target.value })}
                            placeholder={t('req_your_name_placeholder')}
                            required
                        />
                        <FormInput
                            label={t('req_your_phone')}
                            value={reqForm.customer_phone}
                            onChange={e => setReqForm({ ...reqForm, customer_phone: e.target.value })}
                            placeholder={t('req_your_phone_placeholder')}
                            required
                        />
                        {portfolio.length > 0 && (
                            <FormSelect
                                label={t('req_related_item')}
                                value={reqForm.portfolio_item}
                                onChange={e => setReqForm({ ...reqForm, portfolio_item: e.target.value })}
                            >
                                <option value="">{t('req_none')}</option>
                                {portfolio.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
                            </FormSelect>
                        )}
                        <FormTextarea
                            label={t('req_message')}
                            value={reqForm.message}
                            onChange={e => setReqForm({ ...reqForm, message: e.target.value })}
                            placeholder={t('req_message_placeholder')}
                            required
                        />
                        <FormInput
                            label={t('req_desired_date')}
                            type="date"
                            value={reqForm.desired_date}
                            onChange={e => setReqForm({ ...reqForm, desired_date: e.target.value })}
                        />

                        {reqError && (
                            <div className="px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-body-sm text-danger">{reqError}</div>
                        )}

                        <div className="flex gap-3 pt-2">
                            <Button type="submit" variant="primary" loading={reqLoading}>
                                {t('req_send')}
                            </Button>
                            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                {t('req_cancel')}
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            <Footer />
        </>
    );
}
