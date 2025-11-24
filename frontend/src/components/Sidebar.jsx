import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Newspaper,
  Briefcase,
  FileQuestion,
  FileText,
  StickyNote,
  MessageSquare,
  User,
  Brain,
  Users,
  Building2,
  Network
} from 'lucide-react'

const Sidebar = () => {
  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard />, label: 'Dashboard' },
    { to: '/dashboard/news', icon: <Newspaper />, label: 'Tech News' },
    { to: '/dashboard/jobs', icon: <Briefcase />, label: 'Job Market' },
    { to: '/dashboard/company-insights', icon: <Building2 />, label: 'Company Insights' },
    { to: '/dashboard/networking', icon: <Network />, label: 'Network Builder' },
    { to: '/dashboard/quiz', icon: <FileQuestion />, label: 'Quizzes' },
    { to: '/dashboard/resume', icon: <FileText />, label: 'Resume' },
    { to: '/dashboard/notes', icon: <StickyNote />, label: 'Notes' },
    { to: '/dashboard/chat', icon: <MessageSquare />, label: 'AI Chat' },
    { to: '/dashboard/community', icon: <Users />, label: 'Community' },
    { to: '/dashboard/profile', icon: <User />, label: 'Profile' },
  ]

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-colors">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <Brain className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            SmartGuide
          </span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`
            }
          >
            <span className="w-5 h-5">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
