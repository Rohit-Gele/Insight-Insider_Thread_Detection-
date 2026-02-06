'use client';

import { Users, AlertTriangle, Shield, Activity, TrendingUp, TrendingDown, Brain, Eye } from 'lucide-react';

interface StatsCardsProps {
  stats: {
    total_users: number;
    high_risk_users: number;
    open_alerts: number;
    system_status: string;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Total Users',
      value: stats.total_users,
      icon: Users,
      gradient: 'from-blue-500 to-cyan-500',
      glow: 'glow-blue',
      change: '+12.5%',
      changeType: 'increase' as const,
      description: 'Active monitored users',
    },
    {
      title: 'High Risk Users',
      value: stats.high_risk_users,
      icon: AlertTriangle,
      gradient: 'from-red-500 to-pink-500',
      glow: 'glow-red',
      change: '-8.2%',
      changeType: 'decrease' as const,
      description: 'Users flagged as high risk',
    },
    {
      title: 'Active Alerts',
      value: stats.open_alerts,
      icon: Shield,
      gradient: 'from-yellow-500 to-orange-500',
      glow: 'glow-yellow',
      change: '+15.3%',
      changeType: 'increase' as const,
      description: 'Unresolved security alerts',
    },
    {
      title: 'AI Status',
      value: stats.system_status,
      icon: Brain,
      gradient: stats.system_status === 'OPERATIONAL' ? 'from-green-500 to-emerald-500' : 'from-red-500 to-pink-500',
      glow: stats.system_status === 'OPERATIONAL' ? 'glow-green' : 'glow-red',
      change: stats.system_status === 'OPERATIONAL' ? 'Online' : 'Offline',
      changeType: 'neutral' as const,
      description: 'Machine learning engine',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className={`card group hover:scale-105 ${card.glow} fade-in`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className={`relative p-3 rounded-xl bg-gradient-to-r ${card.gradient}`}>
                <Icon className="h-6 w-6 text-white" />
                <div className={`absolute inset-0 bg-gradient-to-r ${card.gradient} rounded-xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity`}></div>
              </div>
              
              <div className="flex items-center space-x-1">
                {card.changeType === 'increase' && (
                  <TrendingUp className="h-4 w-4 text-green-400" />
                )}
                {card.changeType === 'decrease' && (
                  <TrendingDown className="h-4 w-4 text-red-400" />
                )}
                {card.changeType === 'neutral' && (
                  <Activity className="h-4 w-4 text-blue-400 animate-pulse" />
                )}
                <span className={`text-sm font-medium ${
                  card.changeType === 'increase' ? 'text-green-400' : 
                  card.changeType === 'decrease' ? 'text-red-400' : 'text-blue-400'
                }`}>
                  {card.change}
                </span>
              </div>
            </div>
            
            {/* Content */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-400">{card.title}</h3>
              <p className="text-3xl font-bold text-white">
                {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
              </p>
              <p className="text-xs text-gray-500">{card.description}</p>
            </div>
            
            {/* Progress visualization */}
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Activity</span>
                <span>{typeof card.value === 'number' ? `${Math.min(card.value * 2, 100)}%` : '85%'}</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r ${card.gradient} rounded-full transition-all duration-1000 ease-out shimmer`}
                  style={{ 
                    width: typeof card.value === 'number' ? `${Math.min(card.value * 2, 100)}%` : '85%',
                    animationDelay: `${index * 0.2}s`
                  }}
                />
              </div>
            </div>

            {/* Hover effect overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none"></div>
          </div>
        );
      })}
    </div>
  );
}