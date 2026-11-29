# LawPlainly Video Factory

A free-first, local-first documentary pre-production workspace for LawPlainly.

## Run locally
- Install Node.js 20+
- Run `npm install`
- Run `npm run dev`
- Open the local Vite URL.

## Current alpha capabilities
- Separate narration script and editing-direction inputs.
- Local sentence-based storyboard generation (heuristic, not an AI model).
- ChatGPT-assisted handoff: copy a structured edit-director brief containing the full script and style guide, run it in the user's existing ChatGPT session, then paste the returned JSON scene plan back into the editor.
- Validated JSON import for AI-authored scenes, including narration, duration, visual direction, asset requirements, captions, audio, SFX, transitions and source notes.
- Editable narration, visual direction, asset requirement, caption, duration, audio and SFX notes.
- Storyboard and multi-lane timeline for visuals, voice, music, SFX and captions, with timeline zoom.
- Per-scene voice/music/SFX level controls, fade-in/fade-out controls, and caption size, position and emphasis settings.
- Scene search, add/remove, reorder, and automatic timeline recalculation after duration changes.
- Browser-local autosave for the current project. Importing a project or generating a new scene plan resets the export range to the full scene list to prevent stale scene-range settings from exporting only a short fragment.
- Local media library for video, image and audio files, stored in IndexedDB (no server upload).
- Media search and type filters, file-size metadata, source/license URL, usage-rights tracking and notes.
- Media metadata is included in JSON project backups; the actual media bytes remain in the browser and may need to be reselected on another device.
- Import/export project JSON backups.
- Export captions as SRT.
- Animated financial comparison chart overlay for up to four editor-entered label/value pairs; bars reveal with scene progress, values and units remain editable, and the graphic explicitly reminds editors to verify figures before publishing. It is not a financial calculator or fact-checker.\n- Local browser rendering with selectable 540p mobile-safe (960×540), 720p balanced (1280×720), or 1080p Full HD (1920×1080) output; 540p uses a lower frame rate and bitrate to reduce device load. Documentary motion graphics for finance, timelines, maps, documents and courthouse-style illustrations, title/caption overlays and progress bar.
- Audio polish: voice, music and SFX feed through a master dynamics compressor with restrained headroom; per-scene gain and fade automation remain editable. Music beds can continue across scenes when the same music asset is linked.
- Voice-aware music ducking: when a scene has a linked voiceover track, background music is smoothly reduced to the per-scene configurable under-voice level (default 45% of the selected music level), then restored in scenes without voiceover. The music baseline and ducking amount remain separately editable.

- Visual transitions: explicit Fade In and Fade Out cues fade to/from black; Dissolve / Crossfade cues blend the previous scene's final frame into the next scene for a short cross-dissolve.
- Kinetic caption motion: captions ease in and out with restrained scale/vertical movement, a progress accent, and a subtly pulsing active-word highlight. Word timing is estimated from narration syllables and punctuation across each scene; it is not phoneme-level or transcript-timestamp synchronization. Caption size, position and emphasis remain editable.
- Mobile release smoke test: the browser end-to-end suite now switches to a 390 × 844 viewport and checks that export QA controls remain visible without horizontal page overflow. This is a responsive-layout check, not a substitute for testing on the actual Android phone. See [Final Release Gate](docs/FINAL_RELEASE_GATE.md) for the full acceptance checklist.
- Quality assurance: the render test is available in the visible export-controls row, including on mobile. It checks a short 540p sample, decoded dimensions/duration, playback decoding, linked voice/music, stream tracks and frame pacing. Full exports are checked against the exact selected scene-range duration; a truncated export is rejected instead of silently offered for download. The report separately flags missing voiceover, music, visuals, legal source notes and editorial approval. It does not certify legal accuracy, media licensing, audible mix quality or real-device playback.
- Clip speed: set linked video playback to 0.5×, 0.75×, normal, 1.25×, 1.5× or 2× for each scene. This affects video footage only; narration and music remain at their original playback speed.
- Per-scene camera motion: choose slow push-in, pull-out, left/right pan, vertical drift, subtle handheld or static framing.
- Animated editorial overlays: choose lower thirds, key-figure/stat cards, chapter title cards or key-quote cards per scene. Label and text are editable and included in AI edit-plan JSON; verify all factual text before export.
 Motion is applied during export to linked visuals and editorial graphic scenes; the preset is editable per scene and included in AI edit-plan JSON.

