'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Brain, Network, Zap } from 'lucide-react';

interface Explanations {
  isolation_forest: {
    score: number;
    top_features: string[];
  };
  autoencoder: {
    score: number;
    anomalous_features: string[];
  };
  graph_neural_network: {
    score: number;
    relationship_anomalies: string[];
  };
}

interface ExplanabilityPanelsProps {
  explanations: Explanations;
}

export default function ExplanabilityPanels({ explanations }: ExplanabilityPanelsProps) {
  const modelData = [
    {
      name: 'Isolation Forest',
      score: explanations.isolation_forest.score,
      icon: Zap,
      color: 'bg-blue-500',
    },
    {
      name: 'Autoencoder',
      score: explanations.autoencoder.score,
      icon: Brain,
      color: 'bg-green-500',
    },
    {
      name: 'Graph Neural Network',
      score: explanations.graph_neural_network.score,
      icon: Network,
      color: 'bg-purple-500',
    },
  ];

  const chartData = modelData.map(model => ({
    name: model.name.split(' ')[0], // Shortened name for chart
    score: model.score,
    fullName: model.name,
  }));

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Risk Score Explanations</h3>
      
      {/* Model Scores Overview */}
      <div className="bg-white rounded-lg shadow p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Model Contributions</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 1]} />
              <Tooltip 
                formatter={(value: any, name: any, props: any) => [
                  value.toFixed(3), 
                  props.payload.fullName
                ]}
              />
              <Bar dataKey="score" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Isolation Forest Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Zap className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h4 className="text-md font-medium text-gray-900">Isolation Forest</h4>
              <p className="text-sm text-gray-500">Statistical Anomalies</p>
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Anomaly Score</span>
              <span className="text-lg font-bold text-blue-600">
                {explanations.isolation_forest.score.toFixed(3)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${explanations.isolation_forest.score * 100}%` }}
              ></div>
            </div>
          </div>
          
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Top Risk Features</h5>
            <div className="space-y-2">
              {explanations.isolation_forest.top_features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">{feature.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Autoencoder Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <Brain className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h4 className="text-md font-medium text-gray-900">Autoencoder</h4>
              <p className="text-sm text-gray-500">Behavioral Patterns</p>
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Reconstruction Error</span>
              <span className="text-lg font-bold text-green-600">
                {explanations.autoencoder.score.toFixed(3)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${explanations.autoencoder.score * 100}%` }}
              ></div>
            </div>
          </div>
          
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Anomalous Features</h5>
            <div className="space-y-2">
              {explanations.autoencoder.anomalous_features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">{feature.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Graph Neural Network Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Network className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h4 className="text-md font-medium text-gray-900">Graph Neural Network</h4>
              <p className="text-sm text-gray-500">Relationship Anomalies</p>
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Graph Anomaly Score</span>
              <span className="text-lg font-bold text-purple-600">
                {explanations.graph_neural_network.score.toFixed(3)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-purple-600 h-2 rounded-full" 
                style={{ width: `${explanations.graph_neural_network.score * 100}%` }}
              ></div>
            </div>
          </div>
          
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Relationship Anomalies</h5>
            <div className="space-y-2">
              {explanations.graph_neural_network.relationship_anomalies.map((anomaly, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">{anomaly}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
