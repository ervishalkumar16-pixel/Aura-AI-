import JSZip from 'jszip';
import {
  ArrowLeft,
  Code2,
  Download,
  ExternalLink,
  Globe,
  Mic,
  Monitor,
  Plus,
  Save,
  Search,
  Smartphone,
  Tablet,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { StudioCollageBanner } from '../components/StudioCollageBanner';
import { useAura } from '../context/AuraContext';
import { WEBSITE_TEMPLATES } from '../data/catalogues';

interface SiteRecord {
  slug: string;
  title: string;
  html: string;
  css: string;
  js: string;
  created_at: string;
}

export function WebsitesPage() {
  const { setModelModalOpen, apiFetch, refreshLibrary, refreshAll, toast, t } = useAura();

  const [prompt, setPrompt] = useState('');
  const [tab, setTab] = useState<'templates' | 'mysites'>('templates');
  const [search, setSearch] = useState('');
  const [building, setBuilding] = useState(false);

  const [mySites, setMySites] = useState<SiteRecord[]>([]);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [siteTitle, setSiteTitle] = useState('');
  const [html, setHtml] = useState('');
  const [css, setCss] = useState('');
  const [js, setJs] = useState('');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [codeTab, setCodeTab] = useState<'preview' | 'html' | 'css' | 'js'>('preview');
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<SiteRecord[]>('/api/websites/my').then(setMySites).catch(() => {});
  }, [apiFetch]);

  const handleBuild = async () => {
    if (!prompt.trim()) {
      toast('Describe the website you want to build', 'info');
      return;
    }
    setBuilding(true);
    setPublishedUrl(null);
    try {
      const res = await apiFetch<{ title: string; html: string; css: string; js: string }>('/api/websites/generate', {
        method: 'POST',
        body: JSON.stringify({ prompt }),
      });
      setSiteTitle(res.title || 'AURA Generated Site');
      setHtml(res.html || '');
      setCss(res.css || '');
      setJs(res.js || '');
      setWorkspaceOpen(true);
      setCodeTab('preview');
      refreshAll();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Website build failed', 'error');
    } finally {
      setBuilding(false);
    }
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    const indexHtml = `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${siteTitle}</title>\n  <link rel="stylesheet" href="styles.css" />\n</head>\n<body>\n${html}\n<script src="script.js"></script>\n</body>\n</html>`;
    zip.file('index.html', indexHtml);
    zip.file('styles.css', css);
    zip.file('script.js', js);
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${siteTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'aura-website'}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Downloaded website ZIP', 'success');
  };

  const handlePublish = async () => {
    try {
      const res = await apiFetch<{ slug: string; url: string; note: string }>('/api/websites/publish', {
        method: 'POST',
        body: JSON.stringify({ title: siteTitle, html, css, js }),
      });
      setPublishedUrl(res.url);
      await apiFetch('/api/library', {
        method: 'POST',
        body: JSON.stringify({ type: 'website', title: siteTitle, content: { slug: res.slug, url: res.url, html, css, js } }),
      });
      await refreshLibrary();
      apiFetch<SiteRecord[]>('/api/websites/my').then(setMySites).catch(() => {});
      toast('Website saved & published to server link', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Publish failed', 'error');
    }
  };

  const srcDoc = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><style>${css}</style></head><body>${html}<script>${js}</script></body></html>`;

  if (workspaceOpen) {
    const frameW = viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '768px' : '375px';
    return (
      <div className="h-full flex flex-col bg-white dark:bg-[#0F1115]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#EAEAEA] dark:border-[#262A34]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setWorkspaceOpen(false)}
              className="flex items-center gap-1 text-[13px] text-[#666] hover:text-[#171717]"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <input
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="text-[15px] font-semibold bg-transparent focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#F7F7F8] dark:bg-[#171A21] p-1 rounded-xl">
            {(['preview', 'html', 'css', 'js'] as const).map((tKey) => (
              <button
                key={tKey}
                type="button"
                onClick={() => setCodeTab(tKey)}
                className={`px-3 py-1 rounded-lg text-[12px] font-medium uppercase ${
                  codeTab === tKey ? 'bg-white dark:bg-[#20242D] shadow-2xs' : 'text-[#777]'
                }`}
              >
                {tKey}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {codeTab === 'preview' && (
              <div className="hidden sm:flex items-center gap-1 border border-[#EAEAEA] dark:border-[#262A34] rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  className={`p-1.5 rounded-lg ${viewport === 'desktop' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : ''}`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('tablet')}
                  className={`p-1.5 rounded-lg ${viewport === 'tablet' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : ''}`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  className={`p-1.5 rounded-lg ${viewport === 'mobile' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : ''}`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadZip}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium"
            >
              <Download className="w-3.5 h-3.5" /> ZIP
            </button>
            <button
              type="button"
              onClick={handlePublish}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#16A36A] text-white text-[12.5px] font-medium"
            >
              <Save className="w-3.5 h-3.5" /> Save & Publish
            </button>
          </div>
        </div>

        {publishedUrl && (
          <div className="px-4 py-2 bg-[#16A36A]/10 border-b border-[#16A36A]/20 flex items-center justify-between text-[12.5px]">
            <span>
              Hosted on AURA AI server: <code className="font-mono">{window.location.origin + publishedUrl}</code>
            </span>
            <a
              href={publishedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 font-medium text-[#16A36A]"
            >
              Open Live Link <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <div className="flex-1 overflow-auto p-4 bg-[#F7F7F8] dark:bg-[#14171D] flex justify-center">
          {codeTab === 'preview' ? (
            <iframe
              title="Website Preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              style={{ width: frameW }}
              className="h-full min-h-[500px] bg-white rounded-xl border border-[#EAEAEA] dark:border-[#262A34] shadow-sm transition-all"
            />
          ) : (
            <div className="w-full max-w-[960px] flex flex-col rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] overflow-hidden">
              <div className="px-4 py-2 border-b border-[#EAEAEA] dark:border-[#262A34] flex items-center gap-2 text-[12px] font-mono text-[#777]">
                <Code2 className="w-4 h-4" /> Editing {codeTab.toUpperCase()}
              </div>
              <textarea
                value={codeTab === 'html' ? html : codeTab === 'css' ? css : js}
                onChange={(e) => {
                  if (codeTab === 'html') setHtml(e.target.value);
                  else if (codeTab === 'css') setCss(e.target.value);
                  else setJs(e.target.value);
                }}
                className="flex-1 p-4 font-mono text-[13px] bg-transparent focus:outline-none resize-none"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0F1115]">
      <StudioCollageBanner variant="website" />

      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 -mt-6 relative z-10 pb-14 space-y-8">
        <div className="text-center">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#171717] dark:text-white">
            {t.studios.websitesTitle}
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#9CA3AF] mt-1">{t.studios.websitesSubtitle}</p>
        </div>

        {/* Prompt Composer matching video 00:28 */}
        <div className="max-w-[700px] mx-auto rounded-[24px] bg-white dark:bg-[#171A21] border border-[#E5E7EB] dark:border-[#262A34] shadow-[0_6px_28px_rgba(0,0,0,0.05)] p-4">
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the website you want — who it's for, what it should say, and the pages you need..."
            className="w-full resize-none bg-transparent text-[14.5px] text-[#171717] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none"
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBuild}
                disabled={building || !prompt.trim()}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{building ? 'Building...' : 'Build'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setModelModalOpen(true)}
                className="px-3 py-1.5 rounded-full text-[13px] font-medium text-[#444] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
              >
                Auto ▾
              </button>
              <button type="button" className="w-8 h-8 rounded-full flex items-center justify-center text-[#666]">
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs & Search matching video 00:27-00:28 */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F7F8] dark:bg-[#171A21]">
              <button
                type="button"
                onClick={() => setTab('templates')}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium ${
                  tab === 'templates' ? 'bg-white dark:bg-[#20242D] shadow-2xs' : 'text-[#777]'
                }`}
              >
                Templates
              </button>
              <button
                type="button"
                onClick={() => setTab('mysites')}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium ${
                  tab === 'mysites' ? 'bg-white dark:bg-[#20242D] shadow-2xs' : 'text-[#777]'
                }`}
              >
                My sites ({mySites.length})
              </button>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[12.5px]"
              />
            </div>
          </div>

          {tab === 'templates' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {WEBSITE_TEMPLATES.filter((w) => w.name.toLowerCase().includes(search.toLowerCase())).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setSiteTitle(tpl.name);
                    setHtml(tpl.html);
                    setCss(tpl.css);
                    setJs(tpl.js);
                    setWorkspaceOpen(true);
                    setCodeTab('preview');
                  }}
                  className="group text-left space-y-2.5"
                >
                  <div
                    className="aspect-[16/10] rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] p-5 flex flex-col justify-between overflow-hidden transition-transform group-hover:scale-[1.01]"
                    style={{ backgroundColor: tpl.bg, color: tpl.fg }}
                  >
                    <div className="text-[11px] font-medium opacity-65">{tpl.fontLabel}</div>
                    <div className="text-[20px] font-semibold tracking-tight leading-snug">{tpl.previewHeadline}</div>
                    <div className="h-1.5 w-14 rounded-full" style={{ backgroundColor: tpl.accent }} />
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-[#171717] dark:text-white">{tpl.name}</div>
                    <div className="text-[12.5px] text-[#777] dark:text-[#9CA3AF]">{tpl.description}</div>
                  </div>
                </button>
              ))}
            </div>
          ) : mySites.length === 0 ? (
            <div className="py-12 text-center text-[13.5px] text-[#777] border border-dashed border-[#EAEAEA] dark:border-[#262A34] rounded-2xl">
              <Globe className="w-8 h-8 mx-auto mb-2 text-[#999]" />
              No saved sites yet. Describe an idea above or customize a template and click Save & Publish.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {mySites.map((s) => (
                <div
                  key={s.slug}
                  className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[14.5px] font-semibold">{s.title}</div>
                    <div className="text-[12px] text-[#777] font-mono mt-0.5">/sites/{s.slug}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSiteTitle(s.title);
                        setHtml(s.html);
                        setCss(s.css);
                        setJs(s.js);
                        setPublishedUrl(`/sites/${s.slug}`);
                        setWorkspaceOpen(true);
                      }}
                      className="flex-1 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium"
                    >
                      Edit
                    </button>
                    <a
                      href={`/sites/${s.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[12.5px] font-medium flex items-center gap-1"
                    >
                      Open <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
