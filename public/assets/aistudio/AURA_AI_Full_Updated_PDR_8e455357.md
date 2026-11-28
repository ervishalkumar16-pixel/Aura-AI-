# AURA AI

## MASTER PRODUCT DEVELOPMENT REQUIREMENTS DOCUMENT (PDR)

### Complete Multi-Model AI Super Application

**Document version:** 1.0 **Project:** AURA AI **Product category:**
Multi-model AI Super App **CEO:** Vishal Kumar **Co-founders:** Vishal
Kumar and Pratik Jain **Primary logo:** `AuraAI.png` **Primary
technology:** HTML5, CSS3, Vanilla JavaScript **Backend:** Secure API
server, database, authentication and storage **Primary platform:** Web
application **Future platform:** Android application

------------------------------------------------------------------------

# 1. PROJECT OVERVIEW

Build AURA AI, a premium, professional, modern, multi-model artificial
intelligence platform.

AURA AI must bring multiple AI providers and specialized AI tools
together in one unified workspace.

Users must be able to:

-   Chat with different AI models.
-   Automatically select the best AI model for a task.
-   Compare responses from multiple AI models.
-   Generate and edit images.
-   Generate videos.
-   Create presentations and slides.
-   Build websites.
-   Access AI experts.
-   Organize projects.
-   Save generated content in a library.
-   Upload documents and images.
-   Manage personal preferences.
-   Manage subscriptions and token usage.
-   Switch between light and dark themes.
-   Customize the entire interface.

This must be a functional application, not a static UI demonstration.

Every visible button, menu, dropdown, navigation item, setting, modal
and action must have working functionality.

Do not create fake functionality, placeholder buttons or misleading
success messages.

# 2. COMPANY IDENTITY AND OFFICIAL INFORMATION

The application must use the following official company information.

**Product:** AURA AI

**CEO:** Vishal Kumar

**Co-founders:**

1.  Vishal Kumar
2.  Pratik Jain

These details must be available to all AI models through the central
server-side system instructions.

If a user asks:

-   Who is the CEO of AURA AI?
-   Who founded AURA AI?
-   Who are the co-founders?
-   Who created AURA AI?
-   Who owns the AURA AI project?

The AI must respond consistently:

"AURA AI is an AI platform co-founded by Vishal Kumar and Pratik Jain.
Vishal Kumar is the CEO of AURA AI."

Do not confuse the AI model provider's founders with AURA AI's founders.

Do not allow different models to invent alternative AURA AI leadership
information.

The platform's identity must be supplied through a centralized,
server-managed company context.

# 3. OFFICIAL BRANDING

Use the user's existing logo:

`AuraAI.png`

Important:

-   Never generate a replacement logo.
-   Never redesign the existing logo.
-   Never use a random AI-generated logo.
-   Use the exact original image.
-   Preserve its proportions.
-   Use it in the sidebar, authentication screens, browser favicon and
    relevant branding areas.
-   Do not distort or stretch the image.

Use `AuraAI.png` as the main brand asset.

# 4. DESIGN REFERENCE --- STRICT VISUAL REQUIREMENTS

Use the supplied 50-second screen recording as the primary visual
reference.

Recreate its interface as closely as possible.

Do not create a completely different dashboard.

## 4.1 Overall design

The design must have:

-   Premium minimal white interface.
-   Clean typography.
-   Subtle borders.
-   Soft shadows.
-   Rounded navigation elements.
-   Consistent spacing.
-   Carefully aligned icons.
-   White and very light grey backgrounds.
-   Soft pastel blue/purple gradients on selected workspaces.
-   Responsive layouts.
-   Professional dropdown menus.
-   Consistent modal design.

The design should look like one unified application.

## 4.2 Main colour system

Use these as initial design tokens and calibrate them against the
supplied recording.

-   Primary background: #FFFFFF
-   Main text: #171717
-   Secondary text: #777777
-   Border: #EAEAEA
-   Soft background: #F7F7F8
-   Active navigation: #F1F1F2
-   Primary accent: #16A36A
-   Blue accent: #347FE0
-   Purple accent: #8254E8
-   Orange accent: #E49A43
-   Red accent: #DE5264

Use CSS variables so users can change accent colours in Settings.

Do not randomly introduce new colours on different pages.

## 4.3 Typography

Use Google Sans Flex as the primary font.

Provide optional font selections:

-   Google Sans Flex
-   Figtree
-   Geist
-   Instrument Sans
-   JetBrains Mono
-   IBM Plex Sans
-   Source Serif
-   System font

All font choices must be controlled through the settings system.

## 4.4 Icons

Use Font Awesome 6 Free or a consistent Lucide icon library.

For AI model and provider logos, use the authentic official provider
icons.

Important:

-   OpenAI logo must be the real OpenAI logo.
-   Google Gemini must use its authentic Gemini symbol.
-   Anthropic must use its authentic Claude branding.
-   xAI must use its authentic xAI branding.
-   Mistral must use its authentic Mistral branding.
-   Other providers must use their corresponding official logos.

Use official brand asset sources or verified logo files. Google Images
can be used as a visual reference, but do not hotlink random images or
use unofficial low-resolution copies.

Store provider logos separately in the assets directory.

Never replace real provider logos with generic stars, circles or
unrelated Font Awesome icons.

# 5. APPLICATION STRUCTURE

Create separate files. Do not put the entire application into one HTML
file.

Use the following structure.

