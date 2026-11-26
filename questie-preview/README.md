# Questie native guide development branch

Pin and Geo are **new OpenRive starter templates**, not the approved final artwork. This branch preserves the existing editor and default branch. It builds native Rive documents using OpenRive's own authoring API, then exports `.riv` files and the official-runtime preview bundles.

## Build and validate

```sh
bun install --frozen-lockfile
bun run scripts/build-questie-guides.ts
bun run test
```

The dedicated generator asserts byte-identical native export/import, the Guide state machine, four data properties, eight mouth timelines and thirteen reaction timelines. Then it writes the standalone site to `questie-site/`. Serve that folder over HTTP (not file://). OpenRive's standard editor gallery includes Questie Pin and Questie Geo; CLI: `bun run cli new "Pin test" --template questie-pin`.

## Contract

Each character has its own .riv file with an artboard named Pin or Geo, state machine Guide, view model GuideVM. Four numeric properties: mouthShape (0–7), emotion (0–12), lookX/lookY (0 center, 1 negative, 2 positive). Pointer movement uses native distance constraints for body/head/face parallax. Independent native layers handle breathing, blink, speech, emotion and two gaze axes. The mouth is a discrete pose crossfade, not the V4 continuous thirteen-property bridge; the previous bridge must not be used unchanged. Prototype art is simplified native vector geometry inspired by the prior Pin/Geo artwork. Browser speech is approximate; user-supplied audio and JSON cues use playback time. No production mortgage scripts, paid voice API or backend are included.

## Vercel

Create a separate Vercel project for the branch `questie-rive-v4`; root repository directory, framework Other, build/install/output from branch vercel.json. Do not import main as the production source of the preview. The preview does not deploy the full OpenRive editor, which has separate backend requirements. No secrets or environment variables are required for this preview.

Native runtime validation and visual acceptance still need a successful CI/browser run. Do not represent this as an approved production mascot until verified.
