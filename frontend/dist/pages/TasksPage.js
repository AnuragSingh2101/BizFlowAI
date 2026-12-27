import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from 'react';
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const TasksPage = ({ leadId }) => {
    const leadIdNum = leadId ? Number(leadId) : 0;
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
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
        setError(null);
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const mockTasks = [];
            const leadIdNum = leadId ? Number(leadId) : 0;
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
                });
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
                });
            }
            setTasks(mockTasks);
        }
        catch (err) {
            setError('Failed to load tasks. Please try again.');
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    const refetch = useCallback(async () => {
        await loadTasks();
    }, [leadId]);
    const handleCreate = useCallback(async (e) => {
        e.preventDefault();
        if (formData.title.trim()) {
            const newTask = {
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
            };
            setTasks(prev => [newTask, ...prev]);
            setShowModal(false);
            setFormData({
                title: '',
                description: '',
                priority: 'Medium',
                status: 'Pending',
                due_date: null,
            });
        }
    }, [leadId]);
    const handleUpdate = useCallback(async (taskId, updates) => {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
    }, []);
    const handleComplete = useCallback(async (taskId) => {
        setTasks(prev => prev.map(t => t.id === taskId
            ? { ...t, status: 'Completed', completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }
            : t));
    }, []);
    const deleteTask = useCallback(async (taskId) => {
        setTasks(prev => prev.filter(t => t.id !== taskId));
    }, []);
    if (leadId === undefined) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Tasks" }), _jsx("p", { className: "text-slate-500", children: "View tasks for a specific lead or create new tasks." }), _jsx("button", { onClick: () => setShowModal(true), className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Create Task" })] }) }));
    }
    if (leadIdNum <= 0) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Tasks" }), _jsx("p", { className: "text-slate-500", children: "Invalid lead ID." })] }) }));
    }
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Tasks", ' ', leadId > 0 ? '(Lead ' + leadId + ')' : ''] }), isLoading && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Loading tasks..." })] }) })), !isLoading && (_jsxs("div", { children: [error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: refetch, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" })] })), tasks.length === 0 && !error && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No tasks found" }), _jsx("p", { className: "text-slate-400", children: "Create your first task for this lead." })] })), tasks.length > 0 && (_jsx("div", { className: "space-y-3", children: tasks.map((task) => (_jsxs("div", { className: "p-4 bg-slate-50 rounded-xl border-l-4 border-{task.priority === 'High' ? 'emerald-500' : task.priority === 'Medium' ? 'slate-500' : 'slate-400'} flex items-start justify-between", children: [_jsxs("div", { className: "flex-1 flex flex-col", children: [_jsx("h4", { className: "font-medium text-slate-700", children: task.title }), _jsx("p", { className: "text-slate-500 text-sm mt-1", children: task.description || '' }), _jsxs("div", { className: "mt-2 flex flex-wrap gap-2", children: [_jsx("span", { className: `px-2 py-1 text-xs rounded ${task.priority === 'High' ? 'bg-emerald-100 text-emerald-800' : task.priority === 'Medium' ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}`, children: task.priority }), _jsx("span", { className: `px-2 py-1 text-xs rounded ${task.status === 'Completed' ? 'bg-green-100 text-green-800' : task.status === 'In Progress' ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}`, children: task.status })] }), task.due_date && (_jsxs("p", { className: "text-slate-400 text-xs mt-1", children: ["Due: ", new Date(task.due_date).toLocaleDateString()] }))] }), _jsxs("div", { className: "mt-2 flex gap-2", children: [task.status !== 'Completed' && (_jsx("button", { onClick: () => handleComplete(task.id), className: "px-2 py-1 text-xs rounded bg-slate-200 text-slate-600 hover:bg-slate-300 transition-colors", title: "Complete", children: "\u2713" })), _jsx("button", { onClick: () => setOpenTaskId(task.id), className: "px-2 py-1 text-xs rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors", title: "Edit", children: "Edit" }), task.status !== 'Completed' && (_jsx("button", { onClick: () => setShowModal(true), className: "px-2 py-1 text-xs rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors", children: "+" })), task.status === 'Completed' && (_jsx("button", { onClick: () => deleteTask(task.id), className: "px-2 py-1 text-xs rounded bg-red-100 text-red-800 hover:bg-red-200 transition-colors", children: "Delete" }))] })] }, task.id))) }))] })), _jsxs("div", { className: "mt-8", children: [leadId > 0 && (_jsx("button", { onClick: refetch, className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" })), _jsx("button", { onClick: () => setShowModal(true), className: "mt-2 bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Create New Task" })] })] }) }));
};
export { TasksPage };
