"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import SignInForm from './SignInForm';
import SignUpForm from './SignUpForm';

interface AuthSliderProps {
  onClose: () => void;
}

const AuthSlider: React.FC<AuthSliderProps> = ({ onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const buttonClasses = "w-full text-white" +
    " bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-500 hover:to-purple-600 focus:ring-4 focus:outline-none focus:ring-blue-300/50" +
    " font-medium rounded-lg text-sm px-5 py-3 text-center transition-all duration-200 transform hover:scale-[1.02] hover:shadow-md [font-family:'Space_Grotesk']";
  const buttonForGFT = "inline-flex w-full justify-center items-center rounded-lg border border-white/10 bg-white/[0.05] py-2.5 px-4 text-sm font-medium text-white hover:bg-white/[0.1] shadow-sm transition-all duration-200 hover:shadow hover:border-white/20 [font-family:'Space_Grotesk'] backdrop-blur-sm";

  // Panel content
  const leftPanel = isLogin
    ? {
        title: 'New here ?',
        desc: 'Sign up and discover our platform',
        button: 'Sign up',
        img: '/signin.svg',
        toggleTo: false,
      }
    : {
        title: 'One of us ?',
        desc: 'Sign in to your account to have hassle free experience',
        button: 'Sign in',
        img: '/signup.svg',
        toggleTo: true,
      };

  return (
    <div className="fixed inset-0 w-full h-[100dvh] z-50 bg-gradient-to-b from-gray-900 via-black to-gray-900">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-purple-500/10 to-transparent opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse opacity-70" />
        <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      </div>

      {/* Main Content */}
      <div className="relative w-full h-full z-10">
        {/* Back Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-gray-400 hover:text-white z-10 p-2 transition-colors [font-family:'Space_Grotesk']"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>

        {/* Mobile View */}
        <div className="md:hidden w-full h-full flex flex-col">
          {/* Info Panel (Top) */}
          <div className="h-[50vh] bg-white/[0.02] backdrop-blur-md px-4 py-4 text-white overflow-hidden border-b border-white/10">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login-info' : 'signup-info'}
                initial={{ y: isLogin ? 0 : '-100%' }}
                animate={{ y: 0 }}
                exit={{ y: isLogin ? '-100%' : 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                className="h-full"
              >
                <div className="flex flex-col items-center h-full">
                  <h2 className="text-xl font-bold mb-1 text-center [font-family:'Space_Grotesk'] bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">{leftPanel.title}</h2>
                  <p className="mb-3 text-sm text-gray-400 text-center [font-family:'Space_Grotesk']">{leftPanel.desc}</p>
                  <button
                    onClick={() => setIsLogin(leftPanel.toggleTo)}
                    className="border border-white/20 px-4 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-white font-semibold transition mb-4 text-xs [font-family:'Space_Grotesk'] backdrop-blur-sm"
                  >
                    {leftPanel.button}
                  </button>
                  <div className="flex-1 flex items-center justify-center w-full">
                    <Image
                      src={leftPanel.img}
                      alt="illustration"
                      width={250}
                      height={250}
                      className="w-full max-w-[200px] h-auto"
                      priority
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          {/* Form Panel (Bottom) */}
          <div className="h-[50vh] bg-white/[0.02] backdrop-blur-md px-4 py-4 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login-form' : 'signup-form'}
                initial={{ y: isLogin ? 0 : '100%' }}
                animate={{ y: 0 }}
                exit={{ y: isLogin ? '100%' : 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                className="h-full"
              >
                <button
                  onClick={onClose}
                  className="absolute top-2 right-2 text-gray-400 hover:text-white z-10 p-1 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="w-full max-w-md mx-auto">
                  <div className="text-center mb-4">
                    <h1 className="text-xl font-bold mb-1 [font-family:'Space_Grotesk'] bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                      {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="text-xs text-gray-400 [font-family:'Space_Grotesk']">
                      {isLogin ? 'Sign in to your account' : 'Sign up to get started'}
                    </p>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isLogin ? 'signin' : 'signup'}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {isLogin ? (
                        <SignInForm
                          formData={formData}
                          handleInputChange={handleInputChange}
                          buttonClasses={buttonClasses}
                          buttonForGFT={buttonForGFT}
                        />
                      ) : (
                        <SignUpForm
                          formData={formData}
                          handleInputChange={handleInputChange}
                          buttonClasses={buttonClasses}
                          buttonForGFT={buttonForGFT}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                  <p className="text-xs text-center text-gray-400 mt-2 [font-family:'Space_Grotesk']">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                      onClick={() => setIsLogin(!isLogin)}
                      className="text-blue-400 hover:text-purple-400 font-medium transition-colors"
                    >
                      {isLogin ? 'Sign up' : 'Sign in'}
                    </button>
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Tablet/Desktop View */}
        <div className="hidden md:flex w-full h-full">
          {/* Left Panel */}
          <motion.div
            className="w-1/2 h-full flex flex-col items-center justify-start bg-white/[0.02] backdrop-blur-md text-white border-r border-white/10"
            animate={{ x: isLogin ? 0 : '100%' }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          >
            <div className="flex flex-col items-center w-full h-full mt-20 px-8">
              <h2 className="text-3xl font-bold mb-2 text-center [font-family:'Space_Grotesk'] bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">{leftPanel.title}</h2>
              <p className="mb-6 text-lg text-gray-400 text-center [font-family:'Space_Grotesk']">{leftPanel.desc}</p>
              <button
                onClick={() => setIsLogin(leftPanel.toggleTo)}
                className="border border-white/20 px-8 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-white font-semibold transition mb-8 [font-family:'Space_Grotesk'] backdrop-blur-sm"
              >
                {leftPanel.button}
              </button>
              <div className="flex-1 flex items-center justify-center w-full">
                <Image
                  src={leftPanel.img}
                  alt="illustration"
                  width={350}
                  height={350}
                  className="w-full max-w-xs h-auto"
                  priority
                />
              </div>
            </div>
          </motion.div>

          {/* Right Panel */}
          <motion.div
            className="w-1/2 h-full flex flex-col items-center justify-center bg-white/[0.02] backdrop-blur-md"
            animate={{ x: isLogin ? 0 : '-100%' }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          >
            <div className="w-full max-w-md px-8 py-12">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-2 [font-family:'Space_Grotesk'] bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                  {isLogin ? 'Welcome Back' : 'Create Account'}
                </h1>
                <p className="text-base text-gray-400 [font-family:'Space_Grotesk']">
                  {isLogin ? 'Sign in to your account' : 'Sign up to get started'}
                </p>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={isLogin ? 'signin' : 'signup'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {isLogin ? (
                    <SignInForm
                      formData={formData}
                      handleInputChange={handleInputChange}
                      buttonClasses={buttonClasses}
                      buttonForGFT={buttonForGFT}
                    />
                  ) : (
                    <SignUpForm
                      formData={formData}
                      handleInputChange={handleInputChange}
                      buttonClasses={buttonClasses}
                      buttonForGFT={buttonForGFT}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              <p className="text-sm text-center text-gray-400 mt-6 [font-family:'Space_Grotesk']">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-blue-400 hover:text-purple-400 font-medium transition-colors"
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AuthSlider;