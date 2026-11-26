import { Download, Loader2 } from 'lucide-react';

export type WorkspaceSection = 'viewer' | 'directory';

interface HeaderProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  onDownloadAll: () => void;
  isZipping: boolean;
  totalFiles: number;
}

export function Header({
  activeSection,
  onSelectSection,
  onDownloadAll,
  isZipping,
  totalFiles,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectSection('viewer');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          SEO File Vault
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectSection('viewer')}
            className={`py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
              activeSection === 'viewer'
                ? 'text-slate-900 underline decoration-blue-600 decoration-2 underline-offset-8'
                : 'text-slate-600 hover:text-slate-900 hover:underline hover:decoration-slate-300 hover:underline-offset-8'
            }`}
          >
            Files &amp; Preview
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('directory')}
            className={`py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
              activeSection === 'directory'
                ? 'text-slate-900 underline decoration-blue-600 decoration-2 underline-offset-8'
                : 'text-slate-600 hover:text-slate-900 hover:underline hover:decoration-slate-300 hover:underline-offset-8'
            }`}
          >
            All 40 Prompts
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadAll}
            disabled={isZipping}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isZipping ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isZipping ? 'Preparing ZIP…' : `Download All (${totalFiles})`}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
