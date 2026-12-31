import { jsPDF } from 'jspdf';

const SOURCE_LABELS = {
  client_confirmed: 'Client-Confirmed',
  client_supplied: 'Client-Supplied',
  ai_inferred: 'AI-Inferred',
  ai_proposed: 'AI-Proposed — Pending Approval',
  needs_clarification: 'Needs Clarification',
};

const PALETTE = {
  navy: [11, 19, 43],
  navySoft: [25, 38, 74],
  blue: [37, 99, 235],
  blueLight: [239, 246, 255],
  blueBorder: [191, 219, 254],
  violet: [109, 40, 217],
  violetLight: [245, 243, 255],
  violetBorder: [221, 214, 254],
  emerald: [5, 120, 87],
  emeraldLight: [236, 253, 245],
  emeraldBorder: [167, 243, 208],
  amber: [180, 83, 9],
  amberLight: [255, 251, 235],
  amberBorder: [253, 230, 138],
  rose: [190, 18, 60],
  roseLight: [255, 241, 242],
  roseBorder: [254, 205, 211],
  slate900: [15, 23, 42],
  slate700: [51, 65, 85],
  slate500: [100, 116, 139],
  slate400: [148, 163, 184],
  slate200: [226, 232, 240],
  slate100: [241, 245, 249],
  slate50: [248, 250, 252],
  white: [255, 255, 255],
};

/**
 * Sanitizes Unicode punctuation that standard jsPDF Helvetica renders incorrectly.
 */
function pdfSafe(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2013/g, '-')
    .replace(/\u2212/g, '-')
    .replace(/\u00D7/g, 'x')
    .replace(/\u2192/g, '->')
    .replace(/\u2022/g, '|')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
}

function getStatusColors(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'confirmed' || s === 'client_confirmed' || s === 'client_supplied' || s === 'resolved') {
    return { fg: PALETTE.emerald, bg: PALETTE.emeraldLight, border: PALETTE.emeraldBorder, label: 'CONFIRMED' };
  }
  if (s === 'unclear' || s === 'needs_clarification' || s === 'high' || s === 'medium') {
    return { fg: PALETTE.amber, bg: PALETTE.amberLight, border: PALETTE.amberBorder, label: 'UNCLEAR' };
  }
  if (s === 'missing' || s === 'critical') {
    return { fg: PALETTE.rose, bg: PALETTE.roseLight, border: PALETTE.roseBorder, label: 'MISSING' };
  }
  return { fg: PALETTE.violet, bg: PALETTE.violetLight, border: PALETTE.violetBorder, label: 'AI-PROPOSED' };
}

/**
 * Generates a clean, readable Markdown version of the final BriefReady project brief.
 */
