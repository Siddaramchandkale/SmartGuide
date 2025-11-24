import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, Award, ArrowLeft, TrendingUp, AlertCircle, Lightbulb } from 'lucide-react';
import axios from 'axios';

const QuizTakePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [quiz, setQuiz] = useState(location.state?.quiz || null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If quiz data is passed through navigation state, use it
    if (location.state?.quiz) {
      const quizData = location.state.quiz;
      setQuiz(quizData);
      setTimeLeft(quizData.duration * 60);
      setStartTime(new Date());
      
      // Initialize answers array
      setAnswers(quizData.questions.map((_, index) => ({
        questionIndex: index,
        selectedAnswer: null,
        timeTaken: 0,
      })));
    } else {
      // If no quiz data, redirect back to quiz page
      navigate('/dashboard/quiz');
    }
  }, [id, location.state]);

  useEffect(() => {
    if (timeLeft > 0 && !submitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && quiz && !submitted && startTime) {
      handleSubmit();
    }
  }, [timeLeft, submitted]);

  const handleAnswer = (questionIndex, answerIndex) => {
    setAnswers(prev => {
      const newAnswers = [...prev];
      newAnswers[questionIndex] = {
        ...newAnswers[questionIndex],
        selectedAnswer: answerIndex,
      };
      return newAnswers;
    });
  };

  const handleSubmit = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      
      const response = await axios.post(
        `${API_URL}/quiz/${id}/submit`,
        {
          answers,
          startedAt: startTime,
          completedAt: new Date(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setResult(response.data.data);
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Error submitting quiz. Please try again.');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!quiz) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Quiz not found</h3>
        <button
          onClick={() => navigate('/dashboard/quiz')}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  // Results Screen with Detailed Feedback
  if (submitted && result) {
    const { feedback } = result;
    const passed = feedback.passed;

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Results Header */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 ${
              passed ? 'bg-green-100' : 'bg-orange-100'
            }`}>
              {passed ? (
                <CheckCircle className="w-12 h-12 text-green-600" />
              ) : (
                <AlertCircle className="w-12 h-12 text-orange-600" />
              )}
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {passed ? '🎉 Congratulations!' : '📚 Keep Learning!'}
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              {passed 
                ? `You passed with ${feedback.percentage.toFixed(1)}%!` 
                : `You scored ${feedback.percentage.toFixed(1)}%. Keep practicing!`
              }
            </p>

            {/* Score Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
                <p className="text-blue-600 text-sm mb-1 font-medium">Your Score</p>
                <p className="text-3xl font-bold text-blue-700">{feedback.percentage.toFixed(0)}%</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
                <p className="text-green-600 text-sm mb-1 font-medium">Correct</p>
                <p className="text-3xl font-bold text-green-700">{feedback.score}/{feedback.totalPoints}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
                <p className="text-purple-600 text-sm mb-1 font-medium">Passing Score</p>
                <p className="text-3xl font-bold text-purple-700">{feedback.passingScore}%</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4">
                <p className="text-orange-600 text-sm mb-1 font-medium">Time Taken</p>
                <p className="text-3xl font-bold text-orange-700">{Math.floor(feedback.timeSpent / 60)}m</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          {feedback.strengths && feedback.strengths.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h3 className="text-lg font-bold text-gray-900">Strengths</h3>
              </div>
              <ul className="space-y-2">
                {feedback.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2 text-green-700">
                    <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Areas for Improvement */}
          {feedback.improvements && feedback.improvements.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-orange-600" />
                <h3 className="text-lg font-bold text-gray-900">Areas to Improve</h3>
              </div>
              <ul className="space-y-2">
                {feedback.improvements.map((improvement, index) => (
                  <li key={index} className="flex items-start gap-2 text-orange-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span>{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Detailed Question Review */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Question Review</h3>
          <div className="space-y-6">
            {feedback.questionResults.map((result, index) => (
              <div 
                key={index} 
                className={`border-2 rounded-lg p-6 ${
                  result.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-start gap-3 mb-4">
                  {result.isCorrect ? (
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">Question {index + 1}</h4>
                      <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                        result.isCorrect 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {result.isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="text-gray-800 mb-4">{result.question}</p>

                    <div className="space-y-2 mb-4">
                      {result.options.map((option, optIndex) => {
                        const isUserAnswer = result.userAnswer === optIndex;
                        const isCorrectAnswer = result.correctAnswer === optIndex;
                        
                        let bgColor = 'bg-white';
                        let borderColor = 'border-gray-200';
                        let textColor = 'text-gray-900';

                        if (isCorrectAnswer) {
                          bgColor = 'bg-green-100';
                          borderColor = 'border-green-300';
                          textColor = 'text-green-900';
                        } else if (isUserAnswer && !result.isCorrect) {
                          bgColor = 'bg-red-100';
                          borderColor = 'border-red-300';
                          textColor = 'text-red-900';
                        }

                        return (
                          <div 
                            key={optIndex} 
                            className={`p-3 rounded-lg border-2 ${bgColor} ${borderColor}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className={`${textColor} font-medium`}>
                                {String.fromCharCode(65 + optIndex)}. {option}
                              </span>
                              {isCorrectAnswer && (
                                <span className="text-xs bg-green-600 text-white px-2 py-1 rounded font-medium">
                                  Correct Answer
                                </span>
                              )}
                              {isUserAnswer && !isCorrectAnswer && (
                                <span className="text-xs bg-red-600 text-white px-2 py-1 rounded font-medium">
                                  Your Answer
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {result.explanation && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm font-medium text-blue-900 mb-1">📝 Explanation:</p>
                        <p className="text-sm text-blue-800">{result.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center pb-8">
          <button
            onClick={() => navigate('/dashboard/quiz')}
            className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Back to Quizzes
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  // Quiz Taking Screen
  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;
  const currentAnswer = answers[currentQuestion]?.selectedAnswer;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate('/dashboard/quiz')}
            className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Clock className={`w-5 h-5 ${timeLeft < 60 ? 'text-red-600' : 'text-blue-600'}`} />
            <span className={timeLeft < 60 ? 'text-red-600' : 'text-gray-900'}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
          <span>•</span>
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
            {quiz.techStack}
          </span>
          <span>•</span>
          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
            {quiz.difficulty}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">{question.question}</h2>

        <div className="space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(currentQuestion, index)}
              className={`w-full text-left p-4 rounded-lg border-2 transition ${
                currentAnswer === index
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  currentAnswer === index
                    ? 'border-blue-600 bg-blue-600'
                    : 'border-gray-300'
                }`}>
                  {currentAnswer === index && (
                    <div className="w-3 h-3 bg-white rounded-full" />
                  )}
                </div>
                <span className="font-medium text-gray-700">{String.fromCharCode(65 + index)}.</span>
                <span className="text-gray-900">{option}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            Previous
          </button>

          {currentQuestion === quiz.questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={answers.some(a => a.selectedAnswer === null)}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Award className="w-5 h-5" />
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1))}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizTakePage;
