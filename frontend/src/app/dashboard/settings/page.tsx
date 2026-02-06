'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import DashboardLayout from '@/components/DashboardLayout';
import { apiService } from '@/services/api';
import { Settings, Shield, Database, Bell, Sliders, Save, RotateCcw, CheckCircle, AlertCircle, Clock, Zap, Lock, Activity, Palette } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    riskThresholds: {
      low: 0.3,
      medium: 0.5,
      high: 0.7
    },
    dataManagement: {
      retentionDays: 90,
      anonymizeOldData: true
    },
    systemPerformance: {
      agentHeartbeatTimeout: 60,
      mlRetrainInterval: 24
    },
    notifications: {
      emailAlerts: true,
      dashboardNotifications: true
    }
  });
  
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('auth_token');
    if (!token) {
      router.push('/');
      return;
    }
    loadSettings();
  }, [router]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const backendSettings = await apiService.getSettings();
      if (Object.keys(backendSettings).length > 0) {
        setSettings(backendSettings);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (category: string, setting: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [setting]: value
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await apiService.updateSettings(settings);
      console.log('Settings saved successfully:', response);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        alert(`Failed to save settings: ${error.response.data.detail || 'Server error'}`);
      } else if (error.request) {
        console.error('No response received:', error.request);
        alert('Failed to save settings: No response from server. Please check your connection.');
      } else {
        console.error('Error:', error.message);
        alert(`Failed to save settings: ${error.message}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings({
      riskThresholds: {
        low: 0.3,
        medium: 0.5,
        high: 0.7
      },
      dataManagement: {
        retentionDays: 90,
        anonymizeOldData: true
      },
      systemPerformance: {
        agentHeartbeatTimeout: 60,
        mlRetrainInterval: 24
      },
      notifications: {
        emailAlerts: true,
        dashboardNotifications: true
      }
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-400 text-lg">Loading system configuration...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Modern Header Section */}
          <div className="relative mb-12">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-purple-600/5 to-cyan-600/5 rounded-3xl"></div>
            <div className="absolute inset-0 opacity-40" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
            
            <div className="relative p-8">
              <div className="flex items-start justify-between">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur-lg opacity-75"></div>
                      <div className="relative p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl">
                        <Settings className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div>
                      <h1 className="text-5xl font-extrabold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                        System Configuration
                      </h1>
                      <p className="text-xl text-gray-400 font-light mt-2">
                        Precision controls for intelligent threat detection
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-green-400 text-sm font-medium">System Operational</span>
                    </div>
                    {saved && (
                      <div className="flex items-center space-x-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full animate-fade-in">
                        <CheckCircle className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-400 text-sm font-medium">Settings Saved</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleReset}
                    className="group relative px-6 py-3 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-600/50 hover:border-slate-500/50 rounded-xl transition-all duration-300 backdrop-blur-sm"
                  >
                    <div className="flex items-center space-x-2">
                      <RotateCcw className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                      <span className="text-gray-400 group-hover:text-white font-medium transition-colors">Reset</span>
                    </div>
                  </button>
                  
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="group relative px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative flex items-center space-x-2">
                      {saving ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span className="text-white font-medium">Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-5 h-5 text-white" />
                          <span className="text-white font-medium">Save Changes</span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            
            {/* Risk Thresholds Card */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-3xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <div className="relative bg-slate-800/40 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 hover:border-slate-600/50 transition-all duration-500">
                <div className="flex items-center space-x-4 mb-8">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl blur opacity-75"></div>
                    <div className="relative p-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl">
                      <Shield className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Risk Thresholds</h2>
                    <p className="text-gray-400">Define behavioral risk boundaries</p>
                  </div>
                </div>

                <div className="space-y-8">
                  {/* Low Risk Threshold */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-lg font-semibold text-gray-200">Low Risk Threshold</label>
                      <div className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-lg">
                        <span className="text-green-400 font-mono text-sm">{settings.riskThresholds.low.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={settings.riskThresholds.low}
                        onChange={(e) => handleSettingChange('riskThresholds', 'low', parseFloat(e.target.value))}
                        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-green"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>0.00</span>
                        <span>Safe Zone</span>
                        <span>1.00</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500">Users below this threshold are considered low risk</p>
                  </div>

                  {/* Medium Risk Threshold */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-lg font-semibold text-gray-200">Medium Risk Threshold</label>
                      <div className="px-3 py-1 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
                        <span className="text-yellow-400 font-mono text-sm">{settings.riskThresholds.medium.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={settings.riskThresholds.medium}
                        onChange={(e) => handleSettingChange('riskThresholds', 'medium', parseFloat(e.target.value))}
                        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-yellow"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>0.00</span>
                        <span>Caution Zone</span>
                        <span>1.00</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500">Users above this threshold require monitoring</p>
                  </div>

                  {/* High Risk Threshold */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-lg font-semibold text-gray-200">High Risk Threshold</label>
                      <div className="px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-lg">
                        <span className="text-red-400 font-mono text-sm">{settings.riskThresholds.high.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={settings.riskThresholds.high}
                        onChange={(e) => handleSettingChange('riskThresholds', 'high', parseFloat(e.target.value))}
                        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-red"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>0.00</span>
                        <span>Danger Zone</span>
                        <span>1.00</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500">Users above this threshold trigger immediate alerts</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Data Management Card */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-3xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <div className="relative bg-slate-800/40 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 hover:border-slate-600/50 transition-all duration-500">
                <div className="flex items-center space-x-4 mb-8">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl blur opacity-75"></div>
                    <div className="relative p-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
                      <Database className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Data Management</h2>
                    <p className="text-gray-400">Control data retention and privacy</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-lg font-semibold text-gray-200">Data Retention Period</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="7"
                        max="365"
                        value={settings.dataManagement.retentionDays}
                        onChange={(e) => handleSettingChange('dataManagement', 'retentionDays', parseInt(e.target.value))}
                        className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white text-lg font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">days</div>
                    </div>
                    <p className="text-sm text-gray-500">Events and alerts older than this will be purged</p>
                  </div>

                  <div className="space-y-3">
                    <label className="text-lg font-semibold text-gray-200">Anonymize Old Data</label>
                    <div className="relative">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.dataManagement.anonymizeOldData}
                          onChange={(e) => handleSettingChange('dataManagement', 'anonymizeOldData', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-14 h-7 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-cyan-500"></div>
                        <span className="ml-4 text-gray-300">{settings.dataManagement.anonymizeOldData ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    </div>
                    <p className="text-sm text-gray-500">Automatically anonymize data after retention period</p>
                  </div>
                </div>
              </div>
            </div>

            {/* System Performance Card */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-3xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <div className="relative bg-slate-800/40 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 hover:border-slate-600/50 transition-all duration-500">
                <div className="flex items-center space-x-4 mb-8">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl blur opacity-75"></div>
                    <div className="relative p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                      <Zap className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">System Performance</h2>
                    <p className="text-gray-400">Optimize system behavior</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-lg font-semibold text-gray-200">Agent Heartbeat Timeout</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="30"
                        max="300"
                        value={settings.systemPerformance.agentHeartbeatTimeout}
                        onChange={(e) => handleSettingChange('systemPerformance', 'agentHeartbeatTimeout', parseInt(e.target.value))}
                        className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white text-lg font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">seconds</div>
                    </div>
                    <p className="text-sm text-gray-500">Time before an inactive agent is flagged</p>
                  </div>

                  <div className="space-y-3">
                    <label className="text-lg font-semibold text-gray-200">ML Model Retrain Interval</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="72"
                        value={settings.systemPerformance.mlRetrainInterval}
                        onChange={(e) => handleSettingChange('systemPerformance', 'mlRetrainInterval', parseInt(e.target.value))}
                        className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white text-lg font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">hours</div>
                    </div>
                    <p className="text-sm text-gray-500">Frequency for retraining ML models with new data</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Notifications Card */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-3xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <div className="relative bg-slate-800/40 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 hover:border-slate-600/50 transition-all duration-500">
                <div className="flex items-center space-x-4 mb-8">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl blur opacity-75"></div>
                    <div className="relative p-3 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl">
                      <Bell className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Notifications</h2>
                    <p className="text-gray-400">Configure alert preferences</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-lg font-semibold text-gray-200">Email Alerts</label>
                    <div className="relative">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.notifications.emailAlerts}
                          onChange={(e) => handleSettingChange('notifications', 'emailAlerts', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-14 h-7 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-orange-500 peer-checked:to-yellow-500"></div>
                        <span className="ml-4 text-gray-300">{settings.notifications.emailAlerts ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    </div>
                    <p className="text-sm text-gray-500">Receive email notifications for critical alerts</p>
                  </div>
                  
                  <div className="space-y-3">
                    <label className="text-lg font-semibold text-gray-200">Dashboard Notifications</label>
                    <div className="relative">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.notifications.dashboardNotifications}
                          onChange={(e) => handleSettingChange('notifications', 'dashboardNotifications', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-14 h-7 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-orange-500 peer-checked:to-yellow-500"></div>
                        <span className="ml-4 text-gray-300">{settings.notifications.dashboardNotifications ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    </div>
                    <p className="text-sm text-gray-500">Show real-time alerts directly on the dashboard</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}