- SFX timing: each scene has an editable SFX start offset (0–3 seconds). Linked audio assets tagged with the `sfx` role begin at that offset; this does not synthesize new sound effects.

- Scene-range / segmented export: choose FROM and TO scene numbers, render only that section, and download each segment separately; use Whole project to restore full-range export. This reduces peak duration and memory pressure but does not stitch segments together automatically.
- Render progress and browser capability checks; MP4 is selected when the browser supports it, otherwise the app exports WebM without mislabeling the file.
- Rendered video review player before download, so the user can inspect the export first.
- Scene media preview with video/image display and source IN/OUT trim controls.
- Scene audio source IN/OUT controls; background music can continue as a looping bed across scenes when the same music asset is linked.
- Local keyword-based media auto-matching to suggest image/video assets for scenes (not AI understanding; every match needs review).
- Direct search links for free-footage discovery on Pexels and Pixabay; downloads and license checks remain manual.
- Pre-publish checklist for missing visual media, unverified/restricted rights, missing source notes, unapproved scenes and missing voiceover audio.
- Export safety gate: rendering is blocked when any scene-linked media asset is explicitly marked DO NOT PUBLISH; the UI and renderer both enforce this check.
- Responsive dark documentary-style interface.


- Presenter character animation: original illustrated characters now support restrained explain, point, emphasis and listen gestures, plus neutral, concerned, confident and serious expression presets. The local auto-editor assigns expression and gesture presets from narration keywords while retaining the recurring role identity. This is procedural illustration animation, not phoneme-accurate or voice-synchronized lip-sync.
- Character motion and narration-profile unit tests live in `tests/character-motion.test.js`.
- Render verification now includes an optional short muted browser-playback sample (default 2 seconds, capped at 3 seconds) after metadata and duration checks. This exercises real media decoding without replaying an entire long export; normal exports can continue to skip the sample for speed.
- Continuous narration source slicing: when one full-length voiceover file is linked across multiple scenes and its duration covers the complete project, untouched scene audio IN/OUT values are automatically mapped to each scene's timeline position. Explicit manual trims always take priority. This prevents the same long narration recording from restarting at the beginning of every scene.
- Automated unit coverage for shared voiceover slicing, manual trim priority, short-file safety and single-scene behavior (`npm test`).



## Local neural narration and presenter timing

- **Kokoro neural voiceover:** the browser can synthesize narration locally with HeadTTS + the timestamped Kokoro 82M model, using an American English male voice preset and a measured target pace of approximately 130–150 words per minute. The voice is generated on the user's device; no paid speech API is used and narration text is not sent to a TTS service.
- **First-run setup:** the browser needs an internet connection once to fetch the model weights and voice files from their public model host. The worker, language dictionary and Transformers runtime are copied into the app build; model assets are cached by the browser for later runs. Fully offline first-time setup is not promised.
- **Audio timing:** generated word and viseme timings are attached to the scene timeline. The renderer uses the viseme cues to change the presenter's mouth shapes while the linked narration plays. The speaking-rate estimate is measured from the generated audio timeline; always listen to the complete voiceover and correct names, abbreviations and legal terminology before publishing.
- **Presenter appearance:** the recurring host is now a detailed shaded 2D editorial portrait with separate head movement, facial detail, clothing gradients and voice-timed mouth shapes. It is still a procedural illustration, not a photorealistic human, a motion-captured actor, or a fully rigged 3D digital human. Free local browser rendering cannot honestly guarantee a lifelike human appearance.
- **Cinematic grade:** the renderer adds restrained warm key-light and cool fill gradients with a soft vignette. These are 2D color-grade effects, not physically simulated lighting. Natural-looking camera moves and cross-dissolve/fade transitions remain scene-controlled.

