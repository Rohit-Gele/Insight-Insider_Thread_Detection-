'use client';

import { useMemo } from 'react';

interface User {
  id: number;
  user_id: string;
  username: string;
  risk_score: number;
  department: string;
}

interface RiskHeatmapProps {
  users: User[];
}

export default function RiskHeatmap({ users }: RiskHeatmapProps) {
  const heatmapData = useMemo(() => {
    const departments = Array.from(new Set(users.map(user => user.department)));
    const riskBuckets = ['Low (0-0.4)', 'Medium (0.4-0.7)', 'High (0.7-1.0)'];
    
    const data = departments.map(dept => {
      const deptUsers = users.filter(user => user.department === dept);
      const lowRisk = deptUsers.filter(user => user.risk_score < 0.4).length;
      const mediumRisk = deptUsers.filter(user => user.risk_score >= 0.4 && user.risk_score <= 0.7).length;
      const highRisk = deptUsers.filter(user => user.risk_score > 0.7).length;
      
      return {
        department: dept,
        low: lowRisk,
        medium: mediumRisk,
        high: highRisk,
        total: deptUsers.length,
      };
    });
    
    return data;
  }, [users]);

  const getRiskColor = (count: number, total: number, riskLevel: string) => {
    if (total === 0) return 'bg-gray-100';
    const percentage = (count / total) * 100;
    
    if (riskLevel === 'high') {
      if (percentage > 50) return 'bg-red-500';
      if (percentage > 25) return 'bg-red-400';
      if (percentage > 0) return 'bg-red-300';
      return 'bg-gray-100';
    } else if (riskLevel === 'medium') {
      if (percentage > 50) return 'bg-yellow-500';
      if (percentage > 25) return 'bg-yellow-400';
      if (percentage > 0) return 'bg-yellow-300';
      return 'bg-gray-100';
    } else {
      if (percentage > 50) return 'bg-green-500';
      if (percentage > 25) return 'bg-green-400';
      if (percentage > 0) return 'bg-green-300';
      return 'bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Risk Distribution by Department</h3>
      
      <div className="space-y-4">
        {heatmapData.map((dept, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">{dept.department}</span>
              <span className="text-xs text-gray-500">{dept.total} users</span>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center">
                <div className={`h-8 rounded flex items-center justify-center text-white text-sm font-medium ${getRiskColor(dept.low, dept.total, 'low')}`}>
                  {dept.low}
                </div>
                <div className="text-xs text-gray-500 mt-1">Low</div>
              </div>
              
              <div className="text-center">
                <div className={`h-8 rounded flex items-center justify-center text-white text-sm font-medium ${getRiskColor(dept.medium, dept.total, 'medium')}`}>
                  {dept.medium}
                </div>
                <div className="text-xs text-gray-500 mt-1">Medium</div>
              </div>
              
              <div className="text-center">
                <div className={`h-8 rounded flex items-center justify-center text-white text-sm font-medium ${getRiskColor(dept.high, dept.total, 'high')}`}>
                  {dept.high}
                </div>
                <div className="text-xs text-gray-500 mt-1">High</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {heatmapData.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No data available
        </div>
      )}
    </div>
  );
}
