import React from 'react'
{
  /* Lucide icons */
}
import { Settings, Shield, Layout, Calendar, MessageCircle, Users, LogOut } from 'lucide-react'

export const SettingsPage: React.FC = () => {
  const [apiKeyVisible, setApiKeyVisible] = React.useState(false)
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light')
  const [notifications, setNotifications] = React.useState(true)

  const handleLogout = () => {
    // Handle logout
  }

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">Settings</h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* API Configuration */}
          <div>
            <h3 className="font-medium text-slate-600 mb-4">API Configuration</h3>
            <p className="text-slate-500 mb-4">
              Gemini API integration is managed on the backend. API keys are never exposed to the frontend.
            </p>
            <div className="p-3 rounded-lg border border-slate-200">
              <p className="text-slate-400 text-sm mb-2">
                Current Provider: Google Gemini
              </p>
              <p className="text-slate-400 text-sm">
                Model: gemini-1.5-flash (free tier)
              </p>
            </div>
          </div>

          {/* Appearance */}
          <div>
            <h3 className="font-medium text-slate-600 mb-4">Appearance</h3>
            <label className="flex items-center gap-3 mb-2">
              <input
                type="radio"
                name="theme"
                value="light"
                checked={theme === 'light'}
                onChange={() => setTheme('light')}
                className="w-4 h-4 rounded border-slate-300 focus:ring-emerald-500"
              />
              <span>Light</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={theme === 'dark'}
                onChange={() => setTheme('dark')}
                className="w-4 h-4 rounded border-slate-300 focus:ring-emerald-500"
              />
              <span>Dark</span>
            </label>
          </div>

          {/* Notifications */}
          <div>
            <h3 className="font-medium text-slate-600 mb-4">Notifications</h3>
            <label className="flex items-center gap-3 mb-2">
              <input
                type="checkbox"
                checked={notifications}
                onChange={() => setNotifications(!notifications)}
                className="w-4 h-4 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer"
              />
              <span>Enable email notifications</span>
            </label>
            <p className="text-slate-400 text-sm">
              You'll receive notifications for new leads, task updates, and system alerts.
            </p>
          </div>

          {/* About */}
          <div>
            <h3 className="font-medium text-slate-600 mb-4">About</h3>
            <p className="text-slate-400">
              BizFlow AI v1.0.0 - AI-powered business automation platform for small businesses
            </p>
            <p className="text-slate-400 text-sm">
              © 2024 BizFlow AI. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}