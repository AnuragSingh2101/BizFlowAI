import React from 'react'
{
  /* Lucide icons */
}
import { Loader2, MessageCircle, Shield, Calendar, Layout, Settings, LogOut, XCircle, CheckCircle } from 'lucide-react'

interface Recommendation {
  id: number
  lead_id: number
  category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
  priority: 'Low' | 'Medium' | 'High'
  score: number
  recommendation: string
  reason: string
  generated_at: string
}

interface UseRecommendationsOptions {
  leadId: number
}

const useRecommendations = ({ leadId }: UseRecommendationsOptions) => {
  const [status, setStatus] = useState<{
    isGenerating: boolean
    recommendations: Recommendation[]
    error: string | null
  }>({
    isGenerating: false,
    recommendations: [],
    error: null,
  })

  const generateRecommendations = useCallback(async () => {
    setStatus({ isGenerating: true, recommendations: [], error: null })
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/leads/${leadId}/recommendations`)
      // const data = await response.json()
      // setStatus({ isGenerating: false, recommendations: data, error: null })
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const mockCategory = ['Sales', 'Technical Support', 'Billing', 'Partnership', 'General'][leadId % 5]
      const mockPriority = ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)]
      
      const mockRecs: Recommendation[] = [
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
      ]
      
      setStatus({ isGenerating: false, recommendations: mockRecs, error: null })
    } catch (error) {
      setStatus({ isGenerating: false, recommendations: [], error: 'Recommendation generation failed. Please try again.' })
    }
  }, [leadId])

  return {
    status,
    generateRecommendations,
    isGenerating: status.isGenerating,
    recommendations: status.recommendations,
    error: status.error,
  }
}

export const RecommendationsPage: React.FC = () => {
  const { leadId } = useParams<{ leadId: string }>()
  const { status, generateRecommendations, isGenerating, recommendations, error } = useRecommendations({
    leadId: parseInt(leadId || '0'),
  })

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Recommendations{' '}
          {parseInt(leadId || '0') > 0 ? '(Lead ' + leadId + ')' : ''}
        </h2>

        {isGenerating && (
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-emerald-500" />
              <span className="ml-4 text-slate-600">Generating recommendations with Gemini...</span>
            </div>
          </div>
        )}

        {!isGenerating && recommendations.length > 0 && (
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <div key={rec.id} className="p-4 rounded-lg border-l-4">
                <div className="flex items-start gap-3">
                  {/* Priority badge */}
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      rec.priority === 'High'
                        ? 'bg-emerald-100 text-emerald-800'
                        : rec.priority === 'Medium'
                          ? 'bg-slate-300 text-slate-600'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {rec.priority}
                  </span>
                  
                  {/* Category badge */}
                  <span
                    className="ml-auto px-2 py-1 rounded text-xs font-medium ml-2"
                    style={{ background: rec.category === 'Sales' ? 'bg-emerald-100' : rec.category === 'Technical Support' ? 'bg-slate-200' : rec.category === 'Billing' ? 'bg-green-100' : 'bg-purple-100' }}
                  >
                    {rec.category}
                  </span>
                </div>
                
                <h3 className="font-medium text-slate-800 mb-2">{rec.recommendation}</h3>
                <p className="text-sm text-slate-500">{rec.reason}</p>
                <p className="text-xs text-slate-400">Score: {rec.score}/100 | Generated: {new Date(rec.generated_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}

        {!isGenerating && recommendations.length === 0 && parseInt(leadId || '0') > 0 && (
          <div className="p-8 text-center">
            <h3 className="text-slate-500 mb-4">No recommendations yet</h3>
            <p className="text-slate-400">
              Generate recommendations to get AI-powered next actions for this lead.
            </p>
            <button
              onClick={generateRecommendations}
              className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors"
            >
              Generate Recommendations
            </button>
          </div>
        )}

        {!isGenerating && parseInt(leadId || '0') === 0 && (
          <div className="p-8 text-center">
            <h3 className="text-slate-500 mb-4">Select a lead</h3>
            <p className="text-slate-400">
              Choose a lead from the leads page to generate recommendations.
            </p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="p-6 bg-red-50 rounded-xl mb-6">
            <p className="text-red-700">{error}</p>
            <button
              onClick={generateRecommendations}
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