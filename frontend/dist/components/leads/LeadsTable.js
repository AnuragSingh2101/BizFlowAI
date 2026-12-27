import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const statusLabels = {
    New: 'New',
    Contacted: 'Contacted',
    Qualified: 'Qualified',
    Converted: 'Converted',
    Lost: 'Lost',
};
const statusColors = {
    New: 'bg-slate-100 text-slate-800',
    Contacted: 'bg-slate-200 text-slate-700',
    Qualified: 'bg-emerald-100 text-emerald-800',
    Converted: 'bg-green-100 text-green-800',
    Lost: 'bg-red-100 text-red-800',
};
const priorityLabels = {
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
};
const priorityColors = {
    Low: 'bg-slate-200 text-slate-700',
    Medium: 'bg-slate-300 text-slate-600',
    High: 'bg-emerald-100 text-emerald-800',
};
export const LeadsTable = ({ leads, onDelete, onEdit, isLoading }) => {
    return (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full table-auto border-collapse border-slate-300 rounded-lg overflow-hidden", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50", children: [_jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Name" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Email" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Company" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Message" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Status" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Priority" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Category" }), _jsx("th", { className: "p-4 text-right text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Actions" })] }) }), _jsxs("tbody", { children: [leads.map((lead) => (_jsxs("tr", { className: "border-b transition-colors hover:bg-slate-50", children: [_jsx("td", { className: "p-4 font-medium text-slate-800", children: lead.name }), _jsx("td", { className: "p-4 text-slate-500 truncate", children: lead.email || '—' }), _jsx("td", { className: "p-4 text-slate-500 truncate", children: lead.company || '—' }), _jsxs("td", { className: "p-4 text-slate-400 truncate", children: [lead.message.substring(0, 50), lead.message.length > 50 ? '...' : ''] }), _jsx("td", { className: "p-4", children: _jsx("span", { className: `px-2 py-1 rounded text-xs ${statusColors[lead.status]}`, children: statusLabels[lead.status] }) }), _jsx("td", { className: "p-4", children: _jsx("span", { className: `px-2 py-1 rounded text-xs ${priorityColors[lead.priority]}`, children: priorityLabels[lead.priority] }) }), _jsx("td", { className: "p-4 text-slate-500 truncate", children: lead.category }), _jsxs("td", { className: "p-4 text-right", children: [_jsx("button", { onClick: () => onEdit(lead), className: "text-emerald-600 text-sm hover:text-emerald-700 mr-2", title: "Edit", children: "Edit" }), _jsx("button", { onClick: () => onDelete(lead.id), className: "text-red-600 text-sm hover:text-red-700", title: "Delete", children: "Delete" })] })] }, lead.id))), isLoading && (_jsx("tr", { children: _jsxs("td", { className: "p-8 text-center", colSpan: 8, children: [_jsx(Loader2, { className: "w-5 h-5 mr-2 text-slate-400" }), "Loading..."] }) }))] })] }) }));
};
