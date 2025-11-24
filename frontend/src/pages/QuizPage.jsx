import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Sparkles, Loader, History, TrendingUp } from 'lucide-react';
import axios from 'axios';

const QuizPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedTech, setSelectedTech] = useState('JavaScript');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Beginner');
  const [numberOfQuestions, setNumberOfQuestions] = useState(10);

  const techStacks = [
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java',
    'C++', 'Go', 'Rust', 'SQL', 'MongoDB', 'AWS', 'Docker',
    'Kubernetes', 'Git', 'Data Structures', 'Algorithms', 'System Design'
  ];

  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
  const questionOptions = [5, 10, 15, 20];

  const handleStartQuiz = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');

      const response = await axios.post(
        `${API_URL}/quiz/start`,
        {
          techStack: selectedTech,
          difficulty: selectedDifficulty,
          numberOfQuestions,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Navigate to quiz taking page with the quiz data
      navigate(`/dashboard/quiz/${response.data.data._id}`, {
        state: { quiz: response.data.data }
      });
    } catch (error) {
      console.error('Error starting quiz:', error);
      alert(error.response?.data?.message || 'Failed to start quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-3 mb-2">
          <BookOpen className="w-10 h-10 text-blue-600 dark:text-blue-400" />
          Tech Quiz
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">Test your knowledge with AI-generated questions</p>
      </div>

      {/* Main Quiz Setup Card */}
      <div className="bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-gray-800 rounded-2xl shadow-xl p-8 border border-blue-100 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Start a New Quiz</h2>
            <p className="text-gray-600 dark:text-gray-400">Choose your technology and difficulty level</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Technology Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Select Technology
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {techStacks.map((tech) => (
                <button
                  key={tech}
                  onClick={() => setSelectedTech(tech)}
                  className={`px-4 py-3 rounded-lg border-2 transition-all font-medium ${
                    selectedTech === tech
                      ? 'border-blue-600 bg-blue-600 text-white shadow-lg scale-105'
                      : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-gray-600'
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Select Difficulty
            </label>
            <div className="grid grid-cols-3 gap-4">
              {difficulties.map((diff) => {
                const colors = {
                  'Beginner': 'from-green-500 to-emerald-600',
                  'Intermediate': 'from-yellow-500 to-orange-600',
                  'Advanced': 'from-red-500 to-rose-600'
                };
                const icons = {
                  'Beginner': '🌱',
                  'Intermediate': '🔥',
                  'Advanced': '⚡'
                };
                return (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedDifficulty === diff
                        ? `border-transparent bg-gradient-to-r ${colors[diff]} text-white shadow-lg scale-105`
                        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500 hover:shadow-md'
                    }`}
                  >
                    <div className="text-2xl mb-1">{icons[diff]}</div>
                    <div className="font-bold">{diff}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Number of Questions */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Number of Questions
            </label>
            <div className="grid grid-cols-4 gap-4">
              {questionOptions.map((num) => (
                <button
                  key={num}
                  onClick={() => setNumberOfQuestions(num)}
                  className={`p-4 rounded-lg border-2 transition-all font-bold text-lg ${
                    numberOfQuestions === num
                      ? 'border-purple-600 bg-purple-600 text-white shadow-lg scale-105'
                      : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-purple-300 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-gray-600'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Quiz Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 border-2 border-blue-200 dark:border-gray-600 rounded-xl p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Quiz Summary
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Technology</p>
                <p className="font-bold text-gray-900 dark:text-white">{selectedTech}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Difficulty</p>
                <p className="font-bold text-gray-900 dark:text-white">{selectedDifficulty}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Questions</p>
                <p className="font-bold text-gray-900 dark:text-white">{numberOfQuestions}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Duration</p>
                <p className="font-bold text-gray-900 dark:text-white">{numberOfQuestions * 2} min</p>
              </div>
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStartQuiz}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 transition font-bold text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <>
                <Loader className="w-6 h-6 animate-spin" />
                Generating Quiz...
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                Start Quiz
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quiz History Button */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
        <button
          onClick={() => navigate('/dashboard/quiz/history')}
          className="w-full py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg transition font-semibold flex items-center justify-center gap-2"
        >
          <History className="w-5 h-5" />
          View Quiz History
        </button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="text-3xl mb-2">🎯</div>
          <h3 className="font-bold mb-1">Instant Start</h3>
          <p className="text-sm text-blue-100">Get AI-generated questions in seconds</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="text-3xl mb-2">📊</div>
          <h3 className="font-bold mb-1">Detailed Feedback</h3>
          <p className="text-sm text-purple-100">See explanations for every question</p>
        </div>
        <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl p-6 text-white">
          <div className="text-3xl mb-2">📈</div>
          <h3 className="font-bold mb-1">Track Progress</h3>
          <p className="text-sm text-pink-100">View your complete quiz history</p>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
