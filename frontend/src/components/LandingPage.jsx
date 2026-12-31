import {
  ArrowRight,
  Link2,
  GitFork,
  ListChecks,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  XCircle,
  ShieldCheck,
  Users,
  Code2,
  Briefcase,
  Sparkles,
  FileSearch,
  Layers,
  MessageSquareWarning,
  FileCheck2,
  PlayCircle,
} from 'lucide-react';
import Navbar from './Navbar.jsx';
import Logo from './Logo.jsx';
import InteractivePreview from './InteractivePreview.jsx';
import TutorialSection from './TutorialSection.jsx';
import { BEFORE_AFTER_EXAMPLE } from '../config/samples.js';
import { ClassificationBadge } from './StatusBadge.jsx';

export default function LandingPage({
  onOpenWorkspace,
  onTrySample,
  onOpenDrafts,
  draftCount = 0,
}) {
  const workflowSteps = [
    { icon: FileSearch, title: 'Paste the message', desc: 'Drop in an email, WhatsApp note, or pick a ready sample.' },
    { icon: Layers, title: 'Read & double-check', desc: 'Gemini extracts the points; our backend checks every quote word-for-word.' },
    { icon: GitFork, title: 'Spot chain reactions', desc: 'See which missing picks quietly ripple into backend, QA, and deadlines.' },
    { icon: MessageSquareWarning, title: 'Rank what to ask', desc: 'Four clear weights sort the must-ask questions from the nice-to-haves.' },
    { icon: FileCheck2, title: 'Ship the brief', desc: 'Edit inline, save locally, copy Markdown, or grab a clean PDF.' },
  ];

  const innovations = [
    {
      badge: '01 · Traceability',
      icon: Link2,
      title: 'Every point tied back to their exact words',
      desc: 'Click any item to highlight where it came from in the original message. If the client never mentioned it, we say “No supporting evidence found” instead of making up a quote.',
      points: [
        'Side-by-side click-to-highlight quote viewer',
        'Separates hard client facts from guesswork',
        'Server double-checks every quoted phrase',
      ],
      accent: 'text-brand-600 bg-brand-50 border-brand-200',
    },
    {
      badge: '02 · Impact Map',
      icon: GitFork,
      title: 'See what breaks if you guess wrong',
      desc: 'One missing choice rarely stays small. Click a gap — like payments or logins — to see every part of the build, security setup, and estimate it affects.',
      points: [
        'Interactive graph linking gaps to components',
        'Clearly marks confirmed facts vs likely impacts',
        'Tells your team what to pin down first',
      ],
      accent: 'text-accent-700 bg-accent-50 border-accent-200',
    },
    {
      badge: '03 · Smart Questions',
      icon: ListChecks,
      title: 'Ask the right questions first',
      desc: 'Nobody replies to a 30-question doc. We rank every question using Scope (30%), Dependencies (30%), Timing (20%), and Risk (20%) so you ask the blockers first.',
      points: [
        'Visible math computed on our backend',
        'Explains what happens if a question sits open',
        'Tick answers off as the client replies',
      ],
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
  ];

  const benefits = [
    {
      icon: Briefcase,
      title: 'Freelancers & Agencies',
      desc: 'Stop quoting fixed prices on fuzzy two-line briefs. Walk into discovery calls knowing every single gap ahead of time.',
    },
    {
      icon: Code2,
      title: 'Dev Leads',
      desc: 'Catch missing payments, auth, privacy, and hosting decisions before sprint one — not halfway through the build.',
    },
    {
      icon: Users,
      title: 'Product Builders',
      desc: 'Turn scattered stakeholder notes into a short, sharp list of questions and a brief everyone actually agrees on.',
    },
    {
      icon: ShieldCheck,
      title: 'No Fake Certainty',
      desc: 'We never stamp a made-up “94% confident” sticker on things. Client facts stay visually separate from our suggestions.',
    },
  ];

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-navy-900">
      <Navbar
        onOpenWorkspace={onOpenWorkspace}
        onTrySample={() => onTrySample('ecommerce-clothing')}
        onOpenDrafts={onOpenDrafts}
        draftCount={draftCount}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.08),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-navy-800 shadow-subtle">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Don&apos;t Assume. Analyse. Clarify. Build.
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              From Ambiguous Requests to Evidence-Backed Project Clarity.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Paste any messy client message. BriefReady shows what they actually said, calls out the fuzzy wording, spots what&apos;s missing, and ranks the questions to ask before sprint one.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button onClick={onOpenWorkspace} className="btn-primary w-full px-6 py-3 text-sm sm:w-auto">
                Try BriefReady
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onTrySample('northstar-outfitters')}
                className="btn-secondary w-full px-6 py-3 text-sm sm:w-auto"
              >
                <PlayCircle className="h-4 w-4 text-brand-600" />
                Try Northstar Sample
              </button>
              <a href="#tutorial" className="btn-ghost px-4 py-3 text-sm">
                See Walkthrough
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> No login needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-600" /> Quotes checked word-for-word
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-accent-600" /> Drafts saved in your browser
              </span>
            </div>
          </div>

          {/* Interactive Product Preview */}
          <div className="mx-auto mt-12 max-w-5xl">
            <InteractivePreview onTrySample={() => onTrySample('ecommerce-clothing')} />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">How It Works</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              From messy chat to a plan you can quote
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Five quick steps that keep every line linked back to what the client actually wrote.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {workflowSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="surface-card relative flex flex-col p-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-100 bg-brand-50 text-brand-600">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-300">0{idx + 1}</span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-navy-900">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* THREE INNOVATIONS */}
      <section id="innovations" className="border-b border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">Why We Built It This Way</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              Three things BriefReady actually nails
            </h2>
            <p className="mt-3 text-base text-slate-600">
              No fluff summaries. Every requirement shows where it came from and what depends on it.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {innovations.map((inv) => {
              const Icon = inv.icon;
              return (
                <article key={inv.title} className="surface-card-interactive flex flex-col p-6">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${inv.accent}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {inv.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold leading-snug text-navy-900">
                    {inv.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{inv.desc}</p>
                  <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                    {inv.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs font-medium text-navy-800">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* BEFORE VS AFTER */}
      <section id="before-after" className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">Before vs After</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              What a chatbot misses vs what we catch
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Before */}
            <div className="surface-card border-rose-200/70 p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200">
                  Without BriefReady
                </span>
                <span className="text-xs font-medium text-slate-400">Raw Request + Assumptions</span>
              </div>
              <blockquote className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm italic leading-relaxed text-slate-700">
                &ldquo;{BEFORE_AFTER_EXAMPLE.rawRequest}&rdquo;
              </blockquote>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                What usually goes wrong:
              </p>
              <ul className="mt-2.5 space-y-2.5">
                {BEFORE_AFTER_EXAMPLE.typicalAiMistake.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* After */}
            <div className="surface-card border-brand-200/90 bg-white p-6 ring-1 ring-brand-100">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                  With BriefReady
                </span>
                <span className="text-xs font-medium text-brand-700">Checked word-for-word</span>
              </div>
              <div className="mt-4 space-y-2.5">
                {BEFORE_AFTER_EXAMPLE.briefReadyOutput.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-navy-900">{item.label}</span>
                      <ClassificationBadge status={item.status} size="xs" />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{item.evidence}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => onTrySample('northstar-outfitters')}
                  className="btn-brand flex-1 text-xs"
                >
                  Run Northstar Sample Live
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onTrySample('telehealth-portal')}
                  className="btn-secondary flex-1 text-xs"
                >
                  Try Healthcare Sample
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DECISION MAP PREVIEW */}
      <section id="decision-map-preview" className="border-b border-slate-200/80 bg-navy-950 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-200">
                Decision Map
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                Know what&apos;s locked in before line one
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                The Decision Map lays out what the client confirmed, what&apos;s fuzzy, what&apos;s completely missing, and which open choices are holding up the build.
              </p>
              <button
                onClick={onOpenWorkspace}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition hover:bg-slate-100"
              >
                Open the Decision Map
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-navy-900/90 p-5 shadow-2xl sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Snapshot View
                    </div>
                    <div className="mt-0.5 font-display text-lg font-bold">
                      Before you write line one
                    </div>
                  </div>
                  <div className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-right">
                    <div className="font-mono text-sm font-bold text-amber-300">Readiness Score</div>
                    <div className="text-[10px] text-amber-200/80">Real formula, no guesswork</div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { icon: CheckCircle2, label: 'Confirmed', sub: 'Direct evidence', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-400/20' },
                    { icon: AlertTriangle, label: 'Unclear', sub: 'Needs criteria', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-400/20' },
                    { icon: HelpCircle, label: 'Missing', sub: 'Blocks build', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-400/20' },
                    { icon: GitFork, label: 'Human Review', sub: 'Flagged items', color: 'text-accent-200', bg: 'bg-accent-500/15 border-accent-400/25' },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <div key={card.label} className={`rounded-xl border p-3.5 ${card.bg}`}>
                        <Icon className={`h-4 w-4 ${card.color}`} />
                        <div className="mt-2.5 text-sm font-bold text-white">{card.label}</div>
                        <div className="text-[11px] text-slate-300">{card.sub}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-slate-300">
                  <span className="font-semibold text-white">No dummy charts: </span>
                  Every lane, counter, and blocker inside the workspace updates live from the message you actually submit.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-b border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">Who It&apos;s For</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              Built for people stuck translating messy ideas
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="rounded-xl border border-slate-200 bg-slate-50/50 p-5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-navy-900">{b.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TUTORIAL VIDEO / INTERACTIVE WALKTHROUGH */}
      <section id="tutorial" className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TutorialSection />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-navy-950 py-12 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <Logo variant="light" size="md" showTagline />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              Don&apos;t Assume. Analyse. Clarify. Build. Turn vague client messages into briefs your team can actually build from.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#how-it-works" className="hover:text-white">How It Works</a>
            <a href="#innovations" className="hover:text-white">Innovations</a>
            <a href="#before-after" className="hover:text-white">Before &amp; After</a>
            <a href="#tutorial" className="hover:text-white">Tutorial</a>
            <button onClick={onOpenWorkspace} className="text-brand-300 hover:text-white">
              Open Workspace →
            </button>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-white/10 px-4 pt-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          Made with React, Tailwind CSS, Express, Google Gemini &amp; Browser LocalStorage.
        </div>
      </footer>
    </div>
  );
}
