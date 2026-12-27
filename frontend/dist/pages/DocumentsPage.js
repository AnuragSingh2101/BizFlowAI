import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
{
    /* Lucide icons */
}
import { Loader2 } from 'lucide-react';
const DocumentsPage = ({ leadId }) => {
    const [documents, setDocuments] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    const loadDocuments = React.useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const mockDocuments = [
                {
                    id: 1,
                    name: 'contract_proposal.pdf',
                    url: '/documents/contract_proposal.pdf',
                    upload_date: new Date(Date.now() - 86400000).toLocaleDateString(),
                    size: '2.4 MB',
                    type: 'PDF',
                },
            ];
            setDocuments(mockDocuments);
        }
        catch (err) {
            setError('Failed to load documents. Please try again.');
        }
        finally {
            setIsLoading(false);
        }
    }, [leadId]);
    const refetch = React.useCallback(async () => {
        await loadDocuments();
    }, [leadId]);
    const effectiveLeadId = leadId || 0;
    if (effectiveLeadId <= 0) {
        return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto p-8 text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: "Documents" }), _jsx("p", { className: "text-slate-500", children: "Select a lead to view uploaded documents." })] }) }));
    }
    return (_jsx("div", { className: "pace", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("h2", { className: "text-2xl font-semibold text-slate-900 mb-6", children: ["Documents", ' ', effectiveLeadId > 0 ? '(Lead ' + effectiveLeadId + ')' : ''] }), isLoading && (_jsx("div", { className: "p-6 bg-slate-50 rounded-xl animate-bounce", children: _jsxs("div", { className: "flex items-center justify-center h-64", children: [_jsx(Loader2, { className: "w-8 h-8 text-emerald-500" }), _jsx("span", { className: "ml-4 text-slate-600", children: "Loading documents..." })] }) })), !isLoading && (_jsxs("div", { children: [error && (_jsxs("div", { className: "p-6 bg-red-50 rounded-xl mb-6", children: [_jsx("p", { className: "text-red-700", children: error }), _jsx("button", { onClick: refetch, className: "mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh" })] })), !error && documents.length === 0 && (_jsxs("div", { className: "p-8 text-center", children: [_jsx("h3", { className: "text-slate-500 mb-4", children: "No documents found" }), _jsx("p", { className: "text-slate-400", children: "Upload documents to support this lead's inquiry." })] })), !error && documents.length > 0 && (_jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: documents.map((doc) => (_jsxs("div", { className: "group border rounded-lg p-4 hover:bg-slate-50 transition-colors cursor-pointer", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "font-medium text-slate-700", children: doc.name }), _jsx("span", { className: "text-xs text-slate-500", children: doc.size })] }), _jsx("p", { className: "text-xs text-slate-500", children: doc.upload_date }), _jsx("a", { href: doc.url, target: "_blank", rel: "noopener noreferrer", className: "mt-2 text-emerald-600 hover underline group-hover:text-emerald-700", children: "View" })] }, doc.id))) }))] })), _jsx("div", { className: "mt-8 text-right", children: _jsx("button", { onClick: refetch, className: "bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors", children: "Refresh Documents" }) })] }) }));
};
export { DocumentsPage };
