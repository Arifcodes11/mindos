// 'use client';

// import { useRouter } from 'next/navigation';

// export default function HomePage() {
//   const router = useRouter();

//   return (
//     <main className="relative h-screen w-full text-white">
//       {/* 🔲 Background Image */}
//       <div
//         className="absolute inset-0"
//         style={{
//           backgroundImage: "url('/landing.png')",
//           backgroundSize: 'cover',
//           backgroundPosition: 'center',
//           backgroundRepeat: 'no-repeat',
//         }}
//       />

//       {/* 🔲 Overlay for readability */}
//       <div className="absolute inset-0 bg-black/60" />

//       {/* 🔲 Page content */}
//       <div className="relative z-10 flex flex-col items-center justify-start h-full text-white pt-32 space-y-8 px-4">
//         <h1 className="text-5xl font-extrabold drop-shadow-lg text-center">
//           Welcome to Second Brain
//         </h1>
//         <p className="max-w-xl text-center text-gray-200 text-lg drop-shadow-md">
//           Your AI-powered memory assistant. Save, search, and talk to your knowledge.
//         </p>

//         {/* Getting Started button */}
//         <button
//           onClick={() => router.push('/auth')}
//           className="bg-white text-black font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-gray-200 transition w-full max-w-xs"
//         >
//           Getting Started
//         </button>

//         {/* Login and Signup buttons */}
//         <div className="flex gap-6 w-full max-w-xs justify-center">
//           <button
//             onClick={() => router.push('/auth?mode=login')}
//             className="bg-blue-600 px-6 py-3 rounded-lg shadow-md hover:bg-blue-700 transition flex-1 font-semibold"
//           >
//             Login
//           </button>
//           <button
//             onClick={() => router.push('/auth?mode=signup')}
//             className="bg-green-600 px-6 py-3 rounded-lg shadow-md hover:bg-green-700 transition flex-1 font-semibold"
//           >
//             Signup
//           </button>
//         </div>
//       </div>
//     </main>
//   );
// }

// "use client";

// import { useRouter } from "next/navigation";
// import { useEffect, useState } from "react";

// const MESSAGES = [
//   "Your AI-powered memory assistant.",
//   "Save your ideas and thoughts.",
//   "Search your second brain.",
//   "Talk to your knowledge.",
// ];

// export default function HomePage() {
//   const router = useRouter();
//   const [currentMessage, setCurrentMessage] = useState("");
//   const [messageIndex, setMessageIndex] = useState(0);
//   const [charIndex, setCharIndex] = useState(0);

//   useEffect(() => {
//     const currentText = MESSAGES[messageIndex];
//     if (charIndex < currentText.length) {
//       const timeout = setTimeout(() => {
//         setCurrentMessage((prev) => prev + currentText.charAt(charIndex));
//         setCharIndex((prev) => prev + 1);
//       }, 60);
//       return () => clearTimeout(timeout);
//     } else {
//       const next = setTimeout(() => {
//         setCurrentMessage("");
//         setCharIndex(0);
//         setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
//       }, 2000);
//       return () => clearTimeout(next);
//     }
//   }, [charIndex, messageIndex]);

//   return (
//     <main className="relative h-screen w-full text-white overflow-hidden">
//       {/* Background Image */}
//       <div
//         className="absolute inset-0"
//         style={{
//           backgroundImage: "url('/landing.png')",
//           backgroundSize: "cover",
//           backgroundPosition: "center",
//           backgroundRepeat: "no-repeat",
//         }}
//       />
//       {/* Overlay */}
//       <div className="absolute inset-0 bg-black/60" />

//       {/* Page content */}
//       <div className="relative z-10 flex flex-col items-center justify-end h-full pb-24 px-4 space-y-6 text-center">
//         <div className="p-2 border border-cyan-400 rounded-xl glow-flicker">
//           <h1 className="text-5xl sm:text-6xl font-extrabold text-white drop-shadow-lg">
//             Welcome to{" "}
//             <span className="text-blue-400 flicker-glow">Second Brain</span>
//           </h1>
//         </div>

//         <p className="text-lg text-gray-300 h-6 drop-shadow-md transition-all duration-500">
//           {currentMessage}
//         </p>

//         <button className="mt-6 bg-white/60 text-black font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-gray-200 transition w-full max-w-xs">
//           Access Your Memory
//         </button>

//         <div className="flex gap-4 mt-4 w-full max-w-xs justify-center">
//           <button
//             onClick={() => router.push("/auth?mode=login")}
//             className="bg-transparent border border-white px-6 py-3 rounded-lg shadow-md hover:bg-white/10 transition flex-1 font-semibold"
//           >
//             Login
//           </button>
//           <button
//             onClick={() => router.push("/auth?mode=signup")}
//             className="bg-transparent border border-white px-6 py-3 rounded-lg shadow-md hover:bg-white/10 transition flex-1 font-semibold"
//           >
//             Signup
//           </button>
//         </div>
//       </div>
//     </main>
//   );
// }

// "use client";

// import { useRouter } from "next/navigation";
// import { useEffect, useState } from "react";

