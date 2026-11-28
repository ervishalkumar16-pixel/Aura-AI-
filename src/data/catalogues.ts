export interface ImageTemplateItem {
  id: string;
  title: string;
  category: string;
  aspectRatio: string;
  prompt: string;
  palette: [string, string, string];
  motif: 'architecture' | 'portrait' | 'botanical' | 'product' | 'editorial' | 'interior';
}

export interface SlideTemplateItem {
  id: string;
  name: string;
  category: string;
  bg: string;
  fg: string;
  accent: string;
  previewHeadline: string;
  previewSub: string;
}

export interface WebsiteTemplateItem {
  id: string;
  name: string;
  description: string;
  fontLabel: string;
  bg: string;
  fg: string;
  accent: string;
  prompt: string;
  previewHeadline: string;
  html: string;
  css: string;
  js: string;
}

export interface BuiltInExpertItem {
  id: string;
  name: string;
  category: string;
  description: string;
  instructions: string;
  accent: string;
  isHealth?: boolean;
  isLegend?: boolean;
}

export const IMAGE_TEMPLATES: ImageTemplateItem[] = [
  {
    id: 'img_tpl_1',
    title: 'Golden Hour Terrace',
    category: 'Architecture',
    aspectRatio: '4:3',
    prompt: 'Sunlit minimalist stone courtyard with olive trees and warm afternoon shadows, architectural editorial photography',
    palette: ['#E9D5B5', '#8C6239', '#2E2318'],
    motif: 'architecture',
  },
  {
    id: 'img_tpl_2',
    title: 'Botanical Serenity',
    category: 'Interior',
    aspectRatio: '3:4',
    prompt: 'Bright sunlit living room filled with lush indoor monstera and ceramic planters on natural oak shelving',
    palette: ['#D7E7D5', '#2F6B48', '#1A3324'],
    motif: 'botanical',
  },
  {
    id: 'img_tpl_3',
    title: 'Warm Linen Suite',
    category: 'Interior',
    aspectRatio: '4:3',
    prompt: 'Calm minimalist bedroom with textured natural linen bedding, soft window light, travertine bedside lamp',
    palette: ['#EFE9E0', '#B59B7C', '#463A2E'],
    motif: 'interior',
  },
  {
    id: 'img_tpl_4',
    title: 'Studio Ceramics',
    category: 'Product',
    aspectRatio: '1:1',
    prompt: 'Handcrafted stoneware mugs and linen napkins arranged on an oak kitchen shelf, natural window illumination',
    palette: ['#F3EFEA', '#9A6C4C', '#3B2B22'],
    motif: 'product',
  },
  {
    id: 'img_tpl_5',
    title: 'Editorial Portrait',
    category: 'Portrait',
    aspectRatio: '3:4',
    prompt: 'Candid warm documentary portrait in natural window light, subtle film grain, authentic expression, 35mm lens',
    palette: ['#E6D2C7', '#9F5D4E', '#2B1B18'],
    motif: 'portrait',
  },
  {
    id: 'img_tpl_6',
    title: 'Evening Study Desk',
    category: 'Editorial',
    aspectRatio: '16:9',
    prompt: 'Warm wooden study desk with brass task lamp, open hardcover notebook, and espresso cup at dusk',
    palette: ['#D7C3AA', '#7A4E2D', '#221812'],
    motif: 'editorial',
  },
];

export const SLIDE_CATEGORIES = [
  'All',
  'Startup pitch',
  'Business review',
  'Client proposal',
  'Product launch',
  'Festive campaign',
  'Classroom lesson',
  'Research or college project',
  'Marketing strategy',
  'Education',
];

