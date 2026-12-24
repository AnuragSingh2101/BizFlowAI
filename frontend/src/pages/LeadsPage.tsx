import React, { useState, useEffect } from 'react'
{
  /* Lucide icons */
}
import { Index, Search, Loader2, CircleCheck, XCircle, TrendingUp, BarChart2, Calendar, Users, Menu, LogOut } from 'lucide-react'

import { LeadsTable } from '@/components/leads/LeadsTable'
import { LeadFormModal } from '@/components/leads/LeadFormModal'
import { useLeads } from '@/hooks/useLeads'
import { useNavigate } from 'react-router-dom'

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
  const { leads, isLoading, isCreating, isEditing, deleteLead, createLead, updateLead } = useLeads()
  const navigate = useNavigate()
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.message) {
      setShowForm(false)
      await createLead({
        ...formData,
        created_at: new Date().toISOString(),
      })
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

      <LeadsTable
        leads={leads}
        onDelete={deleteLead}
        onEdit={setShowForm}
        isLoading={isLoading}
      />

      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <LeadFormModal
            isOpen={showForm}
            onClose={() => setShowForm(false)}
            onSubmit={handleSubmit}
            initialData={formData}
          />
        </div>
      )}
    </div>
  )
}