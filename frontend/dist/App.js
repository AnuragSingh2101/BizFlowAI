import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter as Router, Routes, Route, useLocation, useParams } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { LeadsPage } from '@/pages/LeadsPage';
import { AnalysisPage } from '@/pages/AnalysisPage';
import { ScoringPage } from '@/pages/ScoringPage';
import { RecommendationsPage } from '@/pages/RecommendationsPage';
import { TasksPage } from '@/pages/TasksPage';
import { DocumentsPage } from '@/pages/DocumentsPage';
import { SettingsPage } from '@/pages/SettingsPage';
function App() {
    const location = useLocation();
    const params = useParams();
    return (_jsx(Router, { children: _jsx("div", { className: "min-h-screen bg-slate-50 font-sans antialiased", children: _jsx(MainLayout, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(DashboardPage, {}) }), _jsx(Route, { path: "/leads", element: _jsx(LeadsPage, {}) }), _jsx(Route, { path: "/analysis/:leadId?", element: _jsx(AnalysisPage, {}) }), _jsx(Route, { path: "/scoring/:leadId?", element: _jsx(ScoringPage, {}) }), _jsx(Route, { path: "/recommendations/:leadId?", element: _jsx(RecommendationsPage, {}) }), _jsx(Route, { path: "/tasks", element: _jsx(TasksPage, {}) }), _jsx(Route, { path: "/documents/:leadId?", element: _jsx(DocumentsPage, {}) }), _jsx(Route, { path: "/settings", element: _jsx(SettingsPage, {}) })] }) }) }) }));
}
export default App;
