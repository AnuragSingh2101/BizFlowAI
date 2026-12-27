import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Users, TrendingUp, Clock, CheckCircle2, CalendarClock, ArrowUpRight, } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, } from 'recharts';
const Card = ({ children, className = '', }) => (_jsx("div", { className: `bg-white rounded-xl border border-slate-200/80 shadow-sm ${className}`, children: children }));
const mockLeads = [
    { id: 1, name: 'Acme Corp', email: 'contact@acme.com', company: 'Acme Industries', status: 'Qualified', priority: 'High', created_at: '2024-01-15' },
    { id: 2, name: 'Beta LLC', email: 'hello@beta.com', company: 'Beta Solutions', status: 'Contacted', priority: 'Medium', created_at: '2024-01-10' },
    { id: 3, name: 'Gamma Ltd', email: 'info@gamma.com', company: null, status: 'New', priority: 'Low', created_at: '2024-01-05' },
    { id: 4, name: 'Delta Co', email: 'sales@delta.com', company: 'Delta Corp', status: 'Converted', priority: 'High', created_at: '2024-01-20' },
    { id: 5, name: 'Epsilon Inc', email: 'support@epsilon.com', company: null, status: 'Lost', priority: 'Medium', created_at: '2024-01-12' },
];
const mockActivities = [
    { id: 1, event_type: 'lead_created', description: 'New lead: Acme Corp', created_at: '2024-01-15', lead_id: 1 },
    { id: 2, event_type: 'lead_analyzed', description: 'AI analysis completed for Acme Corp', created_at: '2024-01-15', lead_id: 1 },
    { id: 3, event_type: 'lead_scored', description: 'Score updated: 85/100', created_at: '2024-01-15', lead_id: 1 },
    { id: 4, event_type: 'task_created', description: 'Follow-up call scheduled', created_at: '2024-01-15', lead_id: 1 },
    { id: 5, event_type: 'lead_created', description: 'New lead: Beta LLC', created_at: '2024-01-10', lead_id: 2 },
    { id: 6, event_type: 'recommendation_generated', description: 'Schedule discovery call', created_at: '2024-01-10', lead_id: 2 },
];
const priorityBadge = {
    High: 'bg-rose-50 text-rose-700 border-rose-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    Low: 'bg-slate-100 text-slate-600 border-slate-200',
};
const statusBadge = {
    New: 'bg-blue-50 text-blue-700',
    Contacted: 'bg-indigo-50 text-indigo-700',
    Qualified: 'bg-emerald-50 text-emerald-700',
    Converted: 'bg-teal-50 text-teal-700',
    Lost: 'bg-slate-100 text-slate-600',
};
export const DashboardPage = () => {
    const [leads] = React.useState(mockLeads);
    const [activities] = React.useState(mockActivities);
    const totalLeads = leads.length;
    const highPriorityLeads = leads.filter((l) => l.priority === 'High').length;
    const mediumPriorityLeads = leads.filter((l) => l.priority === 'Medium').length;
    const lowPriorityLeads = leads.filter((l) => l.priority === 'Low').length;
    const pendingTasks = 3;
    const completedTasks = 5;
    const priorityData = [
        { name: 'High', value: highPriorityLeads, color: '#f43f5e' },
        { name: 'Medium', value: mediumPriorityLeads, color: '#f59e0b' },
        { name: 'Low', value: lowPriorityLeads, color: '#94a3b8' },
    ];
    const statusData = [
        { status: 'New', count: leads.filter((l) => l.status === 'New').length },
        { status: 'Contacted', count: leads.filter((l) => l.status === 'Contacted').length },
        { status: 'Qualified', count: leads.filter((l) => l.status === 'Qualified').length },
        { status: 'Converted', count: leads.filter((l) => l.status === 'Converted').length },
        { status: 'Lost', count: leads.filter((l) => l.status === 'Lost').length },
    ];
    const kpis = [
        {
            label: 'Total Leads',
            value: totalLeads,
            sub: '+12% from last month',
            icon: Users,
            iconBg: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'High Priority',
            value: highPriorityLeads,
            sub: `${Math.round((highPriorityLeads / totalLeads) * 100)}% of total`,
            icon: TrendingUp,
            iconBg: 'bg-rose-50 text-rose-600',
        },
        {
            label: 'Pending Tasks',
            value: pendingTasks,
            sub: 'Due this week',
            icon: CalendarClock,
            iconBg: 'bg-amber-50 text-amber-600',
        },
        {
            label: 'Completed Tasks',
            value: completedTasks,
            sub: 'On track',
            icon: CheckCircle2,
            iconBg: 'bg-blue-50 text-blue-600',
        },
    ];
    return (_jsxs("div", { className: "space-y-6 max-w-7xl mx-auto", children: [_jsx("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2", children: _jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900 tracking-tight", children: "Dashboard" }), _jsx("p", { className: "text-sm text-slate-500 mt-0.5", children: "Overview of your leads, AI priorities, and follow-up activity." })] }) }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4", children: kpis.map((kpi) => (_jsx(Card, { className: "p-5 hover:border-slate-300 transition-colors", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-slate-500", children: kpi.label }), _jsx("p", { className: "text-3xl font-bold text-slate-900 mt-1.5 tracking-tight", children: kpi.value }), _jsxs("p", { className: "text-xs text-slate-500 mt-1 flex items-center gap-1", children: [_jsx(ArrowUpRight, { className: "w-3.5 h-3.5 text-emerald-500" }), kpi.sub] })] }), _jsx("div", { className: `w-10 h-10 rounded-lg flex items-center justify-center ${kpi.iconBg}`, children: _jsx(kpi.icon, { className: "w-5 h-5" }) })] }) }, kpi.label))) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs(Card, { className: "p-5", children: [_jsx("div", { className: "flex items-center justify-between mb-4", children: _jsx("h2", { className: "text-base font-semibold text-slate-900", children: "Lead Priority Distribution" }) }), _jsx("div", { className: "h-56", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(PieChart, { children: [_jsx(Pie, { data: priorityData, dataKey: "value", nameKey: "name", cx: "50%", cy: "50%", innerRadius: 52, outerRadius: 80, paddingAngle: 4, children: priorityData.map((entry) => (_jsx(Cell, { fill: entry.color }, entry.name))) }), _jsx(Tooltip, {})] }) }) }), _jsx("div", { className: "flex items-center justify-center gap-5 mt-2", children: priorityData.map((item) => (_jsxs("div", { className: "flex items-center gap-1.5 text-xs text-slate-600", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full", style: { backgroundColor: item.color } }), _jsxs("span", { children: [item.name, ": ", _jsx("strong", { children: item.value })] })] }, item.name))) })] }), _jsxs(Card, { className: "p-5 lg:col-span-2", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("h2", { className: "text-base font-semibold text-slate-900", children: "Leads by Status" }), _jsxs("span", { className: "text-xs font-medium text-slate-500", children: [totalLeads, " total"] })] }), _jsx("div", { className: "h-64", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: statusData, margin: { top: 8, right: 12, left: -16, bottom: 0 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#e2e8f0", vertical: false }), _jsx(XAxis, { dataKey: "status", tick: { fill: '#64748b', fontSize: 12 }, axisLine: false, tickLine: false }), _jsx(YAxis, { allowDecimals: false, tick: { fill: '#64748b', fontSize: 12 }, axisLine: false, tickLine: false }), _jsx(Tooltip, { cursor: { fill: '#f8fafc' } }), _jsx(Bar, { dataKey: "count", fill: "#10b981", radius: [6, 6, 0, 0], maxBarSize: 48 })] }) }) })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs(Card, { className: "p-5 lg:col-span-2 overflow-hidden", children: [_jsx("div", { className: "flex items-center justify-between mb-4", children: _jsx("h2", { className: "text-base font-semibold text-slate-900", children: "Recent Leads" }) }), _jsx("div", { className: "overflow-x-auto -mx-5 px-5", children: _jsxs("table", { className: "w-full text-sm text-left", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400", children: [_jsx("th", { className: "py-2.5 pr-4 font-medium", children: "Lead" }), _jsx("th", { className: "py-2.5 pr-4 font-medium", children: "Status" }), _jsx("th", { className: "py-2.5 pr-4 font-medium", children: "Priority" }), _jsx("th", { className: "py-2.5 font-medium text-right", children: "Date" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: leads.map((lead) => (_jsxs("tr", { className: "hover:bg-slate-50/70 transition-colors", children: [_jsxs("td", { className: "py-3 pr-4", children: [_jsx("p", { className: "font-medium text-slate-900", children: lead.name }), _jsx("p", { className: "text-xs text-slate-500", children: lead.company || lead.email || '—' })] }), _jsx("td", { className: "py-3 pr-4", children: _jsx("span", { className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge[lead.status]}`, children: lead.status }) }), _jsx("td", { className: "py-3 pr-4", children: _jsx("span", { className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${priorityBadge[lead.priority]}`, children: lead.priority }) }), _jsx("td", { className: "py-3 text-right text-xs text-slate-500", children: lead.created_at })] }, lead.id))) })] }) })] }), _jsxs(Card, { className: "p-5", children: [_jsx("h2", { className: "text-base font-semibold text-slate-900 mb-4", children: "Recent Activity" }), _jsx("div", { className: "space-y-4 max-h-72 overflow-y-auto pr-1", children: activities.map((activity) => (_jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5", children: _jsx(Clock, { className: "w-3.5 h-3.5 text-slate-500" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "text-sm font-medium text-slate-800 truncate", children: activity.description }), _jsx("p", { className: "text-xs text-slate-400 mt-0.5", children: activity.created_at })] })] }, activity.id))) })] })] })] }));
};
