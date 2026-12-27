import React from 'react'
{
  /* Lucide icons */
}
import { XCircle, CheckCircle, Calendar, Users, Shield, Search, TrendingUp, BarChart2, Layout, Settings, LogOut } from 'lucide-react'

interface LeadFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (lead: {
    name: string
    email: string | null
    company: string | null
    message: string
    status: 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'
    priority: 'Low' | 'Medium' | 'High'
    category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
    intent: 'Low' | 'Medium' | 'High'
    budget: number | null
  }) => Promise<void>
  initialData?: {
    name: string
    email: string
    company: string
    message: string
    status: 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'
    priority: 'Low' | 'Medium' | 'High'
    category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
    intent: 'Low' | 'Medium' | 'High'
    budget: number | null
  }
}

export const LeadFormModal: React.FC<LeadFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = {
    name: '',
    email: '',
    company: '',
    message: '',
    status: 'New',
    priority: 'Medium',
    category: 'Sales',
    intent: 'Low',
    budget: null,
  }
}) => {
  const [formData, setFormData] = React.useState(initialData)
  const [status, setStatus] = React.useState<'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'>('New')
  const [priority, setPriority] = React.useState<'Low' | 'Medium' | 'High'>('Medium')
  const [category, setCategory] = React.useState<'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'>('Sales')
  const [intent, setIntent] = React.useState<'Low' | 'Medium' | 'High'>('Low')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...initialData,
      name: formData.name,
      email: formData.email,
      company: formData.company,
      message: formData.message,
      status,
      priority,
      category,
      intent,
      budget: formData.budget,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl animate-in">
        <h3 className="text-xl font-bold text-slate-900 mb-4">Create New Lead</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Name <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Company</label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Message / Inquiry</label>
            <textarea
              value={formData.message}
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
                value={status}
                onChange={(e) => setStatus(e.target.value as 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost')}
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
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')}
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
              value={category}
              onChange={(e) => setCategory(e.target.value as 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General')}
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
              value={intent}
              onChange={(e) => setIntent(e.target.value as 'Low' | 'Medium' | 'High')}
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
              onClick={onClose}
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
  )
}