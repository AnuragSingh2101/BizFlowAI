import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
{
    /* Lucide icons */
}
import { CheckCircle } from 'lucide-react';
const useTasks = ({ leadId } = {}) => {
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [openTaskId, setOpenTaskId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Pending',
        due_date: null,
    });
    const loadTasks = useCallback(async () => {
        setIsLoading(true);
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/tasks${leadId ? `?lead_id=${leadId}` : ''}`)
            // const data = await response.json()
            // setTasks(data)
            // Mock data based on leadId
            if (leadId) {
                const mockTasks = [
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
                ];
                setTasks(mockTasks);
            }
            else {
                const mockTasks = [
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
                ];
                setTasks(mockTasks);
            }
        }
        catch (error) {
            console.error('Failed to fetch tasks:', error);
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    const openModal = useCallback((taskId = null) => {
        setModalOpen(true);
        setOpenTaskId(taskId);
        if (taskId) {
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                setFormData({
                    title: task.title,
                    description: task.description,
                    priority: task.priority,
                    status: task.status,
                    due_date: task.due_date,
                });
            }
        }
        else {
            setFormData({
                title: '',
                description: '',
                priority: 'Medium',
                status: 'Pending',
                due_date: null,
            });
        }
    }, [tasks]);
    const closeModal = useCallback(() => {
        setModalOpen(false);
        setOpenTaskId(null);
        setFormData({
            title: '',
            description: '',
            priority: 'Medium',
            status: 'Pending',
            due_date: null,
        });
    }, []);
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        if (!formData.title)
            return;
        setIsCreating(true);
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
            setIsCreating(false);
            await loadTasks();
            closeModal();
        }
        catch (error) {
            console.error('Failed to save task:', error);
        }
        finally {
            setIsCreating(false);
        }
    }, [formData, openTaskId, loadTasks, closeModal]);
    const deleteTask = useCallback(async (taskId) => {
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/tasks/${taskId}`, {
            //   method: 'DELETE',
            // })
            // setTasks(prev => prev.filter(t => t.id !== taskId))
            await loadTasks();
        }
        catch (error) {
            console.error('Failed to delete task:', error);
        }
    }, [loadTasks]);
    const handleStatusChange = useCallback(async (taskId, newStatus) => {
        setIsCompleting(true);
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/tasks/${taskId}`, {
            //   method: 'PATCH',
            //   headers: { 'Content-Type': 'application/json' },
            //   body: JSON.stringify({ status: newStatus }),
            // })
            // const updatedTask = await response.json()
            // setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t))
            setIsCompleting(false);
            await loadTasks();
        }
        catch (error) {
            console.error('Failed to update task status:', error);
        }
        finally {
            setIsCompleting(false);
        }
    }, [loadTasks]);
    useEffect(() => {
        loadTasks();
    }, [loadTasks]);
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
    };
};
const StatusBadge = ({ status }) => {
    const statusColors = {
        Pending: 'bg-slate-100 text-slate-800',
        'In Progress': 'bg-slate-200 text-slate-700',
        Completed: 'bg-emerald-100 text-emerald-800',
        Cancelled: 'bg-red-100 text-red-800',
    };
    const statusLabels = {
        Pending: 'Pending',
        'In Progress': 'In Progress',
        Completed: 'Completed',
        Cancelled: 'Cancelled',
    };
    return (_jsx("span", { className: `px-2 py-1 rounded text-xs font-medium ${statusColors[status]}`, children: statusLabels[status] }));
};
const PriorityBadge = ({ priority }) => {
    const priorityColors = {
        Low: 'bg-slate-200 text-slate-600',
        Medium: 'bg-slate-300 text-slate-500',
        High: 'bg-emerald-100 text-emerald-800',
    };
    const priorityLabels = {
        Low: 'Low',
        Medium: 'Medium',
        High: 'High',
    };
    return (_jsx("span", { className: `px-2 py-1 rounded text-xs font-medium ${priorityColors[priority]}`, children: priorityLabels[priority] }));
};
export const TasksPage = () => {
    const { leadId } = useParams();
    const { tasks, isLoading, openModal, closeModal, handleSubmit, deleteTask, handleStatusChange, loadTasks, } = useTasks({ leadId: leadId ? parseInt(leadId) : undefined });
    return (_jsxs("div", { className: "pace", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900", children: leadId ? `Tasks for Lead ${leadId}` : 'All Tasks' }), _jsx("button", { onClick: () => openModal(), className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Create Task" })] }), isLoading && (_jsxs("div", { className: "p-8 text-center", children: [_jsx(Loader2, { className: "w-5 h-5 mr-2 text-slate-400" }), "Loading tasks..."] })), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full table-auto border-collapse border-slate-300 rounded-lg overflow-hidden", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50", children: [_jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Title" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Description" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Priority" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Status" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Due Date" }), _jsx("th", { className: "p-4 text-right text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Actions" })] }) }), _jsxs("tbody", { children: [tasks.map((task) => (_jsxs("tr", { className: "border-b transition-colors hover:bg-slate-50", children: [_jsx("td", { className: "p-4 font-medium text-slate-800", children: task.title }), _jsx("td", { className: "p-4 text-slate-400 truncate", children: task.description || '—' }), _jsx("td", { className: "p-4", children: _jsx(PriorityBadge, { priority: task.priority }) }), _jsx("td", { className: "p-4", children: _jsx(StatusBadge, { status: task.status }) }), _jsx("td", { className: "p-4 text-slate-400", children: task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date' }), _jsx("td", { className: "p-4 text-right", children: _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => openModal(task.id), className: "text-emerald-600 text-sm hover:text-emerald-700", title: "Edit", children: "Edit" }), _jsx("button", { onClick: () => handleStatusChange(task.id, 'Completed'), className: "text-emerald-500 text-sm hover:text-emerald-600", title: "Complete", children: "Complete" }), _jsx("button", { onClick: () => deleteTask(task.id), className: "text-red-600 text-sm hover:text-red-700", title: "Delete", children: "Delete" })] }) })] }, task.id))), tasks.length === 0 && (_jsx("tr", { children: _jsxs("td", { colSpan: "6", className: "p-8 text-center", children: [_jsx(CheckCircle, { className: "w-6 h-6 mr-2 text-emerald-400" }), "No tasks found"] }) }))] })] }) }), modalOpen && (_jsx("div", { className: "fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center", children: _jsxs("div", { className: "bg-white rounded-xl p-6 w-full max-w-md shadow-lg animate-in", children: [_jsx("h3", { className: "text-xl font-bold text-slate-900 mb-4", children: openTaskId ? 'Edit Task' : 'Create Task' }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: ["Title ", _jsx("span", { className: "text-red-500", children: "*" })] }), _jsx("input", { type: "text", value: formData.title, onChange: (e) => setFormData({ ...formData, title: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Description" }), _jsx("textarea", { value: formData.description, onChange: (e) => setFormData({ ...formData, description: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none h-20 resize-y", rows: 3 })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Priority" }), _jsxs("select", { value: formData.priority, onChange: (e) => setFormData({ ...formData, priority: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Low", children: "Low" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "High", children: "High" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Status" }), _jsxs("select", { value: formData.status, onChange: (e) => setFormData({ ...formData, status: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Pending", children: "Pending" }), _jsx("option", { value: "In Progress", children: "In Progress" }), _jsx("option", { value: "Completed", children: "Completed" }), _jsx("option", { value: "Cancelled", children: "Cancelled" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Due Date" }), _jsx("input", { type: "date", value: formData.due_date, onChange: (e) => setFormData({ ...formData, due_date: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none" })] }), _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { type: "button", onClick: closeModal, className: "flex-1 px-4 py-2 border border-slate-300 rounded-md text-slate-600 hover:text-white transition-colors", children: "Cancel" }), _jsx("button", { type: "submit", className: "flex-1 px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors font-medium", children: openTaskId ? 'Update' : 'Create' })] })] })] }) }))] }));
};
