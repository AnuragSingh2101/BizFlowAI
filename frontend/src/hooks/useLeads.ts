import { useState, useEffect, useCallback } from 'react'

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

interface UseLeadsOptions {
  initialLeads?: Lead[]
  refreshInterval?: number
}

export const useLeads = (options: UseLeadsOptions = {}) => {
  const { initialLeads = [], refreshInterval = 30000 } = options
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [isLoading, setIsLoading] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  // Fetch leads from API
  const fetchLeads = useCallback(async () => {
    setIsLoading(true)
    try {
      // In a real app, this would call the API
      // const response = await fetch('/api/leads')
      // const data = await response.json()
      // setLeads(data)
      // For now, use mock data
      setLeads(initialLeads.length > 0 ? initialLeads : [
        { id: 1, name: 'Acme Corp', email: 'contact@acme.com', company: 'Acme Industries', message: 'Looking for CRM solution', status: 'Qualified', priority: 'High', category: 'Sales', intent: 'High', budget: 50000, created_at: new Date().toISOString() },
        { id: 2, name: 'Beta LLC', email: 'hello@beta.com', company: 'Beta Solutions', message: 'Need automation', status: 'Contacted', priority: 'Medium', category: 'Technical Support', intent: 'Medium', budget: 20000, created_at: new Date().toISOString() },
      ])
    } catch (error) {
      console.error('Failed to fetch leads:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Create lead
  const createLead = useCallback(async (leadData: Omit<Lead, 'id' | 'created_at'>) => {
    setIsCreating(true)
    try {
      // In a real app, this would call the API
      // const response = await fetch('/api/leads', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(leadData),
      // })
      // const newLead = await response.json()
      // setLeads(prev => [...prev, newLead])
      setIsCreating(false)
      await fetchLeads()
    } catch (error) {
      console.error('Failed to create lead:', error)
    } finally {
      setIsCreating(false)
    }
  }, [fetchLeads])

  // Update lead
  const updateLead = useCallback(async (lead: Lead) => {
    setIsEditing(true)
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/leads/${lead.id}`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(lead),
      // })
      // const updatedLead = await response.json()
      // setLeads(prev => prev.map(l => l.id === lead.id ? updatedLead : l))
      setIsEditing(false)
      await fetchLeads()
    } catch (error) {
      console.error('Failed to update lead:', error)
    } finally {
      setIsEditing(false)
    }
  }, [fetchLeads])

  // Delete lead
  const deleteLead = useCallback(async (leadId: number) => {
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/leads/${leadId}`, {
      //   method: 'DELETE',
      // })
      // setLeads(prev => prev.filter(l => l.id !== leadId))
      await fetchLeads()
    } catch (error) {
      console.error('Failed to delete lead:', error)
    }
  }, [fetchLeads])

  useEffect(() => {
    fetchLeads()
    const interval = setInterval(fetchLeads, refreshInterval)
    return () => clearInterval(interval)
  }, [fetchLeads])

  return { leads, isLoading, isCreating, isEditing, fetchLeads, createLead, updateLead, deleteLead }
}