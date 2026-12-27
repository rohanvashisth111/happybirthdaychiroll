# Happy Birthday, Chiroll

## Quick start

With Node 24 or newer, run `node offline.mjs` from the project folder. This creates the standalone page without installing dependencies. The builder uses `public/audio/serpentine.mp3` when present.

Open **Happy Birthday Chiroll.html** and click **Begin**. The music visualization leads into a particle spider lily after a brief introduction. Select **Follow the stars**, then tap all seven stars in any order. Once the name appears and the last wish has had time to be read, select **One last surprise**. The finale stays visible until you choose Replay or Music visualizer.

**Replay** starts the flower sequence again without interrupting the song. If the music has ended, press the transport play button to hear it again. The top waveform switches back to the music visualization. **Bloom** reopens the birthday sequence. The system reduced-motion preference skips large movements.

Edit the seven messages in `src/wishes.ts`. Run `npm run offline` after edits to refresh both HTML copies.

The standalone edition requires WebGL 2 and shares the Vite project's GLSL, TypeScript player and stylesheets. No account or network connection is needed. Drop a local file to change the audio.

## Vite edition

Use Node 24 or newer. Place the optional track in `public/audio/serpentine.mp3` before starting or building. When served, the player checks `/audio/serpentine.mp3` and offers **Begin** if the file is present. Vite copies public assets into builds, so keep builds containing your audio private.

```sh
npm install
npm run dev
npm run build
npm run preview
```

The React app uses Three.js, Framer Motion, GSAP and Tailwind. Run `npm run offline` to rebuild the single-file edition. This embeds the local MP3 if present. Keep the bundled HTML and project ZIP private. Begin waits for the hosted song. If the track is unavailable, the story starts silently and the transport play button can select a local file.

## Playback

- Use Space to play or pause, and left or right arrows to seek five seconds when the sliders are unfocused.
- Choose up to four aligned files together to play stems. Names containing vocals, guitar, bass and drums or percussion map to specific layers. Other files use available layers. Each source gets its own analyser and starts on the same AudioContext clock. Only supply stems intended to be mixed together.
- Open Live Code for the exact ribbon function from the shader. The display follows dominant spectral bands. No tempo or bar numbers are guessed.
- On supported mobile browsers the hosted MP3 streams through a media element connected to the FFT analyser. Embedded audio, dropped files and stems still decode in memory.
- The renderer uses the available viewport, including safe areas, and adjusts its particle count and resolution to measured frame times. Mobile begins at 62,000 particles, ranging from 24,000 to 96,000. Desktop ranges from 32,000 to 240,000.

## Verification

`npm test` rebuilds the offline page and tests its player using simulated browser, analyser and audio clocks. The tests require Node 24+ and no npm packages. They cover transport, stem scheduling, band response, adaptation, fade and disposal.

The test also exercises star activation in arbitrary order, duplicate taps, persistent connections, chapter changes, ending audio before the finale, reduced motion and replay. The simulated phone checks streaming, interruptions, rotation, high-DPI sizing, frame pacing and recovery from slow frames.
