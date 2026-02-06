'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import Cookies from 'js-cookie';
import DashboardLayout from '@/components/DashboardLayout';
import UserRiskTrend from '@/components/UserRiskTrend';
import UserEvents from '@/components/UserEvents';
import ExplanabilityPanels from '@/components/ExplanabilityPanels';
import { apiService } from '@/services/api';

export default function UserDetailPage() {
  const [userDetail, setUserDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  useEffect(() => {
    const token = Cookies.get('auth_token');
    if (!token) {
      router.push('/');
      return;
    }

    if (userId) {
      fetchUserDetail();
    }
  }, [router, userId]);

  const fetchUserDetail = async () => {
    try {
      const data = await apiService.getUserDetail(userId);
      setUserDetail(data);
    } catch (error) {
      console.error('Failed to fetch user detail:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!userDetail) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">User Not Found</h2>
          <p className="text-gray-600">The requested user could not be found.</p>
        </div>
      </DashboardLayout>
    );
  }

  const getRiskColor = (score: number) => {
    if (score > 0.7) return 'text-red-600 bg-red-100';
    if (score >= 0.4) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{userDetail.user.username}</h1>
            <p className="text-gray-600">User ID: {userDetail.user.user_id}</p>
          </div>
          <div className={`px-4 py-2 rounded-full font-medium ${getRiskColor(userDetail.user.risk_score)}`}>
            Risk Score: {userDetail.user.risk_score.toFixed(2)}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <UserRiskTrend riskTrend={userDetail.risk_trend} />
          </div>
          
          <div className="lg:col-span-2">
            <ExplanabilityPanels explanations={userDetail.explanations} />
          </div>
          
          <div className="lg:col-span-2">
            <UserEvents events={userDetail.recent_events} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
