'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ProblemDomain =
  | 'finance'
  | 'marketing'
  | 'operations'
  | 'legal'
  | 'HR'
  | 'technology'
  | 'strategy'
  | 'wellbeing'

export type UrgencyLevel = 'critical' | 'high' | 'medium' | 'low'

export interface DiagnosisData {
  domain: ProblemDomain
  urgency: UrgencyLevel
  domainReason: string
  urgencyReason: string
  summary: string
}

interface DiagnosisCardProps {
  diagnosis: DiagnosisData
  onConfirmed: (
    domainCorrect: boolean,
    urgencyCorrect: boolean,
    correctedDomain?: ProblemDomain,
    correctedUrgency?: UrgencyLevel,
  ) => void
}

const DOMAIN_OPTIONS: ProblemDomain[] = [
  'finance',
  'marketing',
  'operations',
  'legal',
  'HR',
  'technology',
  'strategy',
  'wellbeing',
]

const URGENCY_OPTIONS: UrgencyLevel[] = ['critical', 'high', 'medium', 'low']

const URGENCY_META: Record<
  UrgencyLevel,
  { label: string; color: string; dot: string }
> = {
  critical: {
    label: 'Critical',
    color: 'text-red-600',
    dot: 'bg-red-500',
  },
  high: {
    label: 'High',
    color: 'text-orange-600',
    dot: 'bg-orange-400',
  },
  medium: {
    label: 'Medium',
    color: 'text-yellow-600',
    dot: 'bg-yellow-400',
  },
  low: {
    label: 'Low / Exploratory',
    color: 'text-muted-foreground',
    dot: 'bg-border',
  },
}

const DOMAIN_META: Record<ProblemDomain, { label: string; description: string }> = {
  finance: { label: 'Finance', description: 'Cash flow, revenue, expenses' },
  marketing: { label: 'Marketing', description: 'Customers, sales, brand' },
  operations: { label: 'Operations', description: 'Processes, workflow, fulfillment' },
  legal: { label: 'Legal', description: 'Contracts, compliance, disputes' },
  HR: { label: 'HR', description: 'Hiring, staffing, team' },
  technology: { label: 'Technology', description: 'Systems, tools, software' },
  strategy: { label: 'Strategy', description: 'Direction, growth, competition' },
  wellbeing: {
    label: 'Mental Health & Wellbeing',
    description: 'Stress, burnout, work-life balance',
  },
}

type FeedbackState = 'pending' | 'correct' | 'wrong'

export default function DiagnosisCard({ diagnosis, onConfirmed }: DiagnosisCardProps) {
  const [domainFeedback, setDomainFeedback] = useState<FeedbackState>('pending')
  const [urgencyFeedback, setUrgencyFeedback] = useState<FeedbackState>('pending')
  const [correctedDomain, setCorrectedDomain] = useState<ProblemDomain>(diagnosis.domain)
  const [correctedUrgency, setCorrectedUrgency] = useState<UrgencyLevel>(diagnosis.urgency)
  const [submitted, setSubmitted] = useState(false)

  const urgencyMeta = URGENCY_META[diagnosis.urgency]
  const domainMeta = DOMAIN_META[diagnosis.domain]

  const bothAnswered =
    domainFeedback !== 'pending' && urgencyFeedback !== 'pending'

  const handleSubmit = () => {
    if (!bothAnswered || submitted) return
    setSubmitted(true)
    onConfirmed(
      domainFeedback === 'correct',
      urgencyFeedback === 'correct',
      domainFeedback === 'wrong' ? correctedDomain : undefined,
      urgencyFeedback === 'wrong' ? correctedUrgency : undefined,
    )
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-5">
      {/* Summary block */}
      <div className="bg-surface rounded-xl border border-border px-5 py-4 leading-relaxed text-foreground text-[15px]">
        {diagnosis.summary}
      </div>

      {/* Domain card */}
      <FieldCard
        label="Problem area"
        value={domainMeta.label}
        subtext={diagnosis.domainReason}
        feedback={domainFeedback}
        onCorrect={() => setDomainFeedback('correct')}
        onWrong={() => setDomainFeedback('wrong')}
      >
        {domainFeedback === 'wrong' && (
          <CorrectionSelect
            label="What area is it actually?"
            value={correctedDomain}
            onChange={(v) => setCorrectedDomain(v as ProblemDomain)}
            options={DOMAIN_OPTIONS.map((d) => ({
              value: d,
              label: DOMAIN_META[d].label,
              description: DOMAIN_META[d].description,
            }))}
          />
        )}
      </FieldCard>

      {/* Urgency card */}
      <FieldCard
        label="How urgent it seems"
        value={urgencyMeta.label}
        subtext={diagnosis.urgencyReason}
        feedback={urgencyFeedback}
        onCorrect={() => setUrgencyFeedback('correct')}
        onWrong={() => setUrgencyFeedback('wrong')}
        valueClassName={urgencyMeta.color}
        dotClassName={urgencyMeta.dot}
      >
        {urgencyFeedback === 'wrong' && (
          <CorrectionSelect
            label="What urgency feels right?"
            value={correctedUrgency}
            onChange={(v) => setCorrectedUrgency(v as UrgencyLevel)}
            options={URGENCY_OPTIONS.map((u) => ({
              value: u,
              label: URGENCY_META[u].label,
            }))}
          />
        )}
      </FieldCard>

      {/* Submit */}
      {bothAnswered && !submitted && (
        <button
          onClick={handleSubmit}
          className="w-full bg-accent text-accent-foreground rounded-xl py-3 text-[15px] font-medium transition-opacity hover:opacity-90 active:opacity-80"
        >
          Submit
        </button>
      )}
    </div>
  )
}

