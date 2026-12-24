import React from 'react'
{
  /* Lucide icons */
}
import { Card, Bar, PieChart, Pie, BarChart, Bar, X, Check, Clock, TrendingUp, Calendar, Users, MessageCircle, Shield, Folder, Layout, Settings, LogOut } from 'lucide-react'

// Types
type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'
type LeadPriority = 'Low' | 'Medium' | 'High'
type LeadIntent = 'Low' | 'Medium' | 'High'

interface Lead {
  id: number
  name: string
  email: string | null
  company: string | null
  message: string
  status: LeadStatus
  priority: LeadPriority
  category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
  intent: LeadIntent
  budget: number | null
  created_at: string
}

interface ScoreBreakdown {
  budget_suitability: number
  requirement_clarity: number
  purchase_intent: number
  urgency: number
}

interface ScoreResult {
  score: number
  priority: LeadPriority
  breakdown: ScoreBreakdown
  explanation: string[]
  unknown_signals: string[]
}

// Mock data generation
const generateMockLeads = (count: number): Lead[] => {
  const statuses: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost']
  const priorities: LeadPriority[] = ['Low', 'Medium', 'High']
  const categories: ('Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General')[] = ['Sales', 'Technical Support', 'Billing', 'Partnership', 'General']
  const intents: LeadIntent[] = ['Low', 'Medium', 'High']

  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Lead ${String.fromCharCode(65 + i)} Inc`,
    email: `contact${i + 1}@example.com`,
    company: `Company ${String.fromCharCode(65 + i)}`,
    message: `Inquiry about ${categories[i % categories.length].toLower()} services`,
    status: statuses[i % statuses.length],
    priority: priorities[i % priorities.length],
    category: categories[i % categories.length],
    intent: intents[i % intents.length],
    budget: i % 3 === 0 ? null : 10000 + i * 1000,
    created_at: new Date(2024, 0, 1 + i).toISOString(),
  }))
}

const leads: Lead[] = generateMockLeads(20)

// Activity types
type ActivityEvent =
  | 'lead_created'
  | 'lead_analyzed'
  | 'lead_scored'
  | 'recommendation_generated'
  | 'task_created'
  | 'task_updated'
  | 'task_completed'

const activityDescriptions: Record<ActivityEvent, (lead: Lead) => string> = {
  lead_created: (lead) => `New lead: ${lead.name}`,
  lead_analyzed: (lead) => `AI analysis completed for ${lead.name}`,
  lead_scored: (lead) => `Score: ${Math.floor(Math.random() * 101)}/100 for ${lead.name}`,
  recommendation_generated: (lead) => `Recommendation generated for ${lead.name}`,
  task_created: (lead) => `Follow-up task created for ${lead.name}`,
  task_updated: (lead) => `Task updated for ${lead.name}`,
  task_completed: (lead) => `Task completed for ${lead.name}`,
}

const generateMockActivities = (leadId?: number): { id: number; event_type: ActivityEvent; description: string; created_at: string; lead_id?: number }[] => {
  const events: ActivityEvent[] = ['lead_created', 'lead_analyzed', 'lead_scored', 'recommendation_generated', 'task_created', 'task_updated', 'task_completed']
  const count = leadId ? 4 : 15
  return Array.from({ length: count }, (_, i) => {
    const event = events[i % events.length]
    const lead = leads.find(l => l.id === leadId) || leads[i % leads.length]
    return {
      id: i + 1,
      event_type: event,
      description: activityDescriptions[event](lead),
      created_at: new Date(2024, 0, 1 + i).toISOString(),
      lead_id: leadId,
    }
  })
}

export { leads, generateMockActivities }