export function buildBriefMarkdown(analysis) {
  const brief = analysis?.brief || {};
  const dm = analysis?.decisionMap || {};
  const counts = dm.counts || {};
  const bd = dm.readiness?.breakdown || null;
  const lines = [];

  lines.push(`# ${brief.projectTitle || analysis?.projectTitle || 'Project Brief'}`);
  lines.push(`> **BriefReady** — Don't Assume. Analyse. Clarify. Build.`);
  lines.push(
    `> Domain: ${brief.domain || analysis?.domain || 'General Software'} | Readiness: ${dm.readiness?.index ?? '-'}/100 (${dm.readiness?.label || 'Draft'})`
  );
  lines.push('');

  lines.push(`## Specification Summary`);
  lines.push(
    `- Confirmed: **${counts.confirmedCount ?? 0}** | Unclear: **${counts.unclearCount ?? 0}** | Missing: **${counts.missingCount ?? 0}** | Critical Questions: **${counts.criticalClarificationCount ?? 0}** | Human Review: **${counts.humanReviewCount ?? 0}**`
  );
  if (bd) {
    lines.push(
      `- Readiness Breakdown (completeness, not success probability): Confirmed +${bd.confirmedPoints}/${bd.confirmedMax}, Unclear +${bd.unclearPoints}/${bd.unclearMax}, Evidence +${bd.evidencePoints}/${bd.evidenceMax}, Penalties -${bd.totalPenalty} = **${bd.finalScore}/100**`
    );
  }
  lines.push('');

  lines.push(`## Project Overview`);
  lines.push(brief.overview || '-');
  lines.push('');

  lines.push(`## Business Objective (${SOURCE_LABELS[brief.businessObjectiveSource] || 'AI-Inferred'})`);
  lines.push(brief.businessObjective || '-');
  lines.push('');

  lines.push(`## Original Client Request`);
  lines.push(`> ${(analysis?.originalRequest || '').replace(/\n/g, '\n> ')}`);
  lines.push('');

  if (analysis?.requirements?.length) {
    lines.push(`## Requirement Analysis`);
    analysis.requirements.forEach((req) => {
      const evidence = req.verifiedInSource && req.sourcePhrase
        ? `Evidence: "${req.sourcePhrase}"`
        : 'No supporting evidence found.';
      lines.push(`- **${req.id} [${req.classification.toUpperCase()}] ${req.title}:** ${req.description} (${evidence})`);
    });
    lines.push('');
  }

  if (brief.functionalRequirements?.length) {
    lines.push(`## Functional Requirements`);
    brief.functionalRequirements.forEach((item) => {
      lines.push(`- [${SOURCE_LABELS[item.source] || 'AI-Proposed — Pending Approval'}] ${item.text}`);
    });
    lines.push('');
  }

  if (brief.nonFunctionalRequirements?.length) {
    lines.push(`## Non-Functional Requirements`);
    brief.nonFunctionalRequirements.forEach((item) => {
      lines.push(`- [${SOURCE_LABELS[item.source] || 'AI-Proposed — Pending Approval'}] ${item.text}`);
    });
    lines.push('');
  }

  if (brief.constraints?.length) {
    lines.push(`## Project Constraints`);
    brief.constraints.forEach((c) => lines.push(`- ${c}`));
    lines.push('');
  }

  lines.push(`## Timeline`);
  lines.push(`- **Stated Timeline:** ${brief.statedTimeline || 'Not specified by client'}`);
  lines.push(`- **Feasibility Observation (AI Assessment):** ${brief.timelineAssessment || '-'}`);
  lines.push('');

  if (analysis?.dependencies?.length) {
    lines.push(`## Dependencies, Potential Impacts & Risks`);
    analysis.dependencies.forEach((d) => {
      lines.push(`- **${d.id} (${d.sourceDecisionId || 'N/A'}) ${d.decisionTitle}** [${d.impactLevel.toUpperCase()}${d.blocksProgress ? ', BLOCKS PROGRESS' : ''}]`);
      lines.push(`  - Potentially affected: ${d.dependentComponents.map((c) => c.component).join(', ')}`);
      lines.push(`  - Clarify first: ${d.clarifyFirst}`);
    });
    lines.push('');
  }

  if (brief.risks?.length) {
    lines.push(`## Risks & Mitigations`);
    brief.risks.forEach((r) => {
      lines.push(`- **[${String(r.severity || 'medium').toUpperCase()}] ${r.title}:** ${r.description} _Mitigation: ${r.mitigation}_`);
    });
    lines.push('');
  }

  if (brief.deliverables?.length) {
    lines.push(`## Deliverables`);
    brief.deliverables.forEach((d) => {
      lines.push(`- [${SOURCE_LABELS[d.source] || 'AI-Proposed — Pending Approval'}] ${d.text}`);
    });
    lines.push('');
  }

  if (analysis?.clarificationQuestions?.length) {
    lines.push(`## Prioritized Client Questions`);
    analysis.clarificationQuestions.forEach((q) => {
      const state = q.resolved ? 'RESOLVED' : 'OPEN';
      lines.push(`- **${q.id} [${q.priority} · ${q.score}/100 · ${state}]** ${q.question}`);
      lines.push(`  - Why it matters: ${q.whyItMatters}`);
      if (q.suggestedOptions?.length) {
        lines.push(`  - Example options (not selected): ${q.suggestedOptions.join(', ')}`);
      }
    });
    lines.push('');
  }

  if (brief.acceptanceCriteria?.length) {
    lines.push(`## Acceptance Criteria`);
    brief.acceptanceCriteria.forEach((ac) => {
      lines.push(`- [${SOURCE_LABELS[ac.source] || 'AI-Proposed — Pending Approval'}] ${ac.text}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Generates an executive, consultancy-grade 6–7 page PDF project brief.
 * Default filename: BriefReady_Final_Project_Brief.pdf
 */
export function buildBriefPdfDocument(analysis) {
  const brief = analysis?.brief || {};
  const dm = analysis?.decisionMap || {};
  const counts = dm.counts || {};
  const readiness = dm.readiness || { index: 0, label: 'Draft', breakdown: null, formulaDescription: '' };
  const requirements = analysis?.requirements || [];
  const dependencies = analysis?.dependencies || [];
  const questions = analysis?.clarificationQuestions || [];
  const contradictions = analysis?.contradictions || [];
  const humanReviewItems = dm.humanReviewItems || requirements.filter((r) => r.needsHumanReview);

  const projectTitle = pdfSafe(brief.projectTitle || analysis?.projectTitle || 'Project Brief');
  const domain = pdfSafe(brief.domain || analysis?.domain || 'General Software');
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth(); // 595.28
  const pageHeight = doc.internal.pageSize.getHeight(); // 841.89
  const margin = 42;
  const maxWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 48;
  let y = 0;
  let currentSectionPageLabel = 'Project Overview';

  // ---- Drawing Helpers ----
  const drawRunningHeader = (label) => {
    doc.setFillColor(...PALETTE.slate50);
    doc.rect(0, 0, pageWidth, 34, 'F');
    doc.setDrawColor(...PALETTE.slate200);
    doc.setLineWidth(0.75);
    doc.line(0, 34, pageWidth, 34);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...PALETTE.navy);
    doc.text('BRIEFREADY', margin, 21);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...PALETTE.slate400);
    doc.text('  |  ', margin + 52, 21);
    doc.setTextColor(...PALETTE.slate500);
    doc.text(pdfSafe(label), margin + 68, 21);
    doc.text(projectTitle.length > 42 ? `${projectTitle.slice(0, 41)}...` : projectTitle, pageWidth - margin, 21, {
      align: 'right',
    });
  };

  const startNewPage = (headerLabel) => {
    doc.addPage();
    currentSectionPageLabel = headerLabel;
    drawRunningHeader(headerLabel);
    y = 52;
  };

  const ensureSpace = (needed = 40) => {
    if (y + needed > bottomLimit) {
      startNewPage(currentSectionPageLabel);
      return true;
    }
    return false;
  };

  const drawBadge = (text, x, baselineY, fg, bg, border, fontSize = 6.6) => {
    const clean = pdfSafe(text).toUpperCase();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fontSize);
    const w = doc.getTextWidth(clean) + 10;
    const h = fontSize + 6;
    doc.setFillColor(...bg);
    doc.setDrawColor(...border);
    doc.setLineWidth(0.6);
    doc.roundedRect(x, baselineY - h + 3, w, h, 3, 3, 'FD');
    doc.setTextColor(...fg);
    doc.text(clean, x + 5, baselineY);
    return w;
  };

  const drawPageTitle = (eyebrow, title, subtitle) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...PALETTE.blue);
    doc.text(pdfSafe(eyebrow).toUpperCase(), margin, y);
    y += 16;
    doc.setFontSize(17);
    doc.setTextColor(...PALETTE.navy);
    doc.text(pdfSafe(title), margin, y);
    y += 14;
    if (subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...PALETTE.slate500);
      const subLines = doc.splitTextToSize(pdfSafe(subtitle), maxWidth);
      subLines.forEach((line) => {
        doc.text(line, margin, y);
        y += 11.5;
      });
    }
    y += 4;
    doc.setDrawColor(...PALETTE.blue);
    doc.setLineWidth(1.5);
    doc.line(margin, y, margin + 46, y);
    doc.setDrawColor(...PALETTE.slate200);
    doc.setLineWidth(0.6);
    doc.line(margin + 46, y, pageWidth - margin, y);
    y += 14;
  };

  const drawSubHeading = (title, accentRgb = PALETTE.navy, rightNote = '') => {
    ensureSpace(26);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...accentRgb);
    doc.text(pdfSafe(title), margin, y);
    if (rightNote) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...PALETTE.slate500);
      doc.text(pdfSafe(rightNote), pageWidth - margin, y, { align: 'right' });
    }
    y += 6;
    doc.setDrawColor(...PALETTE.slate200);
    doc.setLineWidth(0.6);
    doc.line(margin, y, pageWidth - margin, y);
    y += 11;
  };

  const drawParagraph = (text, { x = margin, width = maxWidth, size = 8.8, color = PALETTE.slate700, bold = false, italic = false, lineH = 12.2, gap = 6 } = {}) => {
    if (!text) return;
    doc.setFont('helvetica', bold && italic ? 'bolditalic' : bold ? 'bold' : italic ? 'italic' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(pdfSafe(text), width);
    lines.forEach((line) => {
      ensureSpace(lineH + 4);
      doc.text(line, x, y);
      y += lineH;
    });
    y += gap;
  };

  const measureLines = (text, width, size = 8.5, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    return doc.splitTextToSize(pdfSafe(text || ''), width);
  };

  // =========================================================================
  // PAGE 1 — PROJECT OVERVIEW & EXECUTIVE SUMMARY
  // =========================================================================
  // Top full-width Navy Header
  doc.setFillColor(...PALETTE.navy);
  doc.rect(0, 0, pageWidth, 168, 'F');
  doc.setFillColor(...PALETTE.blue);
  doc.rect(0, 164, pageWidth, 4, 'F');

  // Subtle decorative brand mark block
  doc.setFillColor(25, 38, 74);
  doc.roundedRect(margin, 28, 30, 30, 6, 6, 'F');
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(2);
  doc.line(margin + 7, 37, margin + 17, 37);
  doc.line(margin + 7, 43, margin + 23, 43);
  doc.line(margin + 7, 49, margin + 14, 49);
  doc.setFillColor(59, 130, 246);
  doc.circle(margin + 21, 37, 2.7, 'F');
  doc.setFillColor(139, 92, 246);
  doc.circle(margin + 19, 49, 2.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('BRIEFREADY', margin + 39, 41);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(147, 197, 253);
  doc.text("Don't Assume. Analyse. Clarify. Build.", margin + 39, 53);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(191, 219, 254);
  doc.text('FINAL PROJECT BRIEF & REQUIREMENT ANALYSIS', pageWidth - margin, 44, { align: 'right' });

  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  const heroTitleLines = doc.splitTextToSize(projectTitle, maxWidth).slice(0, 2);
  let ty = 94;
  heroTitleLines.forEach((line) => {
    doc.text(line, margin, ty);
    ty += 26;
  });

  // Meta pills row in header
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`Domain: ${domain}    |    Generated: ${dateStr}    |    Status: Pre-Development Discovery`, margin, 149);

  y = 192;

  // 5 Summary KPI Cards
  const kpis = [
    { label: 'CONFIRMED', sub: 'Explicitly stated', val: counts.confirmedCount ?? 0, fg: PALETTE.emerald, bg: PALETTE.emeraldLight, bd: PALETTE.emeraldBorder },
    { label: 'UNCLEAR', sub: 'Needs criteria', val: counts.unclearCount ?? 0, fg: PALETTE.amber, bg: PALETTE.amberLight, bd: PALETTE.amberBorder },
    { label: 'MISSING', sub: 'Not supplied', val: counts.missingCount ?? 0, fg: PALETTE.rose, bg: PALETTE.roseLight, bd: PALETTE.roseBorder },
    { label: 'CRITICAL Qs', sub: 'Ask first', val: counts.criticalClarificationCount ?? 0, fg: PALETTE.blue, bg: PALETTE.blueLight, bd: PALETTE.blueBorder },
    { label: 'HUMAN REVIEW', sub: 'Unique flagged', val: counts.humanReviewCount ?? humanReviewItems.length, fg: PALETTE.violet, bg: PALETTE.violetLight, bd: PALETTE.violetBorder },
  ];
  const gap = 8;
  const kpiW = (maxWidth - gap * 4) / 5;
  kpis.forEach((k, idx) => {
    const x = margin + idx * (kpiW + gap);
    doc.setFillColor(...k.bg);
    doc.setDrawColor(...k.bd);
    doc.setLineWidth(0.8);
    doc.roundedRect(x, y, kpiW, 56, 6, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...k.fg);
    doc.text(String(k.val), x + 10, y + 25);
    doc.setFontSize(6.5);
    doc.setTextColor(...PALETTE.slate900);
    doc.text(k.label, x + 10, y + 38);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.3);
    doc.setTextColor(...PALETTE.slate500);
    doc.text(k.sub, x + 10, y + 48);
  });
  y += 74;

  // Indicative Readiness Indicator Card (with full deterministic breakdown)
  const bd = readiness.breakdown;
  const rColor =
    readiness.index >= 75
      ? PALETTE.emerald
      : readiness.index >= 50
      ? PALETTE.blue
      : readiness.index >= 30
      ? PALETTE.amber
      : PALETTE.rose;
  const rCardH = bd ? 96 : 64;
  doc.setFillColor(...PALETTE.slate50);
  doc.setDrawColor(...PALETTE.slate200);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, maxWidth, rCardH, 7, 7, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...PALETTE.slate500);
  doc.text('INDICATIVE REQUIREMENT READINESS INDEX', margin + 14, y + 18);

  doc.setFontSize(22);
  doc.setTextColor(...PALETTE.navy);
  doc.text(`${readiness.index}`, margin + 14, y + 43);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...PALETTE.slate400);
  doc.text('/ 100', margin + 45, y + 43);

  drawBadge(readiness.label, margin + 84, y + 40, rColor, PALETTE.white, PALETTE.slate200, 7);

  // Progress bar on right
  const barX = margin + 230;
  const barW = maxWidth - 244;
  doc.setFillColor(...PALETTE.slate200);
  doc.roundedRect(barX, y + 32, barW, 9, 4, 4, 'F');
  doc.setFillColor(...rColor);
  doc.roundedRect(barX, y + 32, Math.max(8, (barW * Math.max(5, readiness.index)) / 100), 9, 4, 4, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  doc.setTextColor(...PALETTE.slate500);
  doc.text(
    'Completeness metric calculated deterministically - NOT a project success probability or AI confidence claim.',
    margin + 14,
    y + 58
  );

  if (bd) {
    const formulaLine = `Confirmed: +${bd.confirmedPoints}/${bd.confirmedMax}  |  Unclear: +${bd.unclearPoints}/${bd.unclearMax}  |  Quote coverage: +${bd.evidencePoints}/${bd.evidenceMax}  |  Blockers: -${bd.blockerPenalty}  |  Conflicts: -${bd.contradictionPenalty} (cap -${bd.penaltyCap})  =  ${bd.finalScore}/100`;
    doc.setFillColor(...PALETTE.white);
    doc.setDrawColor(...PALETTE.slate200);
    doc.roundedRect(margin + 12, y + 66, maxWidth - 24, 21, 4, 4, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(5.9);
    doc.setTextColor(...PALETTE.slate700);
    doc.text(pdfSafe(formulaLine), pageWidth / 2, y + 79, { align: 'center' });
  }
  y += rCardH + 18;

  // Project Overview Card
  drawSubHeading('Project Overview', PALETTE.navy);
  drawParagraph(brief.overview || analysis?.executiveSummary || '-', { size: 9.2, lineH: 13.5, gap: 10 });

  // Business Objective Card
  const objSourceLabel = SOURCE_LABELS[brief.businessObjectiveSource] || 'AI-Inferred';
  drawSubHeading('Business Objective', PALETTE.navy, objSourceLabel);
  drawParagraph(brief.businessObjective || 'Not explicitly defined in the client request.', {
    size: 9.2,
    lineH: 13.5,
    gap: 12,
  });

  // Compact Quick Snapshot + Key Figures
  const overviewMetrics = [
    ['Total Requirements Analyzed', String(counts.totalRequirements ?? requirements.length)],
    ['Verbatim Quotes Verified', String(counts.verifiedEvidenceCount ?? 0)],
    ['Blocking Dependency Chains', String(counts.blockingDecisionCount ?? 0)],
    ['Affected Project Components', String(counts.totalAffectedComponents ?? 0)],
    ['Stated Timeline', pdfSafe(brief.statedTimeline || 'Not specified by client')],
  ];
  const rowH = 20;
  doc.setFillColor(...PALETTE.slate50);
  doc.setDrawColor(...PALETTE.slate200);
  doc.roundedRect(margin, y, maxWidth, 24 + overviewMetrics.length * rowH, 6, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...PALETTE.navy);
  doc.text('EXECUTIVE SNAPSHOT', margin + 12, y + 15);
  overviewMetrics.forEach(([k, v], idx) => {
    const ry = y + 32 + idx * rowH;
    doc.setDrawColor(...PALETTE.slate200);
    doc.setLineWidth(0.4);
    doc.line(margin + 12, ry - 11, margin + maxWidth - 12, ry - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...PALETTE.slate500);
    doc.text(pdfSafe(k), margin + 12, ry);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...PALETTE.navy);
    doc.text(pdfSafe(v), margin + maxWidth - 12, ry, { align: 'right' });
  });
  y += 24 + overviewMetrics.length * rowH + 16;

  // Compact Contents & Classification Legend Box anchored neatly near bottom of Page 1
  if (y + 106 < bottomLimit) {
    doc.setFillColor(...PALETTE.blueLight);
    doc.setDrawColor(...PALETTE.blueBorder);
    doc.setLineWidth(0.7);
    doc.roundedRect(margin, y, maxWidth, 102, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...PALETTE.blue);
    doc.text('DOCUMENT GUIDE', margin + 14, y + 16);
    doc.text('CLASSIFICATION KEY', margin + maxWidth / 2 + 10, y + 16);

    const toc = [
      'P2  Client Request & Requirement Analysis',
      'P3  Functional, Non-Functional & Human Review',
      'P4  Dependencies, Potential Impacts & Risks',
      'P5  Prioritized Client Clarification Questions',
      'P6  Final Project Brief & Deliverables',
      'P7  Acceptance Criteria & Review Checklist',
    ];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...PALETTE.slate700);
    toc.forEach((line, i) => doc.text(line, margin + 14, y + 31 + i * 11.2));

    const legend = [
      { label: 'CONFIRMED', fg: PALETTE.emerald, desc: 'Directly stated by client with exact quote.' },
      { label: 'UNCLEAR', fg: PALETTE.amber, desc: 'Mentioned, but vague or lacking criteria.' },
      { label: 'MISSING', fg: PALETTE.rose, desc: 'Relevant decision absent from client text.' },
      { label: 'AI-PROPOSED', fg: PALETTE.violet, desc: 'Recommendation pending client approval.' },
    ];
    legend.forEach((item, i) => {
      const ly = y + 32 + i * 16;
      doc.setFillColor(...item.fg);
      doc.circle(margin + maxWidth / 2 + 14, ly - 2.5, 3, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(...PALETTE.navy);
      doc.text(item.label, margin + maxWidth / 2 + 22, ly);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PALETTE.slate500);
      doc.text(item.desc, margin + maxWidth / 2 + 80, ly);
    });
  }

  // =========================================================================
  // PAGE 2 — CLIENT REQUEST & REQUIREMENT ANALYSIS
  // =========================================================================
  startNewPage('Client Request & Requirement Analysis');
  drawPageTitle(
    'Section 01  |  Evidence Traceability',
    'Client Request & Requirement Analysis',
    'Every requirement uses sequential REQ-xx IDs linked verbatim to the client request. Missing decisions never show fabricated quotes.'
  );

  // Original Client Request Callout
  const reqText = `"${pdfSafe(analysis?.originalRequest || '')}"`;
  const reqLines = measureLines(reqText, maxWidth - 24, 7.8, false);
  const reqBoxH = Math.max(38, reqLines.length * 10 + 22);
  ensureSpace(reqBoxH + 8);
  doc.setFillColor(...PALETTE.slate50);
  doc.setDrawColor(...PALETTE.slate200);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, maxWidth, reqBoxH, 4, 4, 'FD');
  doc.setFillColor(...PALETTE.blue);
  doc.rect(margin, y, 3.2, reqBoxH, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...PALETTE.blue);
  doc.text('ORIGINAL CLIENT REQUEST (VERBATIM SOURCE)', margin + 12, y + 12);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(...PALETTE.slate900);
  let ry = y + 23;
  reqLines.forEach((line) => {
    doc.text(line, margin + 12, ry);
    ry += 10;
  });
  y += reqBoxH + 6;

  // Render Requirements Grouped Clearly: Confirmed -> Unclear -> Missing (compact consultancy cards)
  const reqGroups = [
    { key: 'confirmed', title: 'Confirmed Requirements', sub: 'Explicitly stated in client request', fg: PALETTE.emerald },
    { key: 'unclear', title: 'Unclear / Ambiguous', sub: 'Subjective or lacking detail', fg: PALETTE.amber },
    { key: 'missing', title: 'Missing Decisions', sub: 'Relevant info not supplied', fg: PALETTE.rose },
  ];

  // Compact vertical rhythm when there are many requirements so all fit cleanly on Page 2
  const compactReqs = requirements.length >= 10;
  const reqFont = compactReqs ? 6.8 : 8.0;
  const reqEvFont = compactReqs ? 6.3 : 7.4;
  const reqLineH = compactReqs ? 8.0 : 10.2;
  const reqCardGap = compactReqs ? 2.5 : 5.5;

  reqGroups.forEach((grp) => {
    const list = requirements.filter((r) => r.classification === grp.key);
    if (compactReqs) {
      ensureSpace(22);
      y += 2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...grp.fg);
      doc.text(`${grp.title} (${list.length})`, margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(...PALETTE.slate500);
      doc.text(grp.sub, pageWidth - margin, y, { align: 'right' });
      y += 3.5;
      doc.setDrawColor(...PALETTE.slate200);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 5;
    } else {
      drawSubHeading(`${grp.title} (${list.length})`, grp.fg, grp.sub);
    }

    if (list.length === 0) {
      drawParagraph('None identified in this category.', { size: 7.4, italic: true, color: PALETTE.slate500, gap: 3 });
      return;
    }

    list.forEach((req) => {
      const col = getStatusColors(req.classification);
      const evidenceStr =
        req.verifiedInSource && req.sourcePhrase
          ? `Evidence: "${req.sourcePhrase}"`
          : 'No supporting evidence found.';
      const noteStr = req.ambiguityReason
        ? `${evidenceStr}  |  ${req.ambiguityReason}`
        : `${evidenceStr}  |  ${req.interpretation}`;

      const descLines = measureLines(req.description, maxWidth - 20, reqFont);
      const metaLines = measureLines(noteStr, maxWidth - 20, reqEvFont);

      const topPad = compactReqs ? 10 : 14;
      const cardH =
        topPad +
        (compactReqs ? 2 : 8) +
        descLines.length * reqLineH +
        metaLines.length * (reqLineH - 0.6) +
        (compactReqs ? 3.5 : 7);
      ensureSpace(cardH + reqCardGap);

      doc.setFillColor(...PALETTE.white);
      doc.setDrawColor(...col.border);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, y, maxWidth, cardH, 3, 3, 'FD');
      doc.setFillColor(...col.fg);
      doc.rect(margin, y, 2.5, cardH, 'F');

      // Title row
      doc.setFont('courier', 'bold');
      doc.setFontSize(compactReqs ? 6.8 : 7.8);
      doc.setTextColor(...col.fg);
      doc.text(req.id, margin + 8, y + topPad - 1);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(compactReqs ? 7.3 : 8.5);
      doc.setTextColor(...PALETTE.navy);
      doc.text(pdfSafe(req.title), margin + 42, y + topPad - 1);
      drawBadge(req.classification, pageWidth - margin - 48, y + topPad - 1.2, col.fg, col.bg, col.border, 4.8);

      let cy = y + topPad + (compactReqs ? 7 : 11);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(reqFont);
      doc.setTextColor(...PALETTE.slate700);
      descLines.forEach((line) => {
        doc.text(line, margin + 8, cy);
        cy += reqLineH;
      });
      doc.setFont('helvetica', req.verifiedInSource ? 'italic' : 'normal');
      doc.setFontSize(reqEvFont);
      doc.setTextColor(...(req.verifiedInSource ? PALETTE.emerald : PALETTE.rose));
      metaLines.forEach((line) => {
        doc.text(line, margin + 8, cy);
        cy += reqLineH - 0.6;
      });

      y += cardH + reqCardGap;
    });
    y += compactReqs ? 1 : 3;
  });

  // =========================================================================
  // PAGE 3 — FUNCTIONAL, NON-FUNCTIONAL & HUMAN REVIEW
  // =========================================================================
  startNewPage('Functional & Non-Functional Requirements');
  drawPageTitle(
    'Section 02  |  Scope Breakdown',
    'Functional & Non-Functional Requirements',
    'Client-confirmed requirements are strictly separated from AI-proposed recommendations pending client approval.'
  );

  const renderProvenanceTable = (heading, items, rightNote) => {
    drawSubHeading(heading, PALETTE.navy, rightNote);
    if (!items || items.length === 0) {
      drawParagraph('None explicitly supplied or proposed in this section.', {
        size: 8.3,
        italic: true,
        color: PALETTE.slate500,
        gap: 8,
      });
      return;
    }

    // Group: client items first, then needs clarification, then AI-proposed
    const order = { client_confirmed: 0, client_supplied: 0, needs_clarification: 1, ai_proposed: 2 };
    const sorted = [...items].sort((a, b) => (order[a.source] ?? 3) - (order[b.source] ?? 3));

    // Table header
    ensureSpace(24);
    doc.setFillColor(...PALETTE.navy);
    doc.rect(margin, y, maxWidth, 19, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(255, 255, 255);
    doc.text('#', margin + 8, y + 12.5);
    doc.text('REQUIREMENT / RECOMMENDATION', margin + 30, y + 12.5);
    doc.text('REF', margin + maxWidth - 156, y + 12.5);
    doc.text('PROVENANCE', margin + maxWidth - 116, y + 12.5);
    y += 19;

    sorted.forEach((item, idx) => {
      const col = getStatusColors(item.source);
      const badgeText =
        item.source === 'client_confirmed'
          ? 'CLIENT-CONFIRMED'
          : item.source === 'client_supplied'
          ? 'CLIENT-SUPPLIED'
          : item.source === 'needs_clarification'
          ? 'NEEDS CLARIFICATION'
          : 'AI-PROPOSED';

      const textLines = measureLines(item.text, maxWidth - 200, 8.1);
      const noteLines = item.provenanceNote
        ? measureLines(item.provenanceNote, maxWidth - 200, 6.8)
        : [];
      const rowHeight = Math.max(22, textLines.length * 10.6 + noteLines.length * 8.6 + 10);
      ensureSpace(rowHeight + 2);

      doc.setFillColor(...(idx % 2 === 0 ? PALETTE.white : PALETTE.slate50));
      doc.setDrawColor(...PALETTE.slate200);
      doc.setLineWidth(0.4);
      doc.rect(margin, y, maxWidth, rowHeight, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.3);
      doc.setTextColor(...PALETTE.slate500);
      doc.text(String(idx + 1).padStart(2, '0'), margin + 8, y + 13);

      let tyRow = y + 13;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      doc.setTextColor(...PALETTE.slate900);
      textLines.forEach((line) => {
        doc.text(line, margin + 30, tyRow);
        tyRow += 10.6;
      });
      if (noteLines.length) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(6.8);
        doc.setTextColor(...PALETTE.violet);
        noteLines.forEach((line) => {
          doc.text(line, margin + 30, tyRow);
          tyRow += 8.6;
        });
      }

      doc.setFont('courier', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(...PALETTE.slate500);
      doc.text(item.reqId ? pdfSafe(item.reqId) : '-', margin + maxWidth - 156, y + 13);

      drawBadge(badgeText, margin + maxWidth - 116, y + 13.5, col.fg, col.bg, col.border, 5.4);
      y += rowHeight;
    });
    y += 10;
  };

  renderProvenanceTable(
    'Functional Requirements',
    brief.functionalRequirements || [],
    'Client asks vs proposed additions'
  );

  renderProvenanceTable(
    'Non-Functional Requirements & Security Notes',
    brief.nonFunctionalRequirements || [],
    'Standards like PCI-DSS / HTTPS / RBAC stay AI-Proposed unless stated'
  );

  // Deduplicated Human Review List (matches Page 1 KPI count 1-to-1)
  drawSubHeading(
    `Human Review Queue (${humanReviewItems.length})`,
    PALETTE.violet,
    'Unique items flagged for review — matches summary count'
  );
  drawParagraph(
    dm.humanReviewDefinition ||
      'Includes every unique requirement classified as Unclear, Missing, inferred without verbatim proof, or flagged for conflict check.',
    { size: 7.7, italic: true, color: PALETTE.slate500, gap: 6 }
  );

  if (humanReviewItems.length === 0) {
    drawParagraph('No items currently require human review.', { size: 8.2, color: PALETTE.slate500, gap: 4 });
  } else {
    humanReviewItems.forEach((item, idx) => {
      const col = getStatusColors(item.classification);
      const reasonLines = measureLines(`${item.title} - ${item.reason}`, maxWidth - 120, 7.8);
      const h = Math.max(19, reasonLines.length * 10 + 7);
      ensureSpace(h + 2);
      doc.setFillColor(...(idx % 2 === 0 ? PALETTE.white : PALETTE.violetLight));
      doc.setDrawColor(...PALETTE.slate200);
      doc.setLineWidth(0.35);
      doc.rect(margin, y, maxWidth, h, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(...PALETTE.violet);
      doc.text(item.id, margin + 8, y + 12.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...PALETTE.slate700);
      let hrY = y + 12.5;
      reasonLines.forEach((line) => {
        doc.text(line, margin + 48, hrY);
        hrY += 10;
      });
      drawBadge(item.classification, pageWidth - margin - 54, y + 12.5, col.fg, col.bg, col.border, 5.4);
      y += h;
    });
  }

  // =========================================================================
  // PAGE 4 — DEPENDENCIES, IMPACT & RISKS
  // =========================================================================
  startNewPage('Dependencies, Impact & Risks');
  drawPageTitle(
    'Section 03  |  Dependency & Risk Intelligence',
    'Dependencies, Potential Impacts & Risks',
    'Connects unresolved decisions to affected engineering areas. Consequences are explicitly marked as Potential Impact until confirmed.'
  );

  // Compact horizontal blast-radius visual chart
  if (dependencies.length > 0) {
    const maxComps = Math.max(...dependencies.map((d) => d.dependentComponents.length), 1);
    const chartH = 22 + dependencies.length * 14.5;
    ensureSpace(chartH + 8);
    doc.setFillColor(...PALETTE.slate50);
    doc.setDrawColor(...PALETTE.slate200);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, y, maxWidth, chartH, 5, 5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...PALETTE.navy);
    doc.text('DOWNSTREAM BLAST RADIUS (COMPONENTS AFFECTED PER UNRESOLVED DECISION)', margin + 11, y + 13);
    dependencies.forEach((dep, idx) => {
      const by = y + 26 + idx * 14.5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(...PALETTE.slate700);
      const lbl = `${dep.id} ${dep.decisionTitle}`;
      doc.text(pdfSafe(lbl.length > 36 ? `${lbl.slice(0, 35)}...` : lbl), margin + 11, by);
      const bStart = margin + 188;
      const bMax = maxWidth - 232;
      const bLen = Math.max(12, (dep.dependentComponents.length / maxComps) * bMax);
      doc.setFillColor(...PALETTE.slate200);
      doc.roundedRect(bStart, by - 6.5, bMax, 7, 2.5, 2.5, 'F');
      doc.setFillColor(...(dep.blocksProgress ? PALETTE.rose : PALETTE.blue));
      doc.roundedRect(bStart, by - 6.5, bLen, 7, 2.5, 2.5, 'F');
      doc.setFont('courier', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(...PALETTE.navy);
      doc.text(`${dep.dependentComponents.length}`, pageWidth - margin - 11, by, { align: 'right' });
    });
    y += chartH + 8;
  }

  // Contradictions banner if present
  if (contradictions.length > 0) {
    drawSubHeading(`Contradictions & Scope Tensions (${contradictions.length})`, PALETTE.rose);
    contradictions.forEach((c) => {
      const dLines = measureLines(`${c.description}  Action: ${c.resolutionSuggestion}`, maxWidth - 22, 7.2);
      const ch = 18 + dLines.length * 9 + 5;
      ensureSpace(ch + 4);
      doc.setFillColor(...PALETTE.roseLight);
      doc.setDrawColor(...PALETTE.roseBorder);
      doc.roundedRect(margin, y, maxWidth, ch, 4, 4, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...PALETTE.rose);
      doc.text(pdfSafe(`${c.id}: ${c.title}`), margin + 10, y + 11.5);
      drawBadge(c.severity, pageWidth - margin - 46, y + 11, PALETTE.rose, PALETTE.white, PALETTE.roseBorder, 5.1);
      let cy = y + 22;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(...PALETTE.slate700);
      dLines.forEach((line) => {
        doc.text(line, margin + 10, cy);
        cy += 9;
      });
      y += ch + 4;
    });
  }

  // Dependency Cards (crisp & compact so Page 4 holds Dependencies + Risks together!)
  drawSubHeading(`Dependency & Impact Analysis (${dependencies.length})`, PALETTE.navy);
  dependencies.forEach((dep) => {
    const ratLines = measureLines(dep.rationale, maxWidth - 22, 7.1);
    const compsSummary = `Potentially affected: ${dep.dependentComponents
      .map((c) => `${c.component} (${c.area})`)
      .join('  |  ')}`;
    const compLines = measureLines(compsSummary, maxWidth - 22, 7.0);
    const nextLines = measureLines(`Clarify first: ${dep.clarifyFirst}`, maxWidth - 22, 7.1, true);

    const cardH = 19 + ratLines.length * 8.9 + compLines.length * 8.7 + nextLines.length * 8.9 + 10;
    ensureSpace(cardH + 4);

    doc.setFillColor(...PALETTE.white);
    doc.setDrawColor(...PALETTE.slate200);
    doc.setLineWidth(0.55);
    doc.roundedRect(margin, y, maxWidth, cardH, 4, 4, 'FD');
    doc.setFillColor(...(dep.blocksProgress ? PALETTE.rose : PALETTE.amber));
    doc.rect(margin, y, 2.8, cardH, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...PALETTE.blue);
    doc.text(`${dep.id}${dep.sourceDecisionId ? ` (${dep.sourceDecisionId})` : ''}`, margin + 10, y + 11.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.0);
    doc.setTextColor(...PALETTE.navy);
    doc.text(pdfSafe(dep.decisionTitle), margin + 90, y + 11.5);
    if (dep.blocksProgress) {
      drawBadge('BLOCKS PROGRESS', pageWidth - margin - 72, y + 11, PALETTE.rose, PALETTE.roseLight, PALETTE.roseBorder, 5.0);
    } else {
      drawBadge(dep.impactLevel, pageWidth - margin - 46, y + 11, PALETTE.amber, PALETTE.amberLight, PALETTE.amberBorder, 5.0);
    }

    let dy = y + 22;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...PALETTE.slate700);
    ratLines.forEach((line) => {
      doc.text(line, margin + 10, dy);
      dy += 8.9;
    });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.0);
    doc.setTextColor(...PALETTE.violet);
    compLines.forEach((line) => {
      doc.text(line, margin + 10, dy);
      dy += 8.7;
    });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(...PALETTE.blue);
    nextLines.forEach((line) => {
      doc.text(line, margin + 10, dy);
      dy += 8.9;
    });
    y += cardH + 4;
  });

  // Risks & Mitigations (compact rows)
  if ((brief.risks || []).length > 0) {
    drawSubHeading(`Project Risks & Mitigations (${brief.risks.length})`, PALETTE.navy);
    brief.risks.forEach((r, idx) => {
      const combined = r.mitigation ? `${r.description}  Mitigation: ${r.mitigation}` : r.description;
      const rLines = measureLines(combined, maxWidth - 22, 7.1);
      const h = 17 + rLines.length * 8.9 + 5;
      ensureSpace(h + 3);
      doc.setFillColor(...(idx % 2 === 0 ? PALETTE.slate50 : PALETTE.white));
      doc.setDrawColor(...PALETTE.slate200);
      doc.setLineWidth(0.4);
      doc.roundedRect(margin, y, maxWidth, h, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(...PALETTE.navy);
      doc.text(pdfSafe(r.title), margin + 10, y + 11);
      const sevCol = getStatusColors(r.severity === 'high' ? 'missing' : r.severity === 'low' ? 'confirmed' : 'unclear');
      drawBadge(r.severity || 'medium', pageWidth - margin - 44, y + 10.5, sevCol.fg, sevCol.bg, sevCol.border, 5.0);

      let ryRisk = y + 20.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(...PALETTE.slate700);
      rLines.forEach((line) => {
        doc.text(line, margin + 10, ryRisk);
        ryRisk += 8.9;
      });
      y += h + 3;
    });
  }

  // =========================================================================
  // PAGE 5 — PRIORITIZED CLIENT QUESTIONS
  // =========================================================================
  startNewPage('Prioritized Client Questions');
  drawPageTitle(
    'Section 04  |  Adaptive Prioritisation',
    'Prioritized Client Questions',
    'Ranked deterministically using Scope Impact (30%), Technical Dependencies (30%), Implementation Importance (20%), and Assumption Risk (20%).'
  );

  // Priority Tier Summary Strip
  const tiers = ['Critical', 'High', 'Medium', 'Low'];
  const tierColors = {
    Critical: [PALETTE.rose, PALETTE.roseLight, PALETTE.roseBorder],
    High: [PALETTE.amber, PALETTE.amberLight, PALETTE.amberBorder],
    Medium: [PALETTE.blue, PALETTE.blueLight, PALETTE.blueBorder],
    Low: [PALETTE.slate500, PALETTE.slate100, PALETTE.slate200],
  };
  const tw = (maxWidth - 24) / 4;
  tiers.forEach((tier, idx) => {
    const x = margin + idx * (tw + 8);
    const cnt = questions.filter((q) => q.priority === tier).length;
    const [fg, bg, bdColor] = tierColors[tier];
    doc.setFillColor(...bg);
    doc.setDrawColor(...bdColor);
    doc.roundedRect(x, y, tw, 36, 5, 5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...fg);
    doc.text(String(cnt), x + 11, y + 19);
    doc.setFontSize(7);
    doc.setTextColor(...PALETTE.slate700);
    doc.text(`${tier.toUpperCase()} PRIORITY`, x + 11, y + 30);
  });
  y += 50;

  // Render Each Question Card
  questions.forEach((q) => {
    const [fg, bg, bdColor] = tierColors[q.priority] || tierColors.Medium;
    const qLines = measureLines(q.question, maxWidth - 26, 8.8, true);
    const whyLines = measureLines(`Why it matters: ${q.whyItMatters}`, maxWidth - 26, 7.6);
    const consLines = measureLines(`If unanswered: ${q.consequenceIfUnanswered}`, maxWidth - 26, 7.6);
    const optsText =
      q.suggestedOptions?.length > 0
        ? `Example options (not selected): ${q.suggestedOptions.join('  |  ')}`
        : '';
    const optLines = optsText ? measureLines(optsText, maxWidth - 26, 7.2) : [];

    const cardH =
      23 +
      qLines.length * 11.4 +
      whyLines.length * 9.8 +
      consLines.length * 9.8 +
      optLines.length * 9.2 +
      18;
    ensureSpace(cardH + 7);

    doc.setFillColor(...PALETTE.white);
    doc.setDrawColor(...bdColor);
    doc.setLineWidth(0.7);
    doc.roundedRect(margin, y, maxWidth, cardH, 5, 5, 'FD');
    doc.setFillColor(...fg);
    doc.rect(margin, y, 3.2, cardH, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...fg);
    doc.text(q.id, margin + 12, y + 14);
    drawBadge(`${q.priority}  ${q.score}/100`, margin + 44, y + 13.5, fg, bg, bdColor, 5.8);

    const refLabel =
      q.relatedRequirementIds?.length > 0
        ? `Related: ${q.relatedRequirementIds.join(', ')}`
        : pdfSafe(q.relatedDecisionTitle || '');
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(...PALETTE.slate500);
    doc.text(pdfSafe(refLabel), pageWidth - margin - 12, y + 13.5, { align: 'right' });

    let qy = y + 27;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...PALETTE.navy);
    qLines.forEach((line) => {
      doc.text(line, margin + 12, qy);
      qy += 11.4;
    });
    qy += 2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...PALETTE.slate700);
    whyLines.forEach((line) => {
      doc.text(line, margin + 12, qy);
      qy += 9.8;
    });
    doc.setTextColor(...PALETTE.rose);
    consLines.forEach((line) => {
      doc.text(line, margin + 12, qy);
      qy += 9.8;
    });
    if (optLines.length) {
      doc.setTextColor(...PALETTE.slate500);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.2);
      optLines.forEach((line) => {
        doc.text(line, margin + 12, qy);
        qy += 9.2;
      });
    }
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(...PALETTE.slate400);
    doc.text(pdfSafe(`Score formula: ${q.formulaExplanation}`), margin + 12, y + cardH - 6);

    y += cardH + 7;
  });

  // =========================================================================
  // PAGE 6 — FINAL PROJECT BRIEF
  // =========================================================================
  startNewPage('Final Project Brief');
  drawPageTitle(
    'Section 05  |  Actionable Brief',
    'Final Project Brief & Deliverables',
    'Consolidated scope, confirmed vs proposed deliverables, constraints, timeline assessment, and recommended next steps.'
  );

  // Project Scope Overview
  drawSubHeading('Project Scope Summary', PALETTE.navy);
  drawParagraph(brief.overview || '-', { size: 8.8, lineH: 12.6, gap: 8 });

  // Split Deliverables: Confirmed vs AI-Proposed
  const confirmedDels = (brief.deliverables || []).filter((d) => d.source === 'client_confirmed');
  const proposedDels = (brief.deliverables || []).filter((d) => d.source !== 'client_confirmed');

  drawSubHeading(`Confirmed Deliverables (${confirmedDels.length})`, PALETTE.emerald, 'Directly supported by client request');
  if (confirmedDels.length === 0) {
    drawParagraph('No deliverables were unambiguously specified verbatim; approve proposed scope below.', {
      size: 8.1,
      italic: true,
      color: PALETTE.slate500,
      gap: 6,
    });
  } else {
    confirmedDels.forEach((d) => drawParagraph(`-  ${d.text}`, { x: margin + 6, width: maxWidth - 10, size: 8.3, gap: 3 }));
  }

  drawSubHeading(
    `AI-Proposed Deliverables Requiring Approval (${proposedDels.length})`,
    PALETTE.violet,
    'Pending client confirmation'
  );
  if (proposedDels.length === 0) {
    drawParagraph('No additional proposed deliverables.', { size: 8.1, italic: true, color: PALETTE.slate500, gap: 6 });
  } else {
    proposedDels.forEach((d) => drawParagraph(`-  ${d.text}`, { x: margin + 6, width: maxWidth - 10, size: 8.3, gap: 3 }));
  }

  // Constraints & Timeline Side-by-Side
  drawSubHeading('Constraints & Timeline', PALETTE.navy);
  const halfW = (maxWidth - 12) / 2;
  const tlLines = measureLines(brief.statedTimeline || 'Not specified by client', halfW - 20, 8.8, true);
  const asLines = measureLines(brief.timelineAssessment || '-', halfW - 20, 7.8);
  const cLines = (brief.constraints || []).length
    ? (brief.constraints || []).flatMap((c) => measureLines(`- ${c}`, halfW - 20, 7.8))
    : measureLines('No explicit budget or technical constraints confirmed.', halfW - 20, 7.8);
  const boxH = Math.max(tlLines.length * 11 + asLines.length * 10 + 36, cLines.length * 10 + 30, 72);
  ensureSpace(boxH + 10);

  doc.setFillColor(...PALETTE.slate50);
  doc.setDrawColor(...PALETTE.slate200);
  doc.roundedRect(margin, y, halfW, boxH, 5, 5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...PALETTE.slate500);
  doc.text('PROJECT CONSTRAINTS', margin + 10, y + 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...PALETTE.slate700);
  let clY = y + 27;
  cLines.forEach((line) => {
    doc.text(line, margin + 10, clY);
    clY += 10;
  });

  doc.setFillColor(...PALETTE.amberLight);
  doc.setDrawColor(...PALETTE.amberBorder);
  doc.roundedRect(margin + halfW + 12, y, halfW, boxH, 5, 5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...PALETTE.amber);
  doc.text('STATED TIMELINE & AI OBSERVATION', margin + halfW + 22, y + 14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...PALETTE.navy);
  let tlY = y + 28;
  tlLines.forEach((line) => {
    doc.text(line, margin + halfW + 22, tlY);
    tlY += 11;
  });
  tlY += 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...PALETTE.slate700);
  asLines.forEach((line) => {
    doc.text(line, margin + halfW + 22, tlY);
    tlY += 10;
  });
  y += boxH + 14;

  // Unresolved Decisions Summary Table
  const unresolved = brief.unresolvedDecisions || [];
  drawSubHeading(`Unresolved Decisions (${unresolved.length})`, PALETTE.rose);
  if (unresolved.length === 0) {
    drawParagraph('All identified decisions are currently resolved.', { size: 8.2, color: PALETTE.emerald, gap: 6 });
  } else {
    unresolved.forEach((u, idx) => {
      const rLines = measureLines(`${u.title}: ${u.reason}`, maxWidth - 118, 7.6);
      const h = Math.max(19, rLines.length * 9.8 + 7);
      ensureSpace(h + 2);
      doc.setFillColor(...(idx % 2 === 0 ? PALETTE.white : PALETTE.slate50));
      doc.setDrawColor(...PALETTE.slate200);
      doc.setLineWidth(0.35);
      doc.rect(margin, y, maxWidth, h, 'FD');
      doc.setFont('courier', 'bold');
      doc.setFontSize(7.3);
      doc.setTextColor(...(u.status === 'missing' ? PALETTE.rose : PALETTE.amber));
      doc.text(u.id, margin + 8, y + 12.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(...PALETTE.slate700);
      let uy = y + 12.5;
      rLines.forEach((line) => {
        doc.text(line, margin + 48, uy);
        uy += 9.8;
      });
      const col = getStatusColors(u.status);
      drawBadge(u.status, pageWidth - margin - 52, y + 12.5, col.fg, col.bg, col.border, 5.2);
      y += h;
    });
    y += 10;
  }

  // Recommended Next Steps
  drawSubHeading('Recommended Next Steps', PALETTE.blue);
  const nextSteps = [
    '1. Review and answer the Critical and High priority clarification questions (Section 04) before locking architecture.',
    '2. Confirm missing operational choices (vendors, roles/permissions, policies, hosting, budget) in writing.',
    '3. Approve or adjust AI-proposed deliverables, non-functional standards, and acceptance criteria.',
    '4. Finalize the delivery schedule and engineering estimate once blocking dependency chains are cleared.',
  ];
  nextSteps.forEach((step) => drawParagraph(step, { size: 8.2, lineH: 11.4, gap: 3, color: PALETTE.slate700 }));

  // =========================================================================
  // PAGE 7 — ACCEPTANCE CRITERIA & CLIENT REVIEW
  // =========================================================================
  const clientAC = (brief.acceptanceCriteria || []).filter((ac) => ac.source === 'client_supplied');
  const proposedAC = (brief.acceptanceCriteria || []).filter((ac) => ac.source !== 'client_supplied');

  startNewPage('Acceptance Criteria & Client Review');
  drawPageTitle(
    'Section 06  |  Verification & Sign-Off',
    'Acceptance Criteria & Client Review',
    'Client-supplied criteria appear separately from AI-proposed criteria. Do not treat AI-proposed items as approved until signed off.'
  );

  drawSubHeading(`Client-Supplied Acceptance Criteria (${clientAC.length})`, PALETTE.emerald);
  if (clientAC.length === 0) {
    drawParagraph(
      'None explicitly supplied in the original client request. All proposed criteria below require client review and approval before sprint commitment.',
      { size: 8.3, italic: true, color: PALETTE.slate500, gap: 10 }
    );
  } else {
    clientAC.forEach((ac, idx) => {
      drawParagraph(`${idx + 1}.  ${ac.text}`, { size: 8.5, lineH: 12, gap: 4 });
    });
    y += 4;
  }

  drawSubHeading(
    `AI-Proposed Acceptance Criteria - Pending Client Approval (${proposedAC.length})`,
    PALETTE.violet
  );
  if (proposedAC.length === 0) {
    drawParagraph('No additional acceptance criteria proposed.', { size: 8.2, italic: true, color: PALETTE.slate500, gap: 8 });
  } else {
    proposedAC.forEach((ac, idx) => {
      const lines = measureLines(ac.text, maxWidth - 134, 8.2);
      const h = Math.max(22, lines.length * 10.6 + 10);
      ensureSpace(h + 4);
      doc.setFillColor(...(idx % 2 === 0 ? PALETTE.violetLight : PALETTE.white));
      doc.setDrawColor(...PALETTE.violetBorder);
      doc.setLineWidth(0.45);
      doc.roundedRect(margin, y, maxWidth, h, 3, 3, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(...PALETTE.violet);
      doc.text(`AC-${String(idx + 1).padStart(2, '0')}`, margin + 8, y + 13.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...PALETTE.slate900);
      let acY = y + 13.5;
      lines.forEach((line) => {
        doc.text(line, margin + 46, acY);
        acY += 10.6;
      });

      drawBadge('PENDING APPROVAL', pageWidth - margin - 82, y + 13.5, PALETTE.violet, PALETTE.white, PALETTE.violetBorder, 5.2);
      y += h + 4;
    });
  }

  // Important Assumptions
  drawSubHeading('Important Assumptions & Evidence Notice', PALETTE.navy);
  const assumptions = [
    '- All client-confirmed items are traced directly to verbatim phrases in the submitted request.',
    '- Third-party providers mentioned in clarification options (e.g., payment gateways or couriers) are examples only, not selected vendors.',
    '- Compliance, encryption, role-based access control, and performance targets remain AI-proposed unless explicitly mandated by the client.',
    '- Effort estimates and delivery timelines are subject to revision until every Critical and High priority open question is resolved.',
  ];
  assumptions.forEach((a) => drawParagraph(a, { size: 8.1, lineH: 11.4, gap: 3 }));
  y += 10;

  // Printable Client Review & Sign-Off Checklist
  const checklist = [
    'Confirmed requirements accurately reflect project intent',
    'Unclear terms have agreed definitions and reference examples',
    'Missing decisions and vendor selections have been answered',
    'Proposed deliverables and acceptance criteria are approved or revised',
    'Timeline, milestones, and budget range are formally confirmed',
  ];
  const signH = 44 + checklist.length * 18 + 56;
  ensureSpace(signH);
  doc.setFillColor(...PALETTE.slate50);
  doc.setDrawColor(...PALETTE.slate200);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, maxWidth, signH, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...PALETTE.navy);
  doc.text('FINAL CLIENT REVIEW CHECKLIST', margin + 14, y + 20);

  checklist.forEach((item, i) => {
    const cy = y + 38 + i * 18;
    doc.setDrawColor(...PALETTE.slate400);
    doc.setFillColor(...PALETTE.white);
    doc.rect(margin + 14, cy - 8, 9, 9, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...PALETTE.slate700);
    doc.text(item, margin + 30, cy);
  });

  const sigY = y + 38 + checklist.length * 18 + 30;
  doc.setDrawColor(...PALETTE.slate400);
  doc.setLineWidth(0.6);
  doc.line(margin + 14, sigY, margin + 220, sigY);
  doc.line(margin + 270, sigY, pageWidth - margin - 14, sigY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(...PALETTE.slate500);
  doc.text('Client Name & Sign-Off', margin + 14, sigY + 11);
  doc.text('Date / Approved Revision', margin + 270, sigY + 11);

  // =========================================================================
  // GLOBAL FOOTER ON EVERY PAGE
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(...PALETTE.slate200);
    doc.setLineWidth(0.6);
    doc.line(margin, pageHeight - 32, pageWidth - margin, pageHeight - 32);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...PALETTE.slate400);
    doc.text(
      "BriefReady  |  Evidence-Driven Requirement Intelligence  |  Don't Assume. Analyse. Clarify. Build.",
      margin,
      pageHeight - 19
    );
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...PALETTE.slate500);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 19, { align: 'right' });
  }

  return doc;
}

export function exportBriefToPdf(analysis) {
  const doc = buildBriefPdfDocument(analysis);
  doc.save('BriefReady_Final_Project_Brief.pdf');
}
