import React, { useState, useCallback, useEffect } from 'react'
import { useParams } from 'react-router-dom'
{
  /* Lucide icons */
}
import { Loader2, CheckCircle, XCircle, Calendar, Users, Shield, Folder, Layout, Settings, LogOut, Edit, Delete, Plus } from 'lucide-react'

interface Task {
  id: number
  lead_id: number
  title: string
  description: string | null
  priority: 'Low' | 'Medium' | 'High'
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled'
  due_date: string | null
  created_at: string
  updated_at: string | null
  completed_at: string | null
}

interface TasksPageProps {
  leadId?: number
}

const TasksPage: React.FC<TasksPageProps> = ({ leadId }: { leadId?: number }) => {
  const leadIdNum = leadId ? Number(leadId) : 0
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [openTaskId, setOpenTaskId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium' as const,
    status: 'Pending' as const,
    due_date: null as string | null,
  })

  const loadTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockTasks: Task[] = []
      const leadIdNum = leadId ? Number(leadId) : 0
      if (leadIdNum > 0) {
        mockTasks.push({
          id: 1,
          lead_id: leadIdNum,
          title: 'Follow up on inquiry',
          description: 'Call the customer to discuss their needs',
          priority: 'High',
          status: 'Pending',
          due_date: new Date(Date.now() + 86400000).toISOString(),
          created_at: new Date().toISOString(),
          updated_at: null,
          completed_at: null,
        })
        mockTasks.push({
          id: 2,
          lead_id: leadIdNum,
          title: 'Send proposal',
          description: 'Send the project proposal via email',
          priority: 'Medium',
          status: 'In Progress',
          due_date: new Date(Date.now() + 172800000).toISOString(),
          created_at: new Date(Date.now() - 3600000).toISOString(),
          updated_at: new Date().toISOString(),
          completed_at: null,
        })
      }
      
      setTasks(mockTasks)
    } catch (err) {
      setError('Failed to load tasks. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [leadId])

  const refetch = useCallback(async () => {
    await loadTasks()
  }, [leadId])

  const handleCreate = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.title.trim()) {
      const newTask: Task = {
        id: Date.now(),
        lead_id: leadIdNum,
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        status: formData.status,
        due_date: formData.due_date,
        created_at: new Date().toISOString(),
        updated_at: null,
        completed_at: null,
      }
      setTasks(prev => [newTask, ...prev])
      setShowModal(false)
      setFormData({
        title: '',
        description: '',
        priority: 'Medium' as const,
        status: 'Pending' as const,
        due_date: null,
      })
    }
  }, [leadId])

  const handleUpdate = useCallback(async (taskId: number, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t))
  }, [])

  const handleComplete = useCallback(async (taskId: number) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId 
        ? { ...t, status: 'Completed', completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }
        : t
    ))
  }, [])

  const deleteTask = useCallback(async (taskId: number) => {
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }, [])

  if (leadId === undefined) {
    return (
      <div className="pace">
        <div className="max-w-7xl mx-auto p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Tasks</h2>
          <p className="text-slate-500">View tasks for a specific lead or create new tasks.</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors"
          >
            Create Task
          </button>
        </div>
      </div>
    )
  }

  if (leadIdNum <= 0) {
    return (
      <div className="pace">
        <div className="max-w-7xl mx-auto p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Tasks</h2>
          <p className="text-slate-500">Invalid lead ID.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Tasks{' '}
          {leadId > 0 ? '(Lead ' + leadId + ')' : ''}
        </h2>

        {isLoading && (
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-emerald-500" />
              <span className="ml-4 text-slate-600">Loading tasks...</span>
            </div>
          </div>
        )}

        {!isLoading && (
          <div>
            {error && (
              <div className="p-6 bg-red-50 rounded-xl mb-6">
                <p className="text-red-700">{error}</p>
                <button
                  onClick={refetch}
                  className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors"
                >
                  Refresh
                </button>
              </div>
            )}

            {tasks.length === 0 && !error && (
              <div className="p-8 text-center">
                <h3 className="text-slate-500 mb-4">No tasks found</h3>
                <p className="text-slate-400">
                  Create your first task for this lead.
                </p>
              </div>
            )}

            {tasks.length > 0 && (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 bg-slate-50 rounded-xl border-l-4 border-{task.priority === 'High' ? 'emerald-500' : task.priority === 'Medium' ? 'slate-500' : 'slate-400'} flex items-start justify-between"
                  >
                    <div className="flex-1 flex flex-col">
                      <h4 className="font-medium text-slate-700">{task.title}</h4>
                      <p className="text-slate-500 text-sm mt-1">{task.description || ''}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span
                          className={`px-2 py-1 text-xs rounded ${task.priority === 'High' ? 'bg-emerald-100 text-emerald-800' : task.priority === 'Medium' ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}`}
                        >
                          {task.priority}
                        </span>
                        <span
                          className={`px-2 py-1 text-xs rounded ${task.status === 'Completed' ? 'bg-green-100 text-green-800' : task.status === 'In Progress' ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}`}
                        >
                          {task.status}
                        </span>
                      </div>
                      {task.due_date && (
                        <p className="text-slate-400 text-xs mt-1">
                          Due: {new Date(task.due_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="mt-2 flex gap-2">
                      {task.status !== 'Completed' && (
                        <button
                          onClick={() => handleComplete(task.id)}
                          className="px-2 py-1 text-xs rounded bg-slate-200 text-slate-600 hover:bg-slate-300 transition-colors"
                          title="Complete"
                        >
                          ✓
                        </button>
                      )}
                      <button
                        onClick={() => setOpenTaskId(task.id)}
                        className="px-2 py-1 text-xs rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors"
                        title="Edit"
                      >
                        Edit
                      </button>
                      {task.status !== 'Completed' && (
                        <button
                          onClick={() => setShowModal(true)}
                          className="px-2 py-1 text-xs rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors"
                        >
                          + 
                        </button>
                      )}
                      {task.status === 'Completed' && (
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="px-2 py-1 text-xs rounded bg-red-100 text-red-800 hover:bg-red-200 transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8">
          {leadId > 0 && (
            <button
              onClick={refetch}
              className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors"
            >
              Refresh
            </button>
          )}
          <button
            onClick={() => setShowModal(true)}
            className="mt-2 bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors"
          >
            Create New Task
          </button>
        </div>
      </div>
    </div>
  )
}

export { TasksPage }