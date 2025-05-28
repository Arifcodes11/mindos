// 'use client';

// import { useRouter, useSearchParams } from 'next/navigation';
// import { useState } from 'react';
// import { motion } from 'framer-motion';

// export default function AuthPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const mode = searchParams.get('mode') || 'login';

//   const isLogin = mode === 'login';
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [username, setUsername] = useState('');

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     router.push('/dashboard');
//   };

//   return (
//     <main className="flex h-screen">
//       {/* Left image side */}
//       <div
//         className="hidden md:flex flex-1 bg-cover bg-center"
//         style={{ backgroundImage: "url('/sk1.jpeg')" }}
//       />

//       {/* Right form side */}
//       <div className="flex flex-1 items-center justify-center bg-white">
//         <motion.div
//           className="w-full max-w-md p-8 rounded-2xl shadow-xl border border-gray-100 bg-white/20"
//           initial={{ opacity: 0, y: 40 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//         >
//           <div className="text-center mb-6">
//             <h1 className="text-3xl font-bold text-purple-800">
//               {isLogin ? 'Login to your Account' : 'Create an Account'}
//             </h1>
//             <p className="text-sm text-gray-500 mt-1">
//               {isLogin
//                 ? 'See what’s going on with your memory assistant'
//                 : 'Start your memory journey now'}
//             </p>
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-4">
//             {!isLogin && (
//               <input
//                 type="text"
//                 placeholder="Username"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
//                 value={username}
//                 onChange={(e) => setUsername(e.target.value)}
//               />
//             )}
//             <input
//               type="email"
//               placeholder="Email"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//             />
//             <input
//               type="password"
//               placeholder="Password"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//             />

//             <button
//               type="submit"
//               className="w-full bg-purple-700 hover:bg-purple-800 text-white font-semibold py-3 rounded-xl shadow-md transition-all duration-300"
//             >
//               {isLogin ? 'Login' : 'Sign Up'}
//             </button>
//           </form>

//           <p className="mt-6 text-center text-sm text-gray-600">
//             {isLogin ? (
//               <>
//                 Not registered yet?{' '}
//                 <button
//                   onClick={() => router.push('/auth?mode=signup')}
//                   className="text-purple-700 underline font-medium"
//                 >
//                   Create an account
//                 </button>
//               </>
//             ) : (
//               <>
//                 Already have an account?{' '}
//                 <button
//                   onClick={() => router.push('/auth?mode=login')}
//                   className="text-purple-700 underline font-medium"
//                 >
//                   Login
//                 </button>
//               </>
//             )}
//           </p>
//         </motion.div>
//       </div>
//     </main>
//   );
// }
// 'use client';

// export const dynamic = 'force-dynamic';

// import { useRouter, useSearchParams } from 'next/navigation';
// import { useState } from 'react';
// import { motion } from 'framer-motion';

// export default function AuthPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const mode = searchParams.get('mode') || 'login';

//   const isLogin = mode === 'login';
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [username, setUsername] = useState('');

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();

//     // OLD: Here you can add backend logic later
//     // router.push('/dashboard');

//     // NEW: For now, immediately navigate to dashboard on submit (login or signup)
//     router.push('/dashboard');
//   };

//   return (
//     <main className="flex h-screen">
//       {/* Left image side */}
//       <div
//         className="hidden md:flex flex-1 bg-cover bg-center"
//         style={{ backgroundImage: "url('/sk1.jpeg')" }}
//       />

//       {/* Right form side */}
//       <div className="flex flex-1 items-center justify-center bg-white">
//         <motion.div
//           className="w-full max-w-md p-8 rounded-2xl shadow-xl border border-gray-100 bg-white/20"
//           initial={{ opacity: 0, y: 40 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//         >
//           <div className="text-center mb-6">
//             <h1 className="text-3xl font-bold text-purple-800">
//               {isLogin ? 'Login to your Account' : 'Create an Account'}
//             </h1>
//             <p className="text-sm text-gray-500 mt-1">
//               {isLogin
//                 ? 'See what’s going on with your memory assistant'
//                 : 'Start your memory journey now'}
//             </p>
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-4">
//             {!isLogin && (
//               <input
//                 type="text"
//                 placeholder="Username"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
//                 value={username}
//                 onChange={(e) => setUsername(e.target.value)}
//               />
//             )}
//             <input
//               type="email"
//               placeholder="Email"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//             />
//             <input
//               type="password"
//               placeholder="Password"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//             />

//             <button
//               type="submit"
//               className="w-full bg-purple-700 hover:bg-purple-800 text-white font-semibold py-3 rounded-xl shadow-md transition-all duration-300"
//             >
//               {isLogin ? 'Login' : 'Sign Up'}
//             </button>
//           </form>

//           <p className="mt-6 text-center text-sm text-gray-600">
//             {isLogin ? (
//               <>
//                 Not registered yet?{' '}
//                 <button
//                   onClick={() => router.push('/auth?mode=signup')}
//                   className="text-purple-700 underline font-medium"
//                 >
//                   Create an account
//                 </button>
//               </>
//             ) : (
//               <>
//                 Already have an account?{' '}
//                 <button
//                   onClick={() => router.push('/auth?mode=login')}
//                   className="text-purple-700 underline font-medium"
//                 >
//                   Login
//                 </button>
//               </>
//             )}
//           </p>
//         </motion.div>
//       </div>
//     </main>
//   );
// }
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';

export default function AuthClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode') || 'login';

  const isLogin = mode === 'login';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  return (
    <main className="flex h-screen">
      {/* Left image side */}
      <div
        className="hidden md:flex flex-1 bg-cover bg-center"
        style={{ backgroundImage: "url('/sk1.jpeg')" }}
      />

      {/* Right form side */}
      <div className="flex flex-1 items-center justify-center bg-white">
        <motion.div
          className="w-full max-w-md p-8 rounded-2xl shadow-xl border border-gray-100 bg-white/20"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-purple-800">
              {isLogin ? 'Login to your Account' : 'Create an Account'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {isLogin
                ? 'See what’s going on with your memory assistant'
                : 'Start your memory journey now'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <input
                type="text"
                placeholder="Username"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none text-gray-900"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="submit"
              className="w-full bg-purple-700 hover:bg-purple-800 text-white font-semibold py-3 rounded-xl shadow-md transition-all duration-300"
            >
              {isLogin ? 'Login' : 'Sign Up'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {isLogin ? (
              <>
                Not registered yet?{' '}
                <button
                  onClick={() => router.push('/auth?mode=signup')}
                  className="text-purple-700 underline font-medium"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => router.push('/auth?mode=login')}
                  className="text-purple-700 underline font-medium"
                >
                  Login
                </button>
              </>
            )}
          </p>
        </motion.div>
      </div>
    </main>
  );
}
