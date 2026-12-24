import React, { useState } from 'react'
{
  /* Lucide icons */
}
import { Calendar, Users, Shield, CalendarPlus, CalendarX, CalendarCheck, CalendarClock, CalendarMinus, TrendingUp, BarChart2, Layout, Settings, LogOut, XCircle, CheckCircle, Edit, Delete, Plus } from 'lucide-react'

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

interface UseTasksOptions {
  leadId?: number
}

const useTasks = ({ leadId }: UseTasksOptions = {}) => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [openTaskId, setOpenTaskId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<Task>>({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Pending',
    due_date: null,
  })

  const loadTasks = useCallback(async () => {
    setIsLoading(true)
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/tasks${leadId ? `?lead_id=${leadId}` : ''}`)
      // const data = await response.json()
      // setTasks(data)
      
      // Mock data based on leadId
      if (leadId) {
        const mockTasks: Task[] = [
          {
            id: 1,
            lead_id: leadId,
            title: `Follow-up call with ${leadId}`,
            description: 'Schedule and conduct follow-up call',
            priority: 'High',
            status: 'Pending',
            due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            created_at: new Date(Date.now() - 86400000).toISOString(),
            updated_at: new Date().toISOString(),
            completed_at: null,
          },
          {
            id: 2,
            lead_id: leadId,
            title: 'Send proposal',
            description: 'Send service proposal to lead',
            priority: 'Medium',
            status: 'In Progress',
            due_date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
            created_at: new Date(Date.now() - 172800000).toISOString(),
            updated_at: new Date().toISOString(),
            completed_at: null,
          },
        ]
        setTasks(mockTasks)
      } else {
        const mockTasks: Task[] = [
          {
            id: 1,
            lead_id: 1,
            title: 'Follow-up call',
            description: 'Schedule and conduct follow-up call',
            priority: 'High',
            status: 'Pending',
            due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            completed_at: null,
          },
        ]
        setTasks(mockTasks)
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setIsLoading(false)
    }
  }, [leadId])

  const openModal = useCallback((taskId: number | null = null) => {
    setModalOpen(true)
    setOpenTaskId(taskId)
    if (taskId) {
      const task = tasks.find(t => t.id === taskId)
      if (task) {
        setFormData({
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          due_date: task.due_date,
        })
      }
    } else {
      setFormData({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Pending',
        due_date: null,
      })
    }
  }, [tasks])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setOpenTaskId(null)
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
      due_date: null,
    })
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title) return
    
    setIsCreating(true)
    try {
      // In a real app, this would call the API
      // const method = openTaskId ? 'PUT' : 'POST'
      // const url = openTaskId ? `/api/tasks/${openTaskId}` : '/api/tasks'
      // const response = await fetch(url, {
      //   method,
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData),
      // })
      // const newTask = await response.json()
      // setTasks(prev => openTaskId ? prev.map(t => t.id === openTaskId ? newTask : t) : [...prev, newTask])
      setIsCreating(false)
      await loadTasks()
      closeModal()
    } catch (error) {
      console.error('Failed to save task:', error)
    } finally {
      setIsCreating(false)
    }
  }, [formData, openTaskId, loadTasks, closeModal])

  const deleteTask = useCallback(async (taskId: number) => {
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/tasks/${taskId}`, {
      //   method: 'DELETE',
      // })
      // setTasks(prev => prev.filter(t => t.id !== taskId))
      await loadTasks()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }, [loadTasks])

  const handleStatusChange = useCallback(async (taskId: number, newStatus: string) => {
    setIsCompleting(true)
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/tasks/${taskId}`, {
      //   method: 'PATCH',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ status: newStatus }),
      // })
      // const updatedTask = await response.json()
      // setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t))
      setIsCompleting(false)
      await loadTasks()
    } catch (error) {
      console.error('Failed to update task status:', error)
    } finally {
      setIsCompleting(false)
    }
  }, [loadTasks])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  return {
    tasks,
    isLoading,
    isCreating,
    isUpdating,
    isCompleting,
    modalOpen,
    openTaskId,
    formData,
    setFormData,
    openModal,
    closeModal,
    handleSubmit,
    deleteTask,
    handleStatusChange,
    loadTasks,
  }
}

interface TaskStatusBadgeProps {
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled'
}

const StatusBadge: React.FC<TaskStatusBadgeProps> = ({ status }) => {
  const statusColors: Record<'Pending' | 'In Progress' | 'Completed' | 'Cancelled', string> = {
    Pending: 'bg-slate-100 text-slate-800',
    'In Progress': 'bg-slate-200 text-slate-700',
    Completed: 'bg-emerald-100 text-emerald-800',
    Cancelled: 'bg-red-100 text-red-800',
  }
  const statusLabels: Record<'Pending' | 'In Progress' | 'Completed' | 'Cancelled', string> = {
    Pending: 'Pending',
    'In Progress': 'In Progress',
    Completed: 'Completed',
    Cancelled: 'Cancelled',
  }
  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[status]}`}>
      {statusLabels[status]}
    </span>
  )
}

interface TaskPriorityBadgeProps {
  priority: 'Low' | 'Medium' | 'High'
}

const PriorityBadge: React.FC<TaskPriorityBadgeProps> = ({ priority }) => {
  const priorityColors: Record<'Low' | 'Medium' | 'High', string> = {
    Low: 'bg-slate-200 text-slate-600',
    Medium: 'bg-slate-300 text-slate-500',
    High: 'bg-emerald-100 text-emerald-800',
  }
  const priorityLabels: Record<'Low' | 'Medium' | 'High', string> = {
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
  }
  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[priority]}`}>
      {priorityLabels[priority]}
    </span>
  )
}

export const TasksPage: React.FC = () => {
  const { leadId } = useParams<{ leadId: string }>()
  const {
    tasks,
    isLoading,
    openModal,
    closeModal,
    handleSubmit,
    deleteTask,
    handleStatusChange,
    loadTasks,
  } = useTasks({ leadId: leadId ? parseInt(leadId) : undefined })

  return (
    <div className="pace">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-slate-900">
          {leadId ? `Tasks for Lead ${leadId}` : 'All Tasks'}
        </h2>
        <button
          onClick={() => openModal()}
          className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors"
        >
          Create Task
        </button>
      </div>

      {isLoading && (
        <div className="p-8 text-center">
          <Loader2 className="w-5 h-5 mr-2 text-slate-400" />
          Loading tasks...
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse border-slate-300 rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-slate-50">
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Title</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Description</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Priority</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Due Date</th>
              <th className="p-4 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="border-b transition-colors hover:bg-slate-50">
                <td className="p-4 font-medium text-slate-800">{task.title}</td>
                <td className="p-4 text-slate-400 truncate">{task.description || '—'}</td>
                <td className="p-4">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="p-4">
                  <StatusBadge status={task.status} />
                </td>
                <td className="p-4 text-slate-400">
                  {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date'}
                </td>
                <td className="p-4 text-right">
                  <div className="flex gap-2">
                    <button
                      onClick={() => openModal(task.id)}
                      className="text-emerald-600 text-sm hover:text-emerald-700"
                      title="Edit"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleStatusChange(task.id, 'Completed')}
                      className="text-emerald-500 text-sm hover:text-emerald-600"
                      title="Complete"
                    >
                      Complete
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-red-600 text-sm hover:text-red-700"
                      title="Delete"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center">
                  <CheckCircle className="w-6 h-6 mr-2 text-emerald-400" />
                  No tasks found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Task Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg animate-in">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              {openTaskId ? 'Edit Task' : 'Create Task'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none h-20 resize-y"
                  rows={3}
                ></textarea>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'Low' | 'Medium' | 'High' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Pending' | 'In Progress' | 'Completed' | 'Cancelled' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-md text-slate-600 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors font-medium"
                >
                  {openTaskId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}