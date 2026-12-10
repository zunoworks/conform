# Compare a Japanese title and stereo sound

This six-second example lets you compare a Final Cut Pro reference with a Premiere Pro import using original, generated media. You need Python 3, Conform by Zunoworks, both editing apps, and FFmpeg (including ffprobe) for automated measurement. Use the same installed Hiragino Sans W3 font in both apps.

## Generate and convert

From the root of this repository, set `cli` to the direct-download app's executable as shown in the [README](../../README.md). Generate the FCPXML and its stereo WAV in a fresh folder. The XML contains the WAV's local file URL. If you move to another Mac or folder, generate both files again at the new location.

```sh
work=$(mktemp -d)
python3 examples/title-stereo/make_fixture.py "$work/source"
"$cli" diagnose "$work/source/input.fcpxml" --json
```

A completed diagnosis reports `plan_only`. On the 1.0.9 download (build 34), `review_required` includes the title template, geometry, font size and audio role grouping. The findings identify properties to inspect. With export authorized, use a new output path and follow the [JSON checks](../../SKILL.md).

```sh
"$cli" convert "$work/source/input.fcpxml" -o "$work/transfer.xml" --json
```

## Compare what the editors render

1. In a new Final Cut library, import `$work/source/input.fcpxml`. In a new Premiere project, choose **File → Import** and select the `xmeml` path returned by the CLI.
2. Export the whole six-second sequence from each editor as a 1280×720, 24 fps Rec. 709 QuickTime movie with ProRes 422 HQ and stereo 24-bit linear PCM at 48 kHz. Keep the original level and channel assignments. Save the files as `reference.mov` and `premiere.mov` inside `$work`.
3. Run the following command. It compares frame 48 (2 seconds) using the bounding rectangle of white title pixels at a fixed luma threshold and checks the frames on which text appears. It compares left and right PCM samples at their original positions. Zero different samples means identical decoded audio on that channel. The residual is expressed in dBFS, with null for silence. A size, position or waveform difference is a result worth recording.

```sh
python3 examples/title-stereo/compare.py "$work/reference.mov" "$work/premiere.mov"
```

| Original timeline | What to inspect |
|---|---|
| Frames 24–95 inclusive | White Japanese title 月と海 over black. At frame 48, compare its left edge, top edge, width and height. |
| 0.5–2.5 seconds | 440 Hz on the left, silence on the right. |
| 3–5 seconds | 880 Hz on the right, silence on the left. |
| Final second | Silence on both channels through the end of frame 143. |

For the edit check, change **月と海** to **空と星** in Premiere's text panel, save the project under a new name, close it, reopen it and export it again. Read the replacement text at 2 seconds in the exported movie. Record whether the text survived and any adjustments you made. Keep the unedited renders for the original comparison.

## Measured with the 1.0.9 direct download

On 10 December 2026 we ran this fixture with Conform 1.0.9 (build 34), Final Cut Pro Creator Studio 13.0 and Premiere Pro 26.2.2. We used Premiere's standard File → Import and the export settings above. Both movies contained 144 frames and 288,000 PCM samples per channel. The title appeared on frames 24–95 in both.

| Frame 48, in pixels from the top left | Left | Top | Width | Height |
|---|---:|---:|---:|---:|
| Final Cut Pro reference | 502 | 272 | 104 | 33 |
| Premiere Pro, Conform XML | 482 | 257 | 144 | 49 |

The rendered title was 40 px wider and 16 px taller in Premiere. Its left edge was 20 px farther left and its top edge 15 px higher. Record all four values from `frame_48_white_bounds_xywh` when repeating the test. The `visible_frames_match_24_through_95` flag describes timing only.

The first and last nonzero samples matched on each channel. At 24-bit precision, 47,752 left samples and 47,831 right samples differed from the reference. The RMS level of the difference was −146.278 dBFS on the left and −146.271 dBFS on the right. These measurements cover this six-second title and stereo signal with the stated versions and import path.
