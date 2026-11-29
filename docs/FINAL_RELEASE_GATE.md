# LawPlainly Studio — Final Release Gate

This checklist separates automated checks from checks that must be performed on the target Android phone. A green GitHub build is not proof that every long export, codec, speaker, or media asset behaves correctly on every device.

## Automated checks

Run with Node.js 20+:

```bash
npm install
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The end-to-end test:
- opens the production build in Chromium;
- waits for the deterministic QA audio fixture;
- runs the short render test and checks the report;
- checks decoded video duration against the selected range;
- checks that decoded audio is not silent;
- checks for browser runtime errors; and
- switches to a 390 × 844 phone-sized viewport to verify the export QA control remains visible and the page does not horizontally overflow.

The QA audio fixture is a deterministic test tone, not a generated narration sample. It validates the render pipeline, not voice quality or pronunciation.

## Android phone acceptance

On the actual target phone and browser, complete one short project before attempting a long one:

1. Open the deployed site over HTTPS and allow the first-run model download to finish while connected to the internet.
2. Create a short 3–5 scene project and save a JSON project backup.
3. Generate local narration; listen to the entire result and check names, abbreviations, legal terms, pauses, and pronunciation.
4. Confirm every scene's narration is present and in the correct order; check word timing and presenter mouth cues.
5. Link only media whose source and usage rights have been checked. Confirm restricted media is blocked by preflight.
6. Run the render QA test; require a PASS report before a full export.
7. Export a short 540p MP4/WebM sample, play it from beginning to end, and check voice/music/SFX balance, captions, transitions, and sync.
8. Test 720p only after 540p succeeds. Try 1080p only if the device has sufficient memory and remains responsive.
9. For long videos, export scene ranges separately. Keep the browser tab open; download each segment and join them in a separate editor if one continuous file is required.
10. Reopen the project backup and verify that media files are reselected if moving to another browser or device.

## Release blockers / known product boundaries

- Browser recording uses the formats advertised by the browser. MP4 is not guaranteed; WebM is used when MP4 recording is unavailable and must not be renamed to MP4.
- Browser memory and hardware vary. A successful short sample does not guarantee a 10–15 minute export on a phone.
- Section exports are separate files; the app does not automatically stitch them together.
- The ChatGPT edit-plan handoff is copy/paste, not a direct authenticated API integration.
- The local Kokoro voice is synthesized on-device. It is not a human recording; pronunciation and delivery need editorial review.
- The presenter is procedural 2D artwork with generated timing cues, not a fully rigged 3D actor or guaranteed photorealistic avatar.
- Stock-footage discovery is link-based. Downloading, source verification, and license review remain the editor's responsibility.
- Preflight checks are editorial safeguards, not legal fact-checking, licensing certification, or a guarantee of publish-ready quality.

## Release decision

Do not label the studio production-ready until the automated checks pass and the Android phone acceptance steps above have been completed on the actual deployment. Record the device/browser, selected export format, resolution, project duration, and any failures with the release notes.
