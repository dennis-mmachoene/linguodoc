// ============================================
// src/components/dashboard/StatsCard.jsx
// ============================================
import React from 'react';

const StatsCard = ({ icon: Icon, label, value, color = 'bg-blue-500', trend, loading = false }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
          {loading ? (
            <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
          ) : (
            <div className="flex items-baseline space-x-2">
              <p className="text-3xl font-bold text-gray-900">{value}</p>
              {trend && (
                <span className={`text-sm font-medium ${
                  trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {trend > 0 ? '+' : ''}{trend}%
                </span>
              )}
            </div>
          )}
        </div>
        <div className={`${color} p-4 rounded-xl`}>
          {Icon && <Icon className="w-7 h-7 text-white" />}
        </div>
      </div>
      
      {trend !== undefined && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            {trend > 0 ? 'Increase' : trend < 0 ? 'Decrease' : 'No change'} from last period
          </p>
        </div>
      )}
    </div>
  );
};

export default StatsCard;