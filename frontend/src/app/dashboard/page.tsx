'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import DashboardLayout from '@/components/DashboardLayout';
import StatsCards from '@/components/StatsCards';
import RiskHeatmap from '@/components/RiskHeatmap';
import TopRiskyUsers from '@/components/TopRiskyUsers';
import RealtimeActivity from '@/components/RealtimeActivity';
import { apiService } from '@/services/api';
import { Brain, Shield, TrendingUp, Activity } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('auth_token');
    if (!token) {
      router.push('/');
      return;
    }

    fetchDashboardData();
  }, [router]);

  const fetchDashboardData = async () => {
    try {
      const [statsData, usersData] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getUsers()
      ]);
      setStats(statsData);
      setUsers(usersData);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center space-y-4">
            <div className="spinner h-12 w-12 mx-auto glow-blue"></div>
            <div className="text-gray-400">Loading threat intelligence...</div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl glow-blue">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <span className="text-gradient">Threat Intelligence</span>
            </h1>
            <p className="text-gray-400 text-lg">Real-time security monitoring and behavioral analysis</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-xl">
              <Activity className="h-5 w-5 text-green-400 animate-pulse" />
              <span className="text-green-400 font-medium">Live Monitoring</span>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-400">Last updated</div>
              <div className="text-white font-medium">{new Date().toLocaleTimeString()}</div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="fade-in">
            <StatsCards stats={stats} />
          </div>
        )}

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Risk Heatmap - Takes 2 columns */}
          <div className="xl:col-span-2 fade-in animate-delay-200">
            <div className="card">
              <div className="card-header">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg glow-red">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Risk Distribution</h2>
                    <p className="text-sm text-gray-400">Department-wise threat analysis</p>
                  </div>
                </div>
              </div>
              <RiskHeatmap users={users} />
            </div>
          </div>

          {/* Top Risky Users - Takes 1 column */}
          <div className="fade-in animate-delay-300">
            <div className="card h-full">
              <div className="card-header">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">High Risk Users</h2>
                    <p className="text-sm text-gray-400">Users requiring attention</p>
                  </div>
                </div>
              </div>
              <TopRiskyUsers users={users} />
            </div>
          </div>
        </div>

        {/* Real-time Activity */}
        <div className="fade-in animate-delay-400">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg glow-blue">
                    <Activity className="h-5 w-5 text-white animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Live Activity Stream</h2>
                    <p className="text-sm text-gray-400">Real-time behavioral events and risk scoring</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="status-dot status-online"></div>
                  <span className="text-sm text-green-400">Live</span>
                </div>
              </div>
            </div>
            <RealtimeActivity />
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="fade-in animate-delay-500">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg glow-purple">
                  <Brain className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">AI Insights</h2>
                  <p className="text-sm text-gray-400">Machine learning analysis and predictions</p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-xl border border-blue-500/20">
                <div className="text-2xl font-bold text-blue-400 mb-2">97.3%</div>
                <div className="text-sm text-gray-300">Model Accuracy</div>
                <div className="text-xs text-gray-500 mt-1">Last 24 hours</div>
              </div>
              
              <div className="p-4 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-xl border border-green-500/20">
                <div className="text-2xl font-bold text-green-400 mb-2">847ms</div>
                <div className="text-sm text-gray-300">Avg Response Time</div>
                <div className="text-xs text-gray-500 mt-1">Real-time processing</div>
              </div>
              
              <div className="p-4 bg-gradient-to-br from-red-500/10 to-pink-500/10 rounded-xl border border-red-500/20">
                <div className="text-2xl font-bold text-red-400 mb-2">3</div>
                <div className="text-sm text-gray-300">Anomalies Detected</div>
                <div className="text-xs text-gray-500 mt-1">Requires investigation</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}