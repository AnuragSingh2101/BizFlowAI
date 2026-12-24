import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
{
    /* Lucide icons */
}
import { Loader2, TrendingUp } from 'lucide-react';
const useScoring = ({ leadId }) => {
    const [status, setStatus] = useState({
        isScoring: false,
        score: null,
        error: null,
    });
    const calculateScore = useCallback(async () => {
        setStatus({ isScoring: true, score: null, error: null });
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/leads/${leadId}/score`)
            // const result = await response.json()
            // setStatus({ isScoring: false, score: result, error: null })
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            // Calculate based on lead data from the database
            const mockResult = {
                score: Math.floor(Math.random() * 101),
                priority: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
                breakdown: {
                    budget_suitability: Math.floor(Math.random() * 31),
                    requirement_clarity: Math.floor(Math.random() * 26) + 15,
                    purchase_intent: Math.floor(Math.random() * 26) + 15,
                    urgency: Math.floor(Math.random() * 21),
                },
                explanation: [
                    'Budget suitability: The budget meets the expected range for this category.',
                    'Requirement clarity: Clear business requirements provided.',
                    'Purchase intent: Moderate purchase intent detected.',
                    'Urgency: Standard timeline for implementation.',
                ],
                unknown_signals: [],
            };
            setStatus({ isScoring: false, score: mockResult, error: null });
        }
        catch (error) {
            setStatus({ isScoring: false, score: null, error: 'Scoring failed. Please try again.' });
        }
    }, [leadId]);
    const recalculateScore = useCallback(async () => {
        setStatus({ isScoring: true, score: null, error: null });
        await calculateScore();
    }, [leadId]);
    return {
        status,
        calculateScore,
        recalculateScore,
        isScoring: status.isScoring,
        score: status.score,
        error: status.error,
    };
};
// Calculate priority from score
const getPriorityFromScore = (score) => {
    if (score >= 70)
        return 'High';
    if (score >= 40)
        return 'Medium';
    return 'Low';
};
// Get breakdown color
const getBreakdownColor = (value) => {
    if (value >= 20)
        return 'bg-emerald-100 text-emerald-800';
    if (value >= 10)
        return 'bg-slate-200 text-slate-600';
    return 'bg-slate-100 text-slate-700';
};
export const ScoringPage = () => {
    const { leadId } = useParams();
    const { status, calculateScore, isScoring, score, error } = useScoring({ leadId: parseInt(leadId || '0') });
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Lead Scoring", ' ', parseInt(leadId || '0') > 0 ? '(Lead ' + leadId + ')' : ''] }), isScoring && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Calculating score..." })] }) })), !isScoring && score && (_jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Overall Score" }), _jsxs("div", { className: "flex items-baseline gap-2", children: [_jsx(TrendingUp, { className: "text-emerald-500 text-4xl" }), _jsx("span", { className: "text-5xl font-bold text-slate-900", children: score.score }), _jsx("p", { className: "text-slate-500", children: "/ 100" })] }), _jsxs("p", { className: "text-sm text-slate-500 mt-1", children: ["Priority: ", _jsx("span", { className: `font-medium ${score.priority === 'High' ? 'text-emerald-600' : score.priority === 'Medium' ? 'text-slate-500' : 'text-red-500'}`, children: score.priority })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Factor Breakdown" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Budget Suitability" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { className: `h-full rounded-full ${getBreakdownColor(score.budget_suitability)}`, style: { width: `${score.budget_suitability}%` } }) }), _jsxs("span", { className: "text-xs text-slate-500", children: ["$", score.budget_suitability, "%"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Requirement Clarity" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { className: `h-full rounded-full ${getBreakdownColor(score.requirement_clarity)}`, style: { width: `${score.requirement_clarity}%` } }) }), _jsxs("span", { className: "text-xs text-slate-500", children: [score.requirement_clarity, "%"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Purchase Intent" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { className: `h-full rounded-full ${getBreakdownColor(score.purchase_intent)}`, style: { width: `${score.purchase_intent}%` } }) }), _jsxs("span", { className: "text-xs text-slate-500", children: [score.purchase_intent, "%"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Urgency" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { className: `h-full rounded-full ${getBreakdownColor(score.urgency)}`, style: { width: `${score.urgency}%` } }) }), _jsxs("span", { className: "text-xs text-slate-500", children: [score.urgency, "%"] })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Explanation" }), _jsx("div", { className: "space-y-2 text-slate-600", children: score.explanation.map((exp, i) => (_jsxs(Key, { children: [_jsxs("span", { className: "font-medium", children: ["Factor ", i + 1, ":"] }), " ", exp] }, i))) })] })] })), !isScoring && (!score || parseInt(leadId || '0') === 0) && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No score found" }), _jsx("p", { className: "text-slate-400", children: "Calculate the lead score to get budget suitability, requirement clarity, purchase intent, and urgency scores." }), _jsx("button", { onClick: calculateScore, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Calculate Score" })] })), error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: recalculateScore, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Try Again" })] }))] }) }));
};