// const MESSAGES = [
//   "Your AI-powered memory assistant.",
//   "Save your ideas and thoughts.",
//   "Search your second brain.",
//   "Talk to your knowledge.",
// ];

// export default function HomePage() {
//   const router = useRouter();
//   const [currentMessage, setCurrentMessage] = useState("");
//   const [messageIndex, setMessageIndex] = useState(0);
//   const [charIndex, setCharIndex] = useState(0);

//   useEffect(() => {
//     const currentText = MESSAGES[messageIndex];
//     if (charIndex < currentText.length) {
//       const timeout = setTimeout(() => {
//         setCurrentMessage((prev) => prev + currentText.charAt(charIndex));
//         setCharIndex((prev) => prev + 1);
//       }, 60);
//       return () => clearTimeout(timeout);
//     } else {
//       const next = setTimeout(() => {
//         setCurrentMessage("");
//         setCharIndex(0);
//         setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
//       }, 2000);
//       return () => clearTimeout(next);
//     }
//   }, [charIndex, messageIndex]);

//   return (
//     <main className="relative h-screen w-full text-white overflow-hidden">
//       {/* Background Image */}
//       <div
//         className="absolute inset-0"
//         style={{
//           backgroundImage: "url('/landing.png')",
//           backgroundSize: "cover",
//           backgroundPosition: "center",
//           backgroundRepeat: "no-repeat",
//         }}
//       />
//       {/* Overlay */}
//       <div className="absolute inset-0 bg-black/60" />

//       {/* Page content */}
//       <div className="relative z-10 flex flex-col items-center justify-end h-full pb-32 px-4 space-y-6 text-center">
//         <div className="p-2 border border-cyan-400 rounded-xl glow-flicker mb-2">
//           <h1 className="text-5xl sm:text-6xl font-extrabold drop-shadow-lg">
//             <span className="bg-gradient-to-r from-white via-gray-200 to-slate-300 bg-clip-text text-transparent">
//               Welcome to{" "}
//             </span>
//             <span className="text-blue-400 flicker-glow">Second Brain</span>
//           </h1>
//         </div>

//         <p className="text-lg text-gray-300 h-6 drop-shadow-md transition-all duration-500">
//           {currentMessage}
//         </p>

//         <button className="mt-6 bg-white/60 text-black font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-gray-200 transition w-full max-w-xs">
//           Access Your Memory ⬇️
//         </button>

//         <div className="flex gap-4 mt-4 w-full max-w-xs justify-center">
//           <button
//             onClick={() => router.push("/auth?mode=login")}
//             className="bg-transparent border border-white px-6 py-3 rounded-lg shadow-md hover:bg-white/10 transition flex-1 font-semibold"
//           >
//             Login
//           </button>
//           <button
//             onClick={() => router.push("/auth?mode=signup")}
//             className="bg-transparent border border-white px-6 py-3 rounded-lg shadow-md hover:bg-white/10 transition flex-1 font-semibold"
//           >
//             Signup
//           </button>
//         </div>
//       </div>
//     </main>
//   );
// }
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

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

  useEffect(() => {
    const currentText = MESSAGES[messageIndex];
    if (charIndex < currentText.length) {
      const timeout = setTimeout(() => {
        setCurrentMessage((prev) => prev + currentText.charAt(charIndex));
        setCharIndex((prev) => prev + 1);
      }, 60);
      return () => clearTimeout(timeout);
    } else {
      const next = setTimeout(() => {
        setCurrentMessage("");
        setCharIndex(0);
        setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
      }, 2000);
      return () => clearTimeout(next);
    }
  }, [charIndex, messageIndex]);

  return (
    <main className="relative h-screen w-full text-white overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "url('/landing.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Page content */}
      <div className="relative z-10 flex flex-col items-center justify-end h-full pb-32 px-4 space-y-6 text-center">
        <div className="p-2 border border-white/50 rounded-xl glow-flicker mb-6">
          <h1 className="text-5xl sm:text-6xl font-extrabold drop-shadow-lg">
            <span className="bg-gradient-to-r from-white via-gray-200 to-slate-300 bg-clip-text text-transparent">
              Welcome to{" "}
            </span>
            <span className="text-white/400 flicker-glow">Second Brain</span>
          </h1>
        </div>

        <p className="text-lg text-gray-300 h-6 drop-shadow-md transition-all duration-500">
          {currentMessage}
        </p>

        <button className="mt-6 bg-gray-600 text-white/100 font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-purple-700 transition w-full max-w-xs">
          Access Your Memory ↓
        </button>

        <div className="flex gap-4 mt-4 w-full max-w-xs justify-center">
          <button
            onClick={() => router.push("/auth?mode=login")}
            className="bg-transparent border border-white px-6 py-3 rounded-lg shadow-md hover:bg-white/10 transition flex-1 font-semibold"
          >
            Login
          </button>
          <button
            onClick={() => router.push("/auth?mode=signup")}
            className="bg-transparent border border-white px-6 py-3 rounded-lg shadow-md hover:bg-white/10 transition flex-1 font-semibold"
          >
            Signup
          </button>
        </div>
      </div>
    </main>
  );
}
