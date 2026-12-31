import { useState } from 'react';
import { ArrowRight, FolderClock, Menu, X, PlayCircle } from 'lucide-react';
import Logo from './Logo.jsx';

export default function Navbar({ onOpenWorkspace, onTrySample, onOpenDrafts, draftCount = 0 }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#innovations', label: 'Innovations' },
    { href: '#before-after', label: 'Before & After' },
    { href: '#decision-map-preview', label: 'Decision Map' },
    { href: '#tutorial', label: 'Tutorial' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#top" className="focus:outline-none">
          <Logo size="md" />
        </a>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-navy-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {draftCount > 0 && (
            <button onClick={onOpenDrafts} className="btn-ghost text-xs">
              <FolderClock className="h-4 w-4" />
              Drafts ({draftCount})
            </button>
          )}
          <button onClick={onTrySample} className="btn-secondary px-3.5 py-2 text-xs">
            <PlayCircle className="h-3.5 w-3.5 text-brand-600" />
            Try Sample
          </button>
          <button onClick={onOpenWorkspace} className="btn-primary px-4 py-2 text-xs">
            Open Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden animate-fade-in">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {draftCount > 0 && (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDrafts();
                  }}
                  className="btn-ghost justify-start"
                >
                  <FolderClock className="h-4 w-4" />
                  Saved Drafts ({draftCount})
                </button>
              )}
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onTrySample();
                }}
                className="btn-secondary w-full"
              >
                <PlayCircle className="h-4 w-4 text-brand-600" />
                Try Sample Analysis
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onOpenWorkspace();
                }}
                className="btn-primary w-full"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