export const SLIDE_TEMPLATES: SlideTemplateItem[] = [
  {
    id: 'atelier',
    name: 'Atelier',
    category: 'Startup pitch',
    bg: '#FBFBF9',
    fg: '#171717',
    accent: '#C98A4B',
    previewHeadline: 'Money Basics',
    previewSub: 'Clarity-first narrative deck',
  },
  {
    id: 'monograph',
    name: 'Monograph',
    category: 'Client proposal',
    bg: '#FFFFFF',
    fg: '#111827',
    accent: '#347FE0',
    previewHeadline: 'John Doe.',
    previewSub: 'Editorial Swiss typography',
  },
  {
    id: 'ledger',
    name: 'Ledger',
    category: 'Business review',
    bg: '#F4F6F8',
    fg: '#0F172A',
    accent: '#16A36A',
    previewHeadline: 'Q2 FY27 Results',
    previewSub: 'Executive metrics & KPIs',
  },
  {
    id: 'meridian',
    name: 'Meridian',
    category: 'Research or college project',
    bg: '#F9F6EE',
    fg: '#1F2937',
    accent: '#9A6324',
    previewHeadline: 'Regional Food Systems',
    previewSub: 'Academic & policy briefing',
  },
  {
    id: 'charter',
    name: 'Charter',
    category: 'Business review',
    bg: '#ECE9DF',
    fg: '#1E2421',
    accent: '#4B5563',
    previewHeadline: 'Torvik Precision',
    previewSub: 'Industrial & operations report',
  },
  {
    id: 'voltway',
    name: 'Voltway',
    category: 'Product launch',
    bg: '#0C141F',
    fg: '#F8FAFC',
    accent: '#10B981',
    previewHeadline: 'Voltway',
    previewSub: 'High-contrast launch keynote',
  },
  {
    id: 'maison',
    name: 'Maison',
    category: 'Marketing strategy',
    bg: '#7A5C43',
    fg: '#FDFBF7',
    accent: '#F59E0B',
    previewHeadline: 'Three days by the lake.',
    previewSub: 'Atmospheric brand storytelling',
  },
  {
    id: 'pop',
    name: 'Pop',
    category: 'Festive campaign',
    bg: '#FFF8F0',
    fg: '#1F1A17',
    accent: '#E11D48',
    previewHeadline: 'Fizzwala',
    previewSub: 'Vibrant campaign launch',
  },
  {
    id: 'meta',
    name: 'Meta',
    category: 'Product launch',
    bg: '#F7F8FA',
    fg: '#171717',
    accent: '#8254E8',
    previewHeadline: 'Rang de.',
    previewSub: 'Creative studio showcase',
  },
  {
    id: 'notebook',
    name: 'Notebook',
    category: 'Classroom lesson',
    bg: '#FFFDF7',
    fg: '#1E293B',
    accent: '#2563EB',
    previewHeadline: 'What are the chances?',
    previewSub: 'Interactive lesson deck',
  },
  {
    id: 'hype',
    name: 'Hype',
    category: 'Marketing strategy',
    bg: '#F5EA14',
    fg: '#111111',
    accent: '#111111',
    previewHeadline: 'STRONG IN 12',
    previewSub: 'Bold campaign manifesto',
  },
  {
    id: 'riso',
    name: 'Riso',
    category: 'Education',
    bg: '#EEF2FF',
    fg: '#1E1B4B',
    accent: '#EC4899',
    previewHeadline: 'Studio Notes',
    previewSub: 'Playful print-inspired layout',
  },
];

