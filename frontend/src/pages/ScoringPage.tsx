import React from 'react'
{
  /* Lucide icons */
}
import { Loader2, TrendingUp, CheckCircle, XCircle, Clock, BarChart2, Users, Shield, Calendar, Layout, Settings, LogOut } from 'lucide-react'

interface ScoreBreakdown {
  budget_suitability: number
  requirement_clarity: number
  purchase_intent: number
  urgency: number
}

interface ScoreResult {
  score: number
  priority: 'Low' | 'Medium' | 'High'
  breakdown: ScoreBreakdown
  explanation: string[]
  unknown_signals: string[]
  analyzed_at: string
}

interface UseScoringOptions {
  leadId: number
}

const useScoring = ({ leadId }: UseScoringOptions) => {
  const [status, setStatus] = useState<{
    isScoring: boolean
    score: ScoreResult | null
    error: string | null
  }>({
    isScoring: false,
    score: null,
    error: null,
  })

  const calculateScore = useCallback(async () => {
    setStatus({ isScoring: true, score: null, error: null })
    try {
      // In a real app, this would call the API
      // const response = await fetch(`/api/leads/${leadId}/score`)
      // const result = await response.json()
      // setStatus({ isScoring: false, score: result, error: null })
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Calculate based on lead data from the database
      const mockResult: ScoreResult = {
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
      }
      
      setStatus({ isScoring: false, score: mockResult, error: null })
    } catch (error) {
      setStatus({ isScoring: false, score: null, error: 'Scoring failed. Please try again.' })
    }
  }, [leadId])

  const recalculateScore = useCallback(async () => {
    setStatus({ isScoring: true, score: null, error: null })
    await calculateScore()
  }, [leadId])

  return {
    status,
    calculateScore,
    recalculateScore,
    isScoring: status.isScoring,
    score: status.score,
    error: status.error,
  }
}

interface Lead {
  id: number
  name: string
  email: string | null
  company: string | null
  message: string
  status: 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'
  priority: 'Low' | 'Medium' | 'High'
  category: 'Sales' | 'Technical Support' | 'Billing' | 'Partnership' | 'General'
  intent: 'Low' | 'Medium' | 'High'
  budget: number | null
  created_at: string
}

// Calculate priority from score
const getPriorityFromScore = (score: number): 'Low' | 'Medium' | 'High' => {
  if (score >= 70) return 'High'
  if (score >= 40) return 'Medium'
  return 'Low'
}

// Get breakdown color
const getBreakdownColor = (value: number): string => {
  if (value >= 20) return 'bg-emerald-100 text-emerald-800'
  if (value >= 10) return 'bg-slate-200 text-slate-600'
  return 'bg-slate-100 text-slate-700'
}

export const ScoringPage: React.FC = () => {
  const { leadId } = useParams<{ leadId: string }>()
  const { status, calculateScore, isScoring, score, error } = useScoring({ leadId: parseInt(leadId || '0') })

  return (
    <div className="pace">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-slate-900 mb-6">
          Lead Scoring{' '}
          {parseInt(leadId || '0') > 0 ? '(Lead ' + leadId + ')' : ''}
        </h2>

        {isScoring && (
          <div className="p-6 bg-slate-50 rounded-xl animate-bounce">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-emerald-500" />
              <span className="ml-4 text-slate-600">Calculating score...</span>
            </div>
          </div>
        )}

        {!isScoring && score && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Overall Score */}
            <div>
              <h3 className="font-medium text-slate-600 mb-4">Overall Score</h3>
              <div className="flex items-baseline gap-2">
                <TrendingUp className="text-emerald-500 text-4xl" />
                <span className="text-5xl font-bold text-slate-900">{score.score}</span>
                <p className="text-slate-500">/ 100</p>
              </div>
              <p className="text-sm text-slate-500 mt-1">Priority: <span className={`font-medium ${score.priority === 'High' ? 'text-emerald-600' : score.priority === 'Medium' ? 'text-slate-500' : 'text-red-500'}`}>{score.priority}</span></p>
            </div>

            {/* Breakdown */}
            <div>
              <h3 className="font-medium text-slate-600 mb-4">Factor Breakdown</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-500">Budget Suitability</p>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 mt-1">
                    <div
                      className={`h-full rounded-full ${getBreakdownColor(score.budget_suitability)}`}
                      style={{ width: `${score.budget_suitability}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">${score.budget_suitability}%</span>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Requirement Clarity</p>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 mt-1">
                    <div
                      className={`h-full rounded-full ${getBreakdownColor(score.requirement_clarity)}`}
                      style={{ width: `${score.requirement_clarity}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{score.requirement_clarity}%</span>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Purchase Intent</p>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 mt-1">
                    <div
                      className={`h-full rounded-full ${getBreakdownColor(score.purchase_intent)}`}
                      style={{ width: `${score.purchase_intent}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{score.purchase_intent}%</span>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Urgency</p>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 mt-1">
                    <div
                      className={`h-full rounded-full ${getBreakdownColor(score.urgency)}`}
                      style={{ width: `${score.urgency}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{score.urgency}%</span>
                </div>
              </div>
            </div>

            {/* Explanation */}
            <div>
              <h3 className="font-medium text-slate-600 mb-4">Explanation</h3>
              <div className="space-y-2 text-slate-600">
                {score.explanation.map((exp, i) => (
                  <Key
                    key={i}
                  >
                    <span className="font-medium">Factor {i + 1}:</span> {exp}
                  </Key>
                ))}
              </div>
            </div>
          </div>
        )}

        {!isScoring && (!score || parseInt(leadId || '0') === 0) && (
          <div className="p-8 text-center">
            <h3 className="text-slate-500 mb-4">No score found</h3>
            <p className="text-slate-400">
              Calculate the lead score to get budget suitability, requirement clarity, purchase intent, and urgency scores.
            </p>
            <button
              onClick={calculateScore}
              className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-md hover:bg-emerald-700 transition-colors"
            >
              Calculate Score
            </button>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="p-6 bg-red-50 rounded-xl mb-6">
            <p className="text-red-700">{error}</p>
            <button
              onClick={recalculateScore}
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