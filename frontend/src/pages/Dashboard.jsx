// src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { FileText, TrendingUp, Globe } from 'lucide-react';
import Loading from '../components/common/Loading';
import StatsCard from '../components/dashboard/StatsCard';
import UploadCard from '../components/dashboard/UploadCard';
import { historyAPI } from '../services/api';
import { formatDate, getLanguageName } from '../utils/constants';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentTranslations, setRecentTranslations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch stats
      const statsResponse = await historyAPI.getStats();
      setStats(statsResponse.data.stats);
      
      // Fetch recent translations
      const historyResponse = await historyAPI.getHistory({ page: 1, limit: 5 });
      setRecentTranslations(historyResponse.data.translations);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading message="Loading dashboard..." />;
  }

  const statCards = [
    {
      icon: FileText,
      label: 'Total Translations',
      value: stats?.totalTranslations || 0,
      color: 'bg-blue-500',
    },
    {
      icon: TrendingUp,
      label: 'This Week',
      value: stats?.recentTranslations || 0,
      color: 'bg-green-500',
    },
    {
      icon: History,
      label: 'Most Used Language',
      value: getLanguageName(stats?.mostUsedLanguage) || 'N/A',
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName || 'User'}!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your documents and translations from your dashboard
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={() => navigate('/upload')}
              icon={Upload}
              className="w-full"
              size="lg"
            >
              Upload New Document
            </Button>
            <Button
              onClick={() => navigate('/history')}
              variant="secondary"
              icon={History}
              className="w-full"
              size="lg"
            >
              View Translation History
            </Button>
          </div>
        </div>

        {/* Recent Translations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Translations</h2>
            <button
              onClick={() => navigate('/history')}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View All
            </button>
          </div>

          {recentTranslations.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No translations yet</p>
              <Button onClick={() => navigate('/upload')} icon={Upload}>
                Upload Your First Document
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTranslations.map((translation) => (
                <div
                  key={translation.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/translate/${translation.id}`)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="bg-primary-100 p-2 rounded-lg">
                      <FileText className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {translation.file_name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Translated to {getLanguageName(translation.target_language)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {formatDate(translation.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;