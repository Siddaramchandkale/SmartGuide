import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  Newspaper, 
  Briefcase, 
  FileQuestion, 
  FileText, 
  StickyNote, 
  MessageSquare,
  Brain,
  TrendingUp,
  Award,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const LandingPage = () => {
  const { isDarkMode, toggleTheme } = useTheme()
  const features = [
    {
      icon: <Newspaper className="w-8 h-8" />,
      title: 'Daily Tech News',
      description: 'Stay updated with the latest technology news, trends, and innovations from around the world.',
      color: 'bg-blue-500'
    },
    {
      icon: <Briefcase className="w-8 h-8" />,
      title: 'Job Market Insights',
      description: 'Access real-time salary data and job market trends updated weekly with industry insights.',
      color: 'bg-green-500'
    },
    {
      icon: <FileQuestion className="w-8 h-8" />,
      title: 'Interactive Quizzes',
      description: 'Test your knowledge with tech stack-specific quizzes and get instant feedback on your performance.',
      color: 'bg-purple-500'
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: 'Resume Builder',
      description: 'Create professional resumes and cover letters with AI-powered suggestions and templates.',
      color: 'bg-orange-500'
    },
    {
      icon: <StickyNote className="w-8 h-8" />,
      title: 'Smart Notes',
      description: 'Take notes, manage tasks, and organize your learning journey all in one place.',
      color: 'bg-pink-500'
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: 'AI Chat Assistant',
      description: 'Chat with multiple AI models including GPT-4 and Claude for personalized learning support.',
      color: 'bg-cyan-500'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors">
      {/* Hero Section */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Brain className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SmartGuide
            </span>
          </div>
          <div className="flex items-center space-x-4">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-600" />
              )}
            </button>
            <Link to="/login" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl">
              Login
            </Link>
            <Link 
              to="/register" 
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Content */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Your AI-Powered Learning Companion
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
              Elevate your career with daily tech news, market insights, interactive quizzes, 
              AI-powered resume building, and personalized learning support.
            </p>
            <div className="flex justify-center gap-4">
              <Link 
                to="/register" 
                className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-lg font-semibold shadow-xl hover:shadow-2xl flex items-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Start Learning Free
              </Link>
              <a 
                href="#features" 
                className="px-8 py-4 border-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition text-lg font-semibold"
              >
                Explore Features
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Powerful Features</h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">Everything you need to succeed in tech</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition group cursor-pointer"
            >
              <div className={`${feature.color} w-16 h-16 rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto text-center">
            <div>
              <div className="flex justify-center mb-4">
                <TrendingUp className="w-12 h-12" />
              </div>
              <div className="text-4xl font-bold mb-2">1000+</div>
              <div className="text-blue-100">Job Roles Tracked</div>
            </div>
            <div>
              <div className="flex justify-center mb-4">
                <FileQuestion className="w-12 h-12" />
              </div>
              <div className="text-4xl font-bold mb-2">50+</div>
              <div className="text-blue-100">Tech Stack Quizzes</div>
            </div>
            <div>
              <div className="flex justify-center mb-4">
                <Award className="w-12 h-12" />
              </div>
              <div className="text-4xl font-bold mb-2">AI-Powered</div>
              <div className="text-blue-100">Learning Experience</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl p-12 text-center text-white max-w-4xl mx-auto shadow-2xl">
          <h2 className="text-4xl font-bold mb-4">Ready to Level Up Your Career?</h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of professionals using SmartGuide to advance their tech careers.
          </p>
          <Link 
            to="/register" 
            className="inline-block px-10 py-4 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition text-lg font-bold shadow-xl"
          >
            Get Started Now - It's Free!
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Brain className="w-8 h-8" />
            <span className="text-2xl font-bold">SmartGuide</span>
          </div>
          <p className="text-gray-400">Empowering students and professionals to achieve their tech career goals 🚀</p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
