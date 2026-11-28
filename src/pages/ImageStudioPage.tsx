import {
  ArrowRight,
  ArrowUp,
  Download,
  Image as ImageIcon,
  Layers,
  Mic,
  Plus,
  Ratio,
  Save,
  Sliders,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { StudioCollageBanner } from '../components/StudioCollageBanner';
import { IMAGE_TEMPLATES, type ImageTemplateItem } from '../data/catalogues';
import { useAura } from '../context/AuraContext';

const ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9'];

function TemplateCardArtwork({ item }: { item: ImageTemplateItem }) {
  const [c1, c2, c3] = item.palette;
  return (
    <div
      className="w-full h-full relative overflow-hidden flex items-end p-3"
      style={{ background: `linear-gradient(145deg, ${c1} 0%, ${c2} 65%, ${c3} 100%)` }}
    >
      <svg viewBox="0 0 200 160" className="absolute inset-0 w-full h-full opacity-55">
        {item.motif === 'architecture' && (
          <>
            <rect x="24" y="34" width="64" height="126" fill={c3} opacity="0.35" />
            <circle cx="145" cy="44" r="24" fill="#FFFBEB" opacity="0.65" />
            <path d="M0 130 Q80 95 200 120 L200 160 L0 160 Z" fill={c3} opacity="0.4" />
          </>
        )}
        {item.motif === 'botanical' && (
          <>
            <ellipse cx="70" cy="95" rx="34" ry="52" fill={c3} opacity="0.35" />
            <ellipse cx="128" cy="85" rx="30" ry="48" fill="#ECFDF5" opacity="0.35" />
          </>
        )}
        {item.motif === 'interior' && (
          <>
            <rect x="30" y="65" width="140" height="70" rx="10" fill="#FFFFFF" opacity="0.35" />
            <circle cx="52" cy="40" r="14" fill="#FFF7ED" opacity="0.6" />
          </>
        )}
        {item.motif === 'product' && (
          <>
            <rect x="65" y="48" width="44" height="62" rx="12" fill="#FFFFFF" opacity="0.45" />
            <circle cx="125" cy="92" r="22" fill={c3} opacity="0.35" />
          </>
        )}
        {item.motif === 'portrait' && (
          <>
            <circle cx="100" cy="62" r="28" fill="#FFFFFF" opacity="0.4" />
            <path d="M52 160 C52 110 148 110 148 160" fill={c3} opacity="0.4" />
          </>
        )}
        {item.motif === 'editorial' && (
          <>
            <rect x="28" y="45" width="90" height="60" rx="6" fill="#FFFFFF" opacity="0.28" />
            <circle cx="152" cy="54" r="18" fill="#FDE68A" opacity="0.55" />
          </>
        )}
      </svg>
      <div className="relative z-10 text-white drop-shadow-sm">
        <div className="text-[11px] opacity-85">{item.category}</div>
        <div className="text-[13px] font-semibold leading-tight">{item.title}</div>
      </div>
    </div>
  );
}

export function ImageStudioPage() {
  const { setModelModalOpen, setPricingModalOpen, apiFetch, refreshLibrary, toast, t } = useAura();

  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [count, setCount] = useState(1);
  const [countMenuOpen, setCountMenuOpen] = useState(false);
  const [aspectMenuOpen, setAspectMenuOpen] = useState(false);
  const [quality, setQuality] = useState<'Standard' | 'High'>('Standard');
  const [refPreview, setRefPreview] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  // Interactive Photo Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorSrc, setEditorSrc] = useState('');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [sepia, setSepia] = useState(0);
  const [grayscale, setGrayscale] = useState(0);
  const [bgPadColor, setBgPadColor] = useState('#FFFFFF');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!editorOpen || !editorSrc || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      canvas.width = 720;
      canvas.height = 520;
      ctx.fillStyle = bgPadColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) sepia(${sepia}%) grayscale(${grayscale}%)`;
      const scale = Math.min((canvas.width - 40) / img.width, (canvas.height - 40) / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    };
    img.src = editorSrc;
  }, [editorOpen, editorSrc, brightness, contrast, saturate, sepia, grayscale, bgPadColor]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast('Enter an image prompt first', 'info');
      return;
    }
    setGenerating(true);
    setNotice(null);
    try {
      await apiFetch('/api/images/generate', {
        method: 'POST',
        body: JSON.stringify({ prompt, aspectRatio, count, quality }),
      });
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Image generation requires paid billing tier.');
    } finally {
      setGenerating(false);
    }
  };

  const handleEnhancePrompt = () => {
    if (!prompt.trim()) {
      setPrompt('Cinematic editorial portrait at golden hour, warm natural lighting, shallow depth of field, 35mm lens');
      return;
    }
    if (!prompt.includes('lighting')) {
      setPrompt(`${prompt.trim()}, natural editorial lighting, crisp detail, balanced composition`);
    }
  };

  const handleSaveEditedToLibrary = async () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    await apiFetch('/api/library', {
      method: 'POST',
      body: JSON.stringify({
        type: 'image',
        title: `Edited Photo (${new Date().toLocaleTimeString()})`,
        previewUrl: dataUrl,
        content: { dataUrl },
      }),
    });
    await refreshLibrary();
    toast('Saved edited image to Library', 'success');
  };

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0F1115]">
      <StudioCollageBanner variant="image" />

      <div className="max-w-[980px] mx-auto px-4 sm:px-6 -mt-6 relative z-10 pb-14 space-y-8">
        <div className="text-center">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#171717] dark:text-white">
            {t.studios.imageTitle}
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#9CA3AF] mt-1">{t.studios.imageSubtitle}</p>
        </div>

        {/* Prompt Composer matching video 00:08 & 00:41-00:43 */}
        <div className="max-w-[700px] mx-auto rounded-[24px] bg-white dark:bg-[#171A21] border border-[#E5E7EB] dark:border-[#262A34] shadow-[0_6px_28px_rgba(0,0,0,0.05)] p-4">
          {refPreview && (
            <div className="mb-2 flex items-center gap-2">
              <img src={refPreview} alt="Reference" className="w-12 h-12 rounded-lg object-cover border border-[#EAEAEA]" />
              <button
                type="button"
                onClick={() => setRefPreview('')}
                className="text-[12px] text-[#DE5264] flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Remove reference
              </button>
            </div>
          )}

          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Create a cinematic portrait at golden hour..."
            className="w-full resize-none bg-transparent text-[14.5px] text-[#171717] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 relative">
              <label
                title="Upload reference image"
                className="w-8 h-8 rounded-full border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-center text-[#555] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = () => setRefPreview(String(r.result || ''));
                    r.readAsDataURL(f);
                  }}
                />
              </label>

              {/* Aspect Ratio Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAspectMenuOpen((v) => !v);
                    setCountMenuOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <Ratio className="w-3.5 h-3.5 text-[#777]" />
                  <span>{aspectRatio}</span>
                </button>
                {aspectMenuOpen && (
                  <div className="absolute left-0 top-10 z-30 w-28 rounded-xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-xl py-1">
                    {ASPECT_RATIOS.map((ar) => (
                      <button
                        key={ar}
                        type="button"
                        onClick={() => {
                          setAspectRatio(ar);
                          setAspectMenuOpen(false);
                        }}
                        className={`w-full px-3 py-1.5 text-left text-[12.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] ${
                          aspectRatio === ar ? 'font-semibold text-[#347FE0]' : ''
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Image Count Selector matching 00:43 */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setCountMenuOpen((v) => !v);
                    setAspectMenuOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <Layers className="w-3.5 h-3.5 text-[#777]" />
                  <span>{count}</span>
                </button>
                {countMenuOpen && (
                  <div className="absolute left-0 top-10 z-30 w-32 rounded-xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-xl py-1">
                    {[1, 2, 4].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setCount(c);
                          setCountMenuOpen(false);
                        }}
                        className={`w-full px-3 py-1.5 text-left text-[12.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] ${
                          count === c ? 'font-semibold text-[#347FE0]' : ''
                        }`}
                      >
                        {c} {c === 1 ? 'Image' : 'Images'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setQuality((q) => (q === 'Standard' ? 'High' : 'Standard'))}
                className="px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
              >
                {quality}
              </button>

              <button
                type="button"
                onClick={handleEnhancePrompt}
                title="Enhance prompt"
                className="p-1.5 rounded-lg text-[#777] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
              >
                <Sparkles className="w-4 h-4" />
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
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating}
                className="w-8 h-8 rounded-full bg-[#171717] dark:bg-white text-white dark:text-[#171717] flex items-center justify-center disabled:opacity-40"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Honest Zero-Cost Notice when Generate clicked */}
        {notice && (
          <div className="max-w-[700px] mx-auto p-4 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] dark:bg-[#292111] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-[#92400E] dark:text-[#FCD34D]">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setPricingModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#171717] text-white text-[12px] font-medium shrink-0"
            >
              View Plans
            </button>
          </div>
        )}

        {/* Two Feature Cards matching video 00:07-00:08 */}
        <div className="max-w-[700px] mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D] text-left transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#20242D] border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-center shrink-0">
              <Wand2 className="w-4.5 h-4.5 text-[#E49A43]" />
            </div>
            <div>
              <div className="text-[14px] font-semibold text-[#171717] dark:text-white">Editor</div>
              <div className="text-[12.5px] text-[#777] dark:text-[#9CA3AF]">Transform a photo</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => document.getElementById('image-templates-grid')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D] text-left transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#20242D] border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-center shrink-0">
              <ImageIcon className="w-4.5 h-4.5 text-[#347FE0]" />
            </div>
            <div>
              <div className="text-[14px] font-semibold text-[#171717] dark:text-white">Templates</div>
              <div className="text-[12.5px] text-[#777] dark:text-[#9CA3AF]">Styles for every occasion</div>
            </div>
          </button>
        </div>

        {/* Templates Gallery matching video 00:07 */}
        <div id="image-templates-grid" className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#171717] dark:text-white">Templates</h2>
            <span className="flex items-center gap-1 text-[13px] text-[#666] dark:text-[#9CA3AF]">
              Click a style to populate prompt <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {IMAGE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setPrompt(tpl.prompt);
                  setAspectRatio(tpl.aspectRatio);
                  toast(`Loaded "${tpl.title}" style`, 'success');
                }}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#EAEAEA] dark:border-[#262A34] text-left hover:scale-[1.02] transition-transform"
              >
                <TemplateCardArtwork item={tpl} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Photo Editor Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <div className="w-full max-w-[900px] rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EAEAEA] dark:border-[#262A34]">
              <div className="flex items-center gap-2 font-semibold text-[15px]">
                <Sliders className="w-4 h-4" /> Photo Editor
              </div>
              <button type="button" onClick={() => setEditorOpen(false)} className="p-1 text-[#777]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5">
              <div className="md:col-span-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#F7F7F8] dark:bg-[#0F1115] flex items-center justify-center min-h-[340px] p-3">
                {editorSrc ? (
                  <canvas ref={canvasRef} className="max-w-full max-h-[380px] rounded-lg shadow-sm" />
                ) : (
                  <label className="cursor-pointer flex flex-col items-center gap-2 text-[13.5px] text-[#666]">
                    <ImageIcon className="w-8 h-8 text-[#999]" />
                    <span>Upload a photo to edit filters, background & export</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const r = new FileReader();
                        r.onload = () => setEditorSrc(String(r.result || ''));
                        r.readAsDataURL(f);
                      }}
                    />
                  </label>
                )}
              </div>

              <div className="space-y-3 text-[12.5px]">
                {[
                  { label: 'Brightness', val: brightness, set: setBrightness, min: 40, max: 180 },
                  { label: 'Contrast', val: contrast, set: setContrast, min: 40, max: 180 },
                  { label: 'Saturation', val: saturate, set: setSaturate, min: 0, max: 200 },
                  { label: 'Sepia', val: sepia, set: setSepia, min: 0, max: 100 },
                  { label: 'Grayscale', val: grayscale, set: setGrayscale, min: 0, max: 100 },
                ].map((ctrl) => (
                  <div key={ctrl.label}>
                    <div className="flex justify-between mb-1">
                      <span>{ctrl.label}</span>
                      <span className="tabular-nums">{ctrl.val}%</span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      value={ctrl.val}
                      onChange={(e) => ctrl.set(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                ))}

                <div>
                  <div className="mb-1">Canvas Frame Background</div>
                  <input
                    type="color"
                    value={bgPadColor}
                    onChange={(e) => setBgPadColor(e.target.value)}
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>

                {editorSrc && (
                  <div className="pt-2 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!canvasRef.current) return;
                        const a = document.createElement('a');
                        a.href = canvasRef.current.toDataURL('image/png');
                        a.download = 'aura-edited-photo.png';
                        a.click();
                      }}
                      className="w-full py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] font-medium flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Download PNG
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEditedToLibrary}
                      className="w-full py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] font-medium flex items-center justify-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" /> Save to Library
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
