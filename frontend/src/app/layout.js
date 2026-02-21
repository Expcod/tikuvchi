import './globals.css';
import ClientLayout from '@/components/ClientLayout';

export const metadata = {
    title: 'Tikuvchi — Find Expert Tailors Near You',
    description: 'Marketplace connecting customers with skilled tailors in Uzbekistan. Custom tailoring, alterations, curtains, and accessories — all in one place.',
    keywords: 'tailor, tikuvchi, custom clothing, alterations, uzbekistan, marketplace',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="font-sans antialiased">
                <ClientLayout>{children}</ClientLayout>
            </body>
        </html>
    );
}