AURA-AI/ │ ├── index.html ├── newchat.html ├── imagestudio.html ├──
videostudio.html ├── slides.html ├── website.html ├── experts.html ├──
legends.html ├── myexperts.html ├── library.html ├── projects.html ├──
settings.html ├── account.html ├── signin.html ├── signup.html ├──
pricing.html ├── compare.html ├── history.html ├── help.html ├──
privacy.html ├── terms.html │ ├── assets/ │ ├── AuraAI.png │ ├──
favicon.png │ ├── logos/ │ │ ├── openai.svg │ │ ├── google-gemini.svg │
│ ├── anthropic.svg │ │ ├── xai.svg │ │ ├── mistral.svg │ │ ├──
deepseek.svg │ │ ├── qwen.svg │ │ └── other-provider-logos/ │ ├──
experts/ │ ├── templates/ │ └── illustrations/ │ ├── css/ │ ├──
global.css │ ├── variables.css │ ├── sidebar.css │ ├── navbar.css │ ├──
components.css │ ├── modals.css │ ├── responsive.css │ ├── newchat.css │
├── imagestudio.css │ ├── videostudio.css │ ├── slides.css │ ├──
website.css │ ├── experts.css │ ├── library.css │ ├── projects.css │ ├──
settings.css │ └── auth.css │ ├── js/ │ ├── app.js │ ├── navigation.js │
├── sidebar.js │ ├── theme.js │ ├── settings.js │ ├── models.js │ ├──
model-selector.js │ ├── model-router.js │ ├── compare.js │ ├── chat.js │
├── attachments.js │ ├── voice.js │ ├── image-generation.js │ ├──
video-generation.js │ ├── slides-generator.js │ ├── website-builder.js │
├── experts.js │ ├── projects.js │ ├── library.js │ ├── subscription.js
│ ├── token-usage.js │ ├── notifications.js │ ├── search.js │ └──
validation.js │ ├── backend/ │ ├── server.js │ ├── routes/ │ │ ├──
auth.js │ │ ├── chat.js │ │ ├── models.js │ │ ├── compare.js │ │ ├──
images.js │ │ ├── videos.js │ │ ├── slides.js │ │ ├── websites.js │ │
├── projects.js │ │ ├── library.js │ │ ├── settings.js │ │ ├──
subscriptions.js │ │ └── usage.js │ ├── services/ │ │ ├── ai-router.js │
│ ├── provider-adapters/ │ │ ├── billing.js │ │ ├── storage.js │ │ └──
company-context.js │ ├── middleware/ │ ├── config/ │ └── database/ │ ├──
.env.example ├── .gitignore ├── package.json └── README.md

The exact file structure may be expanded when required, but preserve the
separation of responsibilities.

Every HTML page must load the shared CSS and JavaScript components
needed for a consistent experience.

# 6. GLOBAL SIDEBAR

The sidebar is a critical part of the design.

It must remain consistent across the application.

## Sidebar layout

Top:

-   AURA AI logo.
-   Sidebar collapse/expand control.
-   Search button.

Navigation:

1.  New Chat
2.  Image Studio
3.  Video Studio
4.  Slides
5.  Websites
6.  Experts
7.  Projects
8.  Library

The active navigation item must have the same subtle rounded background
used in the reference.

Each navigation item must:

-   Have the correct icon.
-   Have a clear label.
-   Open the corresponding HTML page.
-   Display an active state.
-   Support keyboard navigation.
-   Have a tooltip when the sidebar is collapsed.

## Bottom account area

Display:

-   Current plan.
-   Messages used.
-   Usage progress bar.
-   Upgrade Now button.
-   User avatar.
-   User name.
-   Account menu.

The sidebar must support:

-   Expanded mode.
-   Collapsed mode.
-   Mobile drawer mode.

The mobile sidebar must not cover the entire workspace permanently.

# 7. NEW CHAT --- newchat.html

Create the primary AI chat workspace.

## Main interface

Centered greeting:

"Hi \[User Name\], how can I help you today?"

Large rounded message composer.

Composer features:

-   Text input.
-   Attachment button.
-   Model selector.
-   Auto Mode.
-   Voice input.
-   Send button.
-   Stop generation button.
-   New conversation action.

Quick actions:

-   Websites
-   Videos
-   Slides
-   Images
-   Compare

## Chat functionality

Implement:

-   Real AI responses.
-   Streaming responses where supported.
-   Conversation history.
-   Multiple conversations.
-   Rename conversations.
-   Delete conversations.
-   Pin conversations.
-   Search history.
-   Copy response.
-   Regenerate response.
-   Edit user prompt.
-   Stop generation.
-   Retry failed responses.
-   Markdown rendering.
-   Code blocks.
-   Code copy button.
-   Tables.
-   Mathematical formatting.
-   File attachments.
-   Image input.
-   Document analysis.

Display the selected model's real name and provider logo next to its
response.

Do not display a fake model name.

# 8. MODEL SELECTION SYSTEM

This is one of the most important AURA AI features.

Create a professional model selection modal similar to the recording.

## Modal appearance

-   Centered modal.
-   White background.
-   Rounded corners.
-   Soft shadow.
-   Search bar.
-   Category tabs.
-   Two-column model list on desktop.
-   Single-column list on mobile.
-   Provider logos.
-   Model name.
-   Short description.
-   Capability labels.
-   Premium indicators.
-   Selection indicators.
-   Apply/Continue button.
-   Close button.

## Model categories

1.  Popular
2.  Intelligent
3.  Latest
4.  Reasoning
5.  Coding
6.  Fast
7.  Vision
8.  Image Generation
9.  Video Generation

## Recommended model integrations

The following are candidate integrations. Check each provider's live API
catalog and actual account access before enabling a model.

### A. Chat and reasoning

  ---------------------------------------------------------------------------
  Provider    Candidate model              Main purpose
  ----------- ---------------------------- ----------------------------------
  OpenAI      GPT-6.2 Astra                Complex reasoning, research and
                                           coding

  OpenAI      GPT-6.2 Sol                  General-purpose chat and agents

  OpenAI      GPT-6 Luna                   Efficient everyday conversations

  Anthropic   Latest Claude Sonnet API     Writing, coding and analysis
              model                        

  Anthropic   Latest Claude Opus API model Complex reasoning

  Google      Latest Gemini Pro API model  Multimodal reasoning

  Google      Latest Gemini Flash API      Fast responses
              model                        

  xAI         Latest Grok API model        General reasoning

  DeepSeek    Latest DeepSeek reasoning    Mathematical and technical
              model                        reasoning

  Mistral     Latest Mistral flagship      General-purpose AI
              model                        

  Qwen        Latest Qwen flagship model   Multilingual and technical tasks
  ---------------------------------------------------------------------------

### B. Coding

Recommended:

-   GPT-6.2 Astra
-   Latest Claude Sonnet
-   Latest Gemini Pro
-   DeepSeek reasoning model
-   Latest Qwen coding model

The router must prioritize code quality, context length, tool support
and response reliability.