/* ---------- Sub-components ---------- */

interface FieldCardProps {
  label: string
  value: string
  subtext: string
  feedback: FeedbackState
  onCorrect: () => void
  onWrong: () => void
  valueClassName?: string
  dotClassName?: string
  children?: React.ReactNode
}

function FieldCard({
  label,
  value,
  subtext,
  feedback,
  onCorrect,
  onWrong,
  valueClassName,
  dotClassName,
  children,
}: FieldCardProps) {
  return (
    <div className="bg-surface rounded-xl border border-border px-5 py-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
            {label}
          </p>
          <div className="flex items-center gap-2">
            {dotClassName && (
              <span className={cn('inline-block w-2.5 h-2.5 rounded-full shrink-0', dotClassName)} />
            )}
            <span
              className={cn(
                'text-[17px] font-semibold',
                valueClassName ?? 'text-foreground',
              )}
            >
              {value}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            {subtext}
          </p>
        </div>
      </div>

      {/* Feedback controls */}
      {feedback === 'pending' && (
        <div className="flex items-center gap-2 pt-1 border-t border-border">
          <span className="text-sm text-muted-foreground flex-1">
            Is this right?
          </span>
          <button
            onClick={onCorrect}
            className="flex items-center gap-1.5 text-sm text-confirm font-medium px-3 py-1.5 rounded-lg hover:bg-confirm/10 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            Yes
          </button>
          <button
            onClick={onWrong}
            className="flex items-center gap-1.5 text-sm text-warn-foreground font-medium px-3 py-1.5 rounded-lg hover:bg-warn/20 transition-colors"
          >
            <XCircle className="w-4 h-4" />
            No
          </button>
        </div>
      )}

      {feedback === 'correct' && (
        <div className="flex items-center gap-2 pt-1 border-t border-border text-confirm text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Got it, thanks.</span>
        </div>
      )}

      {feedback === 'wrong' && (
        <div className="pt-1 border-t border-border space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <XCircle className="w-4 h-4 shrink-0 text-warn-foreground" />
            <span>No problem — what would you say instead?</span>
          </div>
          {children}
        </div>
      )}
    </div>
  )
}

interface CorrectionSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string; description?: string }[]
}

function CorrectionSelect({ label, value, onChange, options }: CorrectionSelectProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-muted-foreground">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none bg-muted border border-border rounded-lg px-3 py-2.5 text-[15px] text-foreground pr-8 focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
              {opt.description ? ` — ${opt.description}` : ''}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  )
}
