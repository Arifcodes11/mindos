import './globals.css';
import { ReactNode } from 'react';
import { Providers } from './providers';

export const metadata = {
  title: 'Second Brain',
  description: 'AI-powered memory assistant',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white min-h-screen flex flex-col font-sans antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
