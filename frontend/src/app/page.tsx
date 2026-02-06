'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import LoginForm from '@/components/LoginForm';
import { Shield, Brain, Eye, Network, Zap, Lock, TrendingUp, Activity } from 'lucide-react';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('auth_token');
    if (token) {
      setIsAuthenticated(true);
      router.push('/dashboard');
    } else {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="spinner h-12 w-12 glow-blue"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 mesh-bg neural-bg"></div>
      
      {/* Floating orbs */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl float animate-delay-100"></div>
      <div className="absolute top-40 right-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl float animate-delay-300"></div>
      <div className="absolute bottom-20 left-1/3 w-96 h-96 bg-green-500/10 rounded-full blur-3xl float animate-delay-500"></div>

      <div className="relative min-h-screen flex items-center justify-center px-4">
        <div className="max-w-7xl w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            
            {/* Left side - Hero content */}
            <div className="space-y-8 fade-in">
              {/* Logo and title */}
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl glow-blue">
                      <Shield className="h-10 w-10 text-white" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-lg opacity-30 animate-pulse"></div>
                  </div>
                  <div>
                    <h1 className="text-5xl lg:text-6xl font-black text-gradient">
                      ThreatGuard
                    </h1>
                    <p className="text-xl text-gray-400 font-medium">AI-Powered Security</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h2 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
                    Next-Generation
                    <span className="block text-gradient">Insider Threat Detection</span>
                  </h2>
                  
                  <p className="text-xl text-gray-300 leading-relaxed max-w-2xl">
                    Advanced behavioral analytics powered by machine learning to identify security threats before they become breaches. Real-time monitoring with explainable AI insights.
                  </p>
                </div>
              </div>

              {/* Feature grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="card p-4 group">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                      <Brain className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">AI-Powered</h3>
                      <p className="text-sm text-gray-400">Advanced ML algorithms</p>
                    </div>
                  </div>
                </div>

                <div className="card p-4 group">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-500/20 rounded-lg group-hover:bg-purple-500/30 transition-colors">
                      <Eye className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Real-time</h3>
                      <p className="text-sm text-gray-400">Live monitoring</p>
                    </div>
                  </div>
                </div>

                <div className="card p-4 group">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-500/20 rounded-lg group-hover:bg-green-500/30 transition-colors">
                      <Network className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Explainable</h3>
                      <p className="text-sm text-gray-400">Transparent insights</p>
                    </div>
                  </div>
                </div>

                <div className="card p-4 group">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-500/20 rounded-lg group-hover:bg-red-500/30 transition-colors">
                      <Zap className="h-5 w-5 text-red-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Fast</h3>
                      <p className="text-sm text-gray-400">&lt;100ms response</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center space-x-8 pt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gradient glow-pulse">99.7%</div>
                  <div className="text-sm text-gray-400">Accuracy</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gradient glow-pulse animate-delay-200">24/7</div>
                  <div className="text-sm text-gray-400">Monitoring</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gradient glow-pulse animate-delay-400">&lt;1s</div>
                  <div className="text-sm text-gray-400">Detection</div>
                </div>
              </div>
            </div>

            {/* Right side - Login form */}
            <div className="lg:max-w-md mx-auto w-full slide-up animate-delay-300">
              <div className="card p-8 glow-blue">
                <div className="text-center mb-8">
                  <div className="relative inline-block">
                    <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-4 glow-purple">
                      <Lock className="h-8 w-8 text-white" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-lg opacity-30 animate-pulse"></div>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    Secure Access
                  </h3>
                  <p className="text-gray-400">
                    Enter the threat detection dashboard
                  </p>
                </div>

                <LoginForm />

                {/* Demo credentials */}
                <div className="mt-6 p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                  <div className="text-center">
                    <p className="text-sm text-blue-400 font-medium mb-2">Demo Access</p>
                    <div className="flex justify-center space-x-4 text-xs">
                      <div className="bg-black/30 px-3 py-1 rounded-lg">
                        <span className="text-gray-400">User:</span>
                        <span className="text-white ml-1 font-mono">admin</span>
                      </div>
                      <div className="bg-black/30 px-3 py-1 rounded-lg">
                        <span className="text-gray-400">Pass:</span>
                        <span className="text-white ml-1 font-mono">admin123</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technology badges */}
              <div className="flex flex-wrap justify-center gap-3 mt-6">
                <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-xs text-gray-400">
                  Machine Learning
                </div>
                <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-xs text-gray-400">
                  Real-time Analytics
                </div>
                <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-xs text-gray-400">
                  Behavioral Analysis
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent"></div>
    </div>
  );
}