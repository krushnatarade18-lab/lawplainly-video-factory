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
- Editable narration, visual direction, asset requirement, caption, duration, audio and SFX notes.
- Storyboard, visual/audio/caption timeline overview, scene approval states.
- Scene search, add/remove, reorder, and automatic timeline recalculation after duration changes.
- Browser-local autosave for the current project.
- Import/export project JSON backups.
- Export captions as SRT.
- Responsive dark documentary-style interface.

## Important limitations
This is a functional planning alpha, not a finished video editor. It does not yet upload/search stock footage, generate AI video, perform frame-accurate trimming, mix real audio, or render MP4. Scene suggestions are heuristic and do not verify legal facts. Independently verify all claims and source documents. Never present illustrative footage as authentic evidence.

## Roadmap
1. **Project planning foundation:** script, style guide, scene plan, editable metadata, local persistence and portable project files.
2. Media bin, upload, source metadata, rights tracking and per-scene asset linking.
3. Precision timeline editing, caption styling, audio tracks, fades and SFX placement.
4. Local FFmpeg render pipeline and MP4 export with quality presets.
5. Optional integrations only where genuinely free and user-configured. No paid API is required for the current alpha.