## Important limitations
This is an early local editing alpha, not a full nonlinear editor. The ChatGPT handoff is a manual copy/paste bridge, not a direct authenticated ChatGPT connection and not automatic model inference from inside the website. It does not consume a ChatGPT API key or claim to bypass ChatGPT usage limits. Your ChatGPT account's normal message limits still apply. Rendering is browser-native: it composes linked scene images/videos with title and caption overlays and mixes linked audio files using the per-scene gain/fade controls. When no audio file is linked, the export contains no audio track rather than a misleading silent audio stream. The script can be converted to a local Kokoro neural voiceover, or you can import a separately recorded voice file. Local neural speech is model-generated, not a human recording; pronunciation, delivery and timing must be reviewed before publishing. It does not generate photorealistic AI footage, automatically download stock footage, provide waveform editing or frame-accurate multi-track handles, or guarantee actor-level voice performance. Free-footage search links open external sites; the user must download, import and verify each license. The local canvas renderer can preview and trim a linked source by IN/OUT points but is not a full nonlinear editor. The 540p, 720p and 1080p options change local canvas dimensions and recording bitrate; it does not create higher-detail source footage, and phone performance/memory can limit long exports. The export is held in browser memory until the user downloads it, so long projects may need shorter sections. Section exports are separate files and must be joined in an external editor if a single continuous video is required. The pre-publish checklist is a reminder system, not legal review, rights verification or a guarantee of video quality. Only media explicitly linked to scenes is included. MP4 recording is used only when the current browser advertises MP4 support; otherwise the export is WebM. The app never renames WebM as MP4. Browser/device memory and codec support vary, especially on phones; long 15–20 minute projects may need to be rendered in shorter sections. Keep the tab open during rendering. Always preview the exported file and verify audio, timing, captions, source accuracy and usage rights before publishing. Local media files are stored in this browser only; project JSON contains metadata, not embedded media. Browser storage can be cleared by device/browser settings, so keep original media files separately. Scene suggestions are heuristic and do not verify legal facts. Independently verify all claims and source documents. Never present illustrative footage as authentic evidence.

## Roadmap
1. **Project planning foundation:** script, style guide, scene plan, editable metadata, local persistence and portable project files.
2. **Media library foundation:** local media bin, file metadata, source/rights notes and scene linking.
3. **Timeline and edit metadata foundation:** multi-lane timeline, zoom, per-scene audio mix/fades and caption styling controls.
4. Add robust MP4 transcoding, frame-accurate multi-track clip editing, precise crossfades and lower-memory segmented exports.
5. Optional integrations only where genuinely free and user-configured. No paid API is required. A direct OpenAI API integration is separate from a ChatGPT subscription and must not be represented as included free API usage.


## Latest editing improvements
- Scene inspector now exposes transition direction and legal source / fact-check notes.
- The local renderer applies restrained fade/dissolve-style dark transitions when specified in a scene's transition field.
- Audio assets can be labeled as voiceover, background music, or SFX; scene mix controls are applied according to that role.
- These are local browser rendering improvements, not a cloud AI model or a replacement for a full nonlinear editor. Browser codec support determines whether MP4 is available; WebM is used only when MP4 recording is unsupported.

- Latest production pass: Full HD canvas output, scene preview and source trims, source search links, animated editorial graphic placeholders, continuous looping music bed, per-scene audio source ranges, fade-tail handling and pre-download export review.
- Build and real-device playback still require verification before treating this as production-ready. Browser recording may produce WebM rather than MP4 depending on device codec support.


- Manual character performance controls: each scene can show/hide its recurring 2D character, override the automatic gesture and expression, and tune motion intensity. These overrides are stored in the editable scene project and applied by the local renderer. Character animation remains procedural 2D illustration; it is not a rigged skeletal animation or phoneme-accurate lip-sync.


## Cinematic camera direction controls

Each scene keeps its existing camera-motion preset and now supports manual framing in the storyboard inspector. Start and end zoom values are interpolated with smooth easing; horizontal and vertical framing offsets can reposition the crop; motion intensity can reduce or fully neutralize the move. Values are clamped to safe zoom and pan ranges. The same resolver is used by the export renderer, so these controls affect the rendered file rather than only the preview UI. This is a 2D crop/framing move, not a 3D virtual camera or depth-aware lens simulation.


