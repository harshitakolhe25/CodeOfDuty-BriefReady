import { useEffect, useMemo, useState } from 'react';
import {
  GitFork,
  AlertOctagon,
  ShieldAlert,
  ArrowRight,
  HelpCircle,
  AlertTriangle,
  Info,
  Layers,
} from 'lucide-react';

const AREA_COLORS = {
  architecture: 'bg-navy-900 text-white',
  backend: 'bg-brand-100 text-brand-800',
  frontend: 'bg-sky-100 text-sky-800',
  security: 'bg-rose-100 text-rose-800',
  integrations: 'bg-accent-100 text-accent-800',
  data: 'bg-emerald-100 text-emerald-800',
  testing: 'bg-amber-100 text-amber-800',
  timeline: 'bg-orange-100 text-orange-800',
  design: 'bg-pink-100 text-pink-800',
  operations: 'bg-slate-200 text-slate-800',
};

const IMPACT_BADGE = {
  critical: 'bg-rose-600 text-white border-rose-700',
  high: 'bg-amber-100 text-amber-900 border-amber-300',
  medium: 'bg-brand-50 text-brand-800 border-brand-200',
  low: 'bg-slate-100 text-slate-700 border-slate-200',
};

/**
 * Interactive SVG-connected Dependency Graph showing unresolved decisions (left)
 * linked via curved Bezier paths to affected engineering components (right).
 */