### C. Image generation

  -----------------------------------------------------------------------
  Model                   Recommended purpose
  ----------------------- -----------------------------------------------
  GPT-Image-2.6 Sunburst  Detailed generation and precise editing

  GPT-Image-2.6 Flare     Faster image creation

  Google Nano Banana Pro  High-quality image generation

  Google Nano Banana 2    Faster image workflows

  Black Forest Labs FLUX  Alternative image generation where API access
  family                  is available

  Ideogram latest         Typography-focused visual design

  Recraft latest          Vector and graphic design

  ByteDance Seedream      Image generation and reference editing
  latest                  
  -----------------------------------------------------------------------

### D. Video generation

  Model                    Recommended purpose
  ------------------------ -----------------------------------------
  Google Veo 3.1           High-quality cinematic video with audio
  Kling 4.0                Advanced video generation
  Kling 4.0 Flash          Faster video generation
  ByteDance Seedance 2.5   Cinematic video generation
  Runway Gen-4.5           Video creation workflows
  xAI Grok Imagine Video   Video generation alternative

### E. Voice and speech

Support providers with actual speech API access.

Possible integrations:

-   OpenAI realtime speech.
-   OpenAI transcription.
-   Google speech services.
-   ElevenLabs speech services.

Provide:

-   Speech-to-text.
-   Text-to-speech.
-   Voice conversation.
-   Language selection.
-   Microphone permission management.

### IMPORTANT MODEL INTEGRATION RULE

Do not hardcode invented model IDs.

Use the exact API model identifiers supplied by the provider.

The administrator must be able to:

-   Add a provider.
-   Add a model.
-   Edit model IDs.
-   Set provider API configuration.
-   Set capabilities.
-   Enable or disable models.
-   Mark models as premium.
-   Set model priority.
-   Set maximum output tokens.
-   Configure supported inputs and outputs.
-   Set usage limits.

Never show an unavailable model as active.

# 9. AUTO MODEL ROUTER

Create a central intelligent model-routing system.

When a user selects Auto Mode, AURA AI should analyze the task and
select the most appropriate connected model.

Examples:

  User task                Preferred model category
  ------------------------ ---------------------------------
  General question         General chat
  Complex reasoning        Advanced reasoning
  Programming              Coding
  Mathematical problem     Reasoning/math
  Image creation           Image generation
  Image editing            Image editing
  Video creation           Video generation
  Long document analysis   Long-context model
  Website development      Coding + reasoning
  Presentation creation    Reasoning + document generation
  Speech conversation      Realtime voice

The router must consider:

-   Task type.
-   Model capabilities.
-   Model availability.
-   Latency.
-   User's plan.
-   User's preferred providers.
-   Estimated API cost.
-   Quality requirements.

If the preferred model fails, optionally fall back to another compatible
model with a clear notification.

Never silently substitute an inferior model when the user explicitly
selected a particular model.

# 10. MODEL COMPARISON --- compare.html

Build a dedicated model comparison feature.

Users must be able to compare at least two models side by side.

Support:

-   Two models.
-   Three models.
-   Four models.

## Interface

Each model receives the same user prompt.

Display:

-   Provider logo.
-   Model name.
-   Response.
-   Response time.
-   Token usage, where available.
-   Estimated cost, where available.
-   Error status.
-   Copy response.
-   Regenerate response.

Comparison categories:

-   Accuracy.
-   Reasoning.
-   Writing quality.
-   Coding quality.
-   Speed.
-   Instruction following.
-   Completeness.

Do not fabricate numerical accuracy scores.

Provide a separate user evaluation system:

-   Best overall.
-   Best explanation.
-   Best coding answer.
-   Best reasoning answer.

Allow users to select their preferred response.

Store comparison history in the user's account.

# 11. IMAGE STUDIO --- imagestudio.html

Create a dedicated image generation workspace.

## Hero section

Use the reference video's layout:

-   Wide image collage banner.
-   Large heading: Image Studio.
-   Subtitle: Create images that stop the scroll.
-   Large rounded prompt input.

## Prompt composer

Controls:

-   Prompt.
-   Image upload.
-   Image reference.
-   Model selector.
-   Aspect ratio.
-   Image count.
-   Quality.
-   Generate button.

Aspect ratios:

-   1:1
-   2:3
-   3:2
-   3:4
-   4:3
-   9:16
-   16:9

Image quantity:

-   1 image.
-   2 images.
-   4 images.

Quality:

-   Standard.
-   High.
-   Ultra, only when supported.

## Additional tools

-   Image generation.
-   Image editing.
-   Background changes.
-   Object replacement.
-   Image variations.
-   Reference image generation.
-   Prompt enhancement.
-   Image upscaling.
-   Download.
-   Save to Library.

## Feature cards

1.  Editor --- Transform a photo.
2.  Templates --- Styles for every occasion.

Templates must be displayed in a responsive gallery.

Clicking a template must populate the prompt or configure the relevant
generation options.

Do not pretend a generation succeeded before the image provider returns
a successful result.

# 12. VIDEO STUDIO --- videostudio.html

Recreate the Video Studio design from the reference recording.

## Hero section

Heading: "Video Studio"

Subtitle: "Just type what you imagine, and the video makes itself."

Large prompt composer.

Controls:

-   Prompt.
-   Image/video references.
-   Model selector.
-   Duration.
-   Resolution.
-   Aspect ratio.
-   Audio on/off.
-   Generate button.

Example duration options:

-   5 seconds.
-   8 seconds.
-   10 seconds.
-   15 seconds.
-   20 seconds.

Only show options supported by the selected model.

Resolution:

-   480p.
-   720p.
-   1080p.
-   4K, only where supported.

Audio:

-   On.
-   Off.

## Video functionality

-   Text-to-video.
-   Image-to-video.
-   Video editing, where supported.
-   Reference images.
-   Download.
-   Save to Library.
-   Generation progress.
-   Failed-generation recovery.
-   Job history.

Display a clear paid-feature notice when the selected feature requires a
paid plan.

Do not fake video generation using a static image.

# 13. SLIDES --- slides.html

Create an AI presentation generator.

Main heading:

"What presentation do you need?"

Subtitle:

"Describe it in a sentence. We draft the outline first, then build the
slides."

## Composer

-   Presentation prompt.
-   Attachment button.
-   Model selector.
-   Professional mode.
-   Standard mode.
-   Slide count.
-   Presentation language.
-   Generate outline.

## Workflow

1.  User enters a topic.
2.  AI generates an outline.
3.  User reviews and edits the outline.
4.  User selects a template.
5.  AI generates the slides.
6.  User edits slide content.
7.  User previews the presentation.
8.  User exports the presentation.

