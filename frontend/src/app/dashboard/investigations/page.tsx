'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import DashboardLayout from '@/components/DashboardLayout';
import { apiService } from '@/services/api';
import { 
  Search, Filter, Plus, AlertTriangle, Clock, CheckCircle, 
  ArrowUp, User, Calendar, FileText, Eye, MessageSquare,
  TrendingUp, Shield, Target
} from 'lucide-react';

interface Investigation {
  investigation_id: string;
  title: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'closed' | 'escalated';
  assigned_to: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  due_date: string;
  related_alert_count: number;
  related_user_count: number;
}

export default function InvestigationsPage() {
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('auth_token');
    if (!token) {
      router.push('/');
      return;
    }

    fetchInvestigations();
  }, [router, statusFilter, priorityFilter, assigneeFilter]);

  const fetchInvestigations = async () => {
    try {
      setLoading(true);
      // This would call the actual API endpoint
      // For now, using mock data
      const mockData = [
        {
          investigation_id: 'INV-12345678',
          title: 'High-Risk Activity Investigation - User john.doe',
          priority: 'high' as const,
          status: 'in_progress' as const,
          assigned_to: 'senior_analyst',
          created_by: 'auto_system',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          due_date: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString(),
          related_alert_count: 3,
          related_user_count: 1
        },
        {
          investigation_id: 'INV-87654321',
          title: 'Privilege Escalation Investigation - Multiple Users',
          priority: 'critical' as const,
          status: 'open' as const,
          assigned_to: 'security_lead',
          created_by: 'admin',
          created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          due_date: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          related_alert_count: 7,
          related_user_count: 4
        },
        {
          investigation_id: 'INV-11223344',
          title: 'Unusual Data Access Pattern Investigation',
          priority: 'medium' as const,
          status: 'closed' as const,
          assigned_to: 'security_analyst',
          created_by: 'auto_system',
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          due_date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          related_alert_count: 2,
          related_user_count: 1
        }
      ];
      setInvestigations(mockData);
    } catch (error) {
      console.error('Failed to fetch investigations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInvestigations = investigations.filter(inv => {
    const matchesSearch = inv.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inv.investigation_id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || inv.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === 'all' || inv.assigned_to === assigneeFilter;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'in_progress': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'closed': return 'text-green-600 bg-green-100 border-green-200';
      case 'escalated': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return AlertTriangle;
      case 'in_progress': return Clock;
      case 'closed': return CheckCircle;
      case 'escalated': return ArrowUp;
      default: return AlertTriangle;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOverdue = (dueDateString: string, status: string) => {
    if (status === 'closed') return false;
    return new Date(dueDateString) < new Date();
  };

  const getUniqueAssignees = () => {
    const assignees = [...new Set(investigations.map(inv => inv.assigned_to))];
    return assignees.sort();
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

  return (
    <DashboardLayout>
      <div className="space-y-8 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-extrabold text-white mb-2 animate-fade-in-up">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
                Investigation Management
              </span>
            </h1>
            <p className="text-gray-400 text-lg animate-fade-in-up animation-delay-100">
              Track and manage security investigations and alert workflows
            </p>
          </div>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary-glow"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Investigation
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-fade-in-up animation-delay-200">
          {[
            {
              title: 'Open Investigations',
              value: investigations.filter(i => i.status === 'open').length,
              icon: AlertTriangle,
              color: 'text-blue-600',
              bgColor: 'bg-blue-100'
            },
            {
              title: 'In Progress',
              value: investigations.filter(i => i.status === 'in_progress').length,
              icon: Clock,
              color: 'text-yellow-600',
              bgColor: 'bg-yellow-100'
            },
            {
              title: 'High Priority',
              value: investigations.filter(i => ['high', 'critical'].includes(i.priority)).length,
              icon: TrendingUp,
              color: 'text-red-600',
              bgColor: 'bg-red-100'
            },
            {
              title: 'Overdue',
              value: investigations.filter(i => isOverdue(i.due_date, i.status)).length,
              icon: Calendar,
              color: 'text-purple-600',
              bgColor: 'bg-purple-100'
            }
          ].map((stat, index) => (
            <div key={stat.title} className="card">
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-400 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-white">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card animate-fade-in-up animation-delay-300">
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search investigations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="closed">Closed</option>
                <option value="escalated">Escalated</option>
              </select>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              {/* Assignee Filter */}
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Assignees</option>
                {getUniqueAssignees().map(assignee => (
                  <option key={assignee} value={assignee}>{assignee}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Investigations Table */}
        <div className="card animate-fade-in-up animation-delay-400">
          <div className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-800/50 border-b border-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Investigation
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Assignee
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Related
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {filteredInvestigations.map((investigation) => {
                    const StatusIcon = getStatusIcon(investigation.status);
                    const overdue = isOverdue(investigation.due_date, investigation.status);
                    
                    return (
                      <tr key={investigation.investigation_id} className="hover:bg-gray-800/50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium text-white mb-1">
                              {investigation.investigation_id}
                            </div>
                            <div className="text-sm text-gray-400 max-w-xs truncate">
                              {investigation.title}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Created {formatDate(investigation.created_at)}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(investigation.priority)}`}>
                            {investigation.priority.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <StatusIcon className="h-4 w-4 text-gray-400" />
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(investigation.status)}`}>
                              {investigation.status.replace('_', ' ').toUpperCase()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-300">
                              {investigation.assigned_to}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`text-sm ${overdue ? 'text-red-400' : 'text-gray-300'}`}>
                            {formatDate(investigation.due_date)}
                            {overdue && (
                              <div className="text-xs text-red-400 mt-1">
                                Overdue
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-300">
                            <div>{investigation.related_alert_count} alerts</div>
                            <div>{investigation.related_user_count} users</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => router.push(`/dashboard/investigations/${investigation.investigation_id}`)}
                              className="text-blue-400 hover:text-blue-300 transition-colors"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              className="text-green-400 hover:text-green-300 transition-colors"
                              title="Add Note"
                            >
                              <MessageSquare className="h-4 w-4" />
                            </button>
                            <button
                              className="text-yellow-400 hover:text-yellow-300 transition-colors"
                              title="Update Status"
                            >
                              <FileText className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {filteredInvestigations.length === 0 && (
          <div className="text-center py-12">
            <Shield className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No investigations found</h3>
            <p className="text-gray-400">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all'
                ? 'Try adjusting your filters or search terms.'
                : 'No investigations have been created yet.'}
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
