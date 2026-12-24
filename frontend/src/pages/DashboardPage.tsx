import React from 'react'
import { useParams } from 'react-router-dom'
import { Card, ChartRadar, Layout, BarChart, Bar, PieChart, Pie, Funnel, Clock, Check, AlertTriangle, TrendingUp, Users, Calendar as CalendarIcon, CalendarDays, CalendarX, CalendarCheck, CalendarClock } from 'lucide-react'

interface Lead {
  id: number
  name: string
  email: string | null
  company: string | null
  status: 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'
  priority: 'Low' | 'Medium' | 'High'
  created_at: string
}

interface Activity {
  id: number
  event_type: string
  description: string
  created_at: string
  lead_id?: number
}

const mockLeads: Lead[] = [
  { id: 1, name: 'Acme Corp', email: 'contact@acme.com', company: 'Acme Industries', status: 'Qualified', priority: 'High', created_at: '2024-01-15' },
  { id: 2, name: 'Beta LLC', email: 'hello@beta.com', company: 'Beta Solutions', status: 'Contacted', priority: 'Medium', created_at: '2024-01-10' },
  { id: 3, name: 'Gamma Ltd', email: 'info@gamma.com', company: null, status: 'New', priority: 'Low', created_at: '2024-01-05' },
  { id: 4, name: 'Delta Co', email: 'sales@delta.com', company: 'Delta Corp', status: 'Converted', priority: 'High', created_at: '2024-01-20' },
  { id: 5, name: 'Epsilon Inc', email: 'support@epsilon.com', company: null, status: 'Lost', priority: 'Medium', created_at: '2024-01-12' },
]

const mockActivities: Activity[] = [
  { id: 1, event_type: 'lead_created', description: 'New lead: Acme Corp', created_at: '2024-01-15', lead_id: 1 },
  { id: 2, event_type: 'lead_analyzed', description: 'AI analysis completed', created_at: '2024-01-15', lead_id: 1 },
  { id: 3, event_type: 'lead_scored', description: 'Score: 85/100', created_at: '2024-01-15', lead_id: 1 },
  { id: 4, event_type: 'task_created', description: 'Follow-up call scheduled', created_at: '2024-01-15', lead_id: 1 },
  { id: 5, event_type: 'lead_created', description: 'New lead: Beta LLC', created_at: '2024-01-10', lead_id: 2 },
  { id: 6, event_type: 'recommendation_generated', description: 'Schedule discovery call', created_at: '2024-01-10', lead_id: 2 },
]

export const DashboardPage: React.FC = () => {
  const [leads, setLeads] = React.useState<Lead[]>(mockLeads)
  const [activities, setActivities] = React.useState<Activity[]>(mockActivities)

  // Calculations
  const totalLeads = leads.length
  const highPriorityLeads = leads.filter(l => l.priority === 'High').length
  const pendingTasks = 3 // placeholder
  const completedTasks = 5 // placeholder
  const recentLeads = leads.slice(0, 5)

  return (
    <div className="pace">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* KPI Cards */}
        <div className="space-y-4">
          <Card>
            <div className="p-4">
              <div className="flex items-baseline gap-2">
                <Layout className="text-emerald-500 text-3xl" />
                <div>
                  <p className="text-sm text-slate-500">Total Leads</p>
                  <p className="text-3xl font-bold">{totalLeads}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <div className="flex items-baseline gap-2">
                <BarChart2 className="text-emerald-500 text-3xl" />
                <div>
                  <p className="text-sm text-slate-500">High Priority</p>
                  <p className="text-3xl font-bold">{highPriorityLeads}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <div className="flex items-baseline gap-2">
                <CalendarIcon className="text-slate-500 text-3xl" />
                <div>
                  <p className="text-sm text-slate-500">Pending Tasks</p>
                  <p className="text-3xl font-bold">{pendingTasks}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <div className="flex items-baseline gap-2">
                <CheckCircle className="text-emerald-500 text-3xl" />
                <div>
                  <p className="text-sm text-slate-500">Completed Tasks</p>
                  <p className="text-3xl font-bold">{completedTasks}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 gap-4">
          <Card>
            <div className="p-4">
              <h3 className="font-medium text-slate-600 mb-2">Lead Priority Distribution</h3>
              <div className="h-64">
                {/* Radar chart placeholder */}
                <p className="text-slate-400 text-center h-full flex items-center justify-center">
                  Radar Chart
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <h3 className="font-medium text-slate-600 mb-2">Recent Lead Creation</h3>
              <div className="h-64">
                <p className="text-slate-400 text-center h-full flex items-center justify-center">
                  Area Chart
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="mt-6">
        <Card>
          <div className="p-4">
            <h3 className="font-medium text-slate-600 mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{activity.description}</p>
                    <p className="text-xs text-slate-500">{activity.created_at}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}