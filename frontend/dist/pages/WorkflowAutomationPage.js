import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const WorkflowAutomationPage = ({ leadId }) => {
    const [triggers, setTriggers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const loadTriggers = async () => {
        await new Promise(r => setTimeout(r, 1000));
        const mockTriggers = [];
        if (leadId && Number(leadId) > 0) {
            mockTriggers.push({
                id: 1,
                name: 'New Lead Analysis',
                is_active: true,
            });
            mockTriggers.push({
                id: 2,
                name: 'Lead Scoring',
                is_active: true,
            });
        }
        setTriggers(mockTriggers);
    };
    if (leadId <= 0) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Workflow Automation" }), _jsx("p", { className: "text-slate-500", children: "Select a lead to view workflow automation." })] }) }));
    }
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Workflow Automation", ' ', leadId > 0 ? '(Lead ' + leadId + ')' : ''] }), isLoading && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Loading workflow..." })] }) })), !isLoading && (_jsx("div", { children: triggers.length > 0 && (_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium", children: "New Lead Analysis" }), _jsx("p", { className: "text-xs", children: "Run analysis when new lead is created" }), _jsx("p", { className: "text-xs", children: "Status: Active" }), _jsx("p", { className: "text-sm font-medium", children: "Lead Scoring" }), _jsx("p", { className: "text-xs", children: "Calculate score when lead is analyzed" }), _jsx("p", { className: "text-xs", children: "Status: Active" })] })) })), !isLoading && (_jsx("div", { className: "mt-8 text-right", children: _jsx("button", { onClick: loadTriggers, className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" }) }))] }) }));
};
export { WorkflowAutomationPage };
