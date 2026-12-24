import React from 'react'
import { Link } from 'react-router-dom'
{
  /* Lucide icons */
}
import {
  Home,
  Layout,
  Users,
  Clipboard,
  BarChart2,
  Calendar,
  MessageCircle,
  Shield,
  Folder,
  Settings,
  LogOut,
} from 'lucide-react'

interface NavItem {
  label: string
  path: string
  icon: React.ComponentType
  shortcut?: string
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: Home },
  { label: 'Leads', path: '/leads', icon: Users },
  { label: 'AI Analysis', path: '/analysis', icon: Clipboard },
  { label: 'Lead Scoring', path: '/scoring', icon: BarChart2 },
  { label: 'Recommendations', path: '/recommendations', icon: MessageCircle },
  { label: 'Tasks', path: '/tasks', icon: Calendar },
  { label: 'Activity Logs', path: '/activities', icon: Shield },
  { label: 'Documents', path: '/documents', icon: Folder },
  { label: 'Workflow', path: '/workflow', icon: Layout },
  { label: 'Settings', path: '/settings', icon: Settings },
]

export const Sidebar: React.FC = () => {
  return (
    <nav className="bg-sidebar h-full w-64 border-r border-slate-700 flex-shrink-0 flex flex-col p-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-bold text-white">
          BizFlow AI
        </h1>
        <button
          className="p-1 rounded-md hover:bg-slate-700 transition-colors"
          aria-label="Toggle sidebar"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.path}
            className={`
              flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-slate-300
              hover:bg-slate-700 transition-colors ${item.path === window.location.pathname 
                ? 'bg-slate-700 text-white' 
                : ''}
            `}
            aria-current={item.path === window.location.pathname ? 'page' : undefined}
          >
            <item.icon className="w-4 h-4 mr-3 opacity-70" />
            <span className="hidden sm:inline">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-slate-700">
        <button
          className="w-full px-3 py-2.5 text-sm font-medium text-slate-400 rounded-md hover:text-white transition-colors"
          aria-label="Log out"
        >
          Log out
        </button>
      </div>
    </nav>
  )
}