import { jsPDF } from 'jspdf';
import PptxGenJS from 'pptxgenjs';
import {
  ArrowLeft,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Globe,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { StudioCollageBanner } from '../components/StudioCollageBanner';
import { useAura } from '../context/AuraContext';
import { SLIDE_CATEGORIES, SLIDE_TEMPLATES, type SlideTemplateItem } from '../data/catalogues';

interface OutlineSlide {
  heading: string;
  bullets: string[];
  layout: string;
}

interface FullSlide extends OutlineSlide {
  subheading: string;
  speakerNotes: string;
}

export function SlidesPage() {
  const { setModelModalOpen, apiFetch, refreshLibrary, refreshAll, toast, t } = useAura();

  const [prompt, setPrompt] = useState('');
  const [slideCount, setSlideCount] = useState(6);
  const [mode, setMode] = useState<'Professional' | 'Standard'>('Professional');
  const [language, setLanguage] = useState('English');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const [step, setStep] = useState<'compose' | 'outline' | 'deck'>('compose');
  const [loading, setLoading] = useState(false);

  const [deckTitle, setDeckTitle] = useState('');
  const [deckSubtitle, setDeckSubtitle] = useState('');
  const [outline, setOutline] = useState<OutlineSlide[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<SlideTemplateItem>(SLIDE_TEMPLATES[0]);
  const [slides, setSlides] = useState<FullSlide[]>([]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const filteredTemplates = SLIDE_TEMPLATES.filter((tpl) => {
    if (category !== 'All' && tpl.category !== category) return false;
    if (search.trim() && !tpl.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleGenerateOutline = async () => {
    if (!prompt.trim()) {
      toast('Describe the presentation you need first', 'info');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ title: string; subtitle: string; slides: OutlineSlide[] }>('/api/slides/outline', {
        method: 'POST',
        body: JSON.stringify({ topic: prompt, slideCount, mode, language }),
      });
      setDeckTitle(res.title || prompt);
      setDeckSubtitle(res.subtitle || '');
      setOutline(res.slides || []);
      setStep('outline');
      refreshAll();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Outline generation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBuildDeck = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ title: string; subtitle: string; slides: FullSlide[] }>('/api/slides/generate', {
        method: 'POST',
        body: JSON.stringify({
          title: deckTitle,
          subtitle: deckSubtitle,
          outline,
          templateName: selectedTemplate.name,
          language,
        }),
      });
      setDeckTitle(res.title || deckTitle);
      setDeckSubtitle(res.subtitle || deckSubtitle);
      setSlides(res.slides || []);
      setActiveSlideIdx(0);
      setStep('deck');
      refreshAll();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Deck generation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPptx = async () => {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_16x9';
    const bgHex = selectedTemplate.bg.replace('#', '');
    const fgHex = selectedTemplate.fg.replace('#', '');
    const accHex = selectedTemplate.accent.replace('#', '');

    const titleSlide = pptx.addSlide();
    titleSlide.background = { color: bgHex };
    titleSlide.addText(deckTitle, {
      x: 0.8,
      y: 1.8,
      w: 8.4,
      h: 1.2,
      fontSize: 34,
      bold: true,
      color: fgHex,
    });
    titleSlide.addText(deckSubtitle, {
      x: 0.8,
      y: 3.1,
      w: 8.4,
      h: 0.8,
      fontSize: 16,
      color: accHex,
    });

    for (const s of slides) {
      const slide = pptx.addSlide();
      slide.background = { color: bgHex };
      slide.addText(s.heading, {
        x: 0.7,
        y: 0.6,
        w: 8.6,
        h: 0.7,
        fontSize: 24,
        bold: true,
        color: fgHex,
      });
      if (s.subheading) {
        slide.addText(s.subheading, {
          x: 0.7,
          y: 1.25,
          w: 8.6,
          h: 0.4,
          fontSize: 13,
          color: accHex,
        });
      }
      slide.addText(
        s.bullets.map((b) => `• ${b}`).join('\n'),
        {
          x: 0.7,
          y: 1.85,
          w: 8.6,
          h: 3.2,
          fontSize: 15,
          color: fgHex,
          valign: 'top',
          lineSpacingMultiple: 1.35,
        }
      );
      if (s.speakerNotes) {
        slide.addNotes(s.speakerNotes);
      }
    }

    await pptx.writeFile({ fileName: `${deckTitle.slice(0, 32) || 'aura-presentation'}.pptx` });
    toast('Exported PPTX file', 'success');
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();

    doc.setFontSize(26);
    doc.text(deckTitle, 56, 180, { maxWidth: pageW - 112 });
    doc.setFontSize(14);
    doc.text(deckSubtitle || '', 56, 230, { maxWidth: pageW - 112 });

    slides.forEach((s) => {
      doc.addPage();
      doc.setFontSize(22);
      doc.text(s.heading, 56, 80, { maxWidth: pageW - 112 });
      if (s.subheading) {
        doc.setFontSize(12);
        doc.text(s.subheading, 56, 110, { maxWidth: pageW - 112 });
      }
      doc.setFontSize(13);
      let y = 155;
      s.bullets.forEach((b) => {
        const lines = doc.splitTextToSize(`• ${b}`, pageW - 112) as string[];
        doc.text(lines, 56, y);
        y += lines.length * 18 + 10;
      });
    });

    doc.save(`${deckTitle.slice(0, 32) || 'aura-presentation'}.pdf`);
    toast('Exported PDF file', 'success');
  };

  const handleSaveToLibrary = async () => {
    await apiFetch('/api/library', {
      method: 'POST',
      body: JSON.stringify({
        type: 'presentation',
        title: deckTitle || 'Untitled Presentation',
        content: { title: deckTitle, subtitle: deckSubtitle, template: selectedTemplate.name, slides },
      }),
    });
    await refreshLibrary();
    toast('Saved presentation to Library', 'success');
  };

  const activeSlide = slides[activeSlideIdx];

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0F1115]">
      {step === 'compose' && (
        <>
          <StudioCollageBanner variant="slides" />
          <div className="max-w-[1060px] mx-auto px-4 sm:px-6 -mt-6 relative z-10 pb-14 space-y-8">
            <div className="text-center">
              <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#171717] dark:text-white">
                {t.studios.slidesTitle}
              </h1>
              <p className="text-[14px] text-[#777] dark:text-[#9CA3AF] mt-1">{t.studios.slidesSubtitle}</p>
            </div>

            {/* Composer matching video 00:31 */}
            <div className="max-w-[700px] mx-auto rounded-[24px] bg-white dark:bg-[#171A21] border border-[#E5E7EB] dark:border-[#262A34] shadow-[0_6px_28px_rgba(0,0,0,0.05)] p-4">
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your presentation — topic, audience, and what it should cover..."
                className="w-full resize-none bg-transparent text-[14.5px] text-[#171717] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    value={slideCount}
                    onChange={(e) => setSlideCount(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[12.5px]"
                  >
                    <option value={5}>5 Slides</option>
                    <option value={6}>6 Slides (Auto)</option>
                    <option value={8}>8 Slides</option>
                    <option value={10}>10 Slides</option>
                    <option value={12}>12 Slides</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setMode((m) => (m === 'Professional' ? 'Standard' : 'Professional'))}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#347FE0]" />
                    <span>{mode}</span>
                  </button>

                  <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px]">
                    <Globe className="w-3.5 h-3.5 text-[#777]" />
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-transparent focus:outline-none"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                      <option value="Bengali">Bengali</option>
                      <option value="Nepali">Nepali</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModelModalOpen(true)}
                    className="px-3 py-1.5 rounded-full text-[13px] font-medium text-[#444] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                  >
                    Auto ▾
                  </button>
                  <button
                    type="button"
                    disabled={loading || !prompt.trim()}
                    onClick={handleGenerateOutline}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium disabled:opacity-40"
                  >
                    <span>{loading ? 'Drafting...' : 'Generate Outline'}</span>
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Templates Gallery matching video 00:30 */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-[17px] font-semibold text-[#171717] dark:text-white">Templates</h2>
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

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {SLIDE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      category === cat
                        ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]'
                        : 'text-[#666] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {filteredTemplates.map((tpl) => {
                  const selected = selectedTemplate.id === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setSelectedTemplate(tpl);
                        if (!prompt.trim()) setPrompt(`Create a ${tpl.category.toLowerCase()} presentation in the ${tpl.name} visual style`);
                        toast(`Selected "${tpl.name}" template`, 'success');
                      }}
                      className="group text-left space-y-2"
                    >
                      <div
                        className={`aspect-[16/10] rounded-xl p-4 flex flex-col justify-between border transition-all ${
                          selected ? 'ring-2 ring-[#347FE0] border-transparent' : 'border-[#EAEAEA] dark:border-[#262A34]'
                        }`}
                        style={{ backgroundColor: tpl.bg, color: tpl.fg }}
                      >
                        <div className="text-[15px] font-bold tracking-tight leading-tight">{tpl.previewHeadline}</div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] opacity-75 truncate">{tpl.previewSub}</span>
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: tpl.accent }} />
                        </div>
                      </div>
                      <div className="text-[13px] font-medium text-[#171717] dark:text-white">{tpl.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* STEP 2: EDITABLE OUTLINE */}
      {step === 'outline' && (
        <div className="max-w-[820px] mx-auto px-4 py-8 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep('compose')}
              className="flex items-center gap-1.5 text-[13px] text-[#666] hover:text-[#171717]"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <span className="text-[12.5px] text-[#777]">Template: {selectedTemplate.name}</span>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={deckTitle}
              onChange={(e) => setDeckTitle(e.target.value)}
              className="w-full text-[24px] font-semibold bg-transparent border-b border-transparent focus:border-[#EAEAEA] focus:outline-none pb-1"
            />
            <input
              type="text"
              value={deckSubtitle}
              onChange={(e) => setDeckSubtitle(e.target.value)}
              placeholder="Presentation subtitle..."
              className="w-full text-[14px] text-[#777] bg-transparent focus:outline-none"
            />
          </div>

          <div className="space-y-3">
            {outline.map((sl, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-mono text-[#888]">Slide {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setOutline((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-[#DE5264] p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={sl.heading}
                  onChange={(e) => {
                    const copy = [...outline];
                    copy[idx] = { ...copy[idx], heading: e.target.value };
                    setOutline(copy);
                  }}
                  className="w-full font-semibold text-[15px] bg-transparent focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={sl.bullets.join('\n')}
                  onChange={(e) => {
                    const copy = [...outline];
                    copy[idx] = { ...copy[idx], bullets: e.target.value.split('\n').filter(Boolean) };
                    setOutline(copy);
                  }}
                  className="w-full text-[13px] text-[#555] dark:text-[#D1D5DB] bg-transparent focus:outline-none"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() => setOutline((prev) => [...prev, { heading: 'New Slide', bullets: ['Key point'], layout: 'bullets' }])}
              className="flex items-center gap-1.5 text-[13px] font-medium text-[#347FE0]"
            >
              <Plus className="w-4 h-4" /> Add Slide
            </button>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={loading || outline.length === 0}
              onClick={handleBuildDeck}
              className="px-6 py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-medium"
            >
              {loading ? 'Building Slides...' : 'Build Full Presentation'}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: FULL DECK VIEWER, EDITOR & EXPORTS */}
      {step === 'deck' && activeSlide && (
        <div className="max-w-[1120px] mx-auto px-4 py-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep('outline')}
                className="flex items-center gap-1 text-[13px] text-[#666] hover:text-[#171717]"
              >
                <ArrowLeft className="w-4 h-4" /> Outline
              </button>
              <h2 className="text-[17px] font-semibold truncate max-w-[300px]">{deckTitle}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveToLibrary}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium"
              >
                <Save className="w-3.5 h-3.5" /> Save to Library
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium"
              >
                <FileDown className="w-3.5 h-3.5" /> Export PDF
              </button>
              <button
                type="button"
                onClick={handleExportPptx}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[12.5px] font-medium"
              >
                <Download className="w-3.5 h-3.5" /> Export PPTX
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Slide Preview Canvas */}
            <div className="lg:col-span-2 space-y-3">
              <div
                className="aspect-[16/9] rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] p-8 sm:p-12 flex flex-col justify-between shadow-sm"
                style={{ backgroundColor: selectedTemplate.bg, color: selectedTemplate.fg }}
              >
                <div>
                  <div className="text-[12px] font-semibold tracking-wider uppercase" style={{ color: selectedTemplate.accent }}>
                    {selectedTemplate.name} · Slide {activeSlideIdx + 1} / {slides.length}
                  </div>
                  <h3 className="mt-3 text-[24px] sm:text-[32px] font-bold leading-tight">{activeSlide.heading}</h3>
                  {activeSlide.subheading && (
                    <p className="mt-1.5 text-[14px] opacity-75">{activeSlide.subheading}</p>
                  )}
                </div>

                <ul className="space-y-2.5 text-[15px] sm:text-[17px]">
                  {activeSlide.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: selectedTemplate.accent }} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={activeSlideIdx === 0}
                  onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <span className="text-[12.5px] text-[#777] tabular-nums">
                  Slide {activeSlideIdx + 1} of {slides.length}
                </span>
                <button
                  type="button"
                  disabled={activeSlideIdx >= slides.length - 1}
                  onClick={() => setActiveSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] disabled:opacity-40"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Slide Content Editor */}
            <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] p-4 space-y-3 bg-[#FAFAFB] dark:bg-[#171A21]">
              <div className="text-[13.5px] font-semibold">Edit Slide {activeSlideIdx + 1}</div>
              <div>
                <label className="block text-[11.5px] text-[#777] mb-1">Heading</label>
                <input
                  type="text"
                  value={activeSlide.heading}
                  onChange={(e) => {
                    const copy = [...slides];
                    copy[activeSlideIdx] = { ...copy[activeSlideIdx], heading: e.target.value };
                    setSlides(copy);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] text-[#777] mb-1">Bullet Points (one per line)</label>
                <textarea
                  rows={5}
                  value={activeSlide.bullets.join('\n')}
                  onChange={(e) => {
                    const copy = [...slides];
                    copy[activeSlideIdx] = { ...copy[activeSlideIdx], bullets: e.target.value.split('\n') };
                    setSlides(copy);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] text-[#777] mb-1">Speaker Notes</label>
                <textarea
                  rows={3}
                  value={activeSlide.speakerNotes}
                  onChange={(e) => {
                    const copy = [...slides];
                    copy[activeSlideIdx] = { ...copy[activeSlideIdx], speakerNotes: e.target.value };
                    setSlides(copy);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] text-[12.5px]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
