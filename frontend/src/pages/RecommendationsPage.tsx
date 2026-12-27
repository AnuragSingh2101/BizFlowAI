import React from 'react'
import { useParams } from 'react-router-dom'
{
  /* Lucide icons */
}
import { Loader2, TrendingUp, CheckCircle, XCircle, Calendar, Users, Shield, Layout, Settings, LogOut } from 'lucide-react'

interface Recommendation {
  id: number
  category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
  priority: 'Low' | 'Medium' | 'High'
  score: number
  recommendation: string
  reason: string
  generated_at: string
}

interface RecommendationsPageProps {
  leadId?: number
}

const RecommendationsPage: React.FC<RecommendationsPageProps> = ({ leadId }) => {
  const effectiveLeadId = leadId || 0
  const [recommendations, setRecommendations] = React.useState<Recommendation[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const loadRecommendations = React.useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const mockRecommendations: Recommendation[] = [
        {
          id: 1,
          category: 'Sales',
          priority: 'High',
          score: 75,
          recommendation: 'Schedule a discovery call',
          reason: 'High purchase intent and clear budget requirements detected',
          generated_at: new Date(Date.now() - 3600000).toISOString(),
        },
      ]
      
      setRecommendations(mockRecommendations)
    } catch (err) {
      setError('Failed to load recommendations. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [leadId])

  const refetch = React.useCallback(async () => {
    await loadRecommendations()
  }, [leadId])

  if (effectiveLeadId <= 0) {
    return (
      <div className="pace">
        <div className="max-w-7xl mx-auto p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Recommendations</h2>
          <p className="text-slate-500">Select a lead to view recommendations.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Recommendations{' '}
          {effectiveLeadId > 0 ? '(Lead ' + effectiveLeadId + ')' : ''}
        </h2>

        {isLoading && (
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-emerald-500" />
              <span className="ml-4 text-slate-600">Loading recommendations...</span>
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

            {!error && recommendations.length === 0 && (
              <div className="p-8 text-center">
                <h3 className="text-slate-500 mb-4">No recommendations</h3>
                <p className="text-slate-400">
                  Run lead scoring and analysis to generate recommendations.
                </p>
              </div>
            )}

            {!error && recommendations.length > 0 && (
              <div className="space-y-4">
                {recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 bg-slate-50 rounded-xl border-l-4 border-emerald-500"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-slate-700">
                        {rec.category} - {rec.priority} Priority
                      </h4>
                      <span className="text-xs text-emerald-600">{rec.score}/100</span>
                    </div>
                    <p className="text-slate-600 font-medium">{rec.recommendation}</p>
                    <p className="text-slate-500 text-sm">{rec.reason}</p>
                    <p className="text-slate-400 text-xs">
                      Generated: {new Date(rec.generated_at).toLocaleDateString()}
                    </p>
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
            Refresh Recommendations
          </button>
        </div>
      </div>
    </div>
  )
}

export { RecommendationsPage }