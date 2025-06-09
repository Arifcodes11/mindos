"use client";

import { useEffect, useState } from "react";
import AuthSlider from "@/components/AuthSlider";
import { AnimatePresence } from "framer-motion";

const MESSAGES = [
  "Your AI-powered memory assistant.",
  "Save your ideas and thoughts.",
  "Search your second brain.",
  "Talk to your knowledge.",
];

export default function HomePage() {
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageIndex, setMessageIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [showFeatures, setShowFeatures] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (showFeatures || showAuth) return;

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
  }, [charIndex, messageIndex, showFeatures, showAuth]);

  const handleAuthClick = () => {
    setShowAuth(true);
  };
  return (
    <main className="relative h-screen w-full bg-black text-white overflow-hidden px-4">
      <AnimatePresence>
        {showAuth && (
          <AuthSlider onClose={() => setShowAuth(false)} />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center transition-all duration-500">
        {!showFeatures ? (
          <>
            <h1 className="text-5xl sm:text-6xl font-extrabold mb-4">
              <span className="text-white">Welcome to </span>
              <span className="flicker-glow text-gray-100">MindOS</span>
            </h1>

            <p className="text-lg text-gray-400 h-6 mt-4">{currentMessage}</p>

            <button
              onClick={() => setShowFeatures(true)}
              className="mt-10 border border-white text-white font-medium px-8 py-3 rounded-lg hover:bg-white hover:text-black transition"
            >
              Capabilities
            </button>

            <div className="flex gap-4 mt-6 w-full max-w-xs justify-center">
              <button
                onClick={handleAuthClick}
                className="border border-white px-6 py-3 rounded-lg hover:bg-white/10 transition flex-1"
              >
                Login
              </button>
              <button
                onClick={handleAuthClick}
                className="border border-white px-6 py-3 rounded-lg hover:bg-white/10 transition flex-1"
              >
                Signup
              </button>
            </div>
          </>
        ) : (
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-bold">What Can BrainOS Do?</h2>
            <ul className="text-gray-300 text-lg list-disc text-left space-y-2 pl-6">
              <li>Store and organize your memories (text, links, notes).</li>
              <li>AI-powered search to find anything instantly.</li>
              <li>Chat with your knowledge base in natural language.</li>
              <li>Tag and categorize memories for easy filtering.</li>
              <li>Secure, personal memory vault — always available.</li>
            </ul>
            <button
              onClick={() => setShowFeatures(false)}
              className="mt-6 border border-white text-white px-6 py-3 rounded-lg hover:bg-white hover:text-black transition"
            >
              ← Back to Landing
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
