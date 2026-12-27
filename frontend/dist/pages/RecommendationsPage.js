import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const RecommendationsPage = ({ leadId }) => {
    const effectiveLeadId = leadId || 0;
    const [recommendations, setRecommendations] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    const loadRecommendations = React.useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            const mockRecommendations = [
                {
                    id: 1,
                    category: 'Sales',
                    priority: 'High',
                    score: 75,
                    recommendation: 'Schedule a discovery call',
                    reason: 'High purchase intent and clear budget requirements detected',
                    generated_at: new Date(Date.now() - 3600000).toISOString(),
                },
            ];
            setRecommendations(mockRecommendations);
        }
        catch (err) {
            setError('Failed to load recommendations. Please try again.');
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    const refetch = React.useCallback(async () => {
        await loadRecommendations();
    }, [leadId]);
    if (effectiveLeadId <= 0) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Recommendations" }), _jsx("p", { className: "text-slate-500", children: "Select a lead to view recommendations." })] }) }));
    }
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Recommendations", ' ', effectiveLeadId > 0 ? '(Lead ' + effectiveLeadId + ')' : ''] }), isLoading && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Loading recommendations..." })] }) })), !isLoading && (_jsxs("div", { children: [error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: refetch, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" })] })), !error && recommendations.length === 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No recommendations" }), _jsx("p", { className: "text-slate-400", children: "Run lead scoring and analysis to generate recommendations." })] })), !error && recommendations.length > 0 && (_jsx("div", { className: "space-y-4", children: recommendations.map((rec) => (_jsxs("div", { className: "p-4 bg-slate-50 rounded-xl border-l-4 border-emerald-500", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsxs("h4", { className: "font-medium text-slate-700", children: [rec.category, " - ", rec.priority, " Priority"] }), _jsxs("span", { className: "text-xs text-emerald-600", children: [rec.score, "/100"] })] }), _jsx("p", { className: "text-slate-600 font-medium", children: rec.recommendation }), _jsx("p", { className: "text-slate-500 text-sm", children: rec.reason }), _jsxs("p", { className: "text-slate-400 text-xs", children: ["Generated: ", new Date(rec.generated_at).toLocaleDateString()] })] }, rec.id))) }))] })), _jsx("div", { className: "mt-8 text-right", children: _jsx("button", { onClick: refetch, className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh Recommendations" }) })] }) }));
};
export { RecommendationsPage };
