'use client';
import { AuthProvider } from '@/lib/auth';

export default function ClientLayout({ children }) {
    return <AuthProvider>{children}</AuthProvider>;
}
