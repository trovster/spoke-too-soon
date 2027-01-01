![Spoke Too Soon, with Jamie and a yellow bicycle in a bedroom at sunset](public/assets/img/og-image.jpg)

# Spoke Too Soon

> **One flat tyre. One missing cat. One last ride before dark.**

[![Play Spoke Too Soon](play-the-game.svg)](https://spoke-too-soon.games.trovster.com)
<br>
[Find out more](https://games.trovster.com/spoke-too-soon/)

## Playing

Jamie has promised to join the sunset ride. Explore the apartment, visit the two shops on Maple Street and find out why the neighbourhood cat only responds to the sound of money.

- Click or tap the floor to walk. Choose a door to move between locations.
- Inspect the bike to find out what needs fixing. Use the eye to label everything you can interact with.
- Tap a character to talk. Speech appears above the speaker. Choose a numbered reply below, or press its number key. Tap the caption to skip the voice. When there’s no choice, the game carries on once the line has been spoken, or use Continue to skip ahead.
- Follow the arrows along Maple Street to meet the neighbours and explore the alleys. Inspect objects again to hear more from Jamie.
- Open the bag to use or combine items. Open Tasks and choose an unfinished task for a hint.
- Use B for the bag, T for tasks and S for Spotlight. Escape closes the current interaction or opens the pause menu.

Progress is saved to this browser as you play. Start again from the pause menu. There is no timer. Dialogue uses only local recordings. Missing or unreadable lines display as captions without speech. The sound button controls both dialogue and bell effects.

## Dialogue recordings

The ten sessions in `scripts/dialogue.json` cover 166 spoken lines across six characters. The times are planned cues. This cue sheet contains the script and expected filenames. It does not contain or download audio.

### Record with ElevenLabs

To get an API key, sign in to ElevenLabs and open [API Keys](https://elevenlabs.io/app/developers/api-keys), or choose **MCP and API** in the sidebar and then the **API Keys** tab. Create a key with access to text to speech and voices (read). Copy it straight away, as it's only shown in full once. Save it as `ELEVENLABS_API_KEY=...` in `.env.local`, which Git ignores.

`scripts/cast.json` gives each character one of the voices in the ElevenLabs account. The stock voices, such as Harry, work on the free plan. Voices from its library need a paid plan.

`npm run record` lists the ten sessions in the cue sheet, with what is left to record and the credits it needs. `npm run record -- gord` records the missing lines from one session in `src/audio/`, at matching volumes. It needs FFmpeg. If it stops part way, run it again to carry on. To retake a line, delete its MP3 and record again. Add an audio tag such as `"[whispering]"` to the end of its row in the cue sheet to direct the delivery.

The free plan is for non-commercial use and needs a credit. See [Attributions](#attributions).

### Import recorded sessions

Run `npm run voices -- /path/to/wavs` with FFmpeg installed to cut the sessions into local MP3s in `src/audio/`. Keep the original WAV names from the cue sheet. Check the cuts against the captions and adjust timings in the cue sheet before rebuilding. Vite includes the clips in the offline build. Changing a caption requires a matching recording.

## Development

Use Node 24 or later. Run `npm ci`, then `npm run dev`. The game uses TypeScript, Vite and Three.js. All six sets, characters and props are built locally. No account or API key is required.

- `npm test` checks both repair orders, dialogue, inventory, route finding and access to every hotspot.
- `npm run build` checks types and creates the production site in `dist/`. Flock serves this directory at https://spoke-too-soon.test/.
- `npm run preview` serves a local production build when Flock is unavailable.
- `npm run artwork` regenerates the logo, icons and launch screens. See [artwork notes](docs/artwork.md).

Serve the production build over HTTPS or localhost for service worker caching. Launch screens are generated during the Pages build and excluded from the offline cache. Set `VITE_SITE_URL` to the public base URL when building for a different host.

## Attributions

- Voices: generated with [ElevenLabs](https://elevenlabs.io) (elevenlabs.io), free plan, for non-commercial use
- 3D engine: [three.js](https://threejs.org) (MIT)
- Lettering: [Outfit](https://github.com/Outfitio/Outfit-Fonts) (SIL Open Font License)
