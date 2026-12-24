import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
{
    /* Lucide icons */
}
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import '@tailwindcss/reset';
import '@tailwindcss/vite';
import '@/services/api';
import Sidebar from '@/components/layout/Sidebar';
import TopNav from '@/components/layout/TopNav';
import MainLayout from '@/components/layout/MainLayout';
import DashboardPage from '@/pages/DashboardPage';
import LeadsPage from '@/pages/LeadsPage';
import AnalysisPage from '@/pages/AnalysisPage';
import ScoringPage from '@/pages/ScoringPage';
import RecommendationsPage from '@/pages/RecommendationsPage';
import TasksPage from '@/pages/TasksPage';
import ActivitiesPage from '@/pages/ActivitiesPage';
import DocumentsPage from '@/pages/DocumentsPage';
import WorkflowAutomationPage from '@/pages/WorkflowAutomationPage';
import SettingsPage from '@/pages/SettingsPage';
function App() {
    return (_jsx(Router, { children: _jsxs("div", { className: "min-h-screen bg-background font-sans antialiased", children: [_jsx(Sidebar, {}), _jsx(TopNav, {}), _jsx(MainLayout, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(DashboardPage, {}) }), _jsx(Route, { path: "/leads", element: _jsx(LeadsPage, {}) }), _jsx(Route, { path: "/analysis/:leadId", element: _jsx(AnalysisPage, {}) }), _jsx(Route, { path: "/scoring/:leadId", element: _jsx(ScoringPage, {}) }), _jsx(Route, { path: "/recommendations/:leadId", element: _jsx(RecommendationsPage, {}) }), _jsx(Route, { path: "/tasks", element: _jsx(TasksPage, {}) }), _jsx(Route, { path: "/activities/:leadId", element: _jsx(ActivitiesPage, {}) }), _jsx(Route, { path: "/documents", element: _jsx(DocumentsPage, {}) }), _jsx(Route, { path: "/workflow", element: _jsx(WorkflowAutomationPage, {}) }), _jsx(Route, { path: "/settings", element: _jsx(SettingsPage, {}) })] }) })] }) }));
}
export default App;