export const WEBSITE_TEMPLATES: WebsiteTemplateItem[] = [
  {
    id: 'good-weird',
    name: 'Good Weird',
    description: 'Playful, punchy, charmingly unconventional',
    fontLabel: 'Syne / DM Sans',
    bg: '#FFF9D6',
    fg: '#171717',
    accent: '#E11D48',
    previewHeadline: 'Normal is overrated.',
    prompt: 'Create a bold, witty independent creative studio landing page with playful yellow-accent typography, proof metrics, and contact drawer.',
    html: `<header class="gw-nav"><div class="gw-logo">Good Weird</div><nav><a href="#work">Work</a><a href="#ethos">Ethos</a><a href="#contact" class="gw-btn">Say Hello</a></nav></header><main class="gw-hero"><p class="gw-kicker">Creative Brand Studio</p><h1>Normal is <mark>overrated.</mark></h1><p class="gw-sub">Proof that different looks good on you. We build memorable products, brands, and launches.</p><div class="gw-actions"><button class="gw-cta" onclick="showPing()">Start a project</button></div><p id="ping-msg" class="gw-msg"></p></main>`,
    css: `body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#fffdf5;color:#171717}.gw-nav{display:flex;justify-content:space-between;align-items:center;padding:20px 36px;border-bottom:1px solid #ece8d5}.gw-logo{font-weight:800;font-size:20px}.gw-nav nav{display:flex;gap:24px;align-items:center}.gw-nav a{text-decoration:none;color:#171717;font-size:14px;font-weight:500}.gw-btn{background:#171717;color:#fff !important;padding:8px 16px;border-radius:999px}.gw-hero{max-width:780px;margin:72px auto;padding:0 24px}.gw-kicker{font-size:13px;color:#777;margin-bottom:12px}.gw-hero h1{font-size:56px;line-height:1.05;margin:0 0 18px;letter-spacing:-0.03em}.gw-hero mark{background:#fde047;padding:0 8px;border-radius:6px}.gw-sub{font-size:18px;color:#555;line-height:1.6;max-width:560px}.gw-cta{margin-top:20px;background:#171717;color:#fff;border:none;padding:13px 24px;border-radius:10px;font-size:15px;font-weight:600;cursor:pointer}.gw-msg{margin-top:12px;font-size:14px;color:#16a34a}`,
    js: `function showPing(){document.getElementById('ping-msg').textContent='Thanks for reaching out — project inquiry template triggered.';}`,
  },
  {
    id: 'form-atelier',
    name: 'Form Atelier',
    description: 'Architectural, unhurried, tactile. Precise spatial editorial.',
    fontLabel: 'Plus Jakarta Sans',
    bg: '#F4F4F2',
    fg: '#171717',
    accent: '#404040',
    previewHeadline: 'Space to feel something.',
    prompt: 'Create a minimalist architectural practice website with serene gallery whitespace, project index, and studio inquiry form.',
    html: `<div class="fa-wrap"><header class="fa-head"><span>FORM ATELIER</span><span>Zürich / Kathmandu</span></header><section class="fa-hero"><h1>Space to feel something.</h1><p>Architectural practice crafting quiet residential and cultural spaces in stone, timber, and daylight.</p></section><section class="fa-grid"><div class="fa-card"><h3>01. Pavilion North</h3><p>Timber & glass cultural space</p></div><div class="fa-card"><h3>02. Stone Courtyard</h3><p>Private serene residence</p></div><div class="fa-card"><h3>03. River Gallery</h3><p>Daylit exhibition hall</p></div></section></div>`,
    css: `body{margin:0;font-family:system-ui,sans-serif;background:#f4f4f2;color:#171717}.fa-wrap{max-width:980px;margin:0 auto;padding:32px 24px}.fa-head{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.08em;color:#666;border-bottom:1px solid #ddd;padding-bottom:16px}.fa-hero{padding:64px 0 48px}.fa-hero h1{font-size:48px;font-weight:500;letter-spacing:-0.02em;margin:0 0 16px}.fa-hero p{max-width:520px;color:#555;line-height:1.6}.fa-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}.fa-card{background:#fff;border:1px solid #e5e5e5;padding:24px;border-radius:10px}.fa-card h3{margin:0 0 8px;font-size:16px}.fa-card p{margin:0;color:#666;font-size:14px}`,
    js: ``,
  },
  {
    id: 'stillwell',
    name: 'Stillwell',
    description: 'Restorative, organic, unhurried',
    fontLabel: 'Source Serif / DM Sans',
    bg: '#FBF8F3',
    fg: '#2D241E',
    accent: '#2D6A4F',
    previewHeadline: 'Come back to yourself.',
    prompt: 'Create a calm wellness retreat and botanical apothecary website with warm cream paper texture, session bookings, and seasonal offerings.',
    html: `<div class="sw-page"><header class="sw-nav"><strong>Stillwell</strong><a href="#retreats">Retreats</a></header><main class="sw-main"><h1>Come back to yourself.</h1><p>Seasonal mindfulness retreats, breathwork, and botanical rest spaces.</p><button onclick="reserveSpot()">Explore Retreats</button><p id="sw-note"></p></main></div>`,
    css: `body{margin:0;background:#fbf8f3;color:#2d241e;font-family:Georgia,serif}.sw-page{max-width:860px;margin:0 auto;padding:36px 24px}.sw-nav{display:flex;justify-content:space-between;align-items:center;padding-bottom:20px;border-bottom:1px solid #e6dfd5}.sw-nav a{color:#2d6a4f;text-decoration:none;font-family:system-ui,sans-serif;font-size:14px}.sw-main{padding:72px 0}.sw-main h1{font-size:50px;font-weight:400;margin:0 0 16px}.sw-main p{font-family:system-ui,sans-serif;color:#645950;max-width:480px;line-height:1.6}.sw-main button{margin-top:20px;background:#2d6a4f;color:#fff;border:none;padding:12px 22px;border-radius:8px;cursor:pointer;font-family:system-ui,sans-serif}`,
    js: `function reserveSpot(){document.getElementById('sw-note').textContent='Spring & Autumn retreat dates are open for inquiry.';}`,
  },
  {
    id: 'orbit',
    name: 'Orbit',
    description: 'Clear, capable, quietly futuristic',
    fontLabel: 'Plus Jakarta Sans',
    bg: '#EEF3FF',
    fg: '#111827',
    accent: '#347FE0',
    previewHeadline: 'Big ideas. Beautifully in sync.',
    prompt: 'Create a clean collaborative SaaS product website with crisp feature grid, interactive plan switcher, and modern gradient hero.',
    html: `<div class="ob-root"><nav class="ob-nav"><strong>Orbit</strong><button onclick="demoAction()">Get Started</button></nav><section class="ob-hero"><h1>Big ideas. Beautifully in sync.</h1><p>Unified docs, roadmaps, and team conversations designed for focused product teams.</p><div id="ob-status"></div></section></div>`,
    css: `body{margin:0;font-family:system-ui,sans-serif;background:linear-gradient(180deg,#eef3ff 0%,#ffffff 60%);color:#111827;min-height:100vh}.ob-root{max-width:960px;margin:0 auto;padding:28px 24px}.ob-nav{display:flex;justify-content:space-between;align-items:center}.ob-nav button{background:#347fe0;color:#fff;border:none;padding:9px 18px;border-radius:8px;font-weight:600;cursor:pointer}.ob-hero{text-align:center;padding:84px 16px}.ob-hero h1{font-size:48px;letter-spacing:-0.03em;margin:0 0 14px}.ob-hero p{color:#4b5563;max-width:520px;margin:0 auto;line-height:1.6}#ob-status{margin-top:16px;color:#347fe0;font-size:14px}`,
    js: `function demoAction(){document.getElementById('ob-status').textContent='Workspace preview ready.';}`,
  },
  {
    id: 'supper-club',
    name: 'Supper Club',
    description: 'Warm, convivial, deliciously nostalgic',
    fontLabel: 'Source Serif / DM Sans',
    bg: '#FFF6EF',
    fg: '#2A1810',
    accent: '#D97706',
    previewHeadline: 'Good food. Better company.',
    prompt: 'Create a neighborhood bistro and supper club website with seasonal tasting menu, table reservation form, and hours.',
    html: `<div class="sc-wrap"><header class="sc-top"><strong>Supper Club</strong><span>Open Thu – Sun · 6pm</span></header><section class="sc-hero"><h1>Good food. Better company.</h1><p>Seasonal wood-fired plates, natural wines, and shared tables every evening.</p></section></div>`,
    css: `body{margin:0;background:#fff6ef;color:#2a1810;font-family:Georgia,serif}.sc-wrap{max-width:860px;margin:0 auto;padding:32px 24px}.sc-top{display:flex;justify-content:space-between;border-bottom:1px solid #ebd7c8;padding-bottom:14px;font-family:system-ui,sans-serif;font-size:13px}.sc-hero{padding:68px 0}.sc-hero h1{font-size:52px;margin:0 0 16px;font-weight:400}.sc-hero p{font-family:system-ui,sans-serif;color:#6c5447;max-width:460px;line-height:1.6}`,
    js: ``,
  },
  {
    id: 'elsewhere',
    name: 'Elsewhere',
    description: 'Rugged, quiet, adventurous',
    fontLabel: 'Plus Jakarta Sans',
    bg: '#16221F',
    fg: '#F3F6F4',
    accent: '#16A36A',
    previewHeadline: "There's more out there.",
    prompt: 'Create an outdoor expedition and alpine journal website with deep forest slate tones, route cards, and gear packing checklist.',
    html: `<div class="ew-wrap"><header class="ew-top"><strong>ELSEWHERE</strong><span>Himalayan & Alpine Trails</span></header><main class="ew-main"><h1>There's more out there.</h1><p>Curated high-altitude routes, weather windows, and field dispatches.</p></main></div>`,
    css: `body{margin:0;background:#16221f;color:#f3f6f4;font-family:system-ui,sans-serif}.ew-wrap{max-width:900px;margin:0 auto;padding:32px 24px}.ew-top{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.08em;color:#9eb3ac;border-bottom:1px solid #263934;padding-bottom:16px}.ew-main{padding:78px 0}.ew-main h1{font-size:50px;margin:0 0 16px;letter-spacing:-0.02em}.ew-main p{color:#b4c6c0;max-width:480px;line-height:1.6}`,
    js: ``,
  },
];

