import { useState } from "react";
import axios from "axios";
import {
  Users,
  MapPin,
  Building2,
  MessageSquare,
  FileText,
  Calendar,
  Lightbulb,
  Target,
  TrendingUp,
  Send,
  Copy,
  CheckCircle,
  Linkedin,
} from "lucide-react";

const NetworkingPage = () => {
  const [formData, setFormData] = useState({
    role: "",
    location: "",
    targetCompanies: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:5000/api/networking/generate",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(response.data.data);
    } catch (error) {
      console.error("Error generating networking plan:", error);
      alert(error.response?.data?.message || "Failed to generate plan");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Linkedin className="w-12 h-12 text-blue-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Network Builder
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            LinkedIn Connection Strategy Generator - Build Your Professional Network Strategically
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Role Input */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  <Users className="w-4 h-4" />
                  Your Role
                </label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g., Software Engineer"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Location Input */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g., San Francisco, CA"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Target Companies Input */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  <Building2 className="w-4 h-4" />
                  Target Companies
                </label>
                <input
                  type="text"
                  name="targetCompanies"
                  value={formData.targetCompanies}
                  onChange={handleChange}
                  placeholder="Google, Microsoft, Amazon"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating Your Strategy...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Generate Networking Strategy
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-xl p-8 text-white">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-8 h-8" />
                <h2 className="text-3xl font-bold">Your Networking Strategy</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-blue-100 mb-2">Target Role</p>
                  <p className="text-2xl font-semibold">{result.summary.targetRole}</p>
                </div>
                <div>
                  <p className="text-blue-100 mb-2">Location</p>
                  <p className="text-2xl font-semibold">{result.summary.targetLocation}</p>
                </div>
                <div>
                  <p className="text-blue-100 mb-2">Weekly Connection Goal</p>
                  <p className="text-2xl font-semibold">{result.summary.weeklyConnectionGoal} connections</p>
                </div>
                <div>
                  <p className="text-blue-100 mb-2">Time to Results</p>
                  <p className="text-2xl font-semibold">{result.summary.estimatedTimeToResults}</p>
                </div>
              </div>
              <div className="mt-6">
                <p className="text-blue-100 mb-3">Success Metrics:</p>
                <ul className="space-y-2">
                  {result.summary.successMetrics.map((metric, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <span>{metric}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* LinkedIn Profiles to Connect */}
            {result.linkedInProfiles && result.linkedInProfiles.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Linkedin className="w-7 h-7 text-blue-600" />
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                      LinkedIn Profiles to Connect ({result.linkedInProfiles.length})
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {(() => {
                      const realProfiles = result.linkedInProfiles.filter(p => p.isRealProfile).length;
                      const mockProfiles = result.linkedInProfiles.length - realProfiles;
                      return (
                        <>
                          {realProfiles > 0 && (
                            <span className="flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-sm rounded-full font-medium">
                              <CheckCircle className="w-4 h-4" />
                              {realProfiles} Real
                            </span>
                          )}
                          {mockProfiles > 0 && (
                            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-full font-medium">
                              {mockProfiles} Sample
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.linkedInProfiles.map((profile, index) => (
                    <div
                      key={index}
                      className="p-5 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 rounded-xl border border-blue-200 dark:border-gray-500 hover:shadow-lg transition-all"
                    >
                      {/* Profile Header */}
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex items-center justify-center w-12 h-12 bg-blue-600 text-white rounded-full font-bold text-lg flex-shrink-0">
                          {profile.imageInitials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-800 dark:text-white truncate">
                              {profile.name}
                            </h4>
                            {profile.isRealProfile && (
                              <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs rounded-full whitespace-nowrap">
                                <CheckCircle className="w-3 h-3" />
                                Real
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-blue-600 dark:text-blue-400 font-medium truncate">
                            {profile.role}
                          </p>
                        </div>
                      </div>

                      {/* Profile Details */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <Building2 className="w-4 h-4 text-gray-500" />
                          <span className="truncate">{profile.company}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span className="truncate">{profile.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span>{profile.mutualConnections} mutual connections</span>
                        </div>
                      </div>

                      {/* Headline */}
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                        {profile.headline}
                      </p>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <a
                          href={profile.linkedInUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm"
                        >
                          <Linkedin className="w-4 h-4" />
                          Connect
                        </a>
                        <button
                          onClick={() => copyToClipboard(profile.linkedInUrl, `profile-${index}`)}
                          className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2 px-3 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                          title="Copy LinkedIn URL"
                        >
                          {copiedIndex === `profile-${index}` ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Priority Roles to Connect With */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Target className="w-7 h-7 text-purple-600" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Priority Roles to Target
                </h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {result.rolesToConnect.map((role, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-4 bg-purple-50 dark:bg-gray-700 rounded-lg border border-purple-200 dark:border-gray-600"
                  >
                    <span className="flex items-center justify-center w-8 h-8 bg-purple-600 text-white rounded-full font-bold">
                      {index + 1}
                    </span>
                    <span className="text-gray-800 dark:text-white font-medium">{role}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Connection Messages */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <MessageSquare className="w-7 h-7 text-purple-600" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Personalized Connection Messages
                </h3>
              </div>
              <div className="space-y-4">
                {result.connectionMessages.map((msg, index) => (
                  <div
                    key={index}
                    className="p-5 bg-purple-50 dark:bg-gray-700 rounded-lg border border-purple-200 dark:border-gray-600"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-semibold text-purple-700 dark:text-purple-300">
                        For: {msg.role}
                      </p>
                      <button
                        onClick={() => copyToClipboard(msg.message, `msg-${index}`)}
                        className="flex items-center gap-2 px-3 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                      >
                        {copiedIndex === `msg-${index}` ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* LinkedIn Post Ideas */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <FileText className="w-7 h-7 text-green-600" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                  LinkedIn Post Ideas
                </h3>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {result.linkedInPosts.map((post, index) => (
                  <div
                    key={index}
                    className="p-5 bg-green-50 dark:bg-gray-700 rounded-lg border border-green-200 dark:border-gray-600"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-green-700 dark:text-green-300 text-lg">
                        {post.topic}
                      </h4>
                      <button
                        onClick={() => copyToClipboard(post.content, `post-${index}`)}
                        className="flex items-center gap-2 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        {copiedIndex === `post-${index}` ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                      {post.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly Plan */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="w-7 h-7 text-orange-600" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                  7-Day Networking Action Plan
                </h3>
              </div>
              <div className="space-y-4">
                {result.weeklyPlan.map((day, index) => (
                  <div
                    key={index}
                    className="p-5 bg-orange-50 dark:bg-gray-700 rounded-lg border border-orange-200 dark:border-gray-600"
                  >
                    <h4 className="font-bold text-orange-700 dark:text-orange-300 text-lg mb-3">
                      {day.day}
                    </h4>
                    <ul className="space-y-2">
                      {day.tasks.map((task, taskIndex) => (
                        <li
                          key={taskIndex}
                          className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
                        >
                          <CheckCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Networking Tips */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Lightbulb className="w-7 h-7 text-yellow-600" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Pro Networking Tips
                </h3>
              </div>
              <div className="space-y-6">
                {result.networkingTips.map((section, index) => (
                  <div key={index}>
                    <h4 className="font-bold text-yellow-700 dark:text-yellow-300 text-xl mb-3 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      {section.title}
                    </h4>
                    <ul className="space-y-2 ml-7">
                      {section.tips.map((tip, tipIndex) => (
                        <li
                          key={tipIndex}
                          className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
                        >
                          <span className="text-yellow-600 font-bold mt-1">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NetworkingPage;
