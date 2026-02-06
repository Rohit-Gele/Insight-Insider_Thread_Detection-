'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, Cell, PieChart, Pie, RadialBarChart, RadialBar,
  LineChart, Line, Area, AreaChart
} from 'recharts';
import { 
  TrendingUp, TrendingDown, AlertTriangle, Info, 
  Eye, EyeOff, BarChart3, PieChart as PieChartIcon,
  Target, Zap, Brain, Network
} from 'lucide-react';

interface SHAPValue {
  feature: string;
  value: number;
  impact: 'positive' | 'negative' | 'neutral';
  importance: number;
  baseline: number;
  current_value: number;
}

interface GraphFeature {
  centrality_anomaly: number;
  clustering_anomaly: number;
  path_anomaly: number;
  community_anomaly: number;
  degree_centrality: number;
  betweenness_centrality: number;
  clustering_coefficient: number;
}

interface PeerAnalysis {
  peer_risk_score: number;
  feature_deviations: Record<string, number>;
  department: string;
  baseline_comparison: Record<string, number>;
}

interface InteractiveSHAPVisualizationProps {
  explanations: {
    isolation_forest?: {
      score: number;
      shap_values: Record<string, number>;
      top_features: string[];
    };
    autoencoder?: {
      score: number;
      reconstruction_error: number;
      anomalous_features: string[];
    };
    graph_neural_network?: {
      score: number;
      relationship_anomalies: string[];
    };
    graph_insights?: {
      graph_features: GraphFeature;
      connections_count: number;
      department_distribution: Record<string, number>;
      recent_interactions: number;
      interaction_types: string[];
      active_hours: number[];
      cross_department_connections: number;
    };
    peer_analysis?: PeerAnalysis;
    dynamic_thresholds?: {
      low: number;
      medium: number;
      high: number;
    };
  };
  userId: string;
  riskScore: number;
}