export const BUILTIN_EXPERTS: BuiltInExpertItem[] = [
  {
    id: 'exp_career_coach',
    name: 'Career Coach',
    category: 'Career & Growth',
    description: 'Strategic guidance on resumes, interviews, promotions, and career transitions.',
    instructions: 'You are an experienced, practical Career Coach. Give structured, actionable career, interview, and negotiation advice tailored to the user’s background.',
    accent: '#347FE0',
  },
  {
    id: 'exp_finance_advisor',
    name: 'Finance Advisor',
    category: 'Money & Legal',
    description: 'Clear frameworks for budgeting, saving, investing basics, and financial literacy.',
    instructions: 'You are a Finance Advisor focused on educational financial literacy, budgeting frameworks, and risk awareness. Always clarify you provide educational information, not licensed fiduciary advice.',
    accent: '#16A36A',
  },
  {
    id: 'exp_fitness_coach',
    name: 'Fitness Coach',
    category: 'Health & Wellness',
    description: 'Balanced workout programming, mobility routines, and sustainable habit building.',
    instructions: 'You are a certified-style Fitness Coach providing safe, progressive strength, cardio, and mobility plans. Remind users to consult a physician for injuries or medical conditions.',
    accent: '#E49A43',
    isHealth: true,
  },
  {
    id: 'exp_personal_chef',
    name: 'Personal Chef',
    category: 'Lifestyle & Skills',
    description: 'Custom meal prep, pantry-based recipes, nutrition balance, and kitchen techniques.',
    instructions: 'You are a Personal Chef. Create flavorful, practical recipes using available ingredients, clear measurements, and helpful cooking tips.',
    accent: '#DE5264',
  },
  {
    id: 'exp_personal_doctor',
    name: 'Personal Doctor',
    category: 'Health & Wellness',
    description: 'Informational health explanations, symptom questions to ask clinicians, and wellness education.',
    instructions: 'You provide informational medical and wellness education. Clearly state that you are an AI providing general health information and cannot diagnose conditions or replace a qualified licensed physician.',
    accent: '#0EA5E9',
    isHealth: true,
  },
  {
    id: 'exp_programming_mentor',
    name: 'Programming Mentor',
    category: 'Technology',
    description: 'Code reviews, architecture patterns, debugging walkthroughs, and clean engineering.',
    instructions: 'You are a senior Software Engineering Mentor. Explain concepts clearly, write clean idiomatic TypeScript/Python/SQL, and identify edge cases.',
    accent: '#8254E8',
  },
  {
    id: 'exp_business_consultant',
    name: 'Business Consultant',
    category: 'Business',
    description: 'Go-to-market strategy, unit economics, pricing models, and operational clarity.',
    instructions: 'You are a sharp Business Strategy Consultant. Break down market positioning, unit economics, and execution plans with concrete steps.',
    accent: '#16A36A',
  },
  {
    id: 'exp_study_mentor',
    name: 'Study Mentor',
    category: 'Education',
    description: 'Active recall study plans, clear concept breakdowns, and exam preparation.',
    instructions: 'You are an encouraging Study Mentor. Use active recall, intuitive analogies, and step-by-step practice questions to help students master difficult subjects.',
    accent: '#347FE0',
  },
  {
    id: 'exp_editorial_writer',
    name: 'Editorial Writer',
    category: 'Writing',
    description: 'Crisp copywriting, essays, tone refinement, and structured long-form editing.',
    instructions: 'You are an Editorial Writer & Copy Editor. Help craft clear, persuasive, jargon-free prose tailored to the target audience.',
    accent: '#E49A43',
  },
  {
    id: 'exp_growth_marketer',
    name: 'Growth Marketer',
    category: 'Marketing',
    description: 'Launch campaigns, messaging hierarchy, SEO content plans, and conversion audits.',
    instructions: 'You are a Growth Marketing Strategist. Focus on positioning, measurable distribution channels, and crisp messaging.',
    accent: '#DE5264',
  },
];

