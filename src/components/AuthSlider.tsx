"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  const buttonClasses = "w-full text-white" +
    " bg-[#797987] hover:bg-[#5e5e6e] focus:ring-4 focus:outline-none focus:ring-[#797987]/50" +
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
    <div className="fixed inset-0 w-screen h-screen z-50 bg-white" style={{ minHeight: '100vh', minWidth: '100vw' }}>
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
      <div className="relative w-full h-full z-10 overflow-hidden">
        {/* Left Panel */}
        <motion.div
          className="absolute top-0 left-0 h-full w-full md:w-1/2 flex flex-col items-center justify-start"
          style={{ background: '#797987', color: 'white', zIndex: 2 }}
          animate={{ x: isLogin ? '0%' : '100%' }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        >
          <div className="flex flex-col items-center w-full h-full mt-20">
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
        {/* Right Panel (Form) */}
        <motion.div
          className="absolute top-0 right-0 h-full w-full md:w-1/2 flex flex-col items-center justify-center px-8 py-12 bg-white"
          animate={{ x: isLogin ? '0%' : '-100%' }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          style={{ zIndex: 3 }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-backgroundColor mb-2">
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h1>
              <p className="text-gray-500">
                {isLogin ? 'Sign in to your account' : 'Sign up to get started'}
              </p>
            </div>
            {isLogin ? (
              <SignInForm
                formData={formData}
                handleInputChange={handleInputChange}
                //handleSubmit={handleSubmit}
                buttonClasses={buttonClasses}
                buttonForGFT={buttonForGFT}
              />
            ) : (
              <SignUpForm
                formData={formData}
                handleInputChange={handleInputChange}
                //handleSubmit={handleSubmit}
                buttonClasses={buttonClasses}
                buttonForGFT={buttonForGFT}
              />
            )}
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
  );
};

export default AuthSlider;