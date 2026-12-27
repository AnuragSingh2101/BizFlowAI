import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
export const LeadsPage = () => {
    const navigate = useNavigate();
    const { leadId } = useParams();
    const [leads, setLeads] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        company: '',
        message: '',
        status: 'New',
        priority: 'Medium',
        category: 'Sales',
        intent: 'Low',
        budget: null,
    });
    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.name && formData.message) {
            setShowForm(false);
            const newLead = {
                id: Date.now(),
                name: formData.name,
                email: formData.email ?? null,
                company: formData.company ?? null,
                message: formData.message,
                status: formData.status || 'New',
                priority: formData.priority || 'Medium',
                category: formData.category || 'Sales',
                intent: formData.intent || 'Low',
                budget: formData.budget ?? null,
                created_at: new Date().toISOString(),
            };
            setLeads(prev => [newLead, ...prev]);
            setFormData({
                name: '',
                email: '',
                company: '',
                message: '',
                status: 'New',
                priority: 'Medium',
                category: 'Sales',
                intent: 'Low',
                budget: null,
            });
        }
    };
    const deleteLead = (id) => {
        setLeads(prev => prev.filter(lead => lead.id !== id));
    };
    const setShow = (value) => setShowForm(value);
    if (isLoading) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Leads Management" }), _jsxs("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Loading leads..." })] })] }) }));
    }
    return (_jsxs("div", { className: "pace", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900", children: "Leads Management" }), _jsx("button", { onClick: () => setShowForm(true), className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Create Lead" })] }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full table-auto border-collapse border-slate-300 rounded-lg overflow-hidden", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50", children: [_jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Name" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Email" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Company" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Status" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Priority" }), _jsx("th", { className: "p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Category" }), _jsx("th", { className: "p-4 text-right text-xs font-medium text-slate-500 uppercase tracking-wider", children: "Actions" })] }) }), _jsx("tbody", { children: leads.map((lead) => (_jsxs("tr", { className: "border-b transition-colors hover:bg-slate-50", children: [_jsx("td", { className: "p-4 font-medium text-slate-800", children: lead.name }), _jsx("td", { className: "p-4 text-slate-500", children: lead.email || '—' }), _jsx("td", { className: "p-4 text-slate-500", children: lead.company || '—' }), _jsx("td", { className: "p-4", children: _jsx("span", { className: `px-2 py-1 rounded text-xs ${lead.status === 'New' ? 'bg-slate-100 text-slate-800' : lead.status === 'Contacted' ? 'bg-slate-200 text-slate-700' : lead.status === 'Qualified' ? 'bg-emerald-100 text-emerald-800' : lead.status === 'Converted' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`, children: lead.status }) }), _jsx("td", { className: "p-4", children: _jsx("span", { className: `px-2 py-1 rounded text-xs ${lead.priority === 'Low' ? 'bg-slate-200 text-slate-700' : lead.priority === 'Medium' ? 'bg-slate-300 text-slate-600' : 'bg-emerald-100 text-emerald-800'}`, children: lead.priority }) }), _jsx("td", { className: "p-4 text-slate-500", children: lead.category }), _jsxs("td", { className: "p-4 text-right", children: [_jsx("button", { onClick: () => navigate(`/analysis/${lead.id}`), className: "text-emerald-600 text-sm hover:text-emerald-700 mr-2", title: "Analyze", children: "Analyze" }), _jsx("button", { onClick: () => navigate(`/scoring/${lead.id}`), className: "text-emerald-600 text-sm hover:text-emerald-700 mr-2", title: "Score", children: "Score" }), _jsx("button", { onClick: () => navigate(`/recommendations/${lead.id}`), className: "text-emerald-600 text-sm hover:text-emerald-700", title: "Recommendations", children: "Recs" })] })] }, lead.id))) })] }) }), showForm && (_jsx("div", { className: "fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center", children: _jsxs("div", { className: "bg-white rounded-xl p-6 w-full max-w-md shadow-xl animate-in", children: [_jsx("h3", { className: "text-xl font-bold text-slate-900 mb-4", children: "Create New Lead" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: ["Name ", _jsx("span", { className: "text-red-500", children: "*" })] }), _jsx("input", { type: "text", value: formData.name || '', onChange: (e) => setFormData({ ...formData, name: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Email" }), _jsx("input", { type: "email", value: formData.email || '', onChange: (e) => setFormData({ ...formData, email: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Company" }), _jsx("input", { type: "text", value: formData.company || '', onChange: (e) => setFormData({ ...formData, company: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Message / Inquiry" }), _jsx("textarea", { value: formData.message || '', onChange: (e) => setFormData({ ...formData, message: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none h-20 resize-y", rows: 3, placeholder: "Describe the customer inquiry...", required: true })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Status" }), _jsxs("select", { value: formData.status || 'New', onChange: (e) => setFormData({ ...formData, status: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "New", children: "New" }), _jsx("option", { value: "Contacted", children: "Contacted" }), _jsx("option", { value: "Qualified", children: "Qualified" }), _jsx("option", { value: "Converted", children: "Converted" }), _jsx("option", { value: "Lost", children: "Lost" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Priority" }), _jsxs("select", { value: formData.priority || 'Medium', onChange: (e) => setFormData({ ...formData, priority: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Low", children: "Low" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "High", children: "High" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Category" }), _jsxs("select", { value: formData.category || 'Sales', onChange: (e) => setFormData({ ...formData, category: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Sales", children: "Sales" }), _jsx("option", { value: "Technical Support", children: "Technical Support" }), _jsx("option", { value: "Billing", children: "Billing" }), _jsx("option", { value: "Partnership", children: "Partnership" }), _jsx("option", { value: "General", children: "General" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Intent" }), _jsxs("select", { value: formData.intent || 'Low', onChange: (e) => setFormData({ ...formData, intent: e.target.value }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", children: [_jsx("option", { value: "Low", children: "Low" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "High", children: "High" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Budget (optional)" }), _jsx("input", { type: "number", value: formData.budget !== null ? String(formData.budget) : '', onChange: (e) => setFormData({ ...formData, budget: e.target.value === '' ? null : Number(e.target.value) }), className: "w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none", placeholder: "Enter budget amount" })] }), _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: () => setShowForm(false), className: "px-4 py-2 border border-slate-300 rounded-md text-slate-600 hover:text-white transition-colors", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors font-medium", children: "Create Lead" })] })] })] }) }))] }));
};
