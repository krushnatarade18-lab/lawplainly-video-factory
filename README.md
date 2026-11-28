# LawPlainly Video Factory

A local-first documentary pre-production workspace for LawPlainly.

## Run locally
- Install Node.js 20+
- Run `npm install`
- Run `npm run dev`
- Open the local Vite URL.

## Current alpha capabilities
- Separate narration script and editing-direction inputs.
- Local sentence-based storyboard generation (heuristic, not an AI model).
- Editable scene narration, visual direction, asset requirement, caption, duration, audio and SFX notes.
- Storyboard, visual/audio/caption timeline overview, scene approval states.
- Export an editable JSON edit-plan file.
- Responsive dark documentary-style interface.

## Important limitations
This is the first functional planning layer, not a finished video editor. It does not yet upload or search stock footage, generate AI video, perform waveform editing, mix audio, or render MP4. Legal facts and source references must be independently verified. Never present illustrative footage as authentic evidence.

## Roadmap
1. Scene planning and project persistence.
2. Media bin, upload, source metadata and rights tracking.
3. Precision timeline editing, captions and audio tracks.
4. Local FFmpeg render pipeline and MP4 export.
5. Optional AI integrations only if genuinely free and user-configured; no paid API is required for the current alpha.
