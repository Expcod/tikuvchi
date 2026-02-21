'use client';
import { useState, useRef, useEffect } from 'react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

export default function TryOnFeature({ portfolioItem }) {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [resultUrl, setResultUrl] = useState(null);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    // Camera states
    const [cameraMode, setCameraMode] = useState(false);
    const [stream, setStream] = useState(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    // Cleanup camera when component unmounts
    useEffect(() => {
        return () => stopCamera();
    }, [stream]);

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const startCamera = async () => {
        setError(null);
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' }
            });
            setStream(mediaStream);
            setCameraMode(true);
            setPreview(null);
            setResultUrl(null);

            // Allow a tiny delay for the ref to bind if just opening
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            }, 100);

        } catch (err) {
            setError("Kameraga ulanib bo'lmadi. Iltimos brauzer ruxsatlarini tekshiring yoki shunchaki rasm yuklang.");
            setCameraMode(false);
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            // Set canvas size to match video resolution
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            const ctx = canvas.getContext('2d');

            // Handle mirroring if we used -scale-x-100 in CSS
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            canvas.toBlob((blob) => {
                if (blob) {
                    const capturedFile = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
                    setFile(capturedFile);
                    setPreview(URL.createObjectURL(capturedFile));
                    stopCamera();
                    setCameraMode(false);
                }
            }, 'image/jpeg', 0.9);
        }
    };

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
            setResultUrl(null);
            setError(null);
            stopCamera();
            setCameraMode(false);
        }
    };

    const cancelPreview = () => {
        setPreview(null);
        setFile(null);
    };

    const resetTryOn = () => {
        setPreview(null);
        setFile(null);
        setResultUrl(null);
    };

    const handleTryOn = async () => {
        if (!file) return;
        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('user_photo', file);
        formData.append('portfolio_item', portfolioItem.id);

        try {
            const token = localStorage.getItem('access_token');
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
            const res = await fetch(`${apiUrl}/tailors/try-on/`, {
                method: 'POST',
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: formData
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to process image. Make sure you are logged in.');
            }

            const data = await res.json();
            // Format URL from Gradio output
            let rUrl = data.result_photo_url;
            if (rUrl.startsWith('/')) {
                const baseUrl = process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api', '') : '';
                rUrl = `${baseUrl}${rUrl}`;
            }
            setResultUrl(rUrl);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="mt-8 border-2 border-primary-200 bg-primary-50">
            <h3 className="text-h3 text-primary-900 mb-2">✨ Virtual kiyib ko'rish (AI)</h3>
            <p className="text-body-sm text-surface-600 mb-5">
                Buyurtma berishdan oldin bu libos o'zingizda qanday turishini ko'ring!
            </p>

            {/* Hidden Canvas for extracting frames */}
            <canvas ref={canvasRef} className="hidden" />

            {!preview && !cameraMode && !loading && !resultUrl && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-white border-2 border-dashed border-primary-300 rounded-xl p-6 text-center cursor-pointer hover:bg-primary-50 hover:border-primary-400 transition-all flex flex-col items-center justify-center gap-3 shadow-sm"
                    >
                        <span className="text-4xl block text-primary-500">📁</span>
                        <div>
                            <span className="text-primary-800 font-semibold block">Rasm yuklash</span>
                            <span className="text-surface-500 text-xs">Galereyadan tanlash</span>
                        </div>
                    </div>

                    <div
                        onClick={startCamera}
                        className="bg-white border-2 border-dashed border-primary-300 rounded-xl p-6 text-center cursor-pointer hover:bg-primary-50 hover:border-primary-400 transition-all flex flex-col items-center justify-center gap-3 shadow-sm"
                    >
                        <span className="text-4xl block text-primary-500">📷</span>
                        <div>
                            <span className="text-primary-800 font-semibold block">Rasmga tushish</span>
                            <span className="text-surface-500 text-xs">Kameradan foydalanish</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Live Camera Feed UI */}
            {cameraMode && !preview && !loading && (
                <div className="space-y-4 animate-fade-in">
                    <div className="relative rounded-xl overflow-hidden shadow-inner bg-black aspect-[3/4] sm:aspect-square flex flex-col items-center justify-center group">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover transform -scale-x-100"
                        />
                        {/* Camera Guides */}
                        <div className="absolute inset-0 border-4 border-dashed border-white/20 pointer-events-none rounded-xl m-6"></div>
                        <div className="absolute top-4 left-0 right-0 flex justify-center px-4">
                            <div className="bg-black/60 text-white text-xs px-4 py-2 rounded-full backdrop-blur-md text-center max-w-xs shadow-md">
                                Bo'y-basti bilan ko'rinadigan joyga turing
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Button variant="primary" className="flex-1 shadow-md" size="lg" onClick={capturePhoto}>
                            📸 Suratga olish
                        </Button>
                        <Button variant="outline" className="border-surface-300 text-surface-700 hover:bg-surface-100" onClick={() => { stopCamera(); setCameraMode(false); }}>
                            Bekor qilish
                        </Button>
                    </div>
                </div>
            )}

            {preview && !resultUrl && !loading && (
                <div className="space-y-4 animate-fade-in">
                    <div className="relative">
                        <img src={preview} alt="Your photo" className="w-full h-auto max-h-96 object-contain rounded-xl shadow-md border border-surface-200 bg-white" />
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur text-surface-800 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm border border-surface-200">
                            Sizning suratingiz
                        </div>
                    </div>
                    <Button variant="primary" className="w-full shadow-md hover:shadow-lg transition-shadow" size="lg" onClick={handleTryOn}>
                        ✨ Magic: Kiyib ko'rish
                    </Button>
                    <Button variant="outline" className="w-full border-surface-300 text-surface-700 hover:bg-surface-100" onClick={cancelPreview}>
                        Qaytadan olish
                    </Button>
                </div>
            )}

            {loading && (
                <div className="py-16 flex flex-col items-center justify-center text-center animate-fade-in">
                    <div className="relative w-16 h-16 mb-6">
                        <div className="absolute inset-0 border-4 border-surface-200 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-t-primary-600 rounded-full animate-spin"></div>
                    </div>
                    <p className="text-primary-800 font-bold animate-pulse text-lg mb-2">AI kiyimni sizga moslamoqda...</p>
                    <p className="text-surface-600 text-sm max-w-xs mx-auto leading-relaxed">
                        Bu jarayon o'rtacha <strong className="text-primary-700">30-60 soniya</strong> vaqt oladi. Iltimos sahifani yopmang.
                    </p>
                </div>
            )}

            {resultUrl && (
                <div className="space-y-5 animate-fade-in">
                    <div className="relative rounded-xl overflow-hidden shadow-xl border border-surface-200 bg-white">
                        <img src={resultUrl} alt="AI Try-On Result" className="w-full h-auto object-cover" />
                        <div className="absolute top-4 right-4 bg-gradient-to-r from-primary-500 to-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-2 border border-white/20">
                            <span className="text-base leading-none">✨</span> AI Natijasi
                        </div>
                    </div>
                    <Button variant="outline" className="w-full border-primary-200 text-primary-700 hover:bg-primary-50 font-medium" onClick={resetTryOn}>
                        Boshqa rasmda kiyib ko'rish
                    </Button>
                </div>
            )}

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm mt-5 border border-red-200 flex items-start gap-3 shadow-sm">
                    <span className="text-xl">⚠️</span>
                    <p className="font-medium">{error}</p>
                </div>
            )}

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
            />
        </Card>
    );
}
