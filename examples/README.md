# Synthetic title handoff

`input.fcpxml` is a 30-second, 25p NDF fixture with a 01:00:00:00 sequence start, original text and no external media. It is a parser and conversion fixture, not a captured Final Cut project. Its intentionally nonexistent Motion UID checks reporting of an unavailable renderer; it is not a visual reference for that section.

| Timeline range (end exclusive) | Fixture | Verified result |
|---|---|---|
| 01:00:00:00–01:00:06:00 | Single-run title | A target clip entry at the expected interval |
| 01:00:06:00–01:00:14:00 | Real line break, white 52 and coral 78 text | White and coral text retained. At 01:00:06:00 the second line starts within one pixel of the Final Cut Pro 13.0 reference in a 1920×1080 frame exported from Premiere Pro 26.2.2. |
| 01:00:14:00–01:00:22:00 | Unavailable Motion UID | `TITLE_RENDERER` at 01:00:14:00; the XML contains an Outline Text fallback, not the Motion renderer |
| 01:00:22:00–01:00:30:00 | Tight line spacing | `TITLE_LEADING` at 01:00:22:00; compare line spacing after import |

## Run the example

Run these examples from the examples directory with the direct-download edition of Conform 1.0.15. Diagnosis is free. A successful export uses one of the three trial exports shared by the app, CLI and AI plugins on the same Mac. Use a new output path.

```sh
cli="/Applications/Conform.app/Contents/MacOS/conform"
"$cli" diagnose ./input.fcpxml --json > diagnose.json
```

To export:

```sh
"$cli" convert ./input.fcpxml -o ./output.xml --json > convert.json
```

The reference result is `review_required` with exit code 0. On 1.0.15 (build 61), diagnosis reports five unsupported findings and 16 other findings to review across four titles. After importing the exported XML into Premiere, compare those four ranges with the table above.
