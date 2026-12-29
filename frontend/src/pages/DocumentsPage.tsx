import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Upload,
  FileText,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Send,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from 'lucide-react'
import apiClient from '@/services/api'

interface DocumentItem {
  id: number
  original_filename: string
  file_type: string
  file_size: number
  chunk_count: number
  status: 'Pending' | 'Processing' | 'Completed' | 'Failed'
  created_at: string
  processing_error?: string | null
}

interface KnowledgeSource {
  document_id: number
  filename: string
  page_number?: number | null
  chunk_id: string
}

interface KnowledgeResult {
  question: string
  answer: string
  sources: KnowledgeSource[]
  retrieval_count: number
  status: string
  provider: string
  model: string
}

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const statusClasses: Record<DocumentItem['status'], string> = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Processing: 'bg-blue-50 text-blue-700 border-blue-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200',
}

export const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadMessage, setUploadMessage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Knowledge Assistant state
  const [question, setQuestion] = useState('')
  const [isQuerying, setIsQuerying] = useState(false)
  const [queryError, setQueryError] = useState<string | null>(null)
  const [result, setResult] = useState<KnowledgeResult | null>(null)
  const [showSources, setShowSources] = useState(true)

  const loadDocuments = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await apiClient.get<{ documents: DocumentItem[]; total: number }>('/api/documents/')
      setDocuments(response.data.documents || [])
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to load documents from the backend.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  const uploadFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (ext !== 'pdf' && ext !== 'txt') {
      setError('Unsupported file format. Please upload a .pdf or .txt file.')
      return
    }

    setIsUploading(true)
    setError(null)
    setUploadMessage(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await apiClient.post<DocumentItem>('/api/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setUploadMessage(
        `Uploaded "${response.data.original_filename}" (${response.data.chunk_count} chunks indexed).`
      )
      await loadDocuments()
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Document upload failed.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  const handleDelete = async (doc: DocumentItem) => {
    const confirmed = window.confirm(`Delete "${doc.original_filename}" and its indexed vectors?`)
    if (!confirmed) return

    setDeletingId(doc.id)
    setError(null)
    try {
      await apiClient.delete(`/api/documents/${doc.id}`)
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id))
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to delete document.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || isQuerying) return

    setIsQuerying(true)
    setQueryError(null)
    try {
      const response = await apiClient.post<KnowledgeResult>('/api/knowledge/query', {
        question: trimmed,
      })
      setResult(response.data)
      setShowSources(true)
    } catch (err: any) {
      setQueryError(
        err?.response?.data?.detail || 'Knowledge query failed. Verify backend and Gemini configuration.'
      )
    } finally {
      setIsQuerying(false)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Documents & Knowledge Base
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Upload PDF or TXT business documents to power grounded Gemini RAG answers.
          </p>
        </div>
        <button
          onClick={loadDocuments}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`bg-white border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          isDragging ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
          {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
        </div>
        <h2 className="text-base font-semibold text-slate-900">
          {isUploading ? 'Processing & indexing document...' : 'Drag and drop a document here'}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Supports <strong>.pdf</strong> and <strong>.txt</strong> files up to 10 MB.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors"
        >
          Select File
        </button>
      </div>

      {uploadMessage && (
        <div className="flex items-center gap-2 p-3.5 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{uploadMessage}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3.5 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Knowledge Assistant */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-semibold text-slate-900">Knowledge Assistant (Gemini RAG)</h2>
        </div>
        <form onSubmit={handleAsk} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about services, pricing, refund policy, support hours..."
            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:bg-white"
            disabled={isQuerying}
          />
          <button
            type="submit"
            disabled={isQuerying || !question.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            {isQuerying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Ask
          </button>
        </form>

        {queryError && (
          <div className="mt-4 flex items-center gap-2 p-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{queryError}</span>
          </div>
        )}

        {result && (
          <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                  result.status === 'answered'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {result.status === 'answered' ? 'Grounded Answer' : 'Insufficient Evidence'}
              </span>
              <span className="text-xs text-slate-500">
                {result.retrieval_count} chunks retrieved · {result.model}
              </span>
            </div>
            <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {result.answer}
            </p>
            {result.sources.length > 0 && (
              <div className="pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowSources((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  {showSources ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {result.sources.length} Source Citation{result.sources.length > 1 ? 's' : ''}
                </button>
                {showSources && (
                  <ul className="mt-2 space-y-1.5">
                    {result.sources.map((src) => (
                      <li
                        key={src.chunk_id}
                        className="text-xs text-slate-600 flex items-center gap-2 bg-white px-3 py-1.5 rounded border border-slate-200"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span className="font-medium text-slate-800">{src.filename}</span>
                        {src.page_number != null && <span>· Page {src.page_number}</span>}
                        <span className="text-slate-400">({src.chunk_id})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Document List */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Uploaded Documents</h2>
          <span className="text-xs font-medium text-slate-500">{documents.length} total</span>
        </div>

        {isLoading ? (
          <div className="p-10 flex items-center justify-center gap-3 text-slate-500 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
            Loading documents...
          </div>
        ) : documents.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No documents uploaded yet. Upload a PDF or TXT file above to build your knowledge base.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-5 font-medium">File</th>
                  <th className="py-3 px-4 font-medium">Type</th>
                  <th className="py-3 px-4 font-medium">Size</th>
                  <th className="py-3 px-4 font-medium">Chunks</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="font-medium text-slate-900">{doc.original_filename}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 uppercase text-xs text-slate-500">{doc.file_type}</td>
                    <td className="py-3 px-4 text-slate-600">{formatBytes(doc.file_size)}</td>
                    <td className="py-3 px-4 text-slate-600">{doc.chunk_count}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusClasses[doc.status]}`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(doc)}
                        disabled={deletingId === doc.id}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-md disabled:opacity-50 transition-colors"
                      >
                        {deletingId === doc.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
