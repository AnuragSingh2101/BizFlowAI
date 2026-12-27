import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
{
  /* Lucide icons */
}
import { Search, Loader2, CircleCheck, XCircle, TrendingUp, BarChart2, Calendar, Users, Menu, LogOut } from 'lucide-react'

interface Lead {
  id: number
  name: string
  email: string | null
  company: string | null
  message: string
  status: 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'
  priority: 'Low' | 'Medium' | 'High'
  category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
  intent: 'Low' | 'Medium' | 'High'
  budget: number | null
  created_at: string
}

export const LeadsPage: React.FC = () => {
  const navigate = useNavigate()
  const { leadId } = useParams<{ leadId: string }>()

  const [leads, setLeads] = useState<Lead[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<Partial<Lead>>({
    name: '',
    email: '',
    company: '',
    message: '',
    status: 'New',
    priority: 'Medium',
    category: 'Sales',
    intent: 'Low',
    budget: null,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.message) {
      setShowForm(false)
      const newLead: Lead = {
        id: Date.now(),
        name: formData.name,
        email: formData.email ?? null,
        company: formData.company ?? null,
        message: formData.message,
        status: formData.status || 'New',
        priority: formData.priority || 'Medium',
        category: formData.category || 'Sales',
        intent: formData.intent || 'Low',
        budget: formData.budget ?? null,
        created_at: new Date().toISOString(),
      }
      setLeads(prev => [newLead, ...prev])
      setFormData({
        name: '',
        email: '',
        company: '',
        message: '',
        status: 'New',
        priority: 'Medium',
        category: 'Sales',
        intent: 'Low',
        budget: null,
      })
    }
  }

  const deleteLead = (id: number) => {
    setLeads(prev => prev.filter(lead => lead.id !== id))
  }

  const setShow = (value: boolean) => setShowForm(value)

  if (isLoading) {
    return (
      <div className="pace">
        <div className="max-w-7xl mx-auto p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Leads Management</h2>
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <Loader2 className="w-8 h-8 text-emerald-500" />
            <span className="ml-4 text-slate-600">Loading leads...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pace">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-slate-900">Leads Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors"
        >
          Create Lead
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse border-slate-300 rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-slate-50">
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Company</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Priority</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
              <th className="p-4 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-b transition-colors hover:bg-slate-50">
                <td className="p-4 font-medium text-slate-800">{lead.name}</td>
                <td className="p-4 text-slate-500">{lead.email || '—'}</td>
                <td className="p-4 text-slate-500">{lead.company || '—'}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs ${lead.status === 'New' ? 'bg-slate-100 text-slate-800' : lead.status === 'Contacted' ? 'bg-slate-200 text-slate-700' : lead.status === 'Qualified' ? 'bg-emerald-100 text-emerald-800' : lead.status === 'Converted' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {lead.status}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs ${lead.priority === 'Low' ? 'bg-slate-200 text-slate-700' : lead.priority === 'Medium' ? 'bg-slate-300 text-slate-600' : 'bg-emerald-100 text-emerald-800'}`}>
                    {lead.priority}
                  </span>
                </td>
                <td className="p-4 text-slate-500">{lead.category}</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => navigate(`/analysis/${lead.id}`)}
                    className="text-emerald-600 text-sm hover:text-emerald-700 mr-2"
                    title="Analyze"
                  >
                    Analyze
                  </button>
                  <button
                    onClick={() => navigate(`/scoring/${lead.id}`)}
                    className="text-emerald-600 text-sm hover:text-emerald-700 mr-2"
                    title="Score"
                  >
                    Score
                  </button>
                  <button
                    onClick={() => navigate(`/recommendations/${lead.id}`)}
                    className="text-emerald-600 text-sm hover:text-emerald-700"
                    title="Recommendations"
                  >
                    Recs
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl animate-in">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Create New Lead</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Company</label>
                <input
                  type="text"
                  value={formData.company || ''}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Message / Inquiry</label>
                <textarea
                  value={formData.message || ''}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none h-20 resize-y"
                  rows={3}
                  placeholder="Describe the customer inquiry..."
                  required
                ></textarea>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                  <select
                    value={formData.status || 'New'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Converted">Converted</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
                  <select
                    value={formData.priority || 'Medium'}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'Low' | 'Medium' | 'High' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                <select
                  value={formData.category || 'Sales'}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General' })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Sales">Sales</option>
                  <option value="Technical Support">Technical Support</option>
                  <option value="Billing">Billing</option>
                  <option value="Partnership">Partnership</option>
                  <option value="General">General</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Intent</label>
                <select
                  value={formData.intent || 'Low'}
                  onChange={(e) => setFormData({ ...formData, intent: e.target.value as 'Low' | 'Medium' | 'High' })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Budget (optional)</label>
                <input
                  type="number"
                  value={formData.budget !== null ? String(formData.budget) : ''}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value === '' ? null : Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                  placeholder="Enter budget amount"
                />
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-300 rounded-md text-slate-600 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors font-medium"
                >
                  Create Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}