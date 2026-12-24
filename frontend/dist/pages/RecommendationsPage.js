import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const useRecommendations = ({ leadId }) => {
    const [status, setStatus] = useState({
        isGenerating: false,
        recommendations: [],
        error: null,
    });
    const generateRecommendations = useCallback(async () => {
        setStatus({ isGenerating: true, recommendations: [], error: null });
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/leads/${leadId}/recommendations`)
            // const data = await response.json()
            // setStatus({ isGenerating: false, recommendations: data, error: null })
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            const mockCategory = ['Sales', 'Technical Support', 'Billing', 'Partnership', 'General'][leadId % 5];
            const mockPriority = ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)];
            const mockRecs = [
                {
                    id: 1,
                    lead_id: leadId,
                    category: mockCategory,
                    priority: mockPriority,
                    score: Math.floor(Math.random() * 101),
                    recommendation: mockPriority === 'High'
                        ? mockCategory === 'Sales'
                            ? 'Prepare a proposal and schedule a consultation'
                            : mockCategory === 'Technical Support'
                                ? 'Collect error details and request relevant screenshots/logs'
                                : mockCategory === 'Billing'
                                    ? 'Request invoice or transaction reference and review the issue'
                                    : 'Request partnership proposal and schedule introductory discussion'
                        : mockPriority === 'Medium'
                            ? mockCategory === 'Sales'
                                ? 'Send a detailed service overview and request a discovery call'
                                : mockCategory === 'Technical Support'
                                    ? 'Request more information about the issue and environment'
                                    : mockCategory === 'Billing'
                                        ? 'Request invoice details and review billing history'
                                        : 'Send an introductory email outlining potential collaboration areas'
                            : mockCategory === 'Sales'
                                ? 'Send an introductory response and add to newsletter'
                                : mockCategory === 'Technical Support'
                                    ? 'Send a acknowledgment message and request basic issue description'
                                    : mockCategory === 'Billing'
                                        ? 'Send a polite inquiry referencing the charge'
                                        : 'Add to partnership mailing list and send periodic updates',
                    reason: 'Based on lead category, priority, and score analysis',
                    generated_at: new Date().toISOString(),
                },
            ];
            setStatus({ isGenerating: false, recommendations: mockRecs, error: null });
        }
        catch (error) {
            setStatus({ isGenerating: false, recommendations: [], error: 'Recommendation generation failed. Please try again.' });
        }
    }, [leadId]);
    return {
        status,
        generateRecommendations,
        isGenerating: status.isGenerating,
        recommendations: status.recommendations,
        error: status.error,
    };
};
export const RecommendationsPage = () => {
    const { leadId } = useParams();
    const { status, generateRecommendations, isGenerating, recommendations, error } = useRecommendations({
        leadId: parseInt(leadId || '0'),
    });
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Recommendations", ' ', parseInt(leadId || '0') > 0 ? '(Lead ' + leadId + ')' : ''] }), isGenerating && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Generating recommendations with Gemini..." })] }) })), !isGenerating && recommendations.length > 0 && (_jsx("div", { className: "space-y-4", children: recommendations.map((rec) => (_jsxs("div", { className: "p-4 rounded-lg border-l-4", children: [_jsxs("div", { className: "flex items-start gap-3", children: [_jsx("span", { className: `px-2 py-1 rounded text-xs font-medium ${rec.priority === 'High'
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : rec.priority === 'Medium'
                                                ? 'bg-slate-300 text-slate-600'
                                                : 'bg-slate-100 text-slate-700'}`, children: rec.priority }), _jsx("span", { className: "ml-auto px-2 py-1 rounded text-xs font-medium ml-2", style: { background: rec.category === 'Sales' ? 'bg-emerald-100' : rec.category === 'Technical Support' ? 'bg-slate-200' : rec.category === 'Billing' ? 'bg-green-100' : 'bg-purple-100' }, children: rec.category })] }), _jsx("h3", { className: "font-medium text-slate-800 mb-2", children: rec.recommendation }), _jsx("p", { className: "text-sm text-slate-500", children: rec.reason }), _jsxs("p", { className: "text-xs text-slate-400", children: ["Score: ", rec.score, "/100 | Generated: ", new Date(rec.generated_at).toLocaleDateString()] })] }, rec.id))) })), !isGenerating && recommendations.length === 0 && parseInt(leadId || '0') > 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No recommendations yet" }), _jsx("p", { className: "text-slate-400", children: "Generate recommendations to get AI-powered next actions for this lead." }), _jsx("button", { onClick: generateRecommendations, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Generate Recommendations" })] })), !isGenerating && parseInt(leadId || '0') === 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "Select a lead" }), _jsx("p", { className: "text-slate-400", children: "Choose a lead from the leads page to generate recommendations." })] })), error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: generateRecommendations, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Try Again" })] }))] }) }));
};
