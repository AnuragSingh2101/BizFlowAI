import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import Sidebar from '@/components/layout/Sidebar'
import TopNav from '@/components/layout/TopNav'
import MainLayout from '@/components/layout/MainLayout'

import DashboardPage from '@/pages/DashboardPage'
import LeadsPage from '@/pages/LeadsPage'
import AnalysisPage from '@/pages/AnalysisPage'
import ScoringPage from '@/pages/ScoringPage'
import RecommendationsPage from '@/pages/RecommendationsPage'
import TasksPage from '@/pages/TasksPage'
import ActivitiesPage from '@/pages/ActivitiesPage'
import DocumentsPage from '@/pages/DocumentsPage'
import WorkflowAutomationPage from '@/pages/WorkflowAutomationPage'
import SettingsPage from '@/pages/SettingsPage'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background font-sans antialiased">
        <Sidebar />
        <TopNav />
        <MainLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/analysis/:leadId" element={<AnalysisPage />} />
            <Route path="/scoring/:leadId" element={<ScoringPage />} />
            <Route path="/recommendations/:leadId" element={<RecommendationsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/activities/:leadId" element={<ActivitiesPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/workflow" element={<WorkflowAutomationPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </MainLayout>
      </div>
    </Router>
  )
}

export default App