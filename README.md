# Conform

Move a Final Cut Pro timeline to Adobe Premiere Pro on Mac. Conform creates an interchange XML and editing notes with timecodes for the places to check after import. Supported titles stay editable in Premiere.

[Download Conform for Mac](https://conform.zunoworks.ai/) · [Release notes](https://conform.zunoworks.ai/en/updates/#v1-0-7) · [日本語](README.ja.md)

## Try a free diagnosis

On an Apple Silicon Mac, download and unzip the [official Conform 1.0.8 app](https://conform.zunoworks.ai/Conform-1.0.8-macOS.zip). Choose the path that matches your installation:

- **Standard installation:** Put `Conform.app` in Applications and set `app="/Applications/Conform.app"`.
- **Keep an older installation:** Create a separate folder such as `$HOME/Applications/Conform-1.0.8`, put the newly extracted `Conform.app` inside it, and set `app="$HOME/Applications/Conform-1.0.8/Conform.app"`.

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

The synthetic timeline contains four titles. Build 33 completes the diagnosis with exit code `0` and status `review_required`. It reports five unsupported findings and 17 other findings to review. Several findings can refer to the same title. Diagnosis leaves the timeline untouched.

## Convert a timeline

Choose a new output directory for each export. For the sample:

```sh
out=$(mktemp -d ./conform-export.XXXXXX) && "$cli" convert ./examples/input.fcpxml -o "$out/sample.xml" --json
```

The first export is free under the app's license terms. For exit `0`, integer `schema_version: 1`, `command: "convert"`, `summary.observed: "written_xml"` and status `ok` or `review_required`, open the `xmeml` and `ai_editing_request` paths in `output_files`. Import the XML in Premiere and compare the flagged sections with the Final Cut reference. Character spacing can differ between editors.

- [Synthetic example and expected timeline ranges](examples/README.md)
- [CLI commands, exit status and JSON fields](CLI-JSON.md)
- [Machine-readable JSON schema](cli-json-v1.schema.json)
- [Workflow for AI agents](SKILL.md)

## License

The [MIT License](LICENSE) covers the documentation, agent skill, JSON schema and synthetic sample in this repository. The Conform application and bundled CLI are separately licensed commercial software.
