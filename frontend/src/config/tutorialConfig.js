/**
 * Tutorial config.
 * Drop a recorded video at `frontend/public/videos/briefready-tutorial.mp4`
 * and set `videoUrl: '/videos/briefready-tutorial.mp4'` to swap it in directly.
 */
export const TUTORIAL_CONFIG = {
  videoUrl: '',
  posterUrl: '',
  targetDurationSeconds: 80,
  title: 'See BriefReady in action (80 sec)',
  subtitle:
    'A quick walkthrough using real screens from the app — straight to the point, no fluff.',
  scenes: [
    {
      id: 'intro',
      step: 1,
      durationSec: 9,
      timecode: '0:00 – 0:09',
      title: 'The problem we solve',
      caption:
        'Clients send messy two-line messages. BriefReady pulls out what is clear, what is fuzzy, and what is missing before coding starts.',
      narration:
        'Most project headaches start inside a vague client message. BriefReady reads what the client actually wrote, links every point back to their exact words, and flags the gaps before you start building.',
      recordingNote:
        'Open the landing page at 1440×900. Hover over the interactive quote preview right below the headline.',
      visualType: 'hero',
    },
    {
      id: 'paste-request',
      step: 2,
      durationSec: 10,
      timecode: '0:09 – 0:19',
      title: 'Paste a message (or pick a sample)',
      caption:
        'Drop in an email, WhatsApp note, or click one of the ready-made sample briefs.',
      narration:
        'Open the Workspace and paste any client request. Want to test fast? Click the Clothing Store or Clinic Booking sample — BriefReady handles completely different domains.',
      recordingNote:
        'Click "Open Workspace", click the "Clothing Store Website" card, and watch the text fill the box.',
      visualType: 'input',
    },
    {
      id: 'run-analysis',
      step: 3,
      durationSec: 10,
      timecode: '0:19 – 0:29',
      title: 'Run the live check',
      caption:
        'Your text goes through our backend, Gemini pulls out structured items, and our server double-checks every quote.',
      narration:
        'Hit Analyze Request. Our Express backend sends it to Google Gemini for structured output, then double-checks every quoted phrase word-for-word so nothing gets made up.',
      recordingNote:
        'Click "Analyze Request" and show the step tracker updating honestly while the call finishes.',
      visualType: 'pipeline',
    },
    {
      id: 'classifications',
      step: 4,
      durationSec: 10,
      timecode: '0:29 – 0:39',
      title: 'Confirmed, Unclear & Missing',
      caption:
        'The Decision Map sorts everything into three clean lanes so you know where you actually stand.',
      narration:
        'First stop is the Decision Map. Every point lands in Confirmed, Unclear, or Missing — alongside a Readiness score built from a clear formula, not a random guess.',
      recordingNote:
        'Open Decision Map. Click "How it’s calculated" to reveal the formula.',
      visualType: 'decision-map',
    },
    {
      id: 'traceability',
      step: 5,
      durationSec: 12,
      timecode: '0:39 – 0:51',
      title: 'Click any item to see the proof',
      caption:
        'Click a point on the right to highlight the exact words on the left. Missing items never get fake quotes.',
      narration:
        'In the Evidence Viewer, clicking any requirement highlights its exact words in the original message. If something was never mentioned, it simply says "No supporting evidence found."',
      recordingNote:
        'Click a green Confirmed item, an amber Unclear item, and a red Missing item.',
      visualType: 'evidence',
    },
    {
      id: 'dependencies',
      step: 6,
      durationSec: 10,
      timecode: '0:51 – 1:01',
      title: 'Check what breaks if you guess',
      caption:
        'Pick any missing choice — like payments — to see every part of the project it touches.',
      narration:
        'Dependencies shows the chain reaction. Missing a payment gateway choice? You immediately see its knock-on effect on backend APIs, security, QA, and the delivery estimate.',
      recordingNote:
        'Open Dependencies, click "Payment Gateway" on the left of the graph, and highlight the connected cards.',
      visualType: 'dependencies',
    },
    {
      id: 'priorities',
      step: 7,
      durationSec: 10,
      timecode: '1:01 – 1:11',
      title: 'Know what to ask first',
      caption:
        'Questions are ranked using four clear weights: Scope (30%), Dependencies (30%), Timing (20%), and Risk (20%).',
      narration:
        'Priority Questions saves you from sending a wall of text. Open any question to see why it scored high, and tick it off as resolved once the client replies.',
      recordingNote:
        'Expand the top-ranked question to show the formula, then click "Mark Resolved".',
      visualType: 'priorities',
    },
    {
      id: 'brief-edit',
      step: 8,
      durationSec: 5,
      timecode: '1:11 – 1:16',
      title: 'Edit & refine the final brief',
      caption:
        'Client-confirmed facts stay separate from AI-proposed items. Toggle Inline Edit or regenerate weak sections.',
      narration:
        'Open Project Brief to review every section. Edit inline, add or remove items, and save drafts right in your browser.',
      recordingNote:
        'Open Project Brief, toggle "Enable Inline Edit", make a quick text tweak, and click "Save Draft".',
      visualType: 'brief',
    },
    {
      id: 'pdf-export',
      step: 9,
      durationSec: 4,
      timecode: '1:16 – 1:20',
      title: 'Download the client-ready PDF',
      caption:
        'Export a polished 6–7 page PDF brief (BriefReady_Final_Project_Brief.pdf) or copy clean Markdown.',
      narration:
        'When ready, click Export PDF to download BriefReady_Final_Project_Brief.pdf — formatted for direct client review and sign-off.',
      recordingNote:
        'Click "Export PDF" and briefly show the downloaded BriefReady_Final_Project_Brief.pdf.',
      visualType: 'brief',
    },
  ],
};
