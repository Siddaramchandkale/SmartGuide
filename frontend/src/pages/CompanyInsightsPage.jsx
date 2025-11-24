import { useState } from 'react';
import { Search, Building2, TrendingUp, Users, Code, Briefcase, MessageSquare, Target, Loader2 } from 'lucide-react';
import axios from 'axios';

const CompanyInsightsPage = () => {
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    
    if (!companyName.trim()) {
      setError('Please enter a company name');
      return;
    }

    setLoading(true);
    setError('');
    setInsights(null);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      
      const response = await axios.post(
        `${API_URL}/companies/analyze`,
        { companyName: companyName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setInsights(response.data.data);
    } catch (err) {
      console.error('Error analyzing company:', err);
      setError(err.response?.data?.message || 'Failed to analyze company. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Building2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            Company Insight Analyzer
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Get comprehensive insights about any company using AI
          </p>
        </div>
      </div>

      {/* Search Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Company Name
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Google, Microsoft, Tesla..."
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Analyze
                  </>
                )}
              </button>
            </div>
            {error && (
              <p className="text-red-600 dark:text-red-400 text-sm mt-2">{error}</p>
            )}
          </div>
        </form>
      </div>

      {/* Results */}
      {insights && (
        <div className="space-y-6">
          {/* Company Overview */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">{insights.companyName}</h2>
                <p className="text-blue-100">{insights.overview}</p>
              </div>
              <Building2 className="w-12 h-12 text-blue-200" />
            </div>
          </div>

          {/* Tech Stack */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Code className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              Tech Stack & Tools
            </h3>
            <div className="flex flex-wrap gap-2">
              {insights.techStack?.map((tech, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Recent News & Updates */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
              Recent News & Updates
            </h3>
            <ul className="space-y-3">
              {insights.recentNews?.map((news, index) => (
                <li key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="w-2 h-2 bg-green-600 dark:bg-green-400 rounded-full mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">{news}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Hiring Trends */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              Hiring Trends
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Active Roles</h4>
                  <ul className="space-y-1">
                    {insights.hiringTrends?.activeRoles?.map((role, index) => (
                      <li key={index} className="text-gray-700 dark:text-gray-300 text-sm">• {role}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Growth Areas</h4>
                  <ul className="space-y-1">
                    {insights.hiringTrends?.growthAreas?.map((area, index) => (
                      <li key={index} className="text-gray-700 dark:text-gray-300 text-sm">• {area}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Interview Questions */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              Possible Interview Questions
            </h3>
            <div className="space-y-3">
              {insights.interviewQuestions?.map((question, index) => (
                <div key={index} className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-600">
                  <p className="font-medium text-gray-900 dark:text-white">{question.question}</p>
                  {question.tips && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      <span className="font-medium">Tip:</span> {question.tips}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Culture & Values */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Users className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              Culture Fit Points
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.cultureFit?.map((point, index) => (
                <div key={index} className="flex items-start gap-3 p-4 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
                  <div className="w-8 h-8 bg-pink-600 dark:bg-pink-400 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white dark:text-gray-900 font-bold">{index + 1}</span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300">{point}</p>
                </div>
              ))}
            </div>
          </div>

          {/* What They Look For */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Target className="w-6 h-6 text-red-600 dark:text-red-400" />
              What They Look For in Candidates
            </h3>
            <div className="space-y-3">
              {insights.whatTheyLookFor?.map((point, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="w-2 h-2 bg-red-600 dark:bg-red-400 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{point.skill}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{point.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!insights && !loading && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12 text-center">
          <Building2 className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Discover Company Insights
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter a company name above to get comprehensive insights powered by AI
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div className="text-center">
              <Code className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
              <p className="text-sm text-gray-700 dark:text-gray-300">Tech Stack</p>
            </div>
            <div className="text-center">
              <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
              <p className="text-sm text-gray-700 dark:text-gray-300">Recent News</p>
            </div>
            <div className="text-center">
              <Briefcase className="w-8 h-8 text-orange-600 dark:text-orange-400 mx-auto mb-2" />
              <p className="text-sm text-gray-700 dark:text-gray-300">Hiring Trends</p>
            </div>
            <div className="text-center">
              <MessageSquare className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <p className="text-sm text-gray-700 dark:text-gray-300">Interview Questions</p>
            </div>
            <div className="text-center">
              <Users className="w-8 h-8 text-pink-600 dark:text-pink-400 mx-auto mb-2" />
              <p className="text-sm text-gray-700 dark:text-gray-300">Culture Fit</p>
            </div>
            <div className="text-center">
              <Target className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-2" />
              <p className="text-sm text-gray-700 dark:text-gray-300">Requirements</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyInsightsPage;
