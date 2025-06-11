"use client";

import { useEffect, useState } from "react";
import AuthSlider from "@/components/AuthSlider";
import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

const MESSAGES = [
  "Your AI-powered memory assistant.",
  "Save your ideas and thoughts.",
  "Search your second brain.",
  "Talk to your knowledge.",
];

export default function HomePage() {
  const router = useRouter();
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageIndex, setMessageIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (showAuth) return;

    const currentText = MESSAGES[messageIndex];
    if (charIndex < currentText.length) {
      const timeout = setTimeout(() => {
        setCurrentMessage((prev) => prev + currentText.charAt(charIndex));
        setCharIndex((prev) => prev + 1);
      }, 50);
      return () => clearTimeout(timeout);
    } else {
      const next = setTimeout(() => {
        setCurrentMessage("");
        setCharIndex(0);
        setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
      }, 2000);
      return () => clearTimeout(next);
    }
  }, [charIndex, messageIndex, showAuth]);

  const handleAuthClick = () => {
    setShowAuth(true);
  };

  const handleGuestLogin = () => {
    // Set guest mode in localStorage
    localStorage.setItem('isGuestMode', 'true');
    // Navigate to dashboard
    router.push('/dashboard');
  };

  return (
    <main className="relative min-h-screen w-full bg-gradient-to-b from-gray-900 via-black to-gray-900 text-white overflow-hidden px-4 font-sans">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-purple-500/10 to-transparent opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse opacity-70" />
        <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      </div>

      <AnimatePresence>
        {showAuth && (
          <AuthSlider onClose={() => setShowAuth(false)} />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center transition-all duration-500 pt-32">
        {/* Hero Section - Main Content */}
        <div className="max-w-4xl mx-auto space-y-8 flex flex-col items-center justify-center w-full">
          <h1 className="text-8xl sm:text-9xl lg:text-[14rem] font-black mb-4 leading-none flex justify-center items-center tracking-tighter w-full">
            <div className="inline-flex justify-center items-center bg-white/[0.02] backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl mx-auto">
              <span className="flicker-glow bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 drop-shadow-[10px_10px_0px_black] will-change-transform transform translate-z-0 font-black tracking-tighter [font-family:'Space_Grotesk']">MindOS</span>
            </div>
          </h1>
          <p className="text-lg text-gray-400 h-6 mt-16">
            {currentMessage}
          </p>

          <button
            onClick={() => {
              document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="mt-16 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:from-blue-500 hover:to-purple-600 transition duration-300"
          >
            Features
          </button>
        </div>
      </div>

      {/* Features Section */}
      <section id="features-section" className="py-20 px-4 bg-transparent">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-6">
            <h2 className="text-5xl sm:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 drop-shadow-lg">
              Your AI-Powered Memory Assistant
            </h2>
            <p className="text-lg text-gray-400 max-w-3xl mx-auto">
              Store, organize, and interact with your knowledge using advanced AI technology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Memory Management */}
            <div className="group relative bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 overflow-hidden shadow-xl transition-all duration-500 hover:scale-105 hover:border-blue-500/50 hover:shadow-blue-500/30">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 to-purple-500/15 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500" />
              <div className="relative z-10 space-y-4">
                <div className="text-5xl mb-2">📝</div>
                <h3 className="text-2xl font-bold text-blue-300">Memory Management</h3>
                <ul className="space-y-3 text-gray-300 text-left">
                  <li className="flex items-start">
                    <span className="mr-2 text-blue-400 text-lg">•</span>
                    Store and organize memories securely.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-blue-400 text-lg">•</span>
                    Tag and categorize content with ease.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-blue-400 text-lg">•</span>
                    View recent and historical data.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-blue-400 text-lg">•</span>
                    Edit and manage your knowledge base.
                  </li>
                </ul>
              </div>
            </div>

            {/* AI Search */}
            <div className="group relative bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 overflow-hidden shadow-xl transition-all duration-500 hover:scale-105 hover:border-purple-500/50 hover:shadow-purple-500/30">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/15 to-pink-500/15 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500" />
              <div className="relative z-10 space-y-4">
                <div className="text-5xl mb-2">🔎</div>
                <h3 className="text-2xl font-bold text-purple-300">AI-Powered Search</h3>
                <ul className="space-y-3 text-gray-300 text-left">
                  <li className="flex items-start">
                    <span className="mr-2 text-purple-400 text-lg">•</span>
                    Natural language queries for intuitive search.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-purple-400 text-lg">•</span>
                    Instant knowledge retrieval from your memories.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-purple-400 text-lg">•</span>
                    Smart content filtering and organization.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-purple-400 text-lg">•</span>
                    Context-aware results for precise answers.
                  </li>
                </ul>
              </div>
            </div>

            {/* Chat Interface */}
            <div className="group relative bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 overflow-hidden shadow-xl transition-all duration-500 hover:scale-105 hover:border-green-500/50 hover:shadow-green-500/30">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/15 to-emerald-500/15 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500" />
              <div className="relative z-10 space-y-4">
                <div className="text-5xl mb-2">💬</div>
                <h3 className="text-2xl font-bold text-green-300">Smart Chat Interface</h3>
                <ul className="space-y-3 text-gray-300 text-left">
                  <li className="flex items-start">
                    <span className="mr-2 text-green-400 text-lg">•</span>
                    Chat directly with your knowledge base.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-green-400 text-lg">•</span>
                    Ask follow-up questions for deeper insights.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-green-400 text-lg">•</span>
                    Get instant responses for quick decisions.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-green-400 text-lg">•</span>
                    Natural conversation flow for seamless interaction.
                  </li>
                </ul>
              </div>
            </div>

            {/* Security */}
            <div className="group relative bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 overflow-hidden shadow-xl transition-all duration-500 hover:scale-105 hover:border-yellow-500/50 hover:shadow-yellow-500/30">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/15 to-orange-500/15 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500" />
              <div className="relative z-10 space-y-4">
                <div className="text-5xl mb-2">🔒</div>
                <h3 className="text-2xl font-bold text-yellow-300">Secure & Personal</h3>
                <ul className="space-y-3 text-gray-300 text-left">
                  <li className="flex items-start">
                    <span className="mr-2 text-yellow-400 text-lg">•</span>
                    Private memory vault for your data.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-yellow-400 text-lg">•</span>
                    Secure authentication with robust protocols.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-yellow-400 text-lg">•</span>
                    Always available, wherever you are.
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 text-yellow-400 text-lg">•</span>
                    Advanced data protection and privacy.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20 px-4 bg-transparent">
        <div className="max-w-7xl mx-auto space-y-12 text-center">
          <h2 className="text-5xl sm:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-teal-400 drop-shadow-lg">
            Built with Cutting-Edge Technology
          </h2>
          <p className="text-lg text-gray-400 max-w-3xl mx-auto">
            Leveraging a powerful and modern tech stack to bring your Second Brain to life.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8">
            {/* Frontend */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg transition-all duration-300 hover:scale-105 hover:border-green-500/50 hover:shadow-green-500/30">
              <p className="text-sm text-gray-400 mb-2">Frontend</p>
              <p className="text-xl font-semibold text-white">Next.js</p>
              <p className="text-sm text-gray-300">React, Tailwind CSS</p>
            </div>
            {/* Backend */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg transition-all duration-300 hover:scale-105 hover:border-yellow-500/50 hover:shadow-yellow-500/30">
              <p className="text-sm text-gray-400 mb-2">Backend</p>
              <p className="text-xl font-semibold text-white">Node.js & Hono</p>
              <p className="text-sm text-gray-300">PostgreSQL, Prisma</p>
            </div>
            {/* AI Stack */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg transition-all duration-300 hover:scale-105 hover:border-red-500/50 hover:shadow-red-500/30">
              <p className="text-sm text-gray-400 mb-2">AI Stack</p>
              <p className="text-xl font-semibold text-white">Mistral LLM</p>
              <p className="text-sm text-gray-300">Pinecone, RAG</p>
            </div>
            {/* DevOps & Deployment */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg transition-all duration-300 hover:scale-105 hover:border-blue-500/50 hover:shadow-blue-500/30">
              <p className="text-sm text-gray-400 mb-2">DevOps & Deployment</p>
              <p className="text-xl font-semibold text-white">Docker</p>
              <p className="text-sm text-gray-300">Vercel, Azure Container Apps</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action/Footer - New Section */}
      <section className="py-20 px-4 bg-transparent">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 drop-shadow-lg">
            Ready to Unleash Your MindOS?
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Start organizing your knowledge, chatting with your memories, and discovering new insights today.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-8">
            <button
              onClick={handleAuthClick}
              className="group relative px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-700 rounded-full overflow-hidden shadow-lg transition-all duration-500 hover:scale-105 hover:from-blue-500 hover:to-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
            >
              <span className="relative z-10 text-lg font-semibold text-white">Create Account</span>
            </button>
            <button
              onClick={handleGuestLogin}
              className="group relative px-10 py-4 bg-white/5 border border-white/10 rounded-full overflow-hidden shadow-lg transition-all duration-500 hover:scale-105 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
            >
              <span className="relative z-10 text-lg font-semibold text-white">Try as Guest</span>
            </button>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-8 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} MindOS. All rights reserved.</p>
      </footer>
    </main>
  );
}