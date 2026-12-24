import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
{
    /* Lucide icons */
}
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
export const MainLayout = ({ children }) => {
    return (_jsxs("div", { className: "flex min-h-screen", children: [_jsx(Sidebar, {}), _jsxs("div", { className: "flex-1 flex flex-col", children: [_jsx(TopNav, {}), _jsx("main", { className: "flex-1 p-6 overflow-auto", children: children })] })] }));
};
