import React from 'react'
{
  /* Lucide icons */
}
import { Loader2, MessageCircle, BarChart2, Calendar, Users, Shield, Folder, Layout, Settings, LogOut, XCircle } from 'lucide-react'

interface LeadAnalysis {
  id: number
  lead_id: number
  extracted_data: {
    name: string | null
    email: string | null
    company: string | null
    requirement: string | null
    budget: number | null
    currency: string | null
    timeline: string | null
  }
  classification: {
    category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
    priority: 'Low' | 'Medium' | 'High'
    intent: 'Low' | 'Medium' | 'High'
    recommended_next_action: string
  }
  confidence: number
  provider: string
  model: string
  missing_information: string[]
  created_at: string
}

interface AnalysisStatus {
  isAnalyzing: boolean
  analysis: LeadAnalysis | null
  error: string | null
}

const useLeadAnalysis = (leadId: number) => {
  const [status, setStatus] = useState<AnalysisStatus>({
    isAnalyzing: false,
    analysis: null,
    error: null,
  })

  const startAnalysis = useCallback(async () => {
    setStatus({ isAnalyzing: true, analysis: null, error: null })
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/leads/${leadId}/analyze`)
      // const analysis = await response.json()
      // setStatus({ isAnalyzing: false, analysis, error: null })
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const mockAnalysis: LeadAnalysis = {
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
      }
      
      setStatus({ isAnalyzing: false, analysis: mockAnalysis, error: null })
    } catch (error) {
      setStatus({ isAnalyzing: false, analysis: null, error: 'Analysis failed. Please try again.' })
    }
  }, [leadId])

  const reloadAnalysis = useCallback(async () => {
    setStatus({ isAnalyzing: true, analysis: null, error: null })
    await startAnalysis()
  }, [leadId])

  return {
    status,
    startAnalysis,
    reloadAnalysis,
    isAnalyzing: status.isAnalyzing,
    analysis: status.analysis,
    error: status.error,
  }
}

export const AnalysisPage: React.FC = () => {
  const { leadId } = useParams<{ leadId: string }>()
  const { status, startAnalysis, reloadAnalysis, isAnalyzing, analysis, error } = useLeadAnalysis(
    parseInt(leadId || '0')
  )

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Lead Analysis{' '}
          {parseInt(leadId || '0') > 0 ? '(Lead ' + leadId + ')' : ''}
        </h2>

        {isAnalyzing && (
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-emerald-500" />
              <span className="ml-4 text-slate-600">Analyzing with Gemini...</span>
            </div>
          </div>
        )}

        {!isAnalyzing && analysis && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Analysis Details */}
            <div>
              <h3 className="font-medium text-slate-600 mb-4">Analysis Details</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500">Category</p>
                  <p className="text-lg font-medium">{analysis.classification.category}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Priority</p>
                  <p className="text-lg font-medium">{analysis.classification.priority}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Intent</p>
                  <p className="text-lg font-medium">{analysis.classification.intent}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Confidence</p>
                  <p className="text-lg font-medium text-emerald-600">{(analysis.confidence * 100).toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Provider</p>
                  <p className="text-lg font-medium text-emerald-500">{analysis.provider}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Model</p>
                  <p className="text-lg font-medium">{analysis.model}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Created At</p>
                  <p className="text-lg font-medium">{new Date(analysis.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {/* Extracted Data */}
            <div>
              <h3 className="font-medium text-slate-600 mb-4">Extracted Information</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500">Customer Name</p>
                  <p className="text-lg font-medium">{analysis.extracted_data.name || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="text-lg font-medium">{analysis.extracted_data.email || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Company</p>
                  <p className="text-lg font-medium">{analysis.extracted_data.company || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Requirement</p>
                  <p className="text-lg font-medium">{analysis.extracted_data.requirement || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Budget</p>
                  <p className="text-lg font-medium">
                    {analysis.extracted_data.budget !== null
                      ? `$${analysis.extracted_data.budget} ${analysis.extracted_data.currency || ''}`.trim()
                      : 'Not provided'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Timeline</p>
                  <p className="text-lg font-medium">{analysis.extracted_data.timeline || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Missing Information</p>
                  <p className="text-lg font-medium text-red-500">
                    {analysis.missing_information.length > 0
                      ? analysis.missing_information.join(', ')
                      : 'None'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {!isAnalyzing && (!analysis || parseInt(leadId || '0') === 0) && (
          <div className="p-8 text-center">
            <h3 className="text-slate-500 mb-4">No analysis found</h3>
            <p className="text-slate-400">
              Start AI analysis to extract lead information and classification.
            </p>
            <button
              onClick={startAnalysis}
              className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors"
            >
              Analyze Lead
            </button>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="p-6 bg-red-50 rounded-xl mb-6">
            <p className="text-red-700">{error}</p>
            <button
              onClick={reloadAnalysis}
              className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}