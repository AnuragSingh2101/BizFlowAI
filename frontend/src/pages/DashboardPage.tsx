import React from 'react'
import {
  Users,
  TrendingUp,
  Clock,
  CheckCircle2,
  CalendarClock,
  ArrowUpRight,
} from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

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

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`bg-white rounded-xl border border-slate-200/80 shadow-sm ${className}`}>
    {children}
  </div>
)

const mockLeads: Lead[] = [
  { id: 1, name: 'Acme Corp', email: 'contact@acme.com', company: 'Acme Industries', status: 'Qualified', priority: 'High', created_at: '2024-01-15' },
  { id: 2, name: 'Beta LLC', email: 'hello@beta.com', company: 'Beta Solutions', status: 'Contacted', priority: 'Medium', created_at: '2024-01-10' },
  { id: 3, name: 'Gamma Ltd', email: 'info@gamma.com', company: null, status: 'New', priority: 'Low', created_at: '2024-01-05' },
  { id: 4, name: 'Delta Co', email: 'sales@delta.com', company: 'Delta Corp', status: 'Converted', priority: 'High', created_at: '2024-01-20' },
  { id: 5, name: 'Epsilon Inc', email: 'support@epsilon.com', company: null, status: 'Lost', priority: 'Medium', created_at: '2024-01-12' },
]

const mockActivities: Activity[] = [
  { id: 1, event_type: 'lead_created', description: 'New lead: Acme Corp', created_at: '2024-01-15', lead_id: 1 },
  { id: 2, event_type: 'lead_analyzed', description: 'AI analysis completed for Acme Corp', created_at: '2024-01-15', lead_id: 1 },
  { id: 3, event_type: 'lead_scored', description: 'Score updated: 85/100', created_at: '2024-01-15', lead_id: 1 },
  { id: 4, event_type: 'task_created', description: 'Follow-up call scheduled', created_at: '2024-01-15', lead_id: 1 },
  { id: 5, event_type: 'lead_created', description: 'New lead: Beta LLC', created_at: '2024-01-10', lead_id: 2 },
  { id: 6, event_type: 'recommendation_generated', description: 'Schedule discovery call', created_at: '2024-01-10', lead_id: 2 },
]

const priorityBadge: Record<Lead['priority'], string> = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
}

const statusBadge: Record<Lead['status'], string> = {
  New: 'bg-blue-50 text-blue-700',
  Contacted: 'bg-indigo-50 text-indigo-700',
  Qualified: 'bg-emerald-50 text-emerald-700',
  Converted: 'bg-teal-50 text-teal-700',
  Lost: 'bg-slate-100 text-slate-600',
}

export const DashboardPage: React.FC = () => {
  const [leads] = React.useState<Lead[]>(mockLeads)
  const [activities] = React.useState<Activity[]>(mockActivities)

  const totalLeads = leads.length
  const highPriorityLeads = leads.filter((l) => l.priority === 'High').length
  const mediumPriorityLeads = leads.filter((l) => l.priority === 'Medium').length
  const lowPriorityLeads = leads.filter((l) => l.priority === 'Low').length
  const pendingTasks = 3
  const completedTasks = 5

  const priorityData = [
    { name: 'High', value: highPriorityLeads, color: '#f43f5e' },
    { name: 'Medium', value: mediumPriorityLeads, color: '#f59e0b' },
    { name: 'Low', value: lowPriorityLeads, color: '#94a3b8' },
  ]

  const statusData = [
    { status: 'New', count: leads.filter((l) => l.status === 'New').length },
    { status: 'Contacted', count: leads.filter((l) => l.status === 'Contacted').length },
    { status: 'Qualified', count: leads.filter((l) => l.status === 'Qualified').length },
    { status: 'Converted', count: leads.filter((l) => l.status === 'Converted').length },
    { status: 'Lost', count: leads.filter((l) => l.status === 'Lost').length },
  ]

  const kpis = [
    {
      label: 'Total Leads',
      value: totalLeads,
      sub: '+12% from last month',
      icon: Users,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'High Priority',
      value: highPriorityLeads,
      sub: `${Math.round((highPriorityLeads / totalLeads) * 100)}% of total`,
      icon: TrendingUp,
      iconBg: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Pending Tasks',
      value: pendingTasks,
      sub: 'Due this week',
      icon: CalendarClock,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Completed Tasks',
      value: completedTasks,
      sub: 'On track',
      icon: CheckCircle2,
      iconBg: 'bg-blue-50 text-blue-600',
    },
  ]

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Overview of your leads, AI priorities, and follow-up activity.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-5 hover:border-slate-300 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{kpi.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
                  {kpi.value}
                </p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                  {kpi.sub}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${kpi.iconBg}`}>
                <kpi.icon className="w-5 h-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Lead Priority Distribution</h2>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-5 mt-2">
            {priorityData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>
                  {item.name}: <strong>{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Leads by Status</h2>
            <span className="text-xs font-medium text-slate-500">{totalLeads} total</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="status" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Row: Recent Leads + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5 lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Leads</h2>
          </div>
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Lead</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 pr-4 font-medium">Priority</th>
                  <th className="py-2.5 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-900">{lead.name}</p>
                      <p className="text-xs text-slate-500">{lead.company || lead.email || '—'}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge[lead.status]}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${priorityBadge[lead.priority]}`}>
                        {lead.priority}
                      </span>
                    </td>
                    <td className="py-3 text-right text-xs text-slate-500">{lead.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Recent Activity</h2>
          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {activity.description}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{activity.created_at}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