## 2.5D layered parallax

The local renderer now gives the background grid/atmosphere, editorial graphic layer, and presenter character separate low-amplitude motion. Scene controls expose depth intensity, horizontal/vertical/diagonal drift, and speed; Auto Edit assigns a restrained starting depth that remains manually adjustable. This is a layered 2D parallax treatment, not true 3D geometry, depth reconstruction, or independent cutout animation of arbitrary uploaded photos.

- **Signature LawPlainly host presenter:** Auto Edit now places one recurring original illustrated male legal-explainer host in every scene, with a consistent midnight-navy suit, white shirt, gold tie, face palette and identity key. Scene controls can hide him when a full-screen source document or B-roll shot needs the frame. Gesture and expression overrides remain available. The host's mouth opening responds to measured RMS level from the linked voice track during local rendering; this is audio-amplitude-reactive mouth animation, not phoneme/viseme lip-sync or generated speech. The presenter is a procedural 2D illustration, not a rigged 3D character or a pre-rendered animated video asset.


## Manual documentary transitions

The scene inspector now provides rendered transition presets: clean cut, cross dissolve, four directional wipes, slides, zoom-through, flash, fade-through-black, and fade-in/fade-out. Each animated transition has an adjustable 0.15–1.5 second duration (renderer clamps invalid project values to 0.1–1.5 seconds). The default remains a clean cut between scenes, which is usually the most professional choice for factual legal explainers; use more expressive transitions sparingly for chapter changes or major evidence reveals. These are canvas-rendered 2D transitions, not frame-accurate GPU compositing.


## Documentary visual composition layouts

Every scene can frame linked image/video footage as full-screen B-roll, split-screen (visual left or right), picture-in-picture, or a document/evidence focus insert. The renderer applies the layout during export, not only in the inspector preview. Auto Edit assigns restrained defaults for source/document, financial-data and timeline scenes; all choices remain manually editable per scene. Insets use a rounded frame, subtle shadow and a small context label. These are 2D canvas compositions; they do not generate new footage, reconstruct depth, or authenticate uploaded evidence. Verify source identity and media rights before publishing.


## Animated primary-source evidence card

Official-source scenes can use the new animated Primary Source Evidence Card. Enter the agency/source name, exact document or page title, publication date, official URL, and a short exact excerpt in the scene inspector; the renderer reveals the card with a smooth upward entrance and progress underline. Auto Edit assigns this treatment to official document/source scenes. All displayed source details are editor-entered and are not fetched, authenticated, or fact-checked by the studio. Confirm the URL, publication date, quotation, jurisdiction, and usage rights against the original source before publishing; do not use placeholder text as evidence.


## Animated legal process flow
- The scene inspector includes an animated 2–5 step legal-process flow graphic. Enter concise steps separated by `|`; connector lines and the active step animate with scene progress. It is a visual explainer only: the editor must verify every procedural step for the relevant jurisdiction and date.


## Animated legal document explainer
- The scene inspector can render an editorial document-style explainer with a title, agency label, section/date, exact editor-entered excerpt and a progress-revealed highlight for an exact phrase. It is explicitly labeled as an editor-created explainer, not an official document image. It does not fetch, authenticate, quote-check, or fact-check source text; verify every excerpt and citation against the original source.

## U.S. jurisdiction locator (schematic)
- The editor can add an animated jurisdiction panel with editable jurisdiction/state name, federal/state label, court or agency, and manually positioned marker.
- The graphic intentionally uses an approximate contiguous-U.S. silhouette with no state boundaries. It is labeled schematic and not to scale; marker coordinates are editorial placement only, not geocoding. Verify the actual court, agency, and jurisdiction from primary sources before publishing.


## Animated legal timeline / court-event timeline
- Scene overlays now include an animated horizontal legal timeline for up to five editor-entered events. Enter one `date|event` pair per line and a short title; markers and labels reveal in the order entered as the scene plays.
- Useful for Supreme Court case histories, agency announcements, publication dates, filing milestones and effective dates. The renderer does not sort, authenticate or verify chronology, dates, deadlines or legal effects. Keep events in the correct order and verify every entry against primary sources before publishing.


