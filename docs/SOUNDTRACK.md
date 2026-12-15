# Silk at Dusk

[Listen to the local MP3](../public/audio/silk.mp3). This original instrumental was composed and synthesized for the invitation with Codex. The owner can use, edit, replace, and distribute it with the invitation without a third-party music license or attribution. It contains no samples, recordings, borrowed melodies, or third-party performance assets. It remains an option for owner evaluation.

The piece is a 16-bar waltz in G major at 54 beats per minute. A softly struck piano melody rises over broken chords and quiet sustained strings. Slightly detuned string partials, felt hammer noise and a simulated reverberant room give the parts their texture. The final suspended chord resolves into the first bar. Instrument and room tails wrap around the loop point.

## Playback

The default `audio` settings in [wedding.config.js](../src/wedding.config.js) leave sound off. For private review, the owner settings can supply the following block.

```json
{
  "audio": {
    "enabled": true,
    "src": "/audio/silk.mp3",
    "volume": 0.3,
    "loop": true,
    "fadeInMs": 1600
  }
}
```

To change tracks, place an approved file in `public/audio/` and change `src`. To remove the soundtrack, disable it and omit the MP3 from the deployment.

## Audio checks

- The stereo file is 854,376 bytes, encoded at 128 kbps and 44.1 kHz. It carries encoder delay and padding information for gapless decoders.
- FFmpeg decoded exactly 2,352,000 samples per channel, or 53⅓ seconds. The level change across the join measured less than the average change between consecutive samples in each channel.
- Integrated loudness measured −21.0 LUFS, with 3.0 LU of loudness range and a true peak of −9.3 dBTP. This leaves headroom on phones that use system volume.
- For listening checks, let the invitation play for at least a minute on each target device. Listen through the return to the first bar, then mute and unmute. Browser buffering and MP3 gapless support can affect the join.

SHA-256 `52dfcf5df3ec9d3e966d2f646b431b7aa5877a1ccb1aaf7da37cabebd3a3c2c1`
