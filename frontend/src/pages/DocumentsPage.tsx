import React from 'react'
import { useParams } from 'react-router-dom'
{
  /* Lucide icons */
}
import { Loader2, MessageCircle, CheckCircle, XCircle, Calendar, Users, Shield, Folder, Layout, Settings, LogOut } from 'lucide-react'

interface Document {
  id: number
  name: string
  url: string
  upload_date: string
  size: string
  type: string
}

interface DocumentsPageProps {
  leadId?: number
}

const DocumentsPage: React.FC<DocumentsPageProps> = ({ leadId }: { leadId?: number }) => {
  const [documents, setDocuments] = React.useState<Document[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const loadDocuments = React.useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockDocuments: Document[] = [
        {
          id: 1,
          name: 'contract_proposal.pdf',
          url: '/documents/contract_proposal.pdf',
          upload_date: new Date(Date.now() - 86400000).toLocaleDateString(),
          size: '2.4 MB',
          type: 'PDF',
        },
      ]
      
      setDocuments(mockDocuments)
    } catch (err) {
      setError('Failed to load documents. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [leadId])

  const refetch = React.useCallback(async () => {
    await loadDocuments()
  }, [leadId])

  const effectiveLeadId = leadId || 0

if (effectiveLeadId <= 0) {
    return (
      <div className="pace">
        <div className="max-w-7xl mx-auto p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Documents</h2>
          <p className="text-slate-500">Select a lead to view uploaded documents.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Documents{' '}
          {effectiveLeadId > 0 ? '(Lead ' + effectiveLeadId + ')' : ''}
        </h2>

        {isLoading && (
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-emerald-500" />
              <span className="ml-4 text-slate-600">Loading documents...</span>
            </div>
          </div>
        )}

        {!isLoading && (
          <div>
            {error && (
              <div className="p-6 bg-red-50 rounded-xl mb-6">
                <p className="text-red-700">{error}</p>
                <button
                  onClick={refetch}
                  className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors"
                >
                  Refresh
                </button>
              </div>
            )}

            {!error && documents.length === 0 && (
              <div className="p-8 text-center">
                <h3 className="text-slate-500 mb-4">No documents found</h3>
                <p className="text-slate-400">
                  Upload documents to support this lead's inquiry.
                </p>
              </div>
            )}

            {!error && documents.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="group border rounded-lg p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-700">{doc.name}</span>
                      <span className="text-xs text-slate-500">{doc.size}</span>
                    </div>
                    <p className="text-xs text-slate-500">{doc.upload_date}</p>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 text-emerald-600 hover underline group-hover:text-emerald-700"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 text-right">
          <button
            onClick={refetch}
            className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors"
          >
            Refresh Documents
          </button>
        </div>
      </div>
    </div>
  )
}

export { DocumentsPage }