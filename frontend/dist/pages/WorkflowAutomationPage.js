import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
{
    /* Lucide icons */
}
const useWorkflows = () => {
    const [triggers, setTriggers] = useState([]);
    const [executions, setExecutions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const loadData = useCallback(async () => {
        setIsLoading(true);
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
            ]);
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
            ]);
        }
        catch (error) {
            console.error('Failed to load workflow data:', error);
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        loadData();
    }, [loadData]);
    return { triggers, executions, isLoading, loadData };
};
export const WorkflowAutomationPage = () => {
    const { triggers, executions, isLoading, loadData } = useWorkflows();
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Workflow Automation" }), isLoading && (_jsxs("div", { className: "p-8 text-center", children: [_jsx(Loader2, { className: "w-5 h-5 mr-2 text-slate-400" }), "Loading workflow data..."] })), !isLoading && triggers.length > 0 && (_jsx("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: triggers.map((trigger) => (_jsxs("div", { className: "p-6 rounded-lg border-l-4 border-emerald-500 hover:border-emerald-300 transition-colors", children: [_jsxs("div", { className: "flex items-start gap-3", children: [_jsx("span", { className: `w-6 h-6 rounded flex-shrink-0 flex items-center justify-center mt-1 ${trigger.status === 'active'
                                            ? 'bg-emerald-100 text-emerald-600'
                                            : 'bg-slate-200 text-slate-500'}`, children: trigger.type === 'lead_created' ? '📬' : trigger.type === 'lead_scored' ? '📊' : trigger.type === 'task_due' ? '⏰' : '⚙️' }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("h3", { className: "font-medium text-slate-800", children: trigger.name }), _jsxs("p", { className: "text-sm text-slate-500 mt-1", children: ["Type: ", trigger.type.replace(/_/g, ' ')] }), _jsxs("p", { className: "text-xs text-slate-400", children: ["Status: ", trigger.status === 'active' ? 'Active' : 'Inactive'] })] })] }), _jsxs("div", { className: "mt-4 pt-4 border-t border-slate-100", children: [_jsxs("div", { className: "flex justify-between text-sm text-slate-500", children: [_jsx("span", { children: "Last executed:" }), _jsx("span", { children: trigger.last_executed || 'Never' })] }), _jsxs("div", { className: "flex justify-between text-sm font-medium text-emerald-600", children: [_jsx("span", { children: "Executions:" }), _jsx("span", { children: trigger.execution_count })] })] })] }, trigger.id))) })), !isLoading && triggers.length === 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No workflows found" }), _jsx("p", { className: "text-slate-400", children: "Set up workflow triggers to automate business processes." })] })), _jsxs("div", { className: "mt-8", children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Execution History" }), !isLoading && executions.length > 0 && (_jsx("div", { className: "space-y-3 max-h-80 overflow-y-auto", children: executions.map((execution) => (_jsxs("div", { className: "p-3 rounded-lg border-l-4 ${\n                  execution.status === 'success' ? 'bg-emerald-100' : execution.status === 'failed' ? 'bg-red-100' : 'bg-slate-100'\n                }", children: [_jsx("p", { className: "font-medium text-slate-700", children: execution.details || 'No details' }), _jsxs("p", { className: "text-xs text-slate-400", children: [new Date(execution.executed_at).toLocaleString(), " \u2022 ", execution.status] })] }, execution.id))) })), !isLoading && executions.length === 0 && (_jsx("p", { className: "text-slate-500 text-center", children: "No executions yet" }))] })] }) }));
};