Support:

-   PPTX.
-   PDF.
-   Images.
-   Editable slide content.

## Template categories

-   Startup pitch.
-   Business review.
-   Client proposal.
-   Product launch.
-   Festive campaign.
-   Classroom lesson.
-   Research project.
-   College project.
-   Marketing strategy.
-   Education.

Create a visual template gallery.

# 14. WEBSITE BUILDER --- website.html

Main heading:

"Turn an idea into a live website"

Subtitle:

"Just describe it. We'll design, build, and publish it to a shareable
link."

## Tabs

-   Templates.
-   My Sites.

## Prompt area

-   Website description.
-   Attachments.
-   AI model selector.
-   Build button.
-   Voice input.

## Website generation

The system must:

1.  Understand the user's requirements.
2.  Generate a project structure.
3.  Create HTML.
4.  Create CSS.
5.  Create JavaScript.
6.  Generate required assets.
7.  Preview the website.
8.  Allow code editing.
9.  Save the project.
10. Export the project as ZIP.

Provide:

-   Desktop preview.
-   Tablet preview.
-   Mobile preview.
-   HTML editor.
-   CSS editor.
-   JavaScript editor.
-   Download ZIP.
-   Publish integration.

Publishing must use an actual configured hosting service. Do not claim
that a site is live when it has only been generated locally.

# 15. EXPERTS

Create three tabs:

-   Experts.
-   Legends.
-   My Experts.

Provide a searchable expert directory.

Categories:

-   Career & Growth.
-   Money & Legal.
-   Health & Wellness.
-   Lifestyle & Skills.
-   Education.
-   Technology.
-   Business.
-   Writing.
-   Marketing.

Each expert card should contain:

-   Realistic profile artwork.
-   Category.
-   Expert name.
-   Short description.
-   Open Chat button.

Example experts:

-   Career Coach.
-   Finance Advisor.
-   Fitness Coach.
-   Personal Chef.
-   Personal Doctor.
-   Programming Mentor.
-   Business Consultant.
-   Study Mentor.

Health-related experts must provide informational assistance and should
not claim to replace qualified professionals.

## Legends

Create a separate Legends page with clearly labelled AI personas.

Never falsely present an AI-generated persona as a real person or claim
that a real person endorses AURA AI.

## My Experts

Allow users to:

-   Create custom experts.
-   Give an expert a name.
-   Set instructions.
-   Select a model.
-   Add a profile image.
-   Save.
-   Edit.
-   Delete.
-   Start a conversation.

# 16. PROJECTS --- projects.html

Projects organize related conversations, files and instructions.

Main controls:

-   Search projects.
-   Sort by last updated.
-   Grid view.
-   List view.
-   Create project.

## Create project modal

Fields:

-   Project name.
-   Project instructions.
-   Use account memory in this project toggle.
-   Cancel.
-   Create project.

Project functionality:

-   Rename.
-   Delete.
-   Archive.
-   Search.
-   Add conversations.
-   Upload files.
-   Add project instructions.
-   Open project workspace.

Project data must persist in the database.

# 17. LIBRARY --- library.html

Create a central saved-content library.

Tabs:

-   All.
-   Favourites.
-   Images.
-   Files.
-   Videos.
-   Documents.
-   Presentations.
-   Websites.

Controls:

-   Search.
-   New.
-   Filter.
-   Sort.
-   Grid view.
-   List view.

Allow users to:

-   Save generated content.
-   Favourite content.
-   Rename.
-   Delete.
-   Download.
-   Preview.
-   Organize.
-   Search.

Every saved item must be linked to the authenticated user's account.

# 18. ADVANCED SETTINGS SYSTEM

SETTINGS ARE A CRITICAL PART OF AURA AI.

Build a comprehensive settings system inspired by the recording.

The Settings modal must have a left navigation panel and a right content
panel.

It must be consistent throughout the application.

## Settings navigation

1.  General.
2.  AI Preferences.
3.  Memory.
4.  Subscription.
5.  Tokens Usage.
6.  Refer & Earn.
7.  Profile.
8.  Privacy & Security.
9.  Notifications.
10. Connected Accounts.

Every settings tab must work.

## 18.1 General settings

### Language

Provide:

-   English.
-   Hindi.
-   Bengali.
-   Nepali.
-   Other supported languages.

Changing the language must update the actual interface, not just the
dropdown label.

### Appearance

-   System.
-   Light.
-   Dark.

The selected theme must apply throughout every page.

### Accent colours

-   Green.
-   Blue.
-   Purple.
-   Orange.
-   Red.

Allow users to select a custom colour if supported.

### Font

-   Google Sans Flex.
-   Figtree.
-   Geist.
-   Instrument Sans.
-   JetBrains Mono.
-   IBM Plex Sans.
-   Source Serif.
-   System.

### Other controls

-   Compact sidebar.
-   Show/hide model labels.
-   Reduce animation.
-   Default landing page.
-   Default chat model.
-   Enter-to-send.
-   Auto-save conversations.

Persist preferences to the database.

## 18.2 AI Preferences

Create two primary categories:

-   Text Models.
-   Image Models.

Each category must contain a search field.

Display each provider with:

-   Authentic logo.
-   Provider name.
-   Drag/reorder handle.
-   Default model selector.
-   Enable/disable switch.
-   Premium indicator.
-   Availability status.

Allow users to:

-   Enable providers.
-   Disable providers.
-   Set preferred models.
-   Set model priority.
-   Reorder providers.
-   Choose a default model.
-   Enable Auto Mode.
-   Configure fallback preferences.

Add a Save Preferences button.

Changes must be persisted.

## 18.3 Memory

Allow users to manage AI memory.

Controls:

-   Enable memory.
-   Disable memory.
-   View saved memory summary.
-   Edit memory preferences.
-   Delete supported saved information.
-   Clear conversation history.

Respect user privacy and account permissions.

Do not silently use private project data in unrelated conversations.

## 18.4 Subscription

Display:

-   Current plan.
-   Upgrade button.
-   Plan benefits.
-   Message usage.
-   Token balance.
-   Billing status.
-   Renewal information, when applicable.
-   Billing history.

## 18.5 Tokens Usage

Display:

