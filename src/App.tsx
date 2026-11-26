import { useCallback, useEffect, useState } from 'react';
import JSZip from 'jszip';
import { FileSidebar } from './components/FileSidebar';
import { Header, WorkspaceSection } from './components/Header';
import { PreviewWorkspace } from './components/PreviewWorkspace';
import { PromptDirectory } from './components/PromptDirectory';
import {
  formatBytes,
  HtmlFileDescriptor,
  LoadedFileData,
  parsePostsFromHtml,
  SEO_HTML_FILES,
  triggerBlobDownload,
} from './data/files';

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('viewer');
  const [selectedId, setSelectedId] = useState<string>(SEO_HTML_FILES[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loadedMap, setLoadedMap] = useState<Record<string, LoadedFileData>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<Record<string, boolean>>({});
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAllFiles = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const results = await Promise.all(
        SEO_HTML_FILES.map(async (file) => {
          const response = await fetch(file.url);
          if (!response.ok) {
            throw new Error(`Unable to load ${file.fileName}`);
          }
          const html = await response.text();
          const sizeBytes = new Blob([html], { type: 'text/html' }).size;
          const posts = parsePostsFromHtml(html, file.id, file.title);
          return [file.id, { html, sizeBytes, posts }] as const;
        })
      );

      const nextMap: Record<string, LoadedFileData> = {};
      for (const [id, data] of results) {
        nextMap[id] = data;
      }
      setLoadedMap(nextMap);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Failed to load the HTML files.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllFiles();
  }, [loadAllFiles]);

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => {
      setNotice((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const handleDownloadFile = async (file: HtmlFileDescriptor) => {
    try {
      const cached = loadedMap[file.id];
      let htmlText = cached?.html;

      if (!htmlText) {
        const res = await fetch(file.url);
        if (!res.ok) throw new Error('Download failed');
        htmlText = await res.text();
      }

      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      triggerBlobDownload(blob, file.downloadName);
      setDownloadedIds((prev) => ({ ...prev, [file.id]: true }));
      showNotice(`Downloaded ${file.downloadName}`);
    } catch {
      showNotice(`Could not download ${file.downloadName}`);
    }
  };

  const handleDownloadAll = async () => {
    if (isZipping) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      await Promise.all(
        SEO_HTML_FILES.map(async (file) => {
          const cached = loadedMap[file.id];
          const html =
            cached?.html ??
            (await fetch(file.url).then((r) => {
              if (!r.ok) throw new Error(`Failed to fetch ${file.fileName}`);
              return r.text();
            }));
          zip.file(file.downloadName, html);
        })
      );

      const archiveBlob = await zip.generateAsync({ type: 'blob' });
      triggerBlobDownload(archiveBlob, 'Describe_Only_SEO_Setup_All_Files.zip');
      const allMarked: Record<string, boolean> = {};
      for (const f of SEO_HTML_FILES) allMarked[f.id] = true;
      setDownloadedIds(allMarked);
      showNotice('Downloaded all 4 HTML files as ZIP');
    } catch {
      showNotice('Could not create ZIP archive');
    } finally {
      setIsZipping(false);
    }
  };

  const selectedFile =
    SEO_HTML_FILES.find((f) => f.id === selectedId) ?? SEO_HTML_FILES[0];

  const totalBytes = Object.values(loadedMap).reduce(
    (sum, item) => sum + item.sizeBytes,
    0
  );
  const totalPosts = Object.values(loadedMap).reduce(
    (sum, item) => sum + item.posts.length,
    0
  );

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onDownloadAll={handleDownloadAll}
        isZipping={isZipping}
        totalFiles={SEO_HTML_FILES.length}
      />

      {/* Mobile section switcher */}
      <div className="sm:hidden border-b border-slate-200 bg-white px-4 py-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSection('viewer')}
          className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
            activeSection === 'viewer'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          Files &amp; Preview
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('directory')}
          className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
            activeSection === 'directory'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          All 40 Prompts
        </button>
      </div>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Summary strip */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600 tabular-nums">
            <span className="font-medium text-slate-900">
              Describe Only SEO Setup Collection
            </span>
            <span aria-hidden="true">·</span>
            <span>{SEO_HTML_FILES.length} HTML files</span>
            <span aria-hidden="true">·</span>
            <span>{totalPosts || 40} article prompts</span>
            {totalBytes > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs">{formatBytes(totalBytes)} total</span>
              </>
            )}
          </div>

          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="text-xs font-medium text-emerald-700"
            >
              {notice}
            </div>
          )}
        </div>

        {activeSection === 'viewer' ? (
          <div className="flex flex-col lg:flex-row items-stretch gap-6">
            <FileSidebar
              files={SEO_HTML_FILES}
              loadedMap={loadedMap}
              selectedId={selectedFile.id}
              searchQuery={searchQuery}
              downloadedIds={downloadedIds}
              onSearchChange={setSearchQuery}
              onSelectFile={(id) => setSelectedId(id)}
              onDownloadFile={handleDownloadFile}
            />

            <PreviewWorkspace
              file={selectedFile}
              loadedData={loadedMap[selectedFile.id]}
              isLoading={isLoading}
              error={loadError}
              isDownloaded={Boolean(downloadedIds[selectedFile.id])}
              onDownload={handleDownloadFile}
              onRetry={() => void loadAllFiles()}
            />
          </div>
        ) : (
          <PromptDirectory
            files={SEO_HTML_FILES}
            loadedMap={loadedMap}
            onOpenFile={(fileId) => {
              setSelectedId(fileId);
              setActiveSection('viewer');
            }}
            onDownloadFile={handleDownloadFile}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>SEO File Vault · Describe Only Format (Posts 1–40)</span>
          <div className="flex flex-wrap items-center gap-4">
            {SEO_HTML_FILES.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => handleDownloadFile(file)}
                className="text-slate-600 hover:text-blue-600 hover:underline transition-colors cursor-pointer tabular-nums"
              >
                {file.rangeLabel}.html
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
