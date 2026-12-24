import React from 'react'
{
  /* Lucide icons */
}
import { Search, Bell, User, LogOut } from 'lucide-react'

interface NavItem {
  label: string
  path: string
}

const navItems: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'Leads', path: '/leads' },
  { label: 'Analysis', path: '/analysis' },
  { label: 'Scoring', path: '/scoring' },
  { label: 'Recommendations', path: '/recommendations' },
  { label: 'Tasks', path: '/tasks' },
  { label: 'Activities', path: '/activities' },
]

export const TopNav: React.FC = () => {
  return (
    <header className="bg-white shadow-sm border-b border-slate-200 h-16 flex items-center px-6 flex-wrap gap-4">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold text-slate-900">
          BizFlow AI
        </h1>
      </div>

      <div className="flex items-center gap-6">
        <Search
          className="w-24 rounded-md border border-slate-300 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:w-48 transition-colors"
          aria-label="Search"
        />

        <Bell
          className="w-6 h-6 text-slate-500 cursor-pointer hover:text-slate-700"
          aria-label="Notifications"
        />

        <User
          className="w-6 h-6 rounded-full object-cover cursor-pointer"
          alt="User"
          style={{ width: 32, height: 32 }}
        />

        <Logout
          className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Log out"
        >
          Log out
        </Logout>
      </div>
    </header>
  )
}