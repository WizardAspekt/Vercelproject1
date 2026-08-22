'use client'

import type { DiagnosisData, ProblemDomain, UrgencyLevel } from './diagnosis-card'

interface ThankYouScreenProps {
  diagnosis: DiagnosisData
  domainCorrect: boolean
  urgencyCorrect: boolean
  correctedDomain?: ProblemDomain
  correctedUrgency?: UrgencyLevel
}

const DOMAIN_LABELS: Record<string, string> = {
  finance: 'Finance',
  marketing: 'Marketing',
  operations: 'Operations',
  legal: 'Legal',
  HR: 'HR',
  technology: 'Technology',
  strategy: 'Strategy',
  wellbeing: 'Mental Health & Wellbeing',
}

const URGENCY_LABELS: Record<string, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low / Exploratory',
}

export default function ThankYouScreen({
  diagnosis,
  domainCorrect,
  urgencyCorrect,
  correctedDomain,
  correctedUrgency,
}: ThankYouScreenProps) {
  const finalDomain = correctedDomain ?? diagnosis.domain
  const finalUrgency = correctedUrgency ?? diagnosis.urgency

  const bothCorrect = domainCorrect && urgencyCorrect
  const oneWrong = !domainCorrect || !urgencyCorrect
  const bothWrong = !domainCorrect && !urgencyCorrect

  const headline = bothCorrect
    ? 'Good, that tracks.'
    : oneWrong
      ? 'Thanks for the correction.'
      : 'Appreciate the feedback.'

  const body = bothCorrect
    ? "Glad the read was accurate. That's exactly the kind of signal this prototype is trying to test."
    : bothWrong
      ? "Two misses — that's really useful to know. The corrections help us understand where the AI is going wrong."
      : "One of those landed, one didn't — helpful to know which direction the error went."

  return (
    <div className="w-full max-w-xl mx-auto space-y-6 pb-12">
      <div className="bg-surface rounded-xl border border-border px-6 py-6 space-y-4">
        <h2 className="text-xl font-semibold text-foreground">{headline}</h2>
        <p className="text-[15px] text-muted-foreground leading-relaxed">{body}</p>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <ResultChip
            label="Problem area"
            value={DOMAIN_LABELS[finalDomain] ?? finalDomain}
            wasCorrect={domainCorrect}
          />
          <ResultChip
            label="Urgency"
            value={URGENCY_LABELS[finalUrgency] ?? finalUrgency}
            wasCorrect={urgencyCorrect}
          />
        </div>
      </div>

      <p className="text-sm text-muted-foreground text-center px-4 leading-relaxed">
        This was a research prototype — no data is saved, no one will follow up.
        <br />
        You can close this tab.
      </p>
    </div>
  )
}

function ResultChip({
  label,
  value,
  wasCorrect,
}: {
  label: string
  value: string
  wasCorrect: boolean
}) {
  return (
    <div className="bg-muted rounded-lg px-3 py-2.5 space-y-0.5">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="text-[15px] font-medium text-foreground">{value}</p>
      <p className={`text-xs ${wasCorrect ? 'text-confirm' : 'text-warn-foreground'}`}>
        {wasCorrect ? 'Correct' : 'Corrected by you'}
      </p>
    </div>
  )
}