-   Total tokens consumed.
-   Remaining tokens.
-   Daily usage.
-   Weekly usage.
-   Monthly usage.
-   3-month usage.
-   Custom date filter.
-   Model-by-model breakdown.
-   Usage history.

Use actual provider-reported usage where available.

## 18.6 Refer & Earn

Create a referral page with:

-   Referral code.
-   Referral link.
-   Copy button.
-   Referral count.
-   Referral history.
-   Reward status.

Rewards must be verified server-side.

Do not invent referral rewards or mark unverified referrals as
completed.

## 18.7 Profile

Display:

-   Profile picture.
-   Full name.
-   Email.
-   Phone number.
-   Country selector.
-   Account creation date.
-   Update profile button.

Allow profile picture uploads and secure account updates.

## 18.8 Privacy & Security

Include:

-   Change password.
-   Active sessions.
-   Sign out of other devices.
-   Account data export.
-   Delete account.
-   Connected application permissions.
-   Privacy preferences.

Use secure authentication and confirmation for destructive actions.

## 18.9 Notifications

Controls:

-   Email notifications.
-   Product updates.
-   Usage alerts.
-   Generation completed notifications.
-   Subscription notifications.

## 18.10 Connected Accounts

Allow legitimate OAuth integrations where supported.

Display:

-   Connected status.
-   Provider.
-   Permission information.
-   Disconnect button.

Never request or store another service's password.

# 19. SUBSCRIPTION AND PRICING

Recreate the pricing modal from the recording.

Heading:

"One membership. Every latest model."

Billing:

-   Monthly.
-   Yearly.

Initial plan structure:

### Free Plan

-   Limited messages.
-   Selected standard models.
-   Limited usage.
-   Basic chat.
-   Limited creative tools.

### Basic Plan

Reference pricing: \$12/month.

-   Higher message allowance.
-   Standard models.
-   Image Studio.
-   Presentation generation.
-   Increased usage limits.

### Pro Plan

Reference pricing: \$29/month.

-   Higher token allowance.
-   Advanced models.
-   Image Studio.
-   Video Studio access.
-   Full presentation generation.
-   More advanced AI tools.

The reference prices are illustrative product requirements, not final
commercial pricing.

All subscription prices, limits and benefits must be configurable from
an admin dashboard.

Do not hardcode payment success.

Use a properly configured payment gateway with server-side verification.

# 20. ACCOUNT AND AUTHENTICATION

Create:

-   Sign in.
-   Sign up.
-   Email verification.
-   Password reset.
-   Google sign-in, if OAuth is configured.
-   Secure session management.

Users must have individual accounts.

Protect all personal conversations, projects, files, preferences and
generated content.

# 21. SEARCH SYSTEM

Provide a global search interface.

Search:

-   Conversations.
-   Models.
-   Projects.
-   Library items.
-   Experts.
-   Templates.

Search results must be clickable and open the corresponding item.

# 22. VOICE FEATURES

Add microphone functionality where supported.

Features:

-   Speech-to-text.
-   Voice input.
-   Voice conversation.
-   Stop recording.
-   Playback generated audio.
-   Language selection.

Ask for microphone permission before using the microphone.

Provide visible recording status and an easy way to stop recording.

# 23. ATTACHMENTS AND FILE SUPPORT

Allow supported file uploads.

Examples:

-   PDF.
-   TXT.
-   DOCX.
-   CSV.
-   XLSX.
-   PNG.
-   JPG.
-   WebP.

Features:

-   Upload.
-   Preview.
-   Remove attachment.
-   Analyze file.
-   Ask questions about uploaded content.
-   Save to Library.

Validate file type, file size and permissions on the server.

# 24. BACKEND AND DATABASE

Use a secure backend architecture.

Recommended options:

-   Node.js.
-   Express.
-   PostgreSQL or Firebase.
-   Secure object storage.
-   Provider API adapters.

Suggested database entities:

-   Users.
-   Profiles.
-   Conversations.
-   Messages.
-   AI Providers.
-   AI Models.
-   Model Preferences.
-   Comparisons.
-   Projects.
-   Project Files.
-   Library Items.
-   Generated Images.
-   Generated Videos.
-   Presentations.
-   Websites.
-   Experts.
-   User Memory.
-   Subscriptions.
-   Payments.
-   Usage Records.
-   Referrals.
-   Notifications.

Every private record must have proper user ownership and access
controls.

# 25. API KEY AND SECURITY REQUIREMENTS

This is mandatory.

Never place provider API keys inside:

-   HTML.
-   CSS.
-   Frontend JavaScript.
-   Public GitHub repositories.
-   Browser local storage.
-   Public configuration files.

All AI requests must pass through the secure backend.

Use environment variables.

Example configuration:

OPENAI_API_KEY= ANTHROPIC_API_KEY= GOOGLE_AI_API_KEY= XAI_API_KEY=
DEEPSEEK_API_KEY= MISTRAL_API_KEY= IMAGE_PROVIDER_API_KEY=
VIDEO_PROVIDER_API_KEY=

Use the exact environment variable names required by the implementation.

Do not expose secret values through API responses or browser developer
tools.

Implement:

-   Authentication checks.
-   Request validation.
-   Rate limiting.
-   Usage limits.
-   Secure error handling.
-   File upload validation.
-   Server-side permission checks.
-   API timeout handling.
-   Provider failure handling.

# 26. ADMIN DASHBOARD

Create a separate administrator interface.

Administrator features:

### User management

-   View users.
-   Search users.
-   Manage account status.
-   View subscription status.

### Provider management

-   Add provider.
-   Configure API connection.
-   Enable/disable provider.
-   Check provider availability.

### Model management

-   Add models.
-   Edit model IDs.
-   Assign capabilities.
-   Set model priority.
-   Set premium status.
-   Configure routing.

### Subscription management

-   Manage plans.
-   Configure limits.
-   View transactions.
-   Manage verified payments.

### Usage management

-   View usage statistics.
-   Monitor API costs.
-   View errors.
-   Monitor generation jobs.

### Platform analytics

-   Active users.
-   Total conversations.
-   Model usage.
-   Image generation jobs.
-   Video generation jobs.
-   Subscription statistics.

Protect the admin dashboard with role-based authorization.

Never rely on hiding an admin link as the only security mechanism.

# 27. RESPONSIVE DESIGN

Support:

-   Desktop.
-   Laptop.
-   Tablet.
-   Mobile.

Desktop:

