import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  ListChecks,
} from 'lucide-react';
import {
  formatBytes,
  HtmlFileDescriptor,
  LoadedFileData,
} from '../data/files';

export type PreviewMode = 'live' | 'posts' | 'source';

interface PreviewWorkspaceProps {
  file: HtmlFileDescriptor;
  loadedData: LoadedFileData | undefined;
  isLoading: boolean;
  error: string | null;
  isDownloaded: boolean;
  onDownload: (file: HtmlFileDescriptor) => void;
  onRetry: () => void;
}

export function PreviewWorkspace({
  file,
  loadedData,
  isLoading,
  error,
  isDownloaded,
  onDownload,
  onRetry,
}: PreviewWorkspaceProps) {
  const [mode, setMode] = useState<PreviewMode>('live');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      // Clipboard blocked in restricted context; ignore gracefully
    }
  };

  const sizeLabel = loadedData ? formatBytes(loadedData.sizeBytes) : '—';
  const posts = loadedData?.posts ?? [];

  return (
    <section
      aria-label="File preview workspace"
      className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
    >
      {/* Contextual Toolbar */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
            <span>Batch {file.rangeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{posts.length || 10} posts</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{sizeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{file.edition}</span>
          </div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-1 truncate">
            {file.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Segmented Mode Control */}
          <div
            role="tablist"
            aria-label="View mode"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'live'}
              onClick={() => setMode('live')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'live'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live View</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'posts'}
              onClick={() => setMode('posts')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'posts'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prompts ({posts.length || 10})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'source'}
              onClick={() => setMode('source')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'source'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>HTML Code</span>
            </button>
          </div>

          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Raw</span>
          </a>

          <button
            type="button"
            onClick={() => onDownload(file)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isDownloaded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Downloaded</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download HTML</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Body Area */}
      <div className="flex-1 min-h-[640px] flex flex-col bg-slate-50">
        {mode === 'live' && (
          <iframe
            key={file.id}
            src={file.url}
            title={file.title}
            className="w-full flex-1 min-h-[680px] border-0 bg-white"
          />
        )}

        {mode === 'posts' && (
          <div className="p-4 sm:p-6">
            {isLoading && !loadedData ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-32 bg-white border border-slate-200 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : error && !loadedData ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                <p className="text-sm text-slate-700 mb-3">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  Retry Load
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {posts.map((post) => {
                  const key = `${file.id}-${post.number}`;
                  const isCopied = copiedKey === key;
                  return (
                    <div key={key} className="p-5 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-baseline gap-3 min-w-0">
                          <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums shrink-0">
                            {post.number.padStart(2, '0')}.
                          </span>
                          <h3 className="font-display text-base font-semibold text-slate-900">
                            {post.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(post.prompt, key)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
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
                              <span>Copy Prompt</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed pl-7">
                        {post.prompt}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {mode === 'source' && (
          <div className="flex flex-col flex-1">
            <div className="px-4 sm:px-6 py-2.5 bg-slate-900 text-slate-300 border-b border-slate-800 flex items-center justify-between gap-4">
              <span className="font-mono text-xs truncate">
                {file.fileName}
              </span>
              {loadedData && (
                <button
                  type="button"
                  onClick={() => handleCopy(loadedData.html, `source-${file.id}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === `source-${file.id}` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied HTML</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy HTML</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="flex-1 bg-slate-950 text-slate-200 p-4 sm:p-6 overflow-auto max-h-[680px]">
              {loadedData ? (
                <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap break-words">
                  <code>{loadedData.html}</code>
                </pre>
              ) : (
                <p className="font-mono text-xs text-slate-400">
                  Loading HTML source…
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
