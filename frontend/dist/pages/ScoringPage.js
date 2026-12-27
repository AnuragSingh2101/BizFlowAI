import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { useParams } from 'react-router-dom';
{
    /* Lucide icons */
}
import { Loader2, TrendingUp } from 'lucide-react';
// Calculate priority display string
const getPriorityDisplay = (priority) => {
    if (priority === 'High')
        return 'High';
    if (priority === 'Medium')
        return 'Medium';
    return 'Low';
};
// Get breakdown color class
const getBreakdownColor = (value) => {
    if (value >= 20)
        return 'bg-emerald-100 text-emerald-800';
    if (value >= 10)
        return 'bg-slate-200 text-slate-600';
    return 'bg-slate-100 text-slate-700';
};
// Scoring hook - moved calculateScore to component level
const useScoring = ({ leadId }) => {
    const [status, setStatus] = React.useState({
        isScoring: false,
        score: null,
        error: null,
    });
    const calculateScoreInternal = React.useCallback(async () => {
        setStatus({ isScoring: true, score: null, error: null });
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            const mockResult = {
                score: Math.floor(Math.random() * 101),
                priority: 'Low',
                breakdown: {
                    budget_suitability: 20,
                    requirement_clarity: 30,
                    purchase_intent: 25,
                    urgency: 15,
                },
                explanation: [
                    'Budget suitability: The budget meets the expected range for this category.',
                    'Requirement clarity: Clear business requirements provided.',
                    'Purchase intent: Moderate purchase intent detected.',
                    'Urgency: Standard timeline for implementation.',
                ],
                unknown_signals: [],
                analyzed_at: new Date().toISOString(),
            };
            setStatus({ isScoring: false, score: mockResult, error: null });
        }
        catch (error) {
            setStatus({ isScoring: false, score: null, error: 'Scoring failed. Please try again.' });
        }
    }, [leadId]);
    const recalculateScore = React.useCallback(async () => {
        setStatus({ isScoring: true, score: null, error: null });
        await calculateScoreInternal();
    }, [leadId]);
    return {
        status,
        calculateScore: calculateScoreInternal,
        recalculateScore,
        isScoring: status.isScoring,
        score: status.score,
        error: status.error,
    };
};
export const ScoringPage = () => {
    const { leadId } = useParams();
    const { status, calculateScore, isScoring, score, error } = useScoring({ leadId: parseInt(leadId || '0') });
    const priorityDisplay = getPriorityDisplay(score?.priority || 'Low');
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Lead Scoring", ' ', parseInt(leadId || '0') > 0 ? '(Lead ' + leadId + ')' : ''] }), isScoring && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Calculating score..." })] }) })), !isScoring && score && (_jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Overall Score" }), _jsxs("div", { className: "flex items-baseline gap-2", children: [_jsx(TrendingUp, { className: "text-emerald-500 text-4xl" }), _jsx("span", { className: "text-5xl font-bold text-slate-900", children: score.score }), _jsx("p", { className: "text-slate-500", children: "/ 100" })] }), _jsxs("p", { className: "text-sm text-slate-500 mt-1", children: ["Priority: ", _jsx("span", { className: `font-medium ${score.priority === 'High' ? 'text-emerald-600' : score.priority === 'Medium' ? 'text-slate-500' : 'text-red-500'}`, children: priorityDisplay })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Factor Breakdown" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Budget Suitability" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { style: { width: `${(score?.breakdown?.budget_suitability ?? 0)}%` }, className: `h-full rounded-full ${score?.breakdown?.budget_suitability >= 20 ? 'bg-emerald-100 text-emerald-800' : score?.breakdown?.budget_suitability >= 10 ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}` }) }), _jsxs("span", { className: "text-xs text-slate-500", children: [(score?.breakdown?.budget_suitability ?? 0), "%"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Requirement Clarity" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { style: { width: `${(score?.breakdown?.requirement_clarity ?? 0)}%` }, className: `h-full rounded-full ${score?.breakdown?.requirement_clarity >= 20 ? 'bg-emerald-100 text-emerald-800' : score?.breakdown?.requirement_clarity >= 10 ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}` }) }), _jsxs("span", { className: "text-xs text-slate-500", children: [(score?.breakdown?.requirement_clarity ?? 0), "%"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Purchase Intent" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { style: { width: `${(score?.breakdown?.purchase_intent ?? 0)}%` }, className: `h-full rounded-full ${score?.breakdown?.purchase_intent >= 20 ? 'bg-emerald-100 text-emerald-800' : score?.breakdown?.purchase_intent >= 10 ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}` }) }), _jsxs("span", { className: "text-xs text-slate-500", children: [(score?.breakdown?.purchase_intent ?? 0), "%"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500", children: "Urgency" }), _jsx("div", { className: "w-full bg-slate-200 rounded-full h-2.5 mt-1", children: _jsx("div", { style: { width: `${(score?.breakdown?.urgency ?? 0)}%` }, className: `h-full rounded-full ${score?.breakdown?.urgency >= 20 ? 'bg-emerald-100 text-emerald-800' : score?.breakdown?.urgency >= 10 ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}` }) }), _jsxs("span", { className: "text-xs text-slate-500", children: [(score?.breakdown?.urgency ?? 0), "%"] })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Explanation" }), _jsx("div", { className: "space-y-2 text-slate-600", children: score?.explanation.map((exp, i) => (_jsxs("span", { className: "font-medium", children: ["Factor ", i + 1, ": ", exp] }, i))) })] })] })), !isScoring && (!score || parseInt(leadId || '0') === 0) && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No score found" }), _jsx("p", { className: "text-slate-400", children: "Calculate the lead score to get budget suitability, requirement clarity, purchase intent, and urgency scores." }), _jsx("button", { onClick: calculateScore, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Calculate Score" })] })), error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: calculateScore, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Try Again" })] }))] }) }));
};
