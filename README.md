# Conform by Zunoworks

Move timelines **both ways between Final Cut Pro and Adobe Premiere Pro** on Mac. Conform converts Final Cut Pro FCPXML to Premiere XML and Premiere interchange XML back to FCPXML. It keeps supported titles editable and flags sections to check after import in [timecoded editing notes](https://conform.zunoworks.ai/en/samples/ai-editing-request.html).

[Download Conform 1.0.17 for Mac](https://conform.zunoworks.ai/Conform-1.0.17-macOS.zip) · [What’s new](https://conform.zunoworks.ai/en/updates/#v1-0-17) · [Official website](https://conform.zunoworks.ai/en/) · [日本語](README.ja.md)

After export, open the AI editing request in Conform or select a flagged location to see what to check. Multiple findings can refer to the same point on the timeline. Conform does not send the request to an AI service automatically.

Conform saves the conversion report in the language of the app, English or Japanese. Title text and timecodes stay unchanged.

**Three free exports per Mac** with the direct download. The app, CLI and AI plugins share one allowance. Diagnosis and verification are free and unlimited. Each successful conversion or edited copy uses one export. For example, convert a timeline, save a title correction in a new copy, then convert it back. That uses all three. If you used one free export in an earlier version, you have two left.

The app shows your remaining exports after saving. From the fourth export, [buy a license](https://conform.zunoworks.ai/en/#pricing) or activate one you already own. The CLI and trial described here are exclusive to the direct download. [Mac App Store edition](https://apps.apple.com/app/id6805284102) · [Transfer guide](https://conform.zunoworks.ai/en/final-cut-pro-to-premiere-pro/)

## Work with an AI agent

An agent with local terminal access can follow [SKILL.md](SKILL.md) using the bundled CLI. No plugin is required for that workflow.

Use the [Conform plugin for Claude](plugins/conform/README.md) to diagnose a timeline, convert it, find a title by its original text, save a corrected copy and verify the result. It runs locally through MCP with the direct edition. For Claude Code, follow the setup instructions in the plugin folder. Standard Claude chat cannot run these local tools. The separate Codex plugin uses the same CLI and is packaged independently.

Try this with the [synthetic sample](examples/input.fcpxml) in the folder your agent can access. This check uses no exports.

> Diagnose input.fcpxml. Summarize what I should check in Premiere. Find the title whose text is exactly “Baseline” and tell me how many matches there are. Do not edit or export anything.

Expect one exact match. The diagnosis covers the whole timeline, so it can return several findings.

To edit, use a supported FCPXML or closed Premiere project (`.prproj`). Confirm the original text and target before writing a new copy. File verification checks the saved change. To check appearance, compare renders from both editors at the same frame.

Conversion runs on your Mac. Your AI provider may receive filenames, title text, tool arguments and summaries, and may charge for AI use. Only use material approved for that service.

## Try a free diagnosis

On an Apple Silicon Mac running macOS 14 or later, download and unzip the [official Conform 1.0.17 app](https://conform.zunoworks.ai/Conform-1.0.17-macOS.zip). Choose the path that matches your installation:

- **Standard installation:** Put `Conform.app` in Applications and set `app="/Applications/Conform.app"`.
- **Keep an older installation:** Create a separate folder such as `$HOME/Applications/Conform-1.0.17`, put the newly extracted `Conform.app` inside it, and set `app="$HOME/Applications/Conform-1.0.17/Conform.app"`.

From the repository folder, use the same CLI for diagnosis and export. Check that its help lists `diagnose`, `convert` and `--json` before running the sample.

```sh
cli="$app/Contents/MacOS/conform"
"$cli" --version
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

The synthetic timeline contains four titles. Conform 1.0.17 (build 65) completes the diagnosis with exit code `0` and status `review_required`. It reports five unsupported findings and 16 other findings to review. Several findings can refer to the same title. Diagnosis leaves the timeline untouched.

## Convert a timeline

Choose a new output directory for each export. For the sample:

```sh
out=$(mktemp -d ./conform-export.XXXXXX) && "$cli" convert ./examples/input.fcpxml -o "$out/sample.xml" --json
```

This command uses one export if it succeeds. Exit `3` with `license_required` means you need to activate a license before exporting. Do not retry automatically.

For exit `0`, integer `schema_version: 1`, `command: "convert"`, `summary.observed: "written_xml"` and status `ok` or `review_required`, open the `xmeml` and `ai_editing_request` paths in `output_files`. Import the XML in Premiere and compare the flagged sections with the Final Cut reference. Character spacing can differ between editors.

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

Leave the command running while you change the text and save in Premiere. Wait for `refitted` before reopening the same project to see the new spacing. `already_fitted` means no adjustment was needed. If a title needs review, the watcher leaves that save intact. Each applied adjustment uses one export during the trial and keeps the editor’s previous save at the `backup` path. Stop monitoring with Ctrl+C.

With Conform 1.0.10, two successive edits to a Hiragino Sans W3 title (“海辺の灯台” and “海と月”) stayed editable after saving and reopening in Premiere Pro 26.2.2. At frame 48 of a 720p24 sequence, each character edge and inter-character gap was within 1 px of the corresponding Final Cut Pro 13.0 render.

## License

The [MIT License](LICENSE) covers the documentation, agent skill, JSON schema and synthetic sample in this repository. The [Claude adapter license](plugins/conform/LICENSE) covers the connector separately. The Conform application and bundled CLI are separately licensed commercial software.
