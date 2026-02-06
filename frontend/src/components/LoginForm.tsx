'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { apiService } from '@/services/api';
import { Lock, User, ArrowRight, AlertCircle, Eye, EyeOff, Zap } from 'lucide-react';

export default function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await apiService.login(username, password);
      Cookies.set('auth_token', response.access_token, { expires: 1 });
      router.push('/dashboard');
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    setUsername('admin');
    setPassword('admin123');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Username field */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-300" htmlFor="username">
          Username
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <User className="h-5 w-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
          </div>
          <input
            className="input-field pl-10"
            id="username"
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={loading}
          />
        </div>
      </div>
      
      {/* Password field */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-300" htmlFor="password">
          Password
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
          </div>
          <input
            className="input-field pl-10 pr-10"
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
            onClick={() => setShowPassword(!showPassword)}
            disabled={loading}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
      
      {/* Error message */}
      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl backdrop-blur-sm">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <span className="text-sm text-red-300">{error}</span>
        </div>
      )}
      
      {/* Submit button */}
      <button
        className={`w-full relative group ${
          loading
            ? 'bg-gray-600 cursor-not-allowed'
            : 'btn-primary'
        }`}
        type="submit"
        disabled={loading}
      >
        <div className="flex items-center justify-center space-x-2">
          {loading ? (
            <>
              <div className="spinner h-5 w-5 border-2"></div>
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Access Dashboard</span>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </div>
      </button>
      
      {/* Quick fill button */}
      <button
        type="button"
        onClick={handleQuickFill}
        className="w-full btn-secondary text-sm"
        disabled={loading}
      >
        <div className="flex items-center justify-center space-x-2">
          <Zap className="h-4 w-4" />
          <span>Quick Fill Demo Credentials</span>
        </div>
      </button>
      
      {/* Security notice */}
      <div className="text-center">
        <p className="text-xs text-gray-500">
          Secured with enterprise-grade encryption
        </p>
      </div>
    </form>
  );
}