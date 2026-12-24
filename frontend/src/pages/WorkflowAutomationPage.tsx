import React from 'react'
{
  /* Lucide icons */
}
import { Layout, Shield, Calendar, Settings, LogOut, XCircle, CheckCircle, TrendingUp, Users, MessageCircle } from 'lucide-react'

interface WorkflowTrigger {
  id: number
  name: string
  type: 'lead_created' | 'lead_scored' | 'task_due' | 'custom'
  status: 'active' | 'inactive'
  last_executed: string | null
  execution_count: number
}

interface WorkflowExecution {
  id: number
  trigger_id: number
  status: 'success' | 'failed' | 'pending'
  executed_at: string
  details: string | null
}

const useWorkflows = () => {
  const [triggers, setTriggers] = useState<WorkflowTrigger[]>([])
  const [executions, setExecutions] = useState<WorkflowExecution[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    try {
      // In a real app, this would call the API
      // const [trigsResp, execsResp] = await Promise.all([
      //   fetch('/api/workflows'),
      //   fetch('/api/workflow-executions'),
      // ])
      // const [trigs, execs] = await [trigsResp.json(), execsResp.json()]
      // setTriggers(trigs)
      // setExecutions(execs)
      
      // Mock data
      setTriggers([
        {
          id: 1,
          name: 'New Lead Alert',
          type: 'lead_created',
          status: 'active',
          last_executed: '2024-01-20T10:30:00Z',
          execution_count: 15,
        },
        {
          id: 2,
          name: 'High Priority Follow-up',
          type: 'lead_scored',
          status: 'active',
          last_executed: '2024-01-18T14:15:00Z',
          execution_count: 8,
        },
        {
          id: 3,
          name: 'Weekly Report',
          type: 'custom',
          status: 'inactive',
          last_executed: null,
          execution_count: 0,
        },
      ])
      
      setExecutions([
        {
          id: 1,
          trigger_id: 1,
          status: 'success',
          executed_at: '2024-01-20T10:30:00Z',
          details: 'Alert sent to team',
        },
        {
          id: 2,
          trigger_id: 1,
          status: 'success',
          executed_at: '2024-01-19T14:45:00Z',
          details: 'Alert sent to team',
        },
        {
          id: 3,
          trigger_id: 2,
          status: 'failed',
          executed_at: '2024-01-18T14:15:00Z',
          details: 'Scoring service unavailable',
        },
        {
          id: 4,
          trigger_id: 1,
          status: 'success',
          executed_at: '2024-01-17T09:20:00Z',
          details: 'Alert sent to team',
        },
      ])
    } catch (error) {
      console.error('Failed to load workflow data:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  return { triggers, executions, isLoading, loadData }
}

export const WorkflowAutomationPage: React.FC = () => {
  const { triggers, executions, isLoading, loadData } = useWorkflows()

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Workflow Automation
        </h2>

        {isLoading && (
          <div className="p-8 text-center">
            <Loader2 className="w-5 h-5 mr-2 text-slate-400" />
            Loading workflow data...
          </div>
        )}

        {!isLoading && triggers.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {triggers.map((trigger) => (
              <div
                key={trigger.id}
                className="p-6 rounded-lg border-l-4 border-emerald-500 hover:border-emerald-300 transition-colors"
              >
                <div className="flex items-start gap-3">
                  {/* Trigger icon */}
                  <span
                    className={`w-6 h-6 rounded flex-shrink-0 flex items-center justify-center mt-1 ${
                      trigger.status === 'active'
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {trigger.type === 'lead_created' ? '📬' : trigger.type === 'lead_scored' ? '📊' : trigger.type === 'task_due' ? '⏰' : '⚙️'}
                  </span>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-800">{trigger.name}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Type: {trigger.type.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-slate-400">
                      Status: {trigger.status === 'active' ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Last executed:</span>
                    <span>{trigger.last_executed || 'Never'}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium text-emerald-600">
                    <span>Executions:</span>
                    <span>{trigger.execution_count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && triggers.length === 0 && (
          <div className="p-8 text-center">
            <h3 className="text-slate-500 mb-4">No workflows found</h3>
            <p className="text-slate-400">
              Set up workflow triggers to automate business processes.
            </p>
          </div>
        )}

        {/* Executions history */}
        <div className="mt-8">
          <h3 className="font-medium text-slate-600 mb-4">Execution History</h3>
          {!isLoading && executions.length > 0 && (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {executions.map((execution) => (
                <div key={execution.id} className="p-3 rounded-lg border-l-4 ${
                  execution.status === 'success' ? 'bg-emerald-100' : execution.status === 'failed' ? 'bg-red-100' : 'bg-slate-100'
                }">
                  <p className="font-medium text-slate-700">{execution.details || 'No details'}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(execution.executed_at).toLocaleString()} • {execution.status}
                  </p>
                </div>
              ))}
            </div>
          )}

          {!isLoading && executions.length === 0 && (
            <p className="text-slate-500 text-center">No executions yet</p>
          )}
        </div>
      </div>
    </div>
  )
}