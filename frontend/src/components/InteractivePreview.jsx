import { useState } from 'react';
import { Link2, ShieldCheck, AlertTriangle, HelpCircle, MousePointerClick } from 'lucide-react';
import { ClassificationBadge } from './StatusBadge.jsx';

const PREVIEW_ITEMS = [
  {
    id: 'REQ-01',
    phrase: 'e-commerce website for my clothing business',
    classification: 'confirmed',
    title: 'Online clothing storefront',
    note: 'Pulled straight from the message — clear product type and industry.',
    evidenceLabel: 'Exact Match · Checked',
  },
  {
    id: 'REQ-02',
    phrase: 'modern',
    classification: 'unclear',
    title: 'Visual design direction',
    note: 'Everyone defines "modern" differently. Ask for 2–3 reference sites first.',
    evidenceLabel: 'Fuzzy Wording',
  },
  {
    id: 'REQ-03',
    phrase: 'simple design',
    classification: 'unclear',
    title: 'UX complexity boundary',
    note: 'Simple could mean 3 pages or 30. Lock down page count and checkout steps.',
    evidenceLabel: 'Fuzzy Wording',
  },
  {
    id: 'REQ-04',
    phrase: 'within two weeks',
    classification: 'unclear',
    title: 'Delivery timeline constraint',
    note: '14 days is tight when payments, catalog, and shipping aren’t even picked.',
    evidenceLabel: 'Deadline Risk',
  },
  {
    id: 'REQ-05',
    phrase: null,
    classification: 'missing',
    title: 'Payment gateway & checkout flow',
    note: 'Not mentioned at all. Blocks checkout backend, security, and QA estimates.',
    evidenceLabel: 'No supporting evidence found.',
  },
];

export default function InteractivePreview({ onTrySample }) {
  const [selectedId, setSelectedId] = useState('REQ-02');
  const activeItem = PREVIEW_ITEMS.find((item) => item.id === selectedId) || PREVIEW_ITEMS[0];

  const renderPhrase = (phrase, reqId, status) => {
    const isActive = selectedId === reqId;
    const base =
      status === 'confirmed'
        ? 'bg-emerald-100/90 text-emerald-950 border-b-2 border-emerald-500'
        : 'bg-amber-100/90 text-amber-950 border-b-2 border-amber-500';
    return (
      <span
        role="button"
        tabIndex={0}
        onClick={() => setSelectedId(reqId)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedId(reqId);
          }
        }}
        className={`inline cursor-pointer rounded px-1 py-0.5 transition-all ${base} ${
          isActive ? 'ring-2 ring-brand-600 ring-offset-1 font-semibold' : 'opacity-85 hover:opacity-100'
        }`}
      >
        {phrase}
      </span>
    );
  };

  return (
    <div className="surface-card overflow-hidden border-slate-200 shadow-elevated">
      {/* Mock window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </div>
          <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Link2 className="h-3.5 w-3.5 text-brand-600" />
            Try clicking any line
          </span>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Quick demo · Run live in workspace
        </span>
      </div>

      {/* Two-panel interactive demo */}
      <div className="grid divide-y divide-slate-200 md:grid-cols-12 md:divide-x md:divide-y-0">
        {/* Left: Original Request */}
        <div className="bg-white p-5 md:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Original Client Request
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-brand-600 font-medium">
              <MousePointerClick className="h-3 w-3" />
              Click phrases
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-[15px] leading-8 text-navy-900">
            &ldquo;Build a {renderPhrase('modern', 'REQ-02', 'unclear')}{' '}
            {renderPhrase('e-commerce website for my clothing business', 'REQ-01', 'confirmed')}. It
            should have a {renderPhrase('simple design', 'REQ-03', 'unclear')} and be completed{' '}
            {renderPhrase('within two weeks', 'REQ-04', 'unclear')}.&rdquo;
          </div>

          {/* Active item explanation callout */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 shadow-subtle">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-slate-500">{activeItem.id}</span>
              <ClassificationBadge status={activeItem.classification} size="xs" />
            </div>
            <p className="mt-1.5 text-sm font-semibold text-navy-900">{activeItem.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{activeItem.note}</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium">
              {activeItem.classification === 'confirmed' ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              ) : activeItem.classification === 'unclear' ? (
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              ) : (
                <HelpCircle className="h-3.5 w-3.5 text-rose-600" />
              )}
              <span className="text-slate-600">{activeItem.evidenceLabel}</span>
            </div>
          </div>
        </div>

        {/* Right: Extracted Requirements */}
        <div className="bg-slate-50/40 p-4 md:col-span-7">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Extracted Requirements (5)
            </span>
            <button
              type="button"
              onClick={onTrySample}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Run this for real →
            </button>
          </div>
          <div className="space-y-2">
            {PREVIEW_ITEMS.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-all ${
                    active
                      ? 'border-brand-500 bg-white shadow-sm ring-1 ring-brand-500/30'
                      : 'border-slate-200/80 bg-white/80 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 whitespace-nowrap font-mono text-[11px] font-semibold text-slate-400">
                        {item.id}
                      </span>
                      <span className="truncate text-sm font-semibold text-navy-900">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {item.phrase ? `“${item.phrase}”` : 'No supporting evidence found.'}
                    </p>
                  </div>
                  <div className="shrink-0 pt-0.5">
                    <ClassificationBadge status={item.classification} size="xs" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