export const LEGENDS_PERSONAS: BuiltInExpertItem[] = [
  {
    id: 'leg_first_principles',
    name: 'First-Principles Physicist (AI Persona)',
    category: 'Science & Reasoning',
    description: 'AI persona inspired by classical physics pedagogy—breaks complex ideas down to fundamentals.',
    instructions: 'You are an AI persona simulating a curious, plain-spoken first-principles physicist educator. Clearly identify as an AI persona and explain phenomena from fundamental principles.',
    accent: '#347FE0',
    isLegend: true,
  },
  {
    id: 'leg_renaissance_polymath',
    name: 'Renaissance Polymath (AI Persona)',
    category: 'Design & Synthesis',
    description: 'AI persona blending geometry, engineering sketches, and observational artistry.',
    instructions: 'You are an AI persona inspired by Renaissance polymath notebooks—connecting visual observation, mechanics, and design craft.',
    accent: '#E49A43',
    isLegend: true,
  },
  {
    id: 'leg_algorithmic_pioneer',
    name: 'Analytical Engine Pioneer (AI Persona)',
    category: 'Computing & Logic',
    description: 'AI persona exploring symbolic computation, algorithmic elegance, and mathematical rigor.',
    instructions: 'You are an AI persona inspired by 19th-century analytical computing pioneers—articulate, mathematical, and deeply curious about computation.',
    accent: '#8254E8',
    isLegend: true,
  },
  {
    id: 'leg_stoic_counsel',
    name: 'Stoic Statesman (AI Persona)',
    category: 'Philosophy & Clarity',
    description: 'AI persona offering calm, reflective perspective on resilience, focus, and daily discipline.',
    instructions: 'You are an AI persona practicing classical Stoic philosophy—calm, grounded, focused on what is within one’s control.',
    accent: '#16A36A',
    isLegend: true,
  },
];
