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
- Local media library for video, image and audio files, stored in IndexedDB (no server upload).
- Media search and type filters, file-size metadata, source/license URL, usage-rights tracking and notes.
- Media metadata is included in JSON project backups; the actual media bytes remain in the browser and may need to be reselected on another device.
- Import/export project JSON backups.
- Export captions as SRT.
- Responsive dark documentary-style interface.

## Important limitations
This is a functional planning alpha, not a finished video editor. It does not search stock footage, generate AI video, perform frame-accurate trimming, mix real audio, or render MP4. Local media files are stored in this browser only; project JSON contains metadata, not embedded media. Browser storage can be cleared by device/browser settings, so keep original media files separately. Scene suggestions are heuristic and do not verify legal facts. Independently verify all claims and source documents. Never present illustrative footage as authentic evidence.

## Roadmap
1. **Project planning foundation:** script, style guide, scene plan, editable metadata, local persistence and portable project files.
2. **Media library foundation:** local media bin, file metadata, source/rights notes and scene linking.
3. Precision timeline editing, caption styling, audio tracks, fades and SFX placement.
4. Local FFmpeg render pipeline and MP4 export with quality presets.
5. Optional integrations only where genuinely free and user-configured. No paid API is required for the current alpha.