## Animated primary-source evidence board
- Add an `evidence-board` overlay to a scene and enter up to three rows as `claim|source name|URL`. Each evidence card reveals in sequence as the scene progresses; the source URL is shown as text in the video.
- The board is an editorial layout, not a source-verification system. It does not open, authenticate, archive or fact-check URLs or claims. Confirm every statement against the original official source and ensure the linked source supports the exact claim.

## YouTube chapters with a separate source index
- Each scene can carry a YouTube chapter title and a primary-source URL. In the Edit Timeline tab, choose **Export Chapters + Sources** to download a timestamp/title text file and, when URLs are supplied, a separate source-index text file.
- The exporter orders chapters by scene start time and inserts a 00:00 Introduction when the first named chapter begins later. It warns when the draft does not meet common YouTube chapter requirements (at least three timestamps, timestamps at least 10 seconds apart, and sufficient duration after the last timestamp). Review the generated file and verify all timestamps/titles before pasting chapters into YouTube.


## Animated U.S. court ruling breakdown
- The `ruling-breakdown` scene overlay presents three editor-entered cards: the legal issue, the court's holding, and the practical impact. Cards reveal in sequence as the scene progresses; an optional vote or case-status label can be shown.
- Designed for Supreme Court and other U.S. case explainers. The graphic does not read opinions, determine holdings, verify vote counts, or provide legal advice. Confirm the precise question presented, holding, disposition, vote and scope from the official opinion or docket before publishing. Distinguish a holding from dicta and from commentary about possible effects.


## Animated legal claim-status explainer
- The `claim-status` overlay separates an editor-entered claim or allegation, what is established by cited records, and what remains disputed or undecided. The three cards reveal in sequence and include a manually entered status label.
- Useful for explaining lawsuits, agency investigations, settlement announcements, pending appeals and viral legal headlines without presenting an allegation as a court finding.
- This is an editorial organization tool, not a fact-checker or legal classifier. It does not open sources, inspect dockets or determine whether a statement is true. Verify every card against primary documents, identify who made each allegation, and update the panel when a case changes status.


## Animated courtroom oral-arguments panel
- The `oral-arguments` scene overlay presents three sequential cards: the petitioner/appellant's position, the respondent/appellee's position, and the legal question the court is examining. A manually entered hearing or case-status label is shown above the cards.
- Designed for Supreme Court oral-argument explainers and other U.S. litigation coverage. Enter concise paraphrases based on official transcripts, audio, opinions or docket materials; do not present paraphrases as direct quotations.
- The panel does not retrieve transcripts, identify speakers, verify arguments or determine outcomes. A pending hearing is not a ruling. Confirm speaker attribution, procedural posture and all summaries against primary records before publishing.


## Animated legal case impact matrix
- The `case-impact-matrix` overlay groups an editor-entered decision-impact summary into three audiences: individuals and families, businesses and employers, and government agencies. Each card can include a timing or condition note and reveals in sequence.
- Useful for explaining who may be affected by a U.S. court decision, statute, regulation or settlement. The matrix does not predict individual outcomes or determine legal scope, exemptions, eligibility or effective dates. Verify each audience-specific impact against the controlling opinion, statute, regulation or official agency guidance; distinguish direct legal effects from possible downstream consequences.


## Final narration and export preflight checks
- Local Kokoro narration assembly now requires every scene word to align with generated word timestamps. A missing word stops timeline creation instead of silently shifting later scene boundaries.
- The assembled speech audio is checked for near-silence before a WAV timeline is created. The timeline reports measured RMS, word count and viseme count for diagnostics.
- Project preflight blocks unsupported voice/music/SFX gain values and negative audio trim points, and warns when captions exceed 110 characters for mobile viewing.
- GitHub's deterministic QA render uses a test tone, not spoken narration. A passing CI render verifies the export pipeline and browser decoding; it does not certify Kokoro voice quality or the final editorial quality of a real video.
