import { BrowserRouter as Router, Routes, Route, useLocation, useParams } from 'react-router-dom'

import { MainLayout } from '@/components/layout/MainLayout'

import { DashboardPage } from '@/pages/DashboardPage'
import { LeadsPage } from '@/pages/LeadsPage'
import { AnalysisPage } from '@/pages/AnalysisPage'
import { ScoringPage } from '@/pages/ScoringPage'
import { RecommendationsPage } from '@/pages/RecommendationsPage'
import { TasksPage } from '@/pages/TasksPage'
import { DocumentsPage } from '@/pages/DocumentsPage'
import { SettingsPage } from '@/pages/SettingsPage'

function App() {
  const location = useLocation()
  const params = useParams<{ leadId?: string }>()

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans antialiased">
        <MainLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/analysis/:leadId?" element={<AnalysisPage />} />
            <Route path="/scoring/:leadId?" element={<ScoringPage />} />
            <Route path="/recommendations/:leadId?" element={<RecommendationsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/documents/:leadId?" element={<DocumentsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </MainLayout>
      </div>
    </Router>
  )
}

export default App