# CLI JSON v1

The Conform 1.0.15 direct-download edition provides the following FCPXML diagnosis and conversion commands:

```text
conform diagnose INPUT [--project NAME] --json
conform convert INPUT -o OUTPUT [--project NAME] --json
```

Use the executable inside the installed application. Diagnosis and verification are free. Three successful exports are free across the direct app, CLI and AI plugins combined on the same Mac, including any earlier trial exports. Saving a new edited copy uses one export. Stop on `license_required` and do not retry automatically. See the [example](examples/README.md) for the full path.

For these two commands, `--json` writes one JSON document to stdout. Logs, if any, go to stderr. This contract applies to a CLI invocation that reaches the application; an OS launch failure or interrupted pipe may produce no response.

| Exit | `status` | Meaning |
|---|---|---|
| 0 | `ok` | Completed with no reported findings |
| 0 | `review_required` | Diagnosis or export completed with findings |
| 1 | `error` | Processing or output verification failed |
| 2 | `input_error` | Invalid input or arguments |
| 3 | `license_restricted` | The existing license check did not authorize export |

Exit 0 means the operation completed. Inspect JSON for `ok` versus `review_required`; do not re-run an export because it reported findings.

- `schema_version`: integer. If unsupported, stop and report it. New fields can be added without changing version 1.
- `command`: `diagnose` or `convert`; null if an invalid invocation did not identify a command.
- `input`: source path, FCPXML version, selected project, exact rational frame rate and the sequence's timecode origin. Unavailable values are null.
- `summary`: source inventory and counts of findings or written entries. `observed` separates reading a plan from examining a written XML. Neither verifies Premiere import or render. `unsupported_count` counts `unsupported_elements`; `review_count` counts `manual_review_required`; `total_finding_count` is their sum. These are diagnostic records, not counts of affected clips or distinct ranges: one clip can produce multiple records.
- `converted_clips`: empty on diagnosis; on conversion, contains actual XML timeline entries (not necessarily a one-to-one source match).
- `unsupported_elements` and `manual_review_required`: issue code, element type, reason and known location. The lists are disjoint: unsupported items appear only in `unsupported_elements`; approximate or unknown items appear only in `manual_review_required`. Use `summary.total_finding_count` for the total. Frame positions are relative to sequence start; timecodes include source origin. Frame ends, when known, are exclusive. A missing position or endpoint is null, not the beginning or end of the timeline.
- `output_files`: only confirmed outputs from this invocation, not files already at the destination. For completed conversion, `xmeml` is the Premiere interchange file and `ai_editing_request` is the companion Markdown, including when the conversion reports no findings.
- `error`: null unless failed. Read the stable error code before using the human message. On failure, `output_files` and `converted_clips` are empty. This does not authorize deletion or assert that no file exists on disk.

Known error codes include `invalid_arguments`, `source_not_found`, `license_required` and `output_unverified`. Treat unrecognized codes as stated by `status` and report them; they are not a reason to retry an export.

Keep any `media` files in the export folder with the XML. These can include generated stills and proxies referenced by the timeline. Choose a new output name for each export.

## Monitoring title edits

Run `conform watch-titles ORIGINAL.fcpxml --edited-titles SAVED.prproj --json` to monitor a local project. The monitor writes one JSON object per line with the schema identifier `conform-premiere-save-watch/v1`. A `refitted` event indicates that a saved edit has been adjusted. Keep the recovery path in its `backup` field and reopen the project to see the result. See [SKILL.md](SKILL.md) for the event handling workflow.
