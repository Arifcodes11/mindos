"use client";

import React from 'react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';

interface SignUpFormProps {
  formData: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
  };
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  buttonClasses: string;
  buttonForGFT: string;
}

const SignUpForm: React.FC<SignUpFormProps> = ({
  formData,
  handleInputChange,
  buttonClasses,
  buttonForGFT,
}) => {
  return (
    <form className="space-y-4">
      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-gray-400 mb-1 [font-family:'Space_Grotesk']">
          Full Name
        </label>
        <input
          type="text"
          id="fullName"
          name="fullName"
          value={formData.fullName}
          onChange={handleInputChange}
          className="w-full px-4 py-2.5 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 [font-family:'Space_Grotesk'] backdrop-blur-sm"
          placeholder="Enter your full name"
          required
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-400 mb-1 [font-family:'Space_Grotesk']">
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          className="w-full px-4 py-2.5 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 [font-family:'Space_Grotesk'] backdrop-blur-sm"
          placeholder="Enter your email"
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-400 mb-1 [font-family:'Space_Grotesk']">
          Password
        </label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleInputChange}
          className="w-full px-4 py-2.5 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 [font-family:'Space_Grotesk'] backdrop-blur-sm"
          placeholder="Create a password"
          required
        />
      </div>
      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-400 mb-1 [font-family:'Space_Grotesk']">
          Confirm Password
        </label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          className="w-full px-4 py-2.5 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 [font-family:'Space_Grotesk'] backdrop-blur-sm"
          placeholder="Confirm your password"
          required
        />
      </div>
      <button type="submit" className={buttonClasses}>
        Sign up
      </button>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white/[0.02] text-gray-400 [font-family:'Space_Grotesk'] backdrop-blur-sm">
            Or continue with
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className={buttonForGFT}>
          <FcGoogle className="w-5 h-5 mr-2" />
          Google
        </button>
        <button type="button" className={buttonForGFT}>
          <FaGithub className="w-5 h-5 mr-2" />
          GitHub
        </button>
      </div>
    </form>
  );
};

export default SignUpForm;