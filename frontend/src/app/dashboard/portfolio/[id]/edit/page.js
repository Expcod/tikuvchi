'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { FormInput, FormSelect, FormTextarea, FormCheckbox } from '@/components/ui/FormInput';
import { PageSpinner } from '@/components/ui/Spinner';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/language';

export default function EditPortfolioItemPage() {
    const { id } = useParams();
    const { t } = useLang();
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const fileRef = useRef(null);
    const [form, setForm] = useState(null);
    const [existingImages, setExistingImages] = useState([]);
    const [newFiles, setNewFiles] = useState([]);
    const [newPreviews, setNewPreviews] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'tailor')) { router.push('/login'); return; }
        api.getPortfolioItems({ tailor: 'mine' }).then(data => {
            const items = Array.isArray(data) ? data : (data.results || []);
            const item = items.find(i => String(i.id) === String(id));
            if (item) {
                setForm({
                    category: item.category, title: item.title, description: item.description || '',
                    price_service_only: item.price_service_only || '', price_service_and_material: item.price_service_and_material || '',
                    is_made_to_order: item.is_made_to_order, is_ready_to_sell: item.is_ready_to_sell,
                });
                setExistingImages(item.images || []);
            }
        }).catch(() => { }).finally(() => setLoading(false));
    }, [id, user, authLoading]);

    const addFiles = (e) => {
        const selected = Array.from(e.target.files);
        setNewFiles(prev => [...prev, ...selected]);
        selected.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => setNewPreviews(prev => [...prev, reader.result]);
            reader.readAsDataURL(file);
        });
    };

    const deleteExistingImage = async (imageId) => {
        try {
            await api.deleteImage(imageId);
            setExistingImages(prev => prev.filter(img => img.id !== imageId));
        } catch { alert('Failed to delete image'); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const data = { ...form };
            if (!data.price_service_only) delete data.price_service_only;
            if (!data.price_service_and_material) delete data.price_service_and_material;
            await api.updatePortfolioItem(id, data);
            if (newFiles.length > 0) await api.uploadImages(id, newFiles);
            router.push('/dashboard');
        } catch {
            setError(t('pf_update_error'));
        } finally {
            setSaving(false);
        }
    };

    const deleteItem = async () => {
        if (!confirm(t('pf_delete_confirm'))) return;
        try { await api.deletePortfolioItem(id); router.push('/dashboard'); }
        catch { alert(t('pf_update_error')); }
    };

    if (loading || !form) return (<><Navbar /><PageSpinner /></>);

    return (
        <>
            <Navbar />
            <div className="pt-20 pb-12 min-h-screen bg-surface-50">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex items-center gap-3 mb-6">
                        <button onClick={() => router.push('/dashboard')} className="text-body-sm text-primary-600 hover:text-primary-700 font-medium transition-base flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            {t('dash_title')}
                        </button>
                    </div>

                    <Card>
                        <div className="flex items-center justify-between mb-6">
                            <h1 className="text-h2 text-surface-900">{t('pf_edit_title')}</h1>
                            <Button variant="danger" size="sm" onClick={deleteItem}>
                                {t('pf_delete')}
                            </Button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <FormSelect
                                label={t('pf_category')}
                                value={form.category}
                                onChange={e => setForm({ ...form, category: e.target.value })}
                            >
                                <option value="clothes">{t('cat_clothes')}</option>
                                <option value="suits">{t('cat_suits')}</option>
                                <option value="curtains">{t('cat_curtains')}</option>
                                <option value="accessories">{t('cat_accessories')}</option>
                            </FormSelect>

                            <FormInput
                                label={t('pf_title')}
                                value={form.title}
                                onChange={e => setForm({ ...form, title: e.target.value })}
                                required
                            />

                            <FormTextarea
                                label={t('pf_description')}
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                rows={3}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormInput
                                    label={t('pf_price_service')}
                                    type="number"
                                    value={form.price_service_only}
                                    onChange={e => setForm({ ...form, price_service_only: e.target.value })}
                                />
                                <FormInput
                                    label={t('pf_price_material')}
                                    type="number"
                                    value={form.price_service_and_material}
                                    onChange={e => setForm({ ...form, price_service_and_material: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-body-sm font-medium text-surface-700">{t('pf_availability')}</label>
                                <div className="flex gap-6">
                                    <FormCheckbox label={t('pf_made_to_order')} checked={form.is_made_to_order} onChange={e => setForm({ ...form, is_made_to_order: e.target.checked })} />
                                    <FormCheckbox label={t('pf_ready_to_sell')} checked={form.is_ready_to_sell} onChange={e => setForm({ ...form, is_ready_to_sell: e.target.checked })} />
                                </div>
                            </div>

                            {/* Existing Images */}
                            {existingImages.length > 0 && (
                                <div className="space-y-1.5">
                                    <label className="block text-body-sm font-medium text-surface-700">{t('pf_current_images')}</label>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                        {existingImages.map(img => (
                                            <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden bg-surface-100 group">
                                                <img src={img.image} alt="" className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => deleteExistingImage(img.id)}
                                                    className="absolute top-1 right-1 w-6 h-6 bg-danger text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Add more images */}
                            <div className="space-y-1.5">
                                <label className="block text-body-sm font-medium text-surface-700">{t('pf_images')}</label>
                                <button
                                    type="button"
                                    onClick={() => fileRef.current?.click()}
                                    className="w-full border-2 border-dashed border-surface-200 rounded-xl py-6 flex flex-col items-center justify-center text-surface-400 hover:text-primary-500 hover:border-primary-300 transition-base"
                                >
                                    <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-body-sm font-medium">{t('pf_add_images')}</span>
                                </button>
                                <input ref={fileRef} type="file" accept="image/*" multiple onChange={addFiles} className="hidden" />
                            </div>

                            {newPreviews.length > 0 && (
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                    {newPreviews.map((src, i) => (
                                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-surface-100">
                                            <img src={src} alt={`New ${i + 1}`} className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {error && (
                                <div className="px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-body-sm text-danger">{error}</div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <Button type="submit" variant="primary" loading={saving}>
                                    {saving ? t('pf_saving') : t('pf_save')}
                                </Button>
                                <Button type="button" variant="secondary" onClick={() => router.push('/dashboard')}>
                                    {t('pf_cancel')}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </>
    );
}