-   Persistent sidebar.
-   Wide workspace.
-   Two-column model selection.
-   Multi-column galleries.

Tablet:

-   Collapsible sidebar.
-   Responsive cards.
-   Adaptive modals.

Mobile:

-   Sidebar drawer.
-   Single-column layouts.
-   Full-width prompt composer.
-   Mobile-friendly model selector.
-   Touch-friendly controls.
-   No horizontal overflow.

# 28. ANIMATIONS AND INTERACTIONS

Use subtle, professional animations.

Examples:

-   Sidebar collapse transition.
-   Dropdown appearance.
-   Modal fade and scale.
-   Button hover.
-   Card hover.
-   Active navigation transition.
-   Loading indicators.
-   Streaming response cursor.
-   Generation progress.

Avoid excessive animation.

Provide reduced-motion support.

# 29. FUNCTIONALITY ACCEPTANCE REQUIREMENTS

Before declaring the project complete, test every feature.

### Navigation

-   Every sidebar link opens the correct page.
-   Active state works.
-   Sidebar collapse works.
-   Mobile drawer works.

### Chat

-   Real API response.
-   Correct model selection.
-   Streaming.
-   History.
-   File attachments.
-   Stop generation.
-   Retry.

### Models

-   Provider logo.
-   Real model ID.
-   API connection.
-   Enable/disable.
-   Auto routing.
-   Fallback.
-   Model comparison.

### Image Studio

-   Real generation.
-   Editing.
-   Aspect ratios.
-   Image count.
-   Download.
-   Library saving.

### Video Studio

-   Real video generation.
-   Duration.
-   Resolution.
-   Audio setting.
-   Progress.
-   Download.

### Slides

-   Outline generation.
-   Slide generation.
-   Editing.
-   PPTX export.
-   PDF export.

### Website Builder

-   Generate project.
-   Preview.
-   Edit source code.
-   Export ZIP.
-   Publish through configured hosting.

### Experts

-   Search.
-   Open chat.
-   Create custom expert.
-   Edit.
-   Delete.

### Projects

-   Create.
-   Rename.
-   Search.
-   Archive.
-   Delete.
-   Save files.

### Library

-   Save.
-   Search.
-   Favourite.
-   Download.
-   Delete.

### Settings

-   Theme switching.
-   Accent colours.
-   Language.
-   Fonts.
-   AI preferences.
-   Memory.
-   Profile.
-   Notifications.
-   Subscription.
-   Usage.
-   Privacy.

### Security

-   Authentication.
-   Authorization.
-   Protected API keys.
-   User data separation.
-   Secure uploads.

No feature may be marked complete merely because its button responds to
a click.

# 30. DEVELOPMENT PHASES

Build the platform in the following order.

**Phase 1 --- Visual foundation**

-   Global design system.
-   Logo.
-   Sidebar.
-   Navigation.
-   Shared components.
-   Responsive layout.

**Phase 2 --- Core chat**

-   Authentication.
-   Model selector.
-   Provider integrations.
-   Chat.
-   Conversation history.
-   Auto Mode.

**Phase 3 --- Advanced AI**

-   Model comparison.
-   Image Studio.
-   Video Studio.
-   Voice features.

**Phase 4 --- Productivity tools**

-   Slides.
-   Website Builder.
-   Experts.
-   Projects.
-   Library.

**Phase 5 --- Settings and accounts**

-   All settings.
-   Profile.
-   Memory.
-   Preferences.
-   Usage.

**Phase 6 --- Business systems**

-   Subscription.
-   Payments.
-   Referrals.
-   Admin dashboard.

**Phase 7 --- Testing and deployment**

-   Security.
-   Responsive testing.
-   API testing.
-   Performance.
-   Deployment.

------------------------------------------------------------------------

# 32. ZERO-COST API STRATEGY AND FREE MODEL CATALOGUE

This section supersedes any conflicting model-pricing, activation,
routing, or API-budget wording elsewhere in this PDR.

## 32.1 Launch budget and hard cost guard

The initial AURA AI API budget is **NPR 0**.

Set the backend configuration:

``` env
ZERO_COST_MODE=true
ALLOW_PAID_API_CALLS=false
OPENROUTER_API_KEY=
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
```

Rules:

1.  Only activate model endpoints whose current API listing shows zero
    input and output cost and whose account access has been checked.
2.  A `:free` suffix is a useful catalogue signal, not a permanent
    guarantee. Re-check the live model catalogue and endpoint pricing
    before activation and periodically afterwards.
3.  Never silently route a request to a paid model.
4.  Never use a paid fallback if a free endpoint is unavailable,
    rate-limited, or fails.
5.  If all eligible free endpoints fail, show a clear retry/unavailable
    message.
6.  Do not ask the user to buy credits or upgrade an API account to make
    the zero-cost launch work.
7.  Enforce the cost guard on the server, not in frontend JavaScript.
8.  Log model ID, provider, timestamp, usage, reported cost and request
    status. Do not log API keys or sensitive prompt content
    unnecessarily.
9.  If pricing cannot be verified, disable the model until an
    administrator verifies it.
10. Free endpoints can have rate limits, queueing, changing availability
    and provider-specific data policies. Display these limitations
    honestly.

## 32.2 OpenRouter as the first shared API gateway

Use OpenRouter as the initial unified gateway for compatible chat
models.

Install the official SDK in the backend project:

``` bash
npm install @openrouter/sdk
```

Store the user's own OpenRouter key only in the backend `.env` file:

``` env
OPENROUTER_API_KEY=your_own_key_goes_here
```

The placeholder above is not a working key. Each project owner must
create and configure their own key. Never place a real key in HTML,
browser JavaScript, local storage, public repositories, screenshots, or
client-side error messages.

Use the official SDK and current OpenRouter documentation. For ordinary
chat models, use the Chat API. For specialised models such as Perplexity
Decider, use the specific API route and request schema documented for
that model; do not assume every model accepts `chat.send()`.

## 32.3 Initial free model candidates

