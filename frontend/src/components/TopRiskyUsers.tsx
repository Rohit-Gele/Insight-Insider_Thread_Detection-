'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

interface User {
  id: number;
  user_id: string;
  username: string;
  risk_score: number;
  department: string;
  last_activity?: string;
}

interface TopRiskyUsersProps {
  users: User[];
}

export default function TopRiskyUsers({ users }: TopRiskyUsersProps) {
  const topRiskyUsers = users
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 10);

  const getRiskColor = (score: number) => {
    if (score > 0.7) return 'text-red-600 bg-red-100';
    if (score >= 0.4) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const getRiskLevel = (score: number) => {
    if (score > 0.7) return 'HIGH';
    if (score >= 0.4) return 'MEDIUM';
    return 'LOW';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Top Risky Users</h3>
        <AlertTriangle className="h-5 w-5 text-red-500" />
      </div>
      
      <div className="space-y-3">
        {topRiskyUsers.map((user, index) => (
          <Link
            key={user.id}
            href={`/dashboard/users/${user.user_id}`}
            className="block p-3 rounded-lg border hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-900 truncate">
                    {user.username}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRiskColor(user.risk_score)}`}>
                    {getRiskLevel(user.risk_score)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 truncate">{user.department}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user.risk_score.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500">Risk Score</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      
      {topRiskyUsers.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No users found
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t">
        <Link
          href="/dashboard/users"
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          View all users →
        </Link>
      </div>
    </div>
  );
}
