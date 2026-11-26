# Questie native guide V4.1
Pin and Geo use OpenRive's native authoring API and Rive WASM player. The previous V4 build passed its original GitHub Actions export and runtime smoke tests. This version has new acceptance tests; their results must be checked separately.

## Build
`bun install --frozen-lockfile`, then `bun run scripts/build-questie-guides.ts`. Serve questie-site over HTTP. The generator verifies round-trip equality, both native artboards and all 13 properties. Run `bunx playwright-core install chromium` and `bun run scripts/test-questie-preview.ts` for runtime tests.

## GuideVM
State machine Guide. All 13 properties are numeric: lookX/lookY/headX/headY/breath range -1..1; blink/mouthOpen/mouthWide/teeth/tongue/speaking range 0..1; emotion 0..12; mouthShape 0..7 (diagnostic only). The host drives autonomous breathing, blink, gaze, damping and scripted audio-clock morphs. Native component binds deform one mouth silhouette, control tongue/teeth, pupils, head/face translation, blink covers and speaking blush. Emotion selects native reaction states. The native head rotation is reaction-driven, not directly driven by headX. Default template art remains a simplified vector prototype; editor manual timeline previews are not the same as live GuideVM driving. No legacy inputs are required.

## Premium Sparkle recordings
See voice/README.md. The generator is deliberately operator-run, outside the public browser. No API key is present in this repository. No premium audio is claimed until authorized synthesis and listening review are complete. Browser voice is approximate and local timed audio uses interpolated cues. Only approved fixed scripts should ship to mortgage applications.

## Vercel
Separate project, production source questie-rive-v4, framework Other; vercel.json builds the standalone preview, not the database-backed editor. No deployment API keys needed for the static preview. Vercel authorization still required.
