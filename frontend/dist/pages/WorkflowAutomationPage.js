import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from 'react';
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const WorkflowAutomationPage = ({ leadId }) => {
    const [triggers, setTriggers] = useState([]);
    const [executions, setExecutions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showNewTrigger, setShowNewTrigger] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const loadTriggers = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/workflows/triggers`)
            // const data = await response.json()
            // setTriggers(data)
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            const mockTriggers = [
                {
                    id: 1,
                    name: 'New Lead Analysis',
                    description: 'Run analysis when new lead is created',
                    event_type: 'lead_created',
                    condition: 'Always',
                    action: 'Analyze lead with Gemini',
                    is_active: true,
                },
                {
                    id: 2,
                    name: 'Lead Scoring',
                    description: 'Calculate score when lead is analyzed',
                    event_type: 'lead_scored',
                    condition: 'Score >= 70',
                    action: 'Set priority to High',
                    is_active: true,
                },
            ];
            setTriggers(mockTriggers);
        }
        catch (err) {
            setError('Failed to load workflow triggers. Please try again.');
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    const loadExecutions = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/workflows/executions?lead_id=${leadId}`)
            // const data = await response.json()
            // setExecutions(data)
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            const mockExecutions = [
                {
                    id: 1,
                    trigger_id: 1,
                    status: 'completed',
                    started_at: new Date(Date.now() - 86400000).toISOString(),
                    completed_at: new Date(Date.now() - 86300000).toISOString(),
                    result: { analysis_id: 1, score: 75 },
                },
            ];
            setExecutions(mockExecutions);
        }
        catch (err) {
            setError('Failed to load workflow executions. Please try again.');
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    const refetch = useCallback(async () => {
        await loadTriggers();
        await loadExecutions();
    }, [leadId]);
    if (leadId <= 0) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Workflow Automation" }), _jsx("p", { className: "text-slate-500", children: "Select a lead to view workflow automation." })] }) }));
    }
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Workflow Automation", ' ', leadId > 0 ? '(Lead ' + leadId + ')' : ''] }), isLoading && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Loading workflow..." })] }) })), !isLoading && (_jsxs("div", { children: [error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: refetch, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" })] })), _jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Workflow Triggers" }), _jsx("p", { className: "text-slate-500 text-sm mb-4", children: "Automated actions that trigger based on lead events:" }), _jsx("div", { className: "grid grid-cols-1 gap-3", children: triggers.map((trigger) => (_jsxs("div", { className: "p-3 bg-slate-50 rounded-xl border-l-4 border-{trigger.is_active ? 'emerald-500' : 'slate-400'} flex items-start justify-between", children: [_jsxs("div", { className: "flex-1 flex flex-col", children: [_jsx("h4", { className: "font-medium text-slate-700", children: trigger.name }), _jsx("p", { className: "text-slate-500 text-xs mb-1", children: trigger.description }), _jsxs("p", { className: "text-slate-400 text-xs", children: ["Event: ", trigger.event_type.replace(/_/g, ' ')] }), _jsxs("p", { className: "text-slate-400 text-xs", children: ["Action: ", trigger.action] })] }), _jsx("div", { className: "mt-2 flex items-center gap-2", children: _jsx("span", { className: `px-2 py-1 text-xs rounded ${trigger.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`, children: trigger.is_active ? 'Active' : 'Inactive' }) })] }, trigger.id))) })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Recent Executions" }), executions.length === 0 && !error && (_jsx("div", { className: "p-4 text-center text-slate-500", children: "No executions yet" })), executions.length > 0 && (_jsx("div", { className: "space-y-2", children: executions.map((execution) => (_jsxs("div", { className: "p-3 bg-slate-50 rounded-xl flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "text-slate-600", children: new Date(execution.started_at || '').toLocaleString() }), _jsx("span", { className: `px-2 py-1 text-xs rounded ${execution.status === 'completed' ? 'bg-green-100 text-green-800' : execution.status === 'failed' ? 'bg-red-100 text-red-800' : 'bg-slate-200 text-slate-600'}`, children: execution.status })] }), _jsxs("p", { className: "text-slate-500 text-xs", children: ["Result: ", execution.result ? JSON.stringify(execution.result).substring(0, 50) + '...' : 'Pending'] })] }, execution.id))) }))] })] })), _jsxs("div", { className: "mt-8", children: [_jsx("button", { onClick: refetch, className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" }), _jsx("button", { onClick: () => setShowNewTrigger(true), className: "mt-2 bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "New Trigger" })] })] }) }));
};
export { WorkflowAutomationPage };