These are the initial catalogue entries requested for AURA AI. Their
live pricing, availability, route compatibility and terms must be
checked by the backend before activation.

  ----------------------------------------------------------------------------------------------------
  Provider       Display name   Exact model ID                        Intended role     Launch status
  -------------- -------------- ------------------------------------- ----------------- --------------
  NVIDIA via     Nemotron 3.5   `nvidia/nemotron-3.5-super-vl:free`   Chat, vision,     Free listing
  OpenRouter     Super VL                                             documents, video  verified;
                 (free)                                               understanding,    enable only
                                                                      reasoning and     after key and
                                                                      tool use          endpoint test

  Google via     Gemma 4 31B IT `google/gemma-4-31b-it:free`          General chat and  Candidate
  OpenRouter     (free                                                instruction       supplied by
                 candidate)                                           following         project owner;
                                                                                        verify current
                                                                                        listing before
                                                                                        enabling

  Perplexity via PPLX Decider   `perplexity/pplx-decider-v1.3:free`   Structured        Free listing
  OpenRouter     V1.3 (free)                                          decisions,        verified;
                                                                      classification,   special
                                                                      routing,          Decisions API
                                                                      moderation and    integration
                                                                      rubric scoring    required

  DeepSeek via   DeepSeek Chat  `deepseek/deepseek-chat-v3.1`         General chat,     Paid; visible
  OpenRouter     V3.1                                                 coding, reasoning but locked in
                                                                      and tool calling  zero-cost mode
  ----------------------------------------------------------------------------------------------------

Important distinctions:

-   Nemotron 3.5 Super VL is a multimodal model. Its OpenRouter listing
    describes text, image, document and video inputs with text output,
    and a 1M-token context. Do not promise every file format or every
    video workflow until tested in AURA AI.
-   Perplexity PPLX Decider V1.3 is not a conventional conversational
    answer model. It returns structured decision outputs for supported
    task types. Use it internally for suitable classification or routing
    tasks; do not present it as a normal chat model.
-   Decider's `:free` endpoint uses its documented Decisions/Extractions
    API contract. Build a dedicated adapter and validate request and
    response schemas against current official documentation.
-   Gemma's model ID was supplied by the project owner. Treat it as
    pending verification, not as guaranteed availability.
-   DeepSeek Chat V3.1 without a `:free` variant is a paid model in the
    current OpenRouter listing. Keep it locked while
    `ZERO_COST_MODE=true`.

## 32.4 Free model registry configuration

Create a server-side model registry. Do not trust a model ID, price,
capability or free/paid label supplied by the browser.

Example seed data:

``` js
export const modelRegistry = [
  {
    provider: "NVIDIA",
    gateway: "openrouter",
    displayName: "Nemotron 3.5 Super VL",
    modelId: "nvidia/nemotron-3.5-super-vl:free",
    apiType: "chat",
    costClass: "free_candidate",
    capabilities: ["chat", "vision", "documents", "video_input", "reasoning", "tools"],
    enabled: false,
    requiresLivePricingCheck: true
  },
  {
    provider: "Google",
    gateway: "openrouter",
    displayName: "Gemma 4 31B IT",
    modelId: "google/gemma-4-31b-it:free",
    apiType: "chat",
    costClass: "free_candidate",
    capabilities: ["chat"],
    enabled: false,
    requiresLivePricingCheck: true
  },
  {
    provider: "Perplexity",
    gateway: "openrouter",
    displayName: "PPLX Decider V1.3",
    modelId: "perplexity/pplx-decider-v1.3:free",
    apiType: "decisions",
    costClass: "free_candidate",
    capabilities: ["classification", "routing", "moderation", "rubric_scoring", "extraction"],
    enabled: false,
    requiresLivePricingCheck: true
  },
  {
    provider: "DeepSeek",
    gateway: "openrouter",
    displayName: "DeepSeek Chat V3.1",
    modelId: "deepseek/deepseek-chat-v3.1",
    apiType: "chat",
    costClass: "paid",
    capabilities: ["chat", "coding", "reasoning", "tools"],
    enabled: false,
    lockedReason: "Paid model; unavailable while ZERO_COST_MODE is enabled"
  }
];
```

The registry is seed data only. The server must verify pricing and
availability before changing any candidate to `enabled: true`.

## 32.5 Server-side zero-cost enforcement

Implement a central guard before every provider request:

``` js
export async function assertModelAllowed(model, pricingService) {
  if (!model || model.enabled !== true) {
    throw new Error("This model is currently unavailable.");
  }

  if (process.env.ZERO_COST_MODE === "true") {
    if (model.costClass === "paid") {
      throw new Error("Paid models are disabled in zero-cost mode.");
    }

    const pricing = await pricingService.getCurrentPricing(model.modelId);

    if (!pricing || pricing.inputCost !== 0 || pricing.outputCost !== 0) {
      throw new Error("Free pricing could not be verified. Model disabled.");
    }
  }

  if (model.apiType === "decisions") {
    return { route: "decisions" };
  }

  return { route: "chat" };
}
```

Treat the example as an implementation pattern. Adapt pricing field
names and SDK methods to the current official API response. Fail closed
if pricing data is missing, stale, ambiguous or unavailable. Include
output-token charges and any other billable request components in the
check.

## 32.6 OpenRouter streaming chat adapter

Use the SDK pattern for compatible chat models. This example illustrates
the backend flow; adapt it to the installed SDK's current TypeScript
types and test it before production:

``` js
import { OpenRouter } from "@openrouter/sdk";

const openrouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY
});

export async function streamChat({ model, messages, onToken, onUsage }) {
  const stream = await openrouter.chat.send({
    chatRequest: {
      model,
      messages,
      stream: true
    }
  });

  for await (const chunk of stream) {
    const content = chunk.choices?.[0]?.delta?.content;

    if (typeof content === "string" && content.length > 0) {
      onToken(content);
    }

    if (chunk.usage) {
      onUsage?.(chunk.usage);
    }
  }
}
```

The browser must call AURA AI's authenticated backend endpoint. It must
never instantiate the OpenRouter SDK with a secret key in client-side
code. Stream tokens from the backend to the browser using Server-Sent
Events or another properly implemented streaming transport. Handle
cancellation, disconnects, timeouts, rate limits and provider errors.

## 32.7 Dedicated Perplexity Decider adapter

Do not send Decider V1.3 through the normal chat adapter. Implement a
dedicated adapter based on the current OpenRouter Decisions and
Extractions API documentation.

Use it only for structured tasks such as:

-   Classifying a user request into a supported category.
-   Returning a structured choice among allowed options.
-   Scoring against a clearly defined rubric.
-   Extracting supported text spans.
-   Assisting internal task routing.

