// src/pages/History.jsx
import React, { useState, useEffect } from 'react';
import { Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import HistoryTable from '../components/history/HistoryTable';
import HistoryItem from '../components/history/HistoryItem';
import { historyAPI } from '../services/api';
import { getLanguageName } from '../utils/constants';
import { toast } from 'react-toastify';

const History = () => {
  const [translations, setTranslations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [pagination.page]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await historyAPI.getHistory({
        page: pagination.page,
        limit: pagination.limit
      });

      setTranslations(response.data.translations);
      setPagination(prev => ({
        ...prev,
        total: response.data.pagination.total,
        totalPages: response.data.pagination.totalPages
      }));
    } catch (error) {
      toast.error('Failed to load translation history');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (translation) => {
    try {
      setDownloading(translation.id);
      
      const response = await historyAPI.downloadTranslation(translation.id);
      
      // Create blob and download
      const blob = new Blob([response.data], { 
        type: translation.output_format 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${translation.file_name.replace(/\.[^/.]+$/, '')}-translated.${
        translation.output_format === 'application/pdf' ? 'pdf' : 'docx'
      }`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Download started!');
    } catch (error) {
      toast.error('Download failed');
      console.error(error);
    } finally {
      setDownloading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this translation?')) {
      return;
    }

    try {
      await historyAPI.deleteTranslation(id);
      toast.success('Translation deleted successfully');
      fetchHistory();
    } catch (error) {
      toast.error('Failed to delete translation');
      console.error(error);
    }
  };

  const filteredTranslations = translations.filter(t =>
    t.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getLanguageName(t.target_language).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  if (loading) {
    return <Loading message="Loading translation history..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Translation History</h1>
          <p className="text-gray-600 mt-2">
            View and manage your past translations
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by file name or language..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        {/* Translations List */}
        {filteredTranslations.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'No translations found matching your search' : 'No translation history yet'}
            </p>
            {!searchTerm && (
              <Button onClick={() => window.location.href = '/upload'}>
                Upload Your First Document
              </Button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      File Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Target Language
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      AI Enhanced
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredTranslations.map((translation) => (
                    <tr key={translation.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <FileText className="w-5 h-5 text-gray-400 mr-3" />
                          <span className="text-sm font-medium text-gray-900">
                            {translation.file_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-900">
                          {getLanguageName(translation.target_language)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-500">
                          {formatDate(translation.created_at)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {translation.enhanced_with_ai ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            No
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleDownload(translation)}
                          disabled={downloading === translation.id}
                          className="inline-flex items-center p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(translation.id)}
                          className="inline-flex items-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-gray-200">
              {filteredTranslations.map((translation) => (
                <div key={translation.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {translation.file_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {getLanguageName(translation.target_language)}
                        </p>
                      </div>
                    </div>
                    {translation.enhanced_with_ai && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        AI
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {formatDate(translation.created_at)}
                  </p>
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => handleDownload(translation)}
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      icon={Download}
                      loading={downloading === translation.id}
                    >
                      Download
                    </Button>
                    <Button
                      onClick={() => handleDelete(translation.id)}
                      variant="danger"
                      size="sm"
                      icon={Trash2}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 px-6 py-4">
            <div className="text-sm text-gray-700">
              Showing page {pagination.page} of {pagination.totalPages}
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                variant="secondary"
                size="sm"
                icon={ChevronLeft}
              >
                Previous
              </Button>
              <Button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                variant="secondary"
                size="sm"
                icon={ChevronRight}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;