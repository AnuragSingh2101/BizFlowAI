import React from 'react'
{
  /* Lucide icons */
}
import { XCircle, TrendingUp, Calendar, Users, Menu, LogOut, Loader2 } from 'lucide-react'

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

interface LeadsTableProps {
  leads: Lead[]
  onDelete: (id: number) => void
  onEdit: (lead: Lead) => void
  isLoading: boolean
}

const statusLabels: Record<'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost', string> = {
  New: 'New',
  Contacted: 'Contacted',
  Qualified: 'Qualified',
  Converted: 'Converted',
  Lost: 'Lost',
}

const statusColors: Record<'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost', string> = {
  New: 'bg-slate-100 text-slate-800',
  Contacted: 'bg-slate-200 text-slate-700',
  Qualified: 'bg-emerald-100 text-emerald-800',
  Converted: 'bg-green-100 text-green-800',
  Lost: 'bg-red-100 text-red-800',
}

const priorityLabels: Record<'Low' | 'Medium' | 'High', string> = {
  Low: 'Low',
  Medium: 'Medium',
  High: 'High',
}

const priorityColors: Record<'Low' | 'Medium' | 'High', string> = {
  Low: 'bg-slate-200 text-slate-700',
  Medium: 'bg-slate-300 text-slate-600',
  High: 'bg-emerald-100 text-emerald-800',
}

export const LeadsTable: React.FC<LeadsTableProps> = ({ leads, onDelete, onEdit, isLoading }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full table-auto border-collapse border-slate-300 rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-slate-50">
            <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
            <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
            <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Company</th>
            <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Message</th>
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
              <td className="p-4 text-slate-500 truncate">{lead.email || '—'}</td>
              <td className="p-4 text-slate-500 truncate">{lead.company || '—'}</td>
              <td className="p-4 text-slate-400 truncate">{lead.message.substring(0, 50)}{lead.message.length > 50 ? '...' : ''}</td>
              <td className="p-4">
                <span className={`px-2 py-1 rounded text-xs ${statusColors[lead.status]}`}>
                  {statusLabels[lead.status]}
                </span>
              </td>
              <td className="p-4">
                <span className={`px-2 py-1 rounded text-xs ${priorityColors[lead.priority]}`}>
                  {priorityLabels[lead.priority]}
                </span>
              </td>
              <td className="p-4 text-slate-500 truncate">{lead.category}</td>
              <td className="p-4 text-right">
                <button
                  onClick={() => onEdit(lead)}
                  className="text-emerald-600 text-sm hover:text-emerald-700 mr-2"
                  title="Edit"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(lead.id)}
                  className="text-red-600 text-sm hover:text-red-700"
                  title="Delete"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {isLoading && (
            <tr>
              <td className="p-8 text-center" colSpan={8}>
                <Loader2 className="w-5 h-5 mr-2 text-slate-400" />
                Loading...
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}