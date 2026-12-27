import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
{
    /* Lucide icons */
}
export const LeadFormModal = ({ isOpen, onClose, onSubmit, initialData = {
    name: '',
    email: '',
    company: '',
    message: '',
    status: 'New',
    priority: 'Medium',
    category: 'Sales',
    intent: 'Low',
    budget: null,
} }) => {
    const [formData, setFormData] = React.useState(initialData);
    const [status, setStatus] = React.useState('New');
    const [priority, setPriority] = React.useState('Medium');
    const [category, setCategory] = React.useState('Sales');
    const [intent, setIntent] = React.useState('Low');
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            ...initialData,
            name: formData.name,
            email: formData.email,
            company: formData.company,
            message: formData.message,
            status,
            priority,
            category,
            intent,
            budget: formData.budget,
        });
        onClose();
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center", children: _jsxs("div", { className: "bg-white rounded-xl p-6 w-full max-w-md shadow-xl animate-in", children: [_jsx("h3", { className: "text-xl font-bold text-slate-900 mb-4", children: "Create New Lead" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: ["Name ", _jsx("span", { className: "text-red-500", children: "*" })] }), _jsx("input", { type: "text", value: formData.name, onChange: (e) => setFormData({ ...formData, name: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Email" }), _jsx("input", { type: "email", value: formData.email, onChange: (e) => setFormData({ ...formData, email: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Company" }), _jsx("input", { type: "text", value: formData.company, onChange: (e) => setFormData({ ...formData, company: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Message / Inquiry" }), _jsx("textarea", { value: formData.message, onChange: (e) => setFormData({ ...formData, message: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none h-20 resize-y", rows: 3, placeholder: "Describe the customer inquiry...", required: true })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Status" }), _jsxs("select", { value: status, onChange: (e) => setStatus(e.target.value), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "New", children: "New" }), _jsx("option", { value: "Contacted", children: "Contacted" }), _jsx("option", { value: "Qualified", children: "Qualified" }), _jsx("option", { value: "Converted", children: "Converted" }), _jsx("option", { value: "Lost", children: "Lost" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Priority" }), _jsxs("select", { value: priority, onChange: (e) => setPriority(e.target.value), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Low", children: "Low" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "High", children: "High" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Category" }), _jsxs("select", { value: category, onChange: (e) => setCategory(e.target.value), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Sales", children: "Sales" }), _jsx("option", { value: "Technical Support", children: "Technical Support" }), _jsx("option", { value: "Billing", children: "Billing" }), _jsx("option", { value: "Partnership", children: "Partnership" }), _jsx("option", { value: "General", children: "General" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Intent" }), _jsxs("select", { value: intent, onChange: (e) => setIntent(e.target.value), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Low", children: "Low" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "High", children: "High" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Budget (optional)" }), _jsx("input", { type: "number", value: formData.budget !== null ? String(formData.budget) : '', onChange: (e) => setFormData({ ...formData, budget: e.target.value === '' ? null : Number(e.target.value) }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", placeholder: "Enter budget amount" })] }), _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: onClose, className: "px-4 py-2 border border-slate-300 rounded-md text-slate-600 hover:text-white transition-colors", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors font-medium", children: "Create Lead" })] })] })] }) }));
};
