import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TechNewsPage from './pages/TechNewsPage'
import JobMarketPage from './pages/JobMarketPage'
import QuizPage from './pages/QuizPage'
import QuizHistoryPage from './pages/QuizHistoryPage'
import QuizTakePage from './pages/QuizTakePage'
import ResumePage from './pages/ResumePage'
import ResumeBuilderPage from './pages/ResumeBuilderPage'
import NotesPage from './pages/NotesPage'
import ChatPage from './pages/ChatPage'
import ProfilePage from './pages/ProfilePage'
import CommunityPage from './pages/CommunityPage'
import CommunityPostPage from './pages/CommunityPostPage'
import CompanyInsightsPage from './pages/CompanyInsightsPage'
import NetworkingPage from './pages/NetworkingPage'

// Layout
import DashboardLayout from './layouts/DashboardLayout'

function App() {
  const { user } = useSelector((state) => state.auth)

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route 
        path="/login" 
        element={user ? <Navigate to="/dashboard" /> : <LoginPage />} 
      />
      <Route 
        path="/register" 
        element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} 
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={user ? <DashboardLayout /> : <Navigate to="/login" />}
      >
        <Route index element={<DashboardPage />} />
        <Route path="news" element={<TechNewsPage />} />
        <Route path="jobs" element={<JobMarketPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="quiz/history" element={<QuizHistoryPage />} />
        <Route path="quiz/:id" element={<QuizTakePage />} />
        <Route path="resume" element={<ResumePage />} />
        <Route path="resume/builder/:id?" element={<ResumeBuilderPage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="company-insights" element={<CompanyInsightsPage />} />
        <Route path="networking" element={<NetworkingPage />} />
        <Route path="community" element={<CommunityPage />} />
        <Route path="community/:id" element={<CommunityPostPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
