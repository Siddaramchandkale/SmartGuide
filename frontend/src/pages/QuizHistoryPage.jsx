import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Target, TrendingUp, CheckCircle, XCircle, Award, ChevronDown, ChevronUp } from 'lucide-react';
import axios from 'axios';

const QuizHistoryPage = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedAttempts, setExpandedAttempts] = useState(new Set());

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/quiz/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHistory(response.data.data);
    } catch (error) {
      console.error('Error fetching quiz history:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (attemptId) => {
    setExpandedAttempts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(attemptId)) {
        newSet.delete(attemptId);
      } else {
        newSet.add(attemptId);
      }
      return newSet;
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return 'from-green-500 to-emerald-600';
    if (percentage >= 70) return 'from-blue-500 to-blue-600';
    if (percentage >= 50) return 'from-yellow-500 to-orange-600';
    return 'from-red-500 to-rose-600';
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard/quiz')}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-gray-400" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Quiz History</h1>
          <p className="text-gray-600 dark:text-gray-400">
            {history.length} {history.length === 1 ? 'attempt' : 'attempts'} recorded
          </p>
        </div>
      </div>

      {/* Statistics Overview */}
      {history.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8" />
              <span className="text-3xl font-bold">
                {history.filter(h => h.passed).length}
              </span>
            </div>
            <p className="text-sm text-blue-100">Passed Quizzes</p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8" />
              <span className="text-3xl font-bold">
                {Math.round(history.reduce((sum, h) => sum + h.percentage, 0) / history.length)}%
              </span>
            </div>
            <p className="text-sm text-purple-100">Average Score</p>
          </div>
          
          <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8" />
              <span className="text-3xl font-bold">{history.length}</span>
            </div>
            <p className="text-sm text-pink-100">Total Attempts</p>
          </div>
          
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-8 h-8" />
              <span className="text-3xl font-bold">
                {history.reduce((sum, h) => sum + h.score, 0)}
              </span>
            </div>
            <p className="text-sm text-orange-100">Total Correct</p>
          </div>
        </div>
      )}

      {/* Quiz Attempts List */}
      {history.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Quiz History Yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Start taking quizzes to see your progress here!</p>
          <button
            onClick={() => navigate('/dashboard/quiz')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            Take Your First Quiz
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((attempt) => {
            const isExpanded = expandedAttempts.has(attempt.attemptId);
            const percentage = attempt.percentage;
            const grade = getGrade(percentage);

            return (
              <div
                key={attempt.attemptId}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition"
              >
                {/* Attempt Summary */}
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getGradeColor(percentage)} flex items-center justify-center text-white font-bold text-2xl shadow-lg`}>
                          {grade}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{attempt.quizTitle}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(attempt.completedAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {formatDuration(attempt.timeSpent)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Technology</p>
                          <p className="font-bold text-gray-900 dark:text-white">{attempt.techStack}</p>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Difficulty</p>
                          <p className="font-bold text-gray-900 dark:text-white">{attempt.difficulty}</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Score</p>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {attempt.score} / {attempt.totalQuestions}
                          </p>
                        </div>
                        <div className={`${attempt.passed ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'} rounded-lg p-3`}>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Result</p>
                          <p className={`font-bold ${attempt.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                            {percentage}%
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleExpanded(attempt.attemptId)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                      ) : (
                        <ChevronDown className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      Question Review
                    </h4>
                    <div className="space-y-4">
                      {attempt.answers.map((answer, index) => (
                        <div
                          key={index}
                          className={`bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 ${
                            answer.isCorrect ? 'border-green-500 dark:border-green-400' : 'border-red-500 dark:border-red-400'
                          }`}
                        >
                          <div className="flex items-start gap-3 mb-3">
                            {answer.isCorrect ? (
                              <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400 shrink-0 mt-1" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-1" />
                            )}
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900 dark:text-white mb-2">
                                {index + 1}. {answer.question}
                              </p>
                              
                              <div className="space-y-2 mb-3">
                                {answer.options.map((option, optIndex) => {
                                  const isUserAnswer = option === answer.userAnswer;
                                  const isCorrectAnswer = option === answer.correctAnswer;
                                  
                                  return (
                                    <div
                                      key={optIndex}
                                      className={`p-2 rounded text-sm ${
                                        isCorrectAnswer
                                          ? 'bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-300 font-semibold'
                                          : isUserAnswer
                                          ? 'bg-red-100 dark:bg-red-900/30 text-red-900 dark:text-red-300'
                                          : 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                      }`}
                                    >
                                      {option}
                                      {isCorrectAnswer && ' ✓'}
                                      {isUserAnswer && !isCorrectAnswer && ' ✗'}
                                    </div>
                                  );
                                })}
                              </div>

                              {answer.explanation && (
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded p-3 text-sm text-gray-700 dark:text-gray-300">
                                  <p className="font-semibold text-blue-900 dark:text-blue-300 mb-1">Explanation:</p>
                                  <p>{answer.explanation}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuizHistoryPage;
