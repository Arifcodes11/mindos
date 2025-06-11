"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';

interface SignInFormProps {
  formData: {
    email: string;
    password: string;
  };
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  buttonClasses: string;
  buttonForGFT: string;
}

const SignInForm: React.FC<SignInFormProps> = ({
  formData,
  handleInputChange,
  buttonClasses,
  buttonForGFT,
}) => {
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(formData.email, formData.password);
    router.push('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
      // TODO: Show error message to user
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          placeholder="Enter your password"
          required
        />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center">
            <input
            id="remember"
              type="checkbox"
            className="h-4 w-4 rounded border-white/10 bg-white/[0.05] text-blue-600 focus:ring-blue-500/50 [font-family:'Space_Grotesk']"
            />
          <label htmlFor="remember" className="ml-2 block text-sm text-gray-400 [font-family:'Space_Grotesk']">
            Remember me
          </label>
        </div>
        <a href="#" className="text-sm text-blue-400 hover:text-purple-400 transition-colors [font-family:'Space_Grotesk']">
          Forgot password?
        </a>
      </div>
      <button type="submit" className={buttonClasses}>
        Sign in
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

export default SignInForm;