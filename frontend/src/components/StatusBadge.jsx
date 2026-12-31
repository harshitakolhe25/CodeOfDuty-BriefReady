import { CheckCircle2, AlertTriangle, HelpCircle, Sparkles, ShieldCheck, AlertOctagon } from 'lucide-react';

export function ClassificationBadge({ status, size = 'sm' }) {
  const styles = {
    confirmed: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
      label: 'Confirmed',
    },
    unclear: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: AlertTriangle,
      label: 'Unclear',
    },
    missing: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: HelpCircle,
      label: 'Missing',
    },
  };

  const cfg = styles[status] || styles.unclear;
  const Icon = cfg.icon;
  const pad = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-semibold ${pad} ${cfg.classes}`}>
      <Icon className={size === 'xs' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      {cfg.label}
    </span>
  );
}

export function EvidenceTypeBadge({ evidenceType, verifiedInSource }) {
  if (evidenceType === 'direct_evidence' && verifiedInSource) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
        <ShieldCheck className="h-3 w-3" />
        Direct Evidence · Verified
      </span>
    );
  }
  if (evidenceType === 'missing_evidence') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
        <HelpCircle className="h-3 w-3" />
        Missing Evidence
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-accent-200 bg-accent-50 px-2 py-0.5 text-[10px] font-semibold text-accent-700">
      <Sparkles className="h-3 w-3" />
      AI Inference
    </span>
  );
}

export function PriorityBadge({ priority, score }) {
  const styles = {
    Critical: 'bg-rose-600 text-white border-rose-700',
    High: 'bg-amber-100 text-amber-900 border-amber-300',
    Medium: 'bg-brand-50 text-brand-800 border-brand-200',
    Low: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        styles[priority] || styles.Medium
      }`}
    >
      {priority === 'Critical' && <AlertOctagon className="h-3 w-3" />}
      <span>{priority}</span>
      {typeof score === 'number' && <span className="font-mono opacity-90">{score}/100</span>}
    </span>
  );
}

export function ProvenanceBadge({ source }) {
  const map = {
    client_confirmed: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: 'Client-Confirmed',
    },
    client_supplied: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: 'Client-Supplied',
    },
    ai_inferred: {
      classes: 'bg-accent-50 text-accent-700 border-accent-200',
      label: 'AI-Inferred',
    },
    ai_proposed: {
      classes: 'bg-accent-50 text-accent-700 border-accent-200',
      label: 'AI-Proposed',
    },
    needs_clarification: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
      label: 'Needs Clarification',
    },
  };
  const cfg = map[source] || map.ai_proposed;
  return (
    <span className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cfg.classes}`}>
      {cfg.label}
    </span>
  );
}
