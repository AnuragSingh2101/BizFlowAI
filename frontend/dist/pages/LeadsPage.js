import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
{
    /* Lucide icons */
}
import { LeadsTable } from '@/components/leads/LeadsTable';
import { LeadFormModal } from '@/components/leads/LeadFormModal';
import { useLeads } from '@/hooks/useLeads';
import { useNavigate } from 'react-router-dom';
export const LeadsPage = () => {
    const { leads, isLoading, isCreating, isEditing, deleteLead, createLead, updateLead } = useLeads();
    const navigate = useNavigate();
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
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.name && formData.message) {
            setShowForm(false);
            await createLead({
                ...formData,
                created_at: new Date().toISOString(),
            });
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
    return (_jsxs("div", { className: "pace", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900", children: "Leads Management" }), _jsx("button", { onClick: () => setShowForm(true), className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Create Lead" })] }), _jsx(LeadsTable, { leads: leads, onDelete: deleteLead, onEdit: setShowForm, isLoading: isLoading }), showForm && (_jsx("div", { className: "fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center", children: _jsx(LeadFormModal, { isOpen: showForm, onClose: () => setShowForm(false), onSubmit: handleSubmit, initialData: formData }) }))] }));
};
