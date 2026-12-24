import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const useActivities = ({ leadId } = {}) => {
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const loadActivities = useCallback(async () => {
        setIsLoading(true);
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/leads/${leadId}/activities`)
            // const data = await response.json()
            // setActivities(data)
            // Mock data
            if (leadId) {
                const mockActivities = [
                    {
                        id: 1,
                        lead_id: leadId,
                        event_type: 'lead_created',
                        description: `New lead: Lead ${leadId}`,
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 2,
                        lead_id: leadId,
                        event_type: 'lead_analyzed',
                        description: 'AI analysis completed',
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 3,
                        lead_id: leadId,
                        event_type: 'lead_scored',
                        description: 'Score: 85/100',
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 4,
                        lead_id: leadId,
                        event_type: 'task_created',
                        description: 'Follow-up call scheduled',
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 5,
                        lead_id: leadId,
                        event_type: 'recommendation_generated',
                        description: 'Schedule a sales discussion',
                        created_at: new Date(2024, 0, 16).toISOString(),
                        metadata: null,
                    },
                ];
                setActivities(mockActivities);
            }
            else {
                const mockActivities = [
                    {
                        id: 1,
                        lead_id: 1,
                        event_type: 'lead_created',
                        description: 'New lead: Acme Corp',
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 2,
                        lead_id: 1,
                        event_type: 'lead_analyzed',
                        description: 'AI analysis completed',
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 3,
                        lead_id: 1,
                        event_type: 'lead_scored',
                        description: 'Score: 85/100',
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 4,
                        lead_id: 1,
                        event_type: 'task_created',
                        description: 'Follow-up call scheduled',
                        created_at: new Date(2024, 0, 15).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 5,
                        lead_id: 1,
                        event_type: 'recommendation_generated',
                        description: 'Schedule a sales discussion',
                        created_at: new Date(2024, 0, 16).toISOString(),
                        metadata: null,
                    },
                    {
                        id: 6,
                        lead_id: 2,
                        event_type: 'lead_created',
                        description: 'New lead: Beta LLC',
                        created_at: new Date(2024, 0, 10).toISOString(),
                        metadata: null,
                    },
                ];
                setActivities(mockActivities);
            }
        }
        catch (error) {
            console.error('Failed to fetch activities:', error);
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    useEffect(() => {
        loadActivities();
    }, [loadActivities]);
    return { activities, isLoading, loadActivities };
};
const eventTypeLabels = {
    lead_created: { label: 'Lead Created', className: 'bg-slate-100 text-slate-800' },
    lead_analyzed: { label: 'Lead Analyzed', className: 'bg-emerald-100 text-emerald-800' },
    lead_scored: { label: 'Lead Scored', className: 'bg-slate-200 text-slate-700' },
    recommendation_generated: { label: 'Recommendation Generated', className: 'bg-slate-200 text-slate-700' },
    task_created: { label: 'Task Created', className: 'bg-slate-200 text-slate-700' },
    task_updated: { label: 'Task Updated', className: 'bg-slate-200 text-slate-700' },
    task_completed: { label: 'Task Completed', className: 'bg-emerald-100 text-emerald-800' },
};
export const ActivitiesPage = () => {
    const { leadId } = useParams();
    const { activities, isLoading, loadActivities } = useActivities({ leadId: leadId ? parseInt(leadId) : undefined });
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: leadId ? `Activity Log - Lead ${leadId}` : 'Activity Logs' }), isLoading && (_jsxs("div", { className: "p-8 text-center", children: [_jsx(Loader2, { className: "w-5 h-5 mr-2 text-slate-400" }), "Loading activities..."] })), !isLoading && activities.length > 0 && (_jsx("div", { className: "space-y-4 max-h-96 overflow-y-auto", children: activities.map((activity) => (_jsx("div", { className: "p-4 rounded-lg border-l-4", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("span", { className: `w-8 h-8 rounded flex-shrink-0 flex items-center justify-center ${eventTypeLabels[activity.event_type].className}`, children: _jsx("span", { className: "text-xs font-medium", children: eventTypeLabels[activity.event_type].label }) }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "font-medium text-slate-800", children: activity.description }), _jsx("p", { className: "text-xs text-slate-400", children: new Date(activity.created_at).toLocaleString() })] })] }) }, activity.id))) })), !isLoading && activities.length === 0 && parseInt(leadId || '0') > 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No activities found" }), _jsx("p", { className: "text-slate-400", children: "Start by creating a lead and running AI analysis to generate activity records." })] })), !isLoading && parseInt(leadId || '0') === 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "Activity Overview" }), _jsx("p", { className: "text-slate-400", children: "View activity history for individual leads by selecting a lead from the leads page." })] }))] }) }));
};