export default function InteractiveSHAPVisualization({ 
  explanations, 
  userId, 
  riskScore 
}: InteractiveSHAPVisualizationProps) {
  const [activeView, setActiveView] = useState<'shap' | 'graph' | 'peer' | 'combined'>('shap');
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(true);

  // Process SHAP values
  const shapData = useMemo(() => {
    if (!explanations.isolation_forest?.shap_values) return [];
    
    return Object.entries(explanations.isolation_forest.shap_values)
      .map(([feature, value]) => ({
        feature: feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        value: Math.abs(value),
        impact: value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral',
        rawValue: value,
        importance: Math.abs(value) * 100
      }))
      .sort((a, b) => b.value - a.value);
  }, [explanations.isolation_forest?.shap_values]);

  // Process graph features
  const graphData = useMemo(() => {
    if (!explanations.graph_insights?.graph_features) return [];
    
    const features = explanations.graph_insights.graph_features;
    return [
      { name: 'Centrality Anomaly', value: features.centrality_anomaly * 100, color: '#ef4444' },
      { name: 'Clustering Anomaly', value: features.clustering_anomaly * 100, color: '#f97316' },
      { name: 'Path Anomaly', value: features.path_anomaly * 100, color: '#eab308' },
      { name: 'Community Anomaly', value: features.community_anomaly * 100, color: '#22c55e' }
    ];
  }, [explanations.graph_insights?.graph_features]);

  // Process peer comparison data
  const peerData = useMemo(() => {
    if (!explanations.peer_analysis?.feature_deviations) return [];
    
    return Object.entries(explanations.peer_analysis.feature_deviations)
      .map(([feature, deviation]) => ({
        feature: feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        deviation: deviation * 100,
        baseline: explanations.peer_analysis?.baseline_comparison[feature] || 0,
        isPositive: deviation > 0
      }))
      .sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation));
  }, [explanations.peer_analysis]);

  // Risk level determination
  const getRiskLevel = (score: number) => {
    const thresholds = explanations.dynamic_thresholds || { low: 0.3, medium: 0.5, high: 0.7 };
    if (score >= thresholds.high) return { level: 'High', color: '#ef4444', bgColor: 'bg-red-100' };
    if (score >= thresholds.medium) return { level: 'Medium', color: '#f59e0b', bgColor: 'bg-yellow-100' };
    return { level: 'Low', color: '#10b981', bgColor: 'bg-green-100' };
  };

  const riskLevel = getRiskLevel(riskScore);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg border border-gray-700">
          <p className="font-medium">{label}</p>
          <p className="text-blue-400">
            Impact: {payload[0].value.toFixed(3)}
          </p>
          {selectedFeature === label && (
            <div className="mt-2 text-sm text-gray-300">
              <p>This feature contributes {payload[0].value > 0 ? 'positively' : 'negatively'} to the risk score</p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  const ViewSelector = () => (
    <div className="flex space-x-2 mb-6">
      {[
        { id: 'shap', label: 'SHAP Analysis', icon: BarChart3 },
        { id: 'graph', label: 'Graph Features', icon: Network },
        { id: 'peer', label: 'Peer Comparison', icon: Target },
        { id: 'combined', label: 'Combined View', icon: Brain }
      ].map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setActiveView(id as any)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
            activeView === id
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <Icon className="h-4 w-4" />
          <span className="text-sm font-medium">{label}</span>
        </button>
      ))}
    </div>
  );

  const SHAPView = () => (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Zap className="h-5 w-5 text-blue-400" />
              <div>
                <h3 className="text-lg font-bold text-white">SHAP Feature Importance</h3>
                <p className="text-sm text-gray-400">Individual feature contributions to risk score</p>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${riskLevel.bgColor} text-gray-800`}>
              {riskLevel.level} Risk: {riskScore.toFixed(3)}
            </div>
          </div>
        </div>
        <div className="p-6">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={shapData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="feature" 
                angle={-45}
                textAnchor="end"
                height={100}
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis stroke="#9ca3af" />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="value" 
                onClick={(data) => setSelectedFeature(data.feature)}
                cursor="pointer"
              >
                {shapData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.impact === 'positive' ? '#ef4444' : '#10b981'}
                    opacity={selectedFeature === entry.feature ? 1 : 0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {selectedFeature && (
        <div className="card">
          <div className="card-header">
            <Info className="h-5 w-5 text-blue-400" />
            <h3 className="text-lg font-bold text-white">Feature Details: {selectedFeature}</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {shapData.filter(d => d.feature === selectedFeature).map(feature => (
                <div key={feature.feature} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    {feature.impact === 'positive' ? (
                      <TrendingUp className="h-4 w-4 text-red-400" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-green-400" />
                    )}
                    <span className="text-sm text-gray-300">
                      {feature.impact === 'positive' ? 'Increases Risk' : 'Decreases Risk'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {feature.rawValue.toFixed(4)}
                  </div>
                  <div className="text-sm text-gray-400">
                    Importance: {feature.importance.toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const GraphView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <Network className="h-5 w-5 text-purple-400" />
            <h3 className="text-lg font-bold text-white">Graph Anomaly Scores</h3>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <RadialBarChart 
                data={graphData} 
                cx="50%" 
                cy="50%" 
                innerRadius="20%" 
                outerRadius="90%"
                startAngle={90}
                endAngle={450}
              >
                <RadialBar dataKey="value" cornerRadius={10} fill="#8884d8">
                  {graphData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </RadialBar>
                <Tooltip />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <Target className="h-5 w-5 text-green-400" />
            <h3 className="text-lg font-bold text-white">Network Metrics</h3>
          </div>
          <div className="p-6 space-y-4">
            {explanations.graph_insights && (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Connections</span>
                  <span className="text-white font-medium">
                    {explanations.graph_insights.connections_count}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Cross-Department</span>
                  <span className="text-white font-medium">
                    {explanations.graph_insights.cross_department_connections}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Recent Interactions</span>
                  <span className="text-white font-medium">
                    {explanations.graph_insights.recent_interactions}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Active Hours</span>
                  <span className="text-white font-medium">
                    {explanations.graph_insights.active_hours?.length || 0}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const PeerView = () => (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <Target className="h-5 w-5 text-orange-400" />
          <div>
            <h3 className="text-lg font-bold text-white">Peer Group Comparison</h3>
            <p className="text-sm text-gray-400">
              Department: {explanations.peer_analysis?.department || 'Unknown'}
            </p>
          </div>
        </div>
        <div className="p-6">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={peerData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="feature" 
                angle={-45}
                textAnchor="end"
                height={100}
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg border border-gray-700">
                        <p className="font-medium">{label}</p>
                        <p className="text-blue-400">
                          Deviation: {data.deviation.toFixed(1)}%
                        </p>
                        <p className="text-gray-300">
                          Baseline: {data.baseline.toFixed(3)}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="deviation">
                {peerData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.isPositive ? '#ef4444' : '#10b981'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const CombinedView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card">
        <div className="card-header">
          <Brain className="h-5 w-5 text-blue-400" />
          <h3 className="text-lg font-bold text-white">Risk Score Breakdown</h3>
        </div>
        <div className="p-6">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Isolation Forest', value: explanations.isolation_forest?.score || 0, fill: '#3b82f6' },
                  { name: 'Autoencoder', value: explanations.autoencoder?.score || 0, fill: '#10b981' },
                  { name: 'Graph Neural Network', value: explanations.graph_neural_network?.score || 0, fill: '#f59e0b' }
                ]}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <AlertTriangle className="h-5 w-5 text-yellow-400" />
          <h3 className="text-lg font-bold text-white">Key Risk Indicators</h3>
        </div>
        <div className="p-6 space-y-4">
          {shapData.slice(0, 5).map((feature, index) => (
            <div key={feature.feature} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  feature.impact === 'positive' ? 'bg-red-400' : 'bg-green-400'
                }`} />
                <span className="text-gray-300 text-sm">{feature.feature}</span>
              </div>
              <span className="text-white font-medium">
                {feature.rawValue.toFixed(3)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Explainable AI Analysis for {userId}
          </h2>
          <p className="text-gray-400">
            Interactive visualization of ML model decisions and risk factors
          </p>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
        >
          {showDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          <span className="text-sm">{showDetails ? 'Hide' : 'Show'} Details</span>
        </button>
      </div>

      {showDetails && (
        <>
          <ViewSelector />
          
          <div className="animate-fade-in">
            {activeView === 'shap' && <SHAPView />}
            {activeView === 'graph' && <GraphView />}
            {activeView === 'peer' && <PeerView />}
            {activeView === 'combined' && <CombinedView />}
          </div>
        </>
      )}
    </div>
  );
}
