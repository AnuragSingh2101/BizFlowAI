import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
{
    /* Lucide icons */
}
import { Home, Layout, Users, Clipboard, BarChart2, Calendar, MessageCircle, Shield, Folder, Settings, } from 'lucide-react';
const navItems = [
    { label: 'Dashboard', path: '/', icon: Home },
    { label: 'Leads', path: '/leads', icon: Users },
    { label: 'AI Analysis', path: '/analysis', icon: Clipboard },
    { label: 'Lead Scoring', path: '/scoring', icon: BarChart2 },
    { label: 'Recommendations', path: '/recommendations', icon: MessageCircle },
    { label: 'Tasks', path: '/tasks', icon: Calendar },
    { label: 'Activity Logs', path: '/activities', icon: Shield },
    { label: 'Documents', path: '/documents', icon: Folder },
    { label: 'Workflow', path: '/workflow', icon: Layout },
    { label: 'Settings', path: '/settings', icon: Settings },
];
export const Sidebar = () => {
    return (_jsxs("nav", { className: "bg-sidebar h-full w-64 border-r border-slate-700 flex-shrink-0 flex flex-col p-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-8", children: [_jsx("h1", { className: "text-xl font-bold text-white", children: "BizFlow AI" }), _jsx("button", { className: "p-1 rounded-md hover:bg-slate-700 transition-colors", "aria-label": "Toggle sidebar", children: _jsxs("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("line", { x1: "3", y1: "6", x2: "21", y2: "6" }), _jsx("line", { x1: "3", y1: "12", x2: "21", y2: "12" }), _jsx("line", { x1: "3", y1: "18", x2: "21", y2: "18" })] }) })] }), _jsx("nav", { "aria-label": "Main navigation", className: "flex-overflow-y-auto", children: navItems.map((item) => (_jsxs(Link, { to: item.path, className: `
              flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-slate-300
              hover:bg-slate-700 transition-colors ${item.path === window.location.pathname
                        ? 'bg-slate-700 text-white'
                        : ''}
            `, "aria-current": item.path === window.location.pathname ? 'page' : undefined, children: [_jsx(item.icon, { className: "w-4 h-4 mr-3 opacity-70" }), _jsx("span", { className: "hidden sm:inline", children: item.label })] }, item.label))) }), _jsx("div", { className: "mt-auto pt-4 border-t border-slate-700", children: _jsx("button", { className: "w-full px-3 py-2.5 text-sm font-medium text-slate-400 rounded-md hover:text-white transition-colors", "aria-label": "Log out", children: "Log out" }) })] }));
};
