import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600", "700"],
});
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MindOS — Your AI-Powered Second Brain",
  description:
    "Capture notes, ideas and documents as memories, then ask questions in natural language. MindOS retrieves from your own knowledge with cited answers. Free to try — demo account included.",
};

const themeScript = `
try {
  var t = localStorage.getItem('mindos-theme');
  document.documentElement.dataset.theme = t === 'light' ? 'light' : 'dark';
} catch (e) { document.documentElement.dataset.theme = 'dark'; }
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className={`${fraunces.variable} ${outfit.variable}`}>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--surface)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
              borderRadius: "12px",
            },
          }}
        />
      </body>
    </html>
  );
}