Validate every structured response against a server-defined schema.
Treat probabilities as model estimates, not guaranteed truth. Never let
a model decision alone authorize payments, account deletion,
publication, access-control changes or other consequential actions.
Require normal application validation and human confirmation for
sensitive actions.

## 32.8 Auto Router in zero-cost mode

Auto Mode must:

1.  Identify the task type.
2.  Retrieve only enabled models from the server registry.
3.  Filter out paid models while zero-cost mode is active.
4.  Check model capability compatibility.
5.  Check current endpoint availability and free pricing.
6.  Select an eligible free model.
7.  Tell the user which model was selected.
8.  Record actual usage returned by the provider.
9.  If no eligible free model remains, stop and explain why.

Do not use Decider as the final conversational model. It may assist with
supported classification/routing decisions, after which the router
selects a compatible chat model.

## 32.9 Privacy and data handling for free endpoints

Free API access does not automatically mean private or confidential
processing.

-   Display the relevant provider's data-use notice before first use
    where required.
-   Do not send passwords, authentication tokens, private keys,
    sensitive personal records or confidential documents to free
    endpoints.
-   Do not use uploaded personal images, faces or voices with an
    endpoint unless its terms and the user's permissions allow it.
-   Minimize data sent to providers.
-   Provide a clear model/provider indicator.
-   Respect provider retention and data-processing terms.
-   Do not promise that prompts are never stored unless the provider's
    current terms explicitly support that claim.

## 32.10 Free API acceptance tests

The release must pass all of these:

-   AURA AI can connect to OpenRouter using a backend-only environment
    variable.
-   The browser cannot retrieve the secret key.
-   A verified free chat model returns a real response.
-   Streaming works and can be cancelled.
-   Usage is recorded when supplied by the provider.
-   Nemotron's supported text/image/document/video input paths are
    tested separately.
-   Gemma stays disabled until its exact model ID and free pricing are
    confirmed.
-   Decider uses its dedicated Decisions/Extractions route and passes
    schema validation.
-   DeepSeek V3.1 is visible as paid but cannot be called in zero-cost
    mode.
-   A failed free endpoint never triggers a paid fallback.
-   Missing or stale pricing data disables the model.
-   The app clearly explains rate limits and temporary unavailability.

------------------------------------------------------------------------

# 33. MODEL CATALOGUE CORRECTIONS

The earlier PDR contains example model labels and version names that may
not correspond to real provider API identifiers. Treat names such as
"GPT-6.2 Astra", "GPT-6.2 Sol", "GPT-6 Luna", "GPT-Image-2.6 Sunburst"
and "GPT-Image-2.6 Flare" as unverified placeholders, not approved API
integrations.

Before adding any model:

1.  Find the exact model ID in the provider's official API catalogue or
    the configured gateway's live catalogue.
2.  Verify that the account can access it.
3.  Verify supported input/output modalities and API route.
4.  Verify current pricing and rate limits.
5.  Test a real request.
6.  Only then publish it as available in the model selector.

Never infer an API model ID from a marketing name.

# 34. UPDATED FINAL DEVELOPMENT PRIORITIES

For the NPR 0 launch, implement in this order:

1.  Visual foundation and responsive shared layout.
2.  Authentication and secure backend.
3.  OpenRouter connection and server-side API key handling.
4.  One verified free chat model and streaming.
5.  Free model registry and hard zero-cost guard.
6.  Additional verified free models, including the Nemotron candidate.
7.  Dedicated Decider adapter for structured decisions.
8.  Conversation history, projects and library.
9.  Model comparison using only verified free models.
10. Settings, usage display and admin model controls.
11. Image, video, voice and other features only when a genuinely free,
    compatible API is verified.
12. Paid catalogue entries remain visible but locked until the project
    owner explicitly changes the budget and enables paid access.

The original AURA AI design, navigation, feature requirements, branding
and company identity remain in force. This zero-cost section controls
API activation and spending.

# 31. FINAL INSTRUCTIONS TO THE DEVELOPMENT AI

You must follow these requirements strictly.

1.  Study the supplied reference video carefully before writing code.
2.  Recreate the same overall visual layout.
3.  Preserve the sidebar proportions, navigation order, spacing,
    typography, icon positions and modal layouts.
4.  Use the existing `AuraAI.png` file.
5.  Use authentic provider logos.
6.  Use separate HTML files for every major page.
7.  Use separate CSS files.
8.  Use separate JavaScript files.
9.  Use reusable shared components.
10. Implement actual backend integrations.
11. Never expose API keys.
12. Make every visible control functional.
13. Do not invent model availability.
14. Do not generate fake AI responses.
15. Do not fabricate image or video generation results.
16. Do not fake subscription payments.
17. Preserve user data.
18. Ensure that all settings work across the entire application.
19. Test every major feature.
20. Keep the UI consistent on every page.

## MOST IMPORTANT VISUAL REQUIREMENT

Do not merely create something inspired by the reference.

Recreate its layout as closely as possible.

Pay particular attention to:

-   Sidebar width.
-   Sidebar height.
-   Logo size.
-   Icon selection.
-   Icon size.
-   Navigation spacing.
-   Font size.
-   Font weight.
-   Prompt input dimensions.
-   Main content positioning.
-   Modal dimensions.
-   Modal spacing.
-   Dropdown positioning.
-   Card sizes.
-   Border radius.
-   Background gradients.
-   Footer/account positioning.

Do not use arbitrary design decisions when the reference video provides
the answer.

## MOST IMPORTANT FUNCTIONAL REQUIREMENT

AURA AI must be a real multi-model AI platform.

Its features must work through actual APIs and a secure backend.

If an API key, provider account, payment gateway, hosting account or
other external service is not configured, clearly identify the missing
configuration instead of pretending the feature works.

## FINAL DELIVERY

Deliver:

-   Complete source code.
-   All separate HTML files.
-   All separate CSS files.
-   All separate JavaScript files.
-   Backend source code.
-   Database structure.
-   `.env.example`.
-   Installation instructions.
-   API configuration instructions.
-   Deployment instructions.
-   Testing checklist.

Do not stop after creating the homepage.

Complete the application module by module while preserving the same
design system.

**FINAL PRODUCT: AURA AI --- ONE PLATFORM. MULTIPLE MODELS. UNLIMITED
POSSIBILITIES.**
