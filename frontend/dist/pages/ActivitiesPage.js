import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from 'react';
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const ActivitiesPage = ({ leadId }) => {
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const loadActivities = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/leads/${leadId}/activities`)
            // const data = await response.json()
            // setActivities(data)
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            const mockActivities = [
                {
                    id: 1,
                    lead_id: leadId,
                    event_type: 'lead_created',
                    description: 'Lead created from website form',
                    metadata: { source: 'website', timestamp: new Date().toISOString() },
                    created_at: new Date(Date.now() - 86400000).toISOString(),
                },
                {
                    id: 2,
                    lead_id: leadId,
                    event_type: 'lead_analyzed',
                    description: 'Gemini analysis completed',
                    metadata: { category: 'Sales', priority: 'High', confidence: 0.95 },
                    created_at: new Date(Date.now() - 7200000).toISOString(),
                },
                {
                    id: 3,
                    lead_id: leadId,
                    event_type: 'lead_scored',
                    description: 'Lead score calculated',
                    metadata: { score: 75, priority: 'High' },
                    created_at: new Date(Date.now() - 3600000).toISOString(),
                },
            ];
            setActivities(mockActivities);
        }
        catch (err) {
            setError('Failed to load activities. Please try again.');
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    const refetch = useCallback(async () => {
        await loadActivities();
    }, [leadId]);
    if (leadId <= 0) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Lead Activities" }), _jsx("p", { className: "text-slate-500", children: "Select a lead to view activity history." })] }) }));
    }
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Lead Activities", ' ', leadId > 0 ? '(Lead ' + leadId + ')' : ''] }), isLoading && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Loading activities..." })] }) })), !isLoading && (_jsxs("div", { children: [error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: refetch, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" })] })), !error && activities.length === 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No activities found" }), _jsx("p", { className: "text-slate-400", children: "Activities will appear here as you interact with this lead." })] })), !error && activities.length > 0 && (_jsx("div", { className: "space-y-4", children: activities.map((activity) => (_jsxs("div", { className: "p-4 bg-slate-50 rounded-xl border-l-4 border-emerald-500", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("h4", { className: "font-medium text-slate-700", children: activity.event_type.replace(/_/g, ' ') }), _jsx("p", { className: "text-xs text-slate-500", children: new Date(activity.created_at).toLocaleTimeString() })] }), _jsx("p", { className: "text-slate-600", children: activity.description }), activity.metadata && Object.keys(activity.metadata).length > 0 && (_jsxs("div", { className: "mt-2 text-sm text-slate-500", children: [_jsx("strong", { children: "Details:" }), " ", JSON.stringify(activity.metadata)] }))] }, activity.id))) }))] })), _jsx("div", { className: "mt-8 text-right", children: _jsx("button", { onClick: refetch, className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh Activities" }) })] }) }));
};
export { ActivitiesPage };
