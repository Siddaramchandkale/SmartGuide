import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Briefcase, MessageSquare, StickyNote, TrendingUp, BookOpen, ArrowRight } from 'lucide-react';
import axios from 'axios';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    newsCount: 0,
    jobsCount: 0,
    notesCount: 0,
    chatsCount: 0
  });
  const [recentNews, setRecentNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');

      // Fetch all data in parallel
      const [newsRes, jobsRes, notesRes, chatsRes] = await Promise.all([
        axios.get(`${API_URL}/news?limit=3`),
        axios.get(`${API_URL}/jobs`),
        axios.get(`${API_URL}/notes`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: { data: [] } })),
        axios.get(`${API_URL}/chat`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: { data: [] } }))
      ]);

      setStats({
        newsCount: newsRes.data.total || 0,
        jobsCount: jobsRes.data.data?.length || 0,
        notesCount: notesRes.data.data?.length || 0,
        chatsCount: chatsRes.data.data?.length || 0
      });

      setRecentNews(newsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Browse Tech News',
      description: 'Latest technology news and updates',
      icon: Newspaper,
      color: 'blue',
      link: '/dashboard/news'
    },
    {
      title: 'Job Market',
      description: 'Explore salary insights',
      icon: Briefcase,
      color: 'green',
      link: '/dashboard/jobs'
    },
    {
      title: 'AI Chat',
      description: 'Chat with AI assistant',
      icon: MessageSquare,
      color: 'purple',
      link: '/dashboard/chat'
    },
    {
      title: 'My Notes',
      description: 'Manage your notes',
      icon: StickyNote,
      color: 'yellow',
      link: '/dashboard/notes'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600',
      green: 'from-green-500 to-green-600',
      purple: 'from-purple-500 to-purple-600',
      yellow: 'from-yellow-500 to-yellow-600',
      red: 'from-red-500 to-red-600'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome to SmartGuide! 👋</h1>
        <p className="text-blue-100">Your all-in-one platform for tech career growth and learning</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Tech News</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.newsCount}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Newspaper className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <Link to="/dashboard/news" className="text-blue-600 dark:text-blue-400 text-sm font-medium mt-4 inline-flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Job Listings</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.jobsCount}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <Link to="/dashboard/jobs" className="text-green-600 dark:text-green-400 text-sm font-medium mt-4 inline-flex items-center gap-1 hover:gap-2 transition-all">
            Explore <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">My Notes</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.notesCount}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
              <StickyNote className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
          <Link to="/dashboard/notes" className="text-yellow-600 dark:text-yellow-400 text-sm font-medium mt-4 inline-flex items-center gap-1 hover:gap-2 transition-all">
            Manage <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">AI Chats</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.chatsCount}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <Link to="/dashboard/chat" className="text-purple-600 dark:text-purple-400 text-sm font-medium mt-4 inline-flex items-center gap-1 hover:gap-2 transition-all">
            Chat now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 hover:shadow-lg dark:hover:bg-gray-700 transition"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${getColorClasses(action.color)} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{action.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent News */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Latest Tech News</h2>
          <Link to="/dashboard/news" className="text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : recentNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentNews.map((news) => (
              <div key={news._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden hover:shadow-lg dark:hover:bg-gray-700 transition group">
                {news.imageUrl && (
                  <img
                    src={news.imageUrl}
                    alt={news.title}
                    className="w-full h-40 object-cover"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x200?text=Tech+News';
                    }}
                  />
                )}
                <div className="p-4">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">
                    {news.category}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                    {news.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 line-clamp-2">{news.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12 text-center">
            <Newspaper className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No recent news available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
