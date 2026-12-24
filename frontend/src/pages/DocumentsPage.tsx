import React from 'react'
{
  /* Lucide icons */
}
import { Folder, File, Upload, Search, Shield, Layout, Settings, LogOut, XCircle, CheckCircle } from 'lucide-react'

interface Document {
  id: number
  name: string
  type: 'pdf' | 'doc' | 'xls' | 'png' | 'jpg' | 'other'
  size: number
  uploader: string | null
  uploaded_at: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  description: string | null
}

interface UseDocumentsOptions {
  leadId?: number
}

const useDocuments = ({ leadId }: UseDocumentsOptions = {}) => {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showUpload, setShowUpload] = useState(false)

  const loadDocuments = useCallback(async () => {
    setIsLoading(true)
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/documents${leadId ? `?lead_id=${leadId}` : ''}`)
      // const data = await response.json()
      // setDocuments(data)
      
      // Mock data
      if (leadId) {
        const mockDocuments: Document[] = [
          {
            id: 1,
            name: 'contract.pdf',
            type: 'pdf',
            size: 102400,
            uploader: 'John Doe',
            uploaded_at: new Date(2024, 0, 1).toISOString(),
            status: 'completed',
            description: 'Service agreement contract',
          },
          {
            id: 2,
            name: 'proposal.doc',
            type: 'doc',
            size: 51200,
            uploader: 'Jane Smith',
            uploaded_at: new Date(2024, 0, 5).toISOString(),
            status: 'processing',
            description: 'Business proposal',
          },
        ]
        setDocuments(mockDocuments)
      } else {
        const mockDocuments: Document[] = [
          {
            id: 1,
            name: 'bizflow_user_manual.pdf',
            type: 'pdf',
            size: 512000,
            uploader: 'Admin',
            uploaded_at: new Date(2024, 0, 1).toISOString(),
            status: 'completed',
            description: 'User manual for BizFlow',
          },
          {
            id: 2,
            name: 'specifications.doc',
            type: 'doc',
            size: 256000,
            uploader: 'Admin',
            uploaded_at: new Date(2024, 0, 5).toISOString(),
            status: 'completed',
            description: 'System specifications',
          },
          {
            id: 3,
            name: 'image1.png',
            type: 'png',
            size: 1024000,
            uploader: 'John Doe',
            uploaded_at: new Date(2024, 0, 8).toISOString(),
            status: 'completed',
            description: 'Product image',
          },
        ]
        setDocuments(mockDocuments)
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error)
    } finally {
      setIsLoading(false)
    }
  }, [leadId])

  const handleUpload = () => {
    setShowUpload(true)
  }

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  return {
    documents,
    isLoading,
    showUpload,
    setShowUpload,
    loadDocuments,
    handleUpload,
  }
}

export const DocumentsPage: React.FC = () => {
  const { leadId } = useParams<{ leadId: string }>()
  const {
    documents,
    isLoading,
    showUpload,
    setShowUpload,
    loadDocuments,
  } = useDocuments({ leadId: leadId ? parseInt(leadId) : undefined })

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          {leadId ? `Documents - Lead ${leadId}` : 'Documents / Knowledge Base'}
        </h2>

        {isLoading && (
          <div className="p-8 text-center">
            <Loader2 className="w-5 h-5 mr-2 text-slate-400" />
            Loading documents...
          </div>
        )}

        {!isLoading && documents.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {documents.map((doc) => (
              <div key={doc.id} className="p-4 rounded-lg border border-slate-200 hover:border-emerald-300 transition-colors">
                <div className="flex items-center gap-3">
                  {/* File type icon */}
                  <span
                    className={`w-6 h-6 rounded flex-shrink-0 flex items-center justify-center text-lg ${
                      doc.type === 'pdf'
                        ? 'bg-red-100 text-red-600'
                        : doc.type === 'doc'
                          ? 'bg-blue-100 text-blue-600'
                          : doc.type === 'xls'
                            ? 'bg-green-100 text-green-600'
                            : doc.type === 'png'
                              ? 'bg-purple-100 text-purple-600'
                              : doc.type === 'jpg'
                                ? 'bg-orange-100 text-orange-600'
                                : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {doc.type === 'pdf' ? '📄' : doc.type === 'doc' ? '📝' : doc.type === 'xls' ? '📊' : doc.type === 'png' ? '🖼️' : doc.type === 'jpg' ? '📸' : '📁'}
                  </span>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate-line-line">{doc.name}</p>
                    <p className="text-xs text-slate-500">{doc.description || 'No description'}</p>
                  </div>
                </div>
                <div className="mt-2 text-right text-sm text-slate-500">
                  {doc.size > 1024
                    ? `${(doc.size / 1024).toFixed(1)} KB`
                    : `${doc.size} bytes`}
                  •
                  {new Date(doc.uploaded_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && documents.length === 0 && parseInt(leadId || '0') > 0 && (
          <div className="p-8 text-center">
            <h3 className="text-slate-500 mb-4">No documents found</h3>
            <p className="text-slate-400">
              Upload documents to associate with this lead.
            </p>
          </div>
        )}

        {!isLoading && parseInt(leadId || '0') === 0 && (
          <div className="p-8 text-center">
            <h3 className="text-slate-500 mb-4">Knowledge Base</h3>
            <p className="text-slate-400">
              Upload and manage documents for the BizFlow AI platform.
            </p>
          </div>
        )}

        {/* Upload area */}
        {showUpload && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-xl animate-in">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Upload Document</h3>
              <p className="text-slate-500 mb-6">Supported formats: PDF, DOC, XLS, PNG, JPG (max 10MB)</p>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Document Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none"
                    placeholder="e.g., contract.pdf"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-500 focus:outline-none h-20 resize-y"
                    rows={3}
                    placeholder="Describe the document..."
                  ></textarea>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Select File
                  </label>
                  <input
                    type="file"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md cursor-pointer"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                    required
                  />
                </div>
                
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowUpload(false)}
                    className="px-4 py-2 border border-slate-300 rounded-md text-slate-600 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors"
                  >
                    Upload
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}