import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const useLeadAnalysis = (leadId) => {
    const [status, setStatus] = useState({
        isAnalyzing: false,
        analysis: null,
        error: null,
    });
    const startAnalysis = useCallback(async () => {
        setStatus({ isAnalyzing: true, analysis: null, error: null });
        try {
            // In a real app, this would call the API
            // const response = await fetch(`/api/leads/${leadId}/analyze`)
            // const analysis = await response.json()
            // setStatus({ isAnalyzing: false, analysis, error: null })
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            const mockAnalysis = {
                id: 1,
                lead_id: leadId,
                extracted_data: {
                    name: 'John Doe',
                    email: 'john@example.com',
                    company: 'Acme Corp',
                    requirement: 'CRM automation for sales',
                    budget: 50000,
                    currency: 'USD',
                    timeline: 'Q2 2024',
                },
                classification: {
                    category: 'Sales',
                    priority: 'High',
                    intent: 'High',
                    recommended_next_action: 'Schedule a sales discussion',
                },
                confidence: 0.95,
                provider: 'Google Gemini',
                model: 'gemini-1.5-flash',
                missing_information: [],
                created_at: new Date().toISOString(),
            };
            setStatus({ isAnalyzing: false, analysis: mockAnalysis, error: null });
        }
        catch (error) {
            setStatus({ isAnalyzing: false, analysis: null, error: 'Analysis failed. Please try again.' });
        }
    }, [leadId]);
    const reloadAnalysis = useCallback(async () => {
        setStatus({ isAnalyzing: true, analysis: null, error: null });
        await startAnalysis();
    }, [leadId]);
    return {
        status,
        startAnalysis,
        reloadAnalysis,
        isAnalyzing: status.isAnalyzing,
        analysis: status.analysis,
        error: status.error,
    };
};
export const AnalysisPage = () => {
    const { leadId } = useParams();
    const { status, startAnalysis, reloadAnalysis, isAnalyzing, analysis, error } = useLeadAnalysis(parseInt(leadId || '0'));
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Lead Analysis", ' ', parseInt(leadId || '0') > 0 ? '(Lead ' + leadId + ')' : ''] }), isAnalyzing && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Analyzing with Gemini..." })] }) })), !isAnalyzing && analysis && (_jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Analysis Details" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Category" }), _jsx("p", { className: "text-lg font-medium", children: analysis.classification.category })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Priority" }), _jsx("p", { className: "text-lg font-medium", children: analysis.classification.priority })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Intent" }), _jsx("p", { className: "text-lg font-medium", children: analysis.classification.intent })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Confidence" }), _jsxs("p", { className: "text-lg font-medium text-emerald-600", children: [(analysis.confidence * 100).toFixed(1), "%"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Provider" }), _jsx("p", { className: "text-lg font-medium text-emerald-500", children: analysis.provider })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Model" }), _jsx("p", { className: "text-lg font-medium", children: analysis.model })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Created At" }), _jsx("p", { className: "text-lg font-medium", children: new Date(analysis.created_at).toLocaleDateString() })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-600 mb-4", children: "Extracted Information" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Customer Name" }), _jsx("p", { className: "text-lg font-medium", children: analysis.extracted_data.name || 'Not provided' })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Email" }), _jsx("p", { className: "text-lg font-medium", children: analysis.extracted_data.email || 'Not provided' })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Company" }), _jsx("p", { className: "text-lg font-medium", children: analysis.extracted_data.company || 'Not provided' })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Requirement" }), _jsx("p", { className: "text-lg font-medium", children: analysis.extracted_data.requirement || 'Not provided' })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Budget" }), _jsx("p", { className: "text-lg font-medium", children: analysis.extracted_data.budget !== null
                                                        ? `$${analysis.extracted_data.budget} ${analysis.extracted_data.currency || ''}`.trim()
                                                        : 'Not provided' })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Timeline" }), _jsx("p", { className: "text-lg font-medium", children: analysis.extracted_data.timeline || 'Not provided' })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-500", children: "Missing Information" }), _jsx("p", { className: "text-lg font-medium text-red-500", children: analysis.missing_information.length > 0
                                                        ? analysis.missing_information.join(', ')
                                                        : 'None' })] })] })] })] })), !isAnalyzing && (!analysis || parseInt(leadId || '0') === 0) && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No analysis found" }), _jsx("p", { className: "text-slate-400", children: "Start AI analysis to extract lead information and classification." }), _jsx("button", { onClick: startAnalysis, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Analyze Lead" })] })), error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: reloadAnalysis, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Try Again" })] }))] }) }));
};
