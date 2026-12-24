import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Card, Layout, Clock, Calendar as CalendarIcon } from 'lucide-react';
const mockLeads = [
    { id: 1, name: 'Acme Corp', email: 'contact@acme.com', company: 'Acme Industries', status: 'Qualified', priority: 'High', created_at: '2024-01-15' },
    { id: 2, name: 'Beta LLC', email: 'hello@beta.com', company: 'Beta Solutions', status: 'Contacted', priority: 'Medium', created_at: '2024-01-10' },
    { id: 3, name: 'Gamma Ltd', email: 'info@gamma.com', company: null, status: 'New', priority: 'Low', created_at: '2024-01-05' },
    { id: 4, name: 'Delta Co', email: 'sales@delta.com', company: 'Delta Corp', status: 'Converted', priority: 'High', created_at: '2024-01-20' },
    { id: 5, name: 'Epsilon Inc', email: 'support@epsilon.com', company: null, status: 'Lost', priority: 'Medium', created_at: '2024-01-12' },
];
const mockActivities = [
    { id: 1, event_type: 'lead_created', description: 'New lead: Acme Corp', created_at: '2024-01-15', lead_id: 1 },
    { id: 2, event_type: 'lead_analyzed', description: 'AI analysis completed', created_at: '2024-01-15', lead_id: 1 },
    { id: 3, event_type: 'lead_scored', description: 'Score: 85/100', created_at: '2024-01-15', lead_id: 1 },
    { id: 4, event_type: 'task_created', description: 'Follow-up call scheduled', created_at: '2024-01-15', lead_id: 1 },
    { id: 5, event_type: 'lead_created', description: 'New lead: Beta LLC', created_at: '2024-01-10', lead_id: 2 },
    { id: 6, event_type: 'recommendation_generated', description: 'Schedule discovery call', created_at: '2024-01-10', lead_id: 2 },
];
export const DashboardPage = () => {
    const [leads, setLeads] = React.useState(mockLeads);
    const [activities, setActivities] = React.useState(mockActivities);
    // Calculations
    const totalLeads = leads.length;
    const highPriorityLeads = leads.filter(l => l.priority === 'High').length;
    const pendingTasks = 3; // placeholder
    const completedTasks = 5; // placeholder
    const recentLeads = leads.slice(0, 5);
    return (_jsxs("div", { className: "pace", children: [_jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [_jsxs("div", { className: "space-y-4", children: [_jsx(Card, { children: _jsx("div", { className: "p-4", children: _jsxs("div", { className: "flex items-baseline gap-2", children: [_jsx(Layout, { className: "text-emerald-500 text-3xl" }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Total Leads" }), _jsx("p", { className: "text-3xl font-bold", children: totalLeads })] })] }) }) }), _jsx(Card, { children: _jsx("div", { className: "p-4", children: _jsxs("div", { className: "flex items-baseline gap-2", children: [_jsx(BarChart2, { className: "text-emerald-500 text-3xl" }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "High Priority" }), _jsx("p", { className: "text-3xl font-bold", children: highPriorityLeads })] })] }) }) }), _jsx(Card, { children: _jsx("div", { className: "p-4", children: _jsxs("div", { className: "flex items-baseline gap-2", children: [_jsx(CalendarIcon, { className: "text-slate-500 text-3xl" }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Pending Tasks" }), _jsx("p", { className: "text-3xl font-bold", children: pendingTasks })] })] }) }) }), _jsx(Card, { children: _jsx("div", { className: "p-4", children: _jsxs("div", { className: "flex items-baseline gap-2", children: [_jsx(CheckCircle, { className: "text-emerald-500 text-3xl" }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Completed Tasks" }), _jsx("p", { className: "text-3xl font-bold", children: completedTasks })] })] }) }) })] }), _jsxs("div", { className: "grid grid-cols-1 gap-4", children: [_jsx(Card, { children: _jsxs("div", { className: "p-4", children: [_jsx("h3", { className: "font-medium text-slate-600 mb-2", children: "Lead Priority Distribution" }), _jsx("div", { className: "h-64", children: _jsx("p", { className: "text-slate-400 text-center h-full flex items-center justify-center", children: "Radar Chart" }) })] }) }), _jsx(Card, { children: _jsxs("div", { className: "p-4", children: [_jsx("h3", { className: "font-medium text-slate-600 mb-2", children: "Recent Lead Creation" }), _jsx("div", { className: "h-64", children: _jsx("p", { className: "text-slate-400 text-center h-full flex items-center justify-center", children: "Area Chart" }) })] }) })] })] }), _jsx("div", { className: "mt-6", children: _jsx(Card, { children: _jsxs("div", { className: "p-4", children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Recent Activity" }), _jsx("div", { className: "space-y-3 max-h-80 overflow-y-auto", children: activities.map((activity) => (_jsxs("div", { className: "flex items-start gap-3", children: [_jsx(Clock, { className: "w-4 h-4 text-slate-400 flex-shrink-0" }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "font-medium text-slate-800", children: activity.description }), _jsx("p", { className: "text-xs text-slate-500", children: activity.created_at })] })] }, activity.id))) })] }) }) })] }));
};