function DependencyGraphCanvas({ graph, selectedDepId, onSelectDep }) {
  const decisionNodes = graph?.decisionNodes || [];
  const componentNodes = (graph?.componentNodes || []).slice(0, 12);
  const edges = graph?.edges || [];

  const leftCount = decisionNodes.length;
  const rightCount = componentNodes.length;
  const rowHeight = 56;
  const svgHeight = Math.max(260, Math.max(leftCount, rightCount) * rowHeight + 48);
  const svgWidth = 820;

  const leftX = 240;
  const rightX = 560;

  const decisionPos = useMemo(() => {
    const map = {};
    const step = (svgHeight - 48) / Math.max(leftCount, 1);
    decisionNodes.forEach((n, idx) => {
      map[n.id] = { x: leftX, y: 24 + step * idx + step / 2 };
    });
    return map;
  }, [decisionNodes, svgHeight, leftCount]);

  const compPos = useMemo(() => {
    const map = {};
    const step = (svgHeight - 48) / Math.max(rightCount, 1);
    componentNodes.forEach((n, idx) => {
      map[n.id] = { x: rightX, y: 24 + step * idx + step / 2 };
    });
    return map;
  }, [componentNodes, svgHeight, rightCount]);

  const activeEdgeTargets = useMemo(() => {
    const set = new Set();
    edges.forEach((e) => {
      if (e.from === selectedDepId) set.add(e.to);
    });
    return set;
  }, [edges, selectedDepId]);

  if (!leftCount || !rightCount) {
    return null;
  }

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Interactive Dependency Graph
          </span>
          <p className="text-[11px] text-slate-500">
            Select any unresolved decision on the left to isolate its downstream blast radius.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Missing Decision
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Unclear Decision
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-brand-600" /> Potential Impact Link
          </span>
        </div>
      </div>

      <div className="overflow-x-auto bg-white p-4">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-auto w-full min-w-[660px]"
          role="img"
          aria-label="Requirement dependency graph linking unresolved decisions to affected components"
        >
          {/* Curved Bezier dependency edges */}
          {edges.map((edge, idx) => {
            const p1 = decisionPos[edge.from];
            const p2 = compPos[edge.to];
            if (!p1 || !p2) return null;
            const isHighlighted = !selectedDepId || edge.from === selectedDepId;
            const isActive = edge.from === selectedDepId;
            const cpX = (p1.x + p2.x) / 2;
            const path = `M ${p1.x} ${p1.y} C ${cpX} ${p1.y}, ${cpX} ${p2.y}, ${p2.x} ${p2.y}`;
            return (
              <path
                key={`${edge.from}-${edge.to}-${idx}`}
                d={path}
                fill="none"
                stroke={isActive ? '#2563EB' : edge.severity === 'high' ? '#FB7185' : '#CBD5E1'}
                strokeWidth={isActive ? 2.6 : 1.4}
                strokeDasharray={edge.factBasis === 'potential_impact' && isActive ? '5 3' : undefined}
                opacity={isHighlighted ? (isActive ? 0.95 : 0.45) : 0.12}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Left column: Decision Nodes */}
          {decisionNodes.map((node) => {
            const pos = decisionPos[node.id];
            const isSelected = node.id === selectedDepId;
            const isMissing = node.status === 'missing';
            const fill = isSelected ? '#0B132B' : isMissing ? '#FFF1F2' : '#FFFBEB';
            const stroke = isSelected ? '#2563EB' : isMissing ? '#FDA4AF' : '#FCD34D';
            const textFill = isSelected ? '#FFFFFF' : '#0B132B';
            const subFill = isSelected ? '#93C5FD' : isMissing ? '#BE123C' : '#B45309';

            return (
              <g
                key={node.id}
                onClick={() => onSelectDep(node.id)}
                className="cursor-pointer"
              >
                <rect
                  x={12}
                  y={pos.y - 22}
                  width={leftX - 12}
                  height={44}
                  rx={10}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected ? 2.2 : 1.2}
                />
                <circle
                  cx={28}
                  cy={pos.y}
                  r={5}
                  fill={isMissing ? '#E11D48' : '#D97706'}
                />
                <text
                  x={42}
                  y={pos.y - 4}
                  fontSize={11.5}
                  fontWeight={700}
                  fill={textFill}
                  fontFamily="Inter, sans-serif"
                >
                  {node.label.length > 26 ? `${node.label.slice(0, 25)}…` : node.label}
                </text>
                <text
                  x={42}
                  y={pos.y + 11}
                  fontSize={9.5}
                  fontWeight={600}
                  fill={subFill}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.id} · {node.componentCount} impact(s)
                </text>
              </g>
            );
          })}

          {/* Right column: Affected Component Nodes */}
          {componentNodes.map((node) => {
            const pos = compPos[node.id];
            const isConnected = activeEdgeTargets.has(node.id);
            const dimmed = selectedDepId && !isConnected;
            return (
              <g key={node.id} opacity={dimmed ? 0.35 : 1} className="transition-opacity duration-200">
                <rect
                  x={rightX}
                  y={pos.y - 19}
                  width={svgWidth - rightX - 14}
                  height={38}
                  rx={8}
                  fill={isConnected ? '#EFF6FF' : '#F8FAFC'}
                  stroke={isConnected ? '#2563EB' : '#CBD5E1'}
                  strokeWidth={isConnected ? 1.8 : 1}
                />
                <text
                  x={rightX + 12}
                  y={pos.y - 2}
                  fontSize={11}
                  fontWeight={600}
                  fill="#0B132B"
                  fontFamily="Inter, sans-serif"
                >
                  {node.label.length > 30 ? `${node.label.slice(0, 29)}…` : node.label}
                </text>
                <text
                  x={rightX + 12}
                  y={pos.y + 11}
                  fontSize={9.2}
                  fill="#64748B"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.area.toUpperCase()} · {node.dependencyCount} link(s)
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default function DependencyView({ analysis, initialDepId = null, onJumpToReq }) {
  const dependencies = analysis?.dependencies || [];
  const graph = analysis?.dependencyGraph || null;
  const [selectedDepId, setSelectedDepId] = useState(initialDepId || dependencies[0]?.id || null);

  useEffect(() => {
    if (initialDepId) setSelectedDepId(initialDepId);
  }, [initialDepId]);

  const activeDep = dependencies.find((d) => d.id === selectedDepId) || dependencies[0] || null;

  if (dependencies.length === 0) {
    return (
      <div className="surface-card p-10 text-center">
        <Layers className="mx-auto h-8 w-8 text-slate-300" />
        <h3 className="mt-3 font-display text-base font-bold text-navy-900">
          No Major Dependency Chains Flagged
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          All major decisions appear sufficiently defined, or no unresolved dependencies were detected for this request.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="flex items-center gap-2">
            <GitFork className="h-4 w-4 text-brand-600" />
            <h2 className="font-display text-base font-bold text-navy-900">
              Dependencies &amp; Ripple Effects
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            See how one missing pick affects code, security, testing, and timelines. Dashed lines show likely knock-on impacts waiting for confirmation.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900">
          {dependencies.length} decision chain(s) · {graph?.componentNodes?.length ?? 0} affected components
        </div>
      </div>

      {/* Interactive Node-Edge Graph */}
      <DependencyGraphCanvas
        graph={graph}
        selectedDepId={activeDep?.id || null}
        onSelectDep={setSelectedDepId}
      />

      {/* Connected Dependency Cards Explorer */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Selector List */}
        <div className="space-y-2.5 lg:col-span-4">
          <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Unresolved Decisions ({dependencies.length})
          </div>
          {dependencies.map((dep) => {
            const active = activeDep?.id === dep.id;
            return (
              <button
                key={dep.id}
                type="button"
                onClick={() => setSelectedDepId(dep.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-brand-500 bg-white shadow-card ring-1 ring-brand-500/30'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase">
                    {dep.decisionStatus === 'missing' ? (
                      <HelpCircle className="h-3.5 w-3.5 text-rose-600" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    )}
                    <span className="font-mono text-slate-500">{dep.id}</span>
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                      IMPACT_BADGE[dep.impactLevel] || IMPACT_BADGE.medium
                    }`}
                  >
                    {dep.impactLevel}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-navy-900">{dep.decisionTitle}</div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{dep.dependentComponents.length} dependent component(s)</span>
                  {dep.blocksProgress && (
                    <span className="font-semibold text-rose-600">Blocks progress</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Dependency Detail */}
        {activeDep && (
          <div className="lg:col-span-8">
            <div className="surface-card overflow-hidden">
              <div className="border-b border-slate-200 bg-navy-950 p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-xs font-bold">
                      {activeDep.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        activeDep.decisionStatus === 'missing'
                          ? 'bg-rose-500/25 text-rose-200 border border-rose-400/30'
                          : 'bg-amber-500/25 text-amber-200 border border-amber-400/30'
                      }`}
                    >
                      {activeDep.decisionStatus} decision
                    </span>
                    {activeDep.blocksProgress && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        <AlertOctagon className="h-3 w-3" /> Blocks Progress
                      </span>
                    )}
                  </div>
                  {activeDep.sourceDecisionId && onJumpToReq && (
                    <button
                      type="button"
                      onClick={() => onJumpToReq(activeDep.sourceDecisionId)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-brand-200 hover:bg-white/20"
                    >
                      Trace {activeDep.sourceDecisionId}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <h3 className="mt-2.5 font-display text-xl font-bold">{activeDep.decisionTitle}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{activeDep.rationale}</p>
              </div>

              <div className="space-y-4 p-5">
                {/* Clarify First Callout */}
                <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    What to Clarify First
                  </div>
                  <p className="mt-1 text-sm font-semibold text-navy-900">{activeDep.clarifyFirst}</p>
                </div>

                {/* Confirmed Fact vs Potential Impact Notice */}
                <div className="flex items-start gap-2.5 rounded-lg border border-accent-200 bg-accent-50/60 px-3.5 py-2.5 text-xs text-accent-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-700" />
                  <div>
                    <strong>Confirmed Fact vs. Potential Impact: </strong>
                    {activeDep.factVsPotentialNote}
                  </div>
                </div>

                {/* Downstream Component Cards */}
                <div>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Dependent Project Components ({activeDep.dependentComponents.length})
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeDep.dependentComponents.map((comp, idx) => (
                      <div
                        key={`${comp.component}-${idx}`}
                        className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                              AREA_COLORS[comp.area] || AREA_COLORS.architecture
                            }`}
                          >
                            {comp.area}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              comp.factBasis === 'confirmed_fact'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-accent-100 text-accent-800'
                            }`}
                          >
                            {comp.factBasis === 'confirmed_fact' ? 'Confirmed Fact' : 'Potential Impact'}
                          </span>
                        </div>

                        <h5 className="mt-2 font-display text-sm font-bold text-navy-900">
                          {comp.component}
                        </h5>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          <strong className="text-slate-800">Why affected:</strong> {comp.whyAffected}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          <strong className="text-slate-800">Impact:</strong> {comp.potentialImpact}
                        </p>

                        <div className="mt-auto flex items-center gap-1.5 border-t border-slate-200/70 pt-2.5 mt-3 text-[11px] font-medium text-amber-800">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>{comp.estimateRisk || 'Estimate may vary until clarified.'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
