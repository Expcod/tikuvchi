'use client';
import { AuthProvider } from '@/lib/auth';
import { LanguageProvider } from '@/lib/language';

export default function ClientLayout({ children }) {
    return (
        <LanguageProvider>
            <AuthProvider>
                {children}
            </AuthProvider>
        </LanguageProvider>
    );
}
