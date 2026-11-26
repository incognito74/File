import { Check, Download, FileCode2, Search } from 'lucide-react';
import {
  formatBytes,
  HtmlFileDescriptor,
  LoadedFileData,
} from '../data/files';

interface FileSidebarProps {
  files: HtmlFileDescriptor[];
  loadedMap: Record<string, LoadedFileData>;
  selectedId: string;
  searchQuery: string;
  downloadedIds: Record<string, boolean>;
  onSearchChange: (q: string) => void;
  onSelectFile: (id: string) => void;
  onDownloadFile: (file: HtmlFileDescriptor) => void;
}

export function FileSidebar({
  files,
  loadedMap,
  selectedId,
  searchQuery,
  downloadedIds,
  onSearchChange,
  onSelectFile,
  onDownloadFile,
}: FileSidebarProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFiles = files.filter((file) => {
    if (!normalizedQuery) return true;
    const inMeta =
      file.title.toLowerCase().includes(normalizedQuery) ||
      file.subtitle.toLowerCase().includes(normalizedQuery) ||
      file.fileName.toLowerCase().includes(normalizedQuery) ||
      file.rangeLabel.toLowerCase().includes(normalizedQuery);
    if (inMeta) return true;
    const loaded = loadedMap[file.id];
    if (!loaded) return false;
    return loaded.posts.some(
      (post) =>
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.prompt.toLowerCase().includes(normalizedQuery) ||
        post.number.includes(normalizedQuery)
    );
  });

  return (
    <aside className="w-full lg:w-[340px] xl:w-[360px] shrink-0 flex flex-col gap-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <label htmlFor="file-search" className="sr-only">
          Search files or topics
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="file-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by file or topic (e.g. RAG, OAuth)…"
            className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            HTML Files
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {filteredFiles.length} of {files.length}
          </span>
        </div>

        {filteredFiles.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No HTML files match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="px-4 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
            >
              Clear Filter
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200" role="listbox" aria-label="HTML files">
            {filteredFiles.map((file) => {
              const isSelected = file.id === selectedId;
              const loaded = loadedMap[file.id];
              const isDownloaded = Boolean(downloadedIds[file.id]);
              const postCount = loaded ? loaded.posts.length : 10;
              const sizeText = loaded ? formatBytes(loaded.sizeBytes) : 'Loading…';

              return (
                <li
                  key={file.id}
                  className={`transition-colors ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="p-4 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectFile(file.id)}
                      aria-selected={isSelected}
                      className="text-left w-full flex items-start gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                    >
                      <div
                        className={`mt-0.5 w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <FileCode2 className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-slate-900 truncate">
                            Posts {file.rangeLabel}
                          </span>
                          <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                            {sizeText}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {file.subtitle}
                        </p>
                        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                          <span>{postCount} prompts</span>
                          <span aria-hidden="true">·</span>
                          <span>{file.edition}</span>
                          <span aria-hidden="true">·</span>
                          <span>HTML</span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono text-[11px] text-slate-500 truncate">
                        {file.downloadName}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDownloadFile(file)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isDownloaded
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/50'
                        }`}
                      >
                        {isDownloaded ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Download</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
