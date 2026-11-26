export interface HtmlFileDescriptor {
  id: string;
  rangeLabel: string;
  title: string;
  subtitle: string;
  fileName: string;
  downloadName: string;
  url: string;
  edition: string;
}

export interface ParsedPost {
  number: string;
  title: string;
  prompt: string;
  fileId: string;
  fileTitle: string;
}

export interface LoadedFileData {
  html: string;
  sizeBytes: number;
  posts: ParsedPost[];
}

export const SEO_HTML_FILES: HtmlFileDescriptor[] = [
  {
    id: 'batch-1',
    rangeLabel: '01–10',
    title: '1–10 Posts | Describe Only SEO Setup',
    subtitle: 'Core tech foundations: Cloud, API, ML, Cybersecurity, Blockchain & more',
    fileName: '1-10_Describe_Only_SEO_Setup_fad9b1c8.html',
    downloadName: '1-10_Describe_Only_SEO_Setup.html',
    url: '/assets/aistudio/1-10_Describe_Only_SEO_Setup_fad9b1c8.html',
    edition: 'Core Topics',
  },
  {
    id: 'batch-2',
    rangeLabel: '11–20',
    title: '11–20 Posts | Describe Only SEO Setup',
    subtitle: 'Modern infrastructure & AI: Edge, CDN, Serverless, Web3, Zero Trust, AI Agents',
    fileName: '11-20_Describe_Only_SEO_Setup_a5d26207.html',
    downloadName: '11-20_Describe_Only_SEO_Setup.html',
    url: '/assets/aistudio/11-20_Describe_Only_SEO_Setup_a5d26207.html',
    edition: 'Lower Competition',
  },
  {
    id: 'batch-3',
    rangeLabel: '21–30',
    title: '21–30 Posts | Describe Only SEO Setup (2027)',
    subtitle: 'AI engineering stack: RAG, Vector DB, Multimodal, Fine-Tuning, LLMs',
    fileName: '21-30_Describe_Only_SEO_Setup_ac38996a.html',
    downloadName: '21-30_Describe_Only_SEO_Setup_2027.html',
    url: '/assets/aistudio/21-30_Describe_Only_SEO_Setup_ac38996a.html',
    edition: '2027 AI Focused',
  },
  {
    id: 'batch-4',
    rangeLabel: '31–40',
    title: '31–40 Posts | Describe Only SEO Setup (2027)',
    subtitle: 'Practical web & AI concepts: Webhooks, OAuth, JWT, Caching, Embeddings',
    fileName: '31-40_Describe_Only_SEO_Setup_a438301b.html',
    downloadName: '31-40_Describe_Only_SEO_Setup_2027.html',
    url: '/assets/aistudio/31-40_Describe_Only_SEO_Setup_a438301b.html',
    edition: '2027 High Intent',
  },
];

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return `${kb.toFixed(1)} KB`;
}

export function parsePostsFromHtml(
  html: string,
  fileId: string,
  fileTitle: string
): ParsedPost[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const cards = Array.from(doc.querySelectorAll('.post-card'));

  return cards.map((card) => {
    const numEl = card.querySelector('.post-num');
    const titleEl = card.querySelector('.post-title');
    const textEl = card.querySelector('.copy-text');

    return {
      number: numEl?.textContent?.trim() ?? '',
      title: titleEl?.textContent?.trim() ?? 'Untitled Post',
      prompt: textEl?.textContent?.trim() ?? '',
      fileId,
      fileTitle,
    };
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
