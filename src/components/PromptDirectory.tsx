import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Search } from 'lucide-react';
import {
  HtmlFileDescriptor,
  LoadedFileData,
  ParsedPost,
} from '../data/files';

interface PromptDirectoryProps {
  files: HtmlFileDescriptor[];
  loadedMap: Record<string, LoadedFileData>;
  onOpenFile: (fileId: string) => void;
  onDownloadFile: (file: HtmlFileDescriptor) => void;
}

export function PromptDirectory({
  files,
  loadedMap,
  onOpenFile,
  onDownloadFile,
}: PromptDirectoryProps) {
  const [query, setQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allPosts: ParsedPost[] = files.flatMap(
    (file) => loadedMap[file.id]?.posts ?? []
  );

  const normalized = query.trim().toLowerCase();
  const filtered = allPosts.filter((post) => {
    if (selectedBatch !== 'all' && post.fileId !== selectedBatch) return false;
    if (!normalized) return true;
    return (
      post.title.toLowerCase().includes(normalized) ||
      post.prompt.toLowerCase().includes(normalized) ||
      post.number.includes(normalized)
    );
  });

  const handleCopy = async (post: ParsedPost) => {
    const key = `${post.fileId}-${post.number}`;
    try {
      await navigator.clipboard.writeText(post.prompt);
      setCopiedId(key);
      setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      // Clipboard blocked; ignore
    }
  };

  return (
    <section aria-label="All 40 SEO Prompts" className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            All 40 Article Prompts
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Search any topic across all four HTML files, copy prompts directly, or download the source batch.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative min-w-[260px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 40 topics…"
              className="w-full pl-10 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setSelectedBatch('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedBatch === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({allPosts.length})
            </button>
            {files.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedBatch(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors tabular-nums ${
                  selectedBatch === f.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.rangeLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No prompts matched your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedBatch('all');
              }}
              className="px-4 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filtered.map((post) => {
              const key = `${post.fileId}-${post.number}`;
              const isCopied = copiedId === key;
              const sourceFile = files.find((f) => f.id === post.fileId);

              return (
                <div
                  key={key}
                  className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums">
                        #{post.number.padStart(2, '0')}
                      </span>
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        {post.title}
                      </h2>
                      {sourceFile && (
                        <span className="text-xs text-slate-500">
                          · Batch {sourceFile.rangeLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {post.prompt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {sourceFile && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenFile(sourceFile.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Preview File</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadFile(sourceFile)}
                          aria-label={`Download ${sourceFile.downloadName}`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>HTML</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(post)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
