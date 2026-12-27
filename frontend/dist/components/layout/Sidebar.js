import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation } from 'react-router-dom';
import { Home, Layout, Users, Clipboard, BarChart2, Calendar, MessageCircle, Shield, Folder, Settings, LogOut, Sparkles, } from 'lucide-react';
const navItems = [
    { label: 'Dashboard', path: '/', icon: Home },
    { label: 'Leads', path: '/leads', icon: Users },
    { label: 'AI Analysis', path: '/analysis/1', icon: Clipboard },
    { label: 'Lead Scoring', path: '/scoring/1', icon: BarChart2 },
    { label: 'Recommendations', path: '/recommendations/1', icon: MessageCircle },
    { label: 'Tasks', path: '/tasks', icon: Calendar },
    { label: 'Activity Logs', path: '/activities/1', icon: Shield },
    { label: 'Documents', path: '/documents', icon: Folder },
    { label: 'Workflow', path: '/workflow', icon: Layout },
    { label: 'Settings', path: '/settings', icon: Settings },
];
export const Sidebar = () => {
    const { pathname } = useLocation();
    const isActive = (path) => {
        if (path === '/')
            return pathname === '/';
        const base = '/' + path.split('/')[1];
        return pathname === path || pathname.startsWith(base + '/');
    };
    return (_jsxs("aside", { className: "bg-slate-900 min-h-screen w-64 border-r border-slate-800 flex-shrink-0 flex flex-col p-4 sticky top-0 h-screen", children: [_jsxs("div", { className: "flex items-center gap-2.5 px-2 mb-8", children: [_jsx("div", { className: "w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center", children: _jsx(Sparkles, { className: "w-4 h-4 text-emerald-400" }) }), _jsxs("div", { children: [_jsx("h1", { className: "text-lg font-bold text-white leading-tight tracking-tight", children: "BizFlow AI" }), _jsx("p", { className: "text-[11px] text-slate-400 leading-none", children: "Sales Intelligence" })] })] }), _jsx("nav", { "aria-label": "Main navigation", className: "flex-1 overflow-y-auto space-y-1", children: navItems.map((item) => {
                    const active = isActive(item.path);
                    return (_jsxs(Link, { to: item.path, className: `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white border border-transparent'}`, "aria-current": active ? 'page' : undefined, children: [_jsx(item.icon, { className: `w-4 h-4 flex-shrink-0 ${active ? 'text-emerald-400' : 'text-slate-400'}` }), _jsx("span", { children: item.label })] }, item.label));
                }) }), _jsx("div", { className: "mt-auto pt-4 border-t border-slate-800", children: _jsxs("button", { className: "w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-400 rounded-lg hover:bg-slate-800 hover:text-white transition-colors", "aria-label": "Log out", children: [_jsx(LogOut, { className: "w-4 h-4" }), _jsx("span", { children: "Log out" })] }) })] }));
};
