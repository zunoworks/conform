# Conform by Zunoworks

Move a Final Cut Pro timeline to Adobe Premiere Pro on Mac. Conform creates an interchange XML and editing notes with timecodes for the places to check after import. Supported titles stay editable in Premiere.

[Official website](https://conform.zunoworks.ai/en/) · [Download Conform 1.0.11 for Mac](https://conform.zunoworks.ai/Conform-1.0.11-macOS.zip) · [Release notes](https://conform.zunoworks.ai/en/updates/#v1-0-11) · [日本語](README.ja.md)

For the Mac app, you can also [buy Conform on the Mac App Store](https://apps.apple.com/app/id6805284102). Store version 1.0.6 transfers Final Cut Pro timelines to Premiere Pro. The CLI and free trial below are included with the direct download. [Read the transfer guide](https://conform.zunoworks.ai/en/final-cut-pro-to-premiere-pro/)

## Try a free diagnosis

On an Apple Silicon Mac, download and unzip the [official Conform 1.0.11 app](https://conform.zunoworks.ai/Conform-1.0.11-macOS.zip). Choose the path that matches your installation:

- **Standard installation:** Put `Conform.app` in Applications and set `app="/Applications/Conform.app"`.
- **Keep an older installation:** Create a separate folder such as `$HOME/Applications/Conform-1.0.11`, put the newly extracted `Conform.app` inside it, and set `app="$HOME/Applications/Conform-1.0.11/Conform.app"`.

From the repository folder, use the same CLI for diagnosis and export. Check that its help lists `diagnose`, `convert` and `--json` before running the sample.

```sh
cli="$app/Contents/MacOS/conform"
"$cli" --help
"$cli" diagnose ./examples/input.fcpxml --json
diagnosis_exit=$?
```

Read stdout as one JSON object. A completed diagnosis has all of these values:

| Field | Expected value |
|---|---|
| Process exit code | `0` |
| `schema_version` | `1` (integer) |
| `command` | `diagnose` |
| `summary.observed` | `plan_only` |
| `status` | `ok` (no findings) or `review_required` (findings to review) |

If stdout is missing or invalid, or any check fails, stop and report the exit code and `error.code` when available. With either completed status, review the findings and proceed when the export is authorized.

The synthetic timeline contains four titles. Build 34 completes the diagnosis with exit code `0` and status `review_required`. It reports five unsupported findings and 17 other findings to review. Several findings can refer to the same title. Diagnosis leaves the timeline untouched.

## Convert a timeline

Choose a new output directory for each export. For the sample:

```sh
out=$(mktemp -d ./conform-export.XXXXXX) && "$cli" convert ./examples/input.fcpxml -o "$out/sample.xml" --json
```

The first export is free under the app's license terms. For exit `0`, integer `schema_version: 1`, `command: "convert"`, `summary.observed: "written_xml"` and status `ok` or `review_required`, open the `xmeml` and `ai_editing_request` paths in `output_files`. Import the XML in Premiere and compare the flagged sections with the Final Cut reference. Character spacing can differ between editors.

## Check a title and stereo audio in both editors

Try the [six-second Japanese title and stereo example](examples/title-stereo/README.md) with Final Cut Pro and Premiere Pro. Generate its media locally, convert the timeline, and compare the title position and each audio channel in the two renders. The 1.0.9 direct download kept the title’s frame range on this sample. At 2 seconds, it rendered 40 px wider and 16 px taller in Premiere. The sample includes measured bounds and a save-and-reopen text edit check.

- [Synthetic example and expected timeline ranges](examples/README.md)
- [CLI commands, exit status and JSON fields](CLI-JSON.md)
- [Machine-readable JSON schema](cli-json-v1.schema.json)
- [Workflow for AI agents](SKILL.md)

## Keep character spacing after editing a title in Premiere

If your direct-download CLI lists `watch-titles` in `--help`, you can monitor a saved local Premiere project containing a supported Basic Title imported through Conform. Run this once with the original FCPXML and the project you edit.

```sh
"$cli" watch-titles "Original.fcpxml" --edited-titles "Edited.prproj" --json
```

Leave the command running while you change the text and save in Premiere. Wait for `refitted` before reopening the same project to see the new spacing. `already_fitted` means no adjustment was needed. If a title needs review, the watcher leaves that save intact. Each applied adjustment uses the normal export entitlement and keeps the editor’s previous save at the `backup` path. Stop monitoring with Ctrl+C.

With Conform 1.0.10, two successive edits to a Hiragino Sans W3 title (“海辺の灯台” and “海と月”) stayed editable after saving and reopening in Premiere Pro 26.2.2. At frame 48 of a 720p24 sequence, each character edge and inter-character gap was within 1 px of the corresponding Final Cut Pro 13.0 render.

## License

The [MIT License](LICENSE) covers the documentation, agent skill, JSON schema and synthetic sample in this repository. The Conform application and bundled CLI are separately licensed commercial software.
