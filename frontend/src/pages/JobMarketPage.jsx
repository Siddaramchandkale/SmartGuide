import { useState, useEffect } from 'react';
import { 
  Briefcase, 
  TrendingUp, 
  IndianRupee, 
  Calendar, 
  BarChart3
} from 'lucide-react';
import axios from 'axios';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const JobMarketPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [marketTrends, setMarketTrends] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Full Stack');
  const [trendPeriod, setTrendPeriod] = useState(12);
  const [activeTab, setActiveTab] = useState('jobs');
  const [categoryTrendData, setCategoryTrendData] = useState([]);
  const [roleSalaryData, setRoleSalaryData] = useState([]);

  const categories = ['All', 'Frontend', 'Backend', 'Full Stack', 'Mobile Development', 'DevOps', 'Data Science', 'AI/ML', 'Cybersecurity'];
  const levels = ['All', 'Entry Level', 'Mid Level', 'Senior', 'Lead', 'Principal'];

  useEffect(() => {
    fetchJobs();
    fetchMarketTrends();
  }, [category, experienceLevel]);

  useEffect(() => {
    if (activeTab === 'trends') {
      fetchCategoryTrends();
      fetchRoleSalaries();
    }
  }, [selectedCategory, trendPeriod, activeTab]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const params = {};
      if (category && category !== 'All') params.category = category;
      if (experienceLevel && experienceLevel !== 'All') params.experienceLevel = experienceLevel;

      const response = await axios.get(`${API_URL}/jobs`, { params });
      setJobs(response.data.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMarketTrends = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/jobs/trends/market/overview?weeks=${trendPeriod}`);
      setMarketTrends(response.data.data);
    } catch (error) {
      console.error('Error fetching market trends:', error);
    }
  };

  const fetchCategoryTrends = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/jobs/trends/category/${selectedCategory}?weeks=${trendPeriod}`);
      
      // Sort by date first to ensure correct chronological order
      const sortedData = response.data.data.sort((a, b) => 
        new Date(a.recordDate) - new Date(b.recordDate)
      );
      
      const transformedData = sortedData.reduce((acc, item) => {
        // Use weekLabel from backend (format: "W## YYYY")
        const weekKey = item.weekLabel;
        if (!acc[weekKey]) {
          acc[weekKey] = { 
            week: weekKey, 
            date: new Date(item.recordDate).toLocaleDateString(),
            sortDate: new Date(item.recordDate)
          };
        }
        acc[weekKey][item._id.experienceLevel] = Math.round(item.avgSalary);
        return acc;
      }, {});

      // Convert to array and sort by date to maintain chronological order
      const sortedArray = Object.values(transformedData).sort((a, b) => 
        a.sortDate - b.sortDate
      );
      
      setCategoryTrendData(sortedArray);
    } catch (error) {
      console.error('Error fetching category trends:', error);
      setCategoryTrendData([]);
    }
  };

  const fetchRoleSalaries = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const params = { category: selectedCategory };
      const response = await axios.get(`${API_URL}/jobs`, { params });
      
      // Group by job title and calculate average across experience levels
      const roleMap = {};
      response.data.data.forEach(job => {
        if (!roleMap[job.jobTitle]) {
          roleMap[job.jobTitle] = {
            title: job.jobTitle,
            salaries: [],
            category: job.category,
            techStack: job.techStack
          };
        }
        const avgSalary = (job.salaryRange.min + job.salaryRange.max) / 2;
        roleMap[job.jobTitle].salaries.push(avgSalary);
      });

      // Calculate average salary per role and sort by salary
      const roleData = Object.values(roleMap).map(role => ({
        role: role.title,
        avgSalary: Math.round(role.salaries.reduce((a, b) => a + b, 0) / role.salaries.length),
        category: role.category,
        techStack: role.techStack?.slice(0, 3).join(', ') || ''
      })).sort((a, b) => b.avgSalary - a.avgSalary);

      setRoleSalaryData(roleData);
    } catch (error) {
      console.error('Error fetching role salaries:', error);
      setRoleSalaryData([]);
    }
  };

  // Convert USD to INR (1 USD = 83 INR approximately)
  const USD_TO_INR = 83;

  const formatSalary = (min, max, currency = 'USD', period = 'yearly') => {
    const minINR = Math.round(min * USD_TO_INR);
    const maxINR = Math.round(max * USD_TO_INR);
    return `₹${minINR.toLocaleString('en-IN')} - ₹${maxINR.toLocaleString('en-IN')}/${period}`;
  };

  const formatCurrency = (value) => {
    const inr = value * USD_TO_INR;
    if (inr >= 10000000) { // 1 crore or more
      return `₹${(inr / 10000000).toFixed(2)}Cr`;
    } else if (inr >= 100000) { // 1 lakh or more
      return `₹${(inr / 100000).toFixed(2)}L`;
    } else {
      return `₹${(inr / 1000).toFixed(0)}k`;
    }
  };

  const totalJobs = jobs.length;
  const avgSalary = jobs.length > 0
    ? Math.round(jobs.reduce((sum, job) => sum + (job.salaryRange.min + job.salaryRange.max) / 2, 0) / jobs.length)
    : 0;
  const trendingJobs = jobs.filter(job => job.trending).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            Job Market Insights
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Explore salary trends and market data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Jobs</p>
              <h3 className="text-3xl font-bold mt-2">{totalJobs}</h3>
            </div>
            <Briefcase className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Avg Salary</p>
              <h3 className="text-3xl font-bold mt-2">{formatCurrency(avgSalary)}</h3>
            </div>
            <IndianRupee className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Trending Roles</p>
              <h3 className="text-3xl font-bold mt-2">{trendingJobs}</h3>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-200" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex border-b dark:border-gray-700">
          <button
            onClick={() => setActiveTab('jobs')}
            className={`flex-1 px-6 py-4 font-medium transition ${
              activeTab === 'jobs'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <Briefcase className="w-5 h-5" />
              Job Listings
            </span>
          </button>
          <button
            onClick={() => setActiveTab('trends')}
            className={`flex-1 px-6 py-4 font-medium transition ${
              activeTab === 'trends'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Salary Trends
            </span>
          </button>
        </div>

        {activeTab === 'jobs' && (
          <div className="p-6">
            <div className="mb-6 flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat === 'All' ? '' : cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {levels.map((level) => (
                    <option key={level} value={level === 'All' ? '' : level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-4">Loading jobs...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No jobs found. Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div
                    key={job._id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md dark:hover:bg-gray-700 transition bg-white dark:bg-gray-800"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          {job.jobTitle}
                          {job.trending && (
                            <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300 text-xs font-medium rounded-full flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" />
                              Trending
                            </span>
                          )}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{job.category} • {job.experienceLevel}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                          {formatCurrency((job.salaryRange.min + job.salaryRange.max) / 2)}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {formatSalary(job.salaryRange.min, job.salaryRange.max, job.salaryRange.currency, job.salaryRange.period)}
                        </p>
                      </div>
                    </div>

                    {job.techStack && job.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {job.techStack.slice(0, 5).map((tech, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm rounded-full"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        {job.location && (
                          <>
                            <span>{job.location.city}, {job.location.country}</span>
                            {job.location.remote && (
                              <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium rounded">
                                Remote Available
                              </span>
                            )}
                          </>
                        )}
                        {job.company?.name && (
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {job.company.name}
                          </span>
                        )}
                      </div>
                      
                      <a
                        href={
                          job.sourceUrl || 
                          `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(
                            job.jobTitle + (job.company?.name ? ' ' + job.company.name : '')
                          )}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                      >
                        Apply Now
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="p-6">
            <div className="mb-6 flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.filter(cat => cat !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Time Period</label>
                <select
                  value={trendPeriod}
                  onChange={(e) => setTrendPeriod(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={4}>Last 4 Weeks</option>
                  <option value={8}>Last 8 Weeks</option>
                  <option value={12}>Last 12 Weeks</option>
                  <option value={24}>Last 24 Weeks</option>
                  <option value={52}>Last Year</option>
                </select>
              </div>
            </div>

            {/* Salary by Role - Primary Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-green-600 dark:text-green-400" />
                Average Salary by Role - {selectedCategory}
              </h3>
              {roleSalaryData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={roleSalaryData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" tickFormatter={formatCurrency} />
                      <YAxis type="category" dataKey="role" width={180} />
                      <Tooltip 
                        formatter={(value) => `₹${Math.round(value * USD_TO_INR).toLocaleString('en-IN')}`}
                        labelStyle={{ color: '#000' }}
                      />
                      <Bar dataKey="avgSalary" fill="#10b981" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {roleSalaryData.map((role, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{role.role}</h4>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                          {formatCurrency(role.avgSalary)}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          Skills: {role.techStack}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <IndianRupee className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">No salary data available for this category.</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                    Try selecting a different category.
                  </p>
                </div>
              )}
            </div>

            {/* Salary by Experience Level - Secondary Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Salary Trends by Experience Level - {selectedCategory}
              </h3>
              {categoryTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={categoryTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis tickFormatter={formatCurrency} />
                    <Tooltip 
                      formatter={(value) => `₹${Math.round(value * USD_TO_INR).toLocaleString('en-IN')}`}
                      labelStyle={{ color: '#000' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="Entry" stroke="#8884d8" strokeWidth={2} />
                    <Line type="monotone" dataKey="Junior" stroke="#82ca9d" strokeWidth={2} />
                    <Line type="monotone" dataKey="Mid" stroke="#ffc658" strokeWidth={2} />
                    <Line type="monotone" dataKey="Senior" stroke="#ff7c7c" strokeWidth={2} />
                    <Line type="monotone" dataKey="Lead" stroke="#a78bfa" strokeWidth={2} />
                    <Line type="monotone" dataKey="Principal" stroke="#fb923c" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">No trend data available yet.</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                    Salary trends are updated weekly. Check back soon!
                  </p>
                </div>
              )}
            </div>

            {marketTrends && marketTrends.byCategory && marketTrends.byCategory.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  Average Salary by Category
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={marketTrends.byCategory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id.category" angle={-45} textAnchor="end" height={100} />
                    <YAxis tickFormatter={formatCurrency} />
                    <Tooltip 
                      formatter={(value) => `₹${Math.round(value * USD_TO_INR).toLocaleString('en-IN')}`}
                      labelStyle={{ color: '#000' }}
                    />
                    <Bar dataKey="avgSalary" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default JobMarketPage;
