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
    " bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:outline-none focus:ring-blue-300/50" +
    " font-medium rounded-lg text-sm px-5 py-3 text-center transition-all duration-200 transform hover:scale-[1.02] hover:shadow-md";
  const buttonForGFT = "inline-flex w-full justify-center items-center rounded-lg border border-gray-300 bg-white py-2.5 px-4 text-sm font-medium text-gray-500 hover:bg-gray-50 shadow-sm transition-all duration-200 hover:shadow hover:border-gray-400";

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
    <div className="fixed inset-0 w-full h-[100dvh] z-50 bg-white">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black backdrop-blur-sm"
        onClick={onClose}
        style={{ zIndex: 1 }}
      />
      {/* Main Content */}
      <div className="relative w-full h-full z-10">
        {/* Mobile View */}
        <div className="md:hidden w-full h-full flex flex-col">
          {/* Info Panel (Top) */}
          <div className="h-[50vh] bg-gray-900/90 backdrop-blur-md px-4 py-4 text-white overflow-hidden">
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
                  <h2 className="text-xl font-bold mb-1 text-center">{leftPanel.title}</h2>
                  <p className="mb-3 text-sm text-white/90 text-center">{leftPanel.desc}</p>
                  <button
                    onClick={() => setIsLogin(leftPanel.toggleTo)}
                    className="border border-white px-4 py-1.5 rounded-full bg-white/20 hover:bg-white/40 text-white font-semibold transition mb-4 text-xs"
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
          <div className="h-[50vh] bg-black/90 backdrop-blur-md px-4 py-4 overflow-y-auto">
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
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 z-10 p-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="w-full max-w-md mx-auto">
                  <div className="text-center mb-4">
                    <h1 className="text-xl font-bold text-backgroundColor mb-1">
                      {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="text-xs text-gray-500">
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
                  <p className="text-xs text-center text-gray-600 mt-2">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                      onClick={() => setIsLogin(!isLogin)}
                      className="text-brightColor hover:underline font-medium"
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
            className="w-1/2 h-full flex flex-col items-center justify-start bg-gray-900/90 text-white"
            animate={{ x: isLogin ? 0 : '100%' }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          >
            <div className="flex flex-col items-center w-full h-full mt-20 px-8">
              <h2 className="text-3xl font-bold mb-2 text-center">{leftPanel.title}</h2>
              <p className="mb-6 text-lg text-white/90 text-center">{leftPanel.desc}</p>
              <button
                onClick={() => setIsLogin(leftPanel.toggleTo)}
                className="border border-white px-8 py-2 rounded-full bg-white/20 hover:bg-white/40 text-white font-semibold transition mb-8"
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
            className="w-1/2 h-full flex flex-col items-center justify-center bg-black/90"
            animate={{ x: isLogin ? 0 : '-100%' }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 z-10 p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="w-full max-w-md px-8 py-12">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-backgroundColor mb-2">
                  {isLogin ? 'Welcome Back' : 'Create Account'}
                </h1>
                <p className="text-base text-gray-500">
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
              <p className="text-sm text-center text-gray-600 mt-6">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-brightColor hover:underline font-medium"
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