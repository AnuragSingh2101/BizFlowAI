import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
{
  /* Lucide icons */
}
import { Loader2 } from 'lucide-react'

interface WorkflowTrigger {
  id: number
  name: string
  is_active: boolean
}

interface WorkflowAutomationPageProps {
  leadId: number
}

const WorkflowAutomationPage: React.FC<WorkflowAutomationPageProps> = ({ leadId }) => {
  const [triggers, setTriggers] = useState<WorkflowTrigger[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadTriggers = async () => {
    await new Promise(r => setTimeout(r, 1000))

    const mockTriggers: WorkflowTrigger[] = []
    if (leadId && Number(leadId) > 0) {
      mockTriggers.push({
        id: 1,
        name: 'New Lead Analysis',
        is_active: true,
      })
      mockTriggers.push({
        id: 2,
        name: 'Lead Scoring',
        is_active: true,
      })
    }

    setTriggers(mockTriggers)
  }

  if (leadId <= 0) {
    return (
      <div className="pace">
        <div className="max-w-7xl mx-auto p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Workflow Automation</h2>
          <p className="text-slate-500">Select a lead to view workflow automation.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Workflow Automation{' '}
          {leadId > 0 ? '(Lead ' + leadId + ')' : ''}
        </h2>

        {isLoading && (
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-emerald-500" />
              <span className="ml-4 text-slate-600">Loading workflow...</span>
            </div>
          </div>
        )}

        {!isLoading && (
          <div>
            {triggers.length > 0 && (
              <div>
                <p className="text-sm font-medium">New Lead Analysis</p>
                <p className="text-xs">Run analysis when new lead is created</p>
                <p className="text-xs">Status: Active</p>
                <p className="text-sm font-medium">Lead Scoring</p>
                <p className="text-xs">Calculate score when lead is analyzed</p>
                <p className="text-xs">Status: Active</p>
              </div>
            )}
          </div>
        )}

        {!isLoading && (
          <div className="mt-8 text-right">
            <button onClick={loadTriggers} className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors">
              Refresh
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export { WorkflowAutomationPage }