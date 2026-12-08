# Conform

Move a Final Cut Pro timeline to Adobe Premiere Pro on Mac. Conform creates an interchange XML and editing notes with timecodes for the places to check after import. Supported titles stay editable in Premiere.

[Download Conform for Mac](https://conform.zunoworks.ai/) · [Release notes](https://conform.zunoworks.ai/en/updates/#v1-0-7) · [日本語](README.ja.md)

## Try a free diagnosis

Install the direct-download edition of Conform 1.0.7 in Applications. From this repository, run the following command on macOS with Apple Silicon:

```sh
cli="/Applications/Conform.app/Contents/MacOS/conform"
"$cli" diagnose ./examples/input.fcpxml --json
```

The synthetic timeline contains four titles. Build 32 completes the diagnosis with exit code `0` and status `review_required`. It reports six unsupported findings and 15 other findings to review. Several findings can refer to the same title. Diagnosis leaves the timeline untouched.

## Convert a timeline

Open the FCPXML in Conform or use the CLI to write to a new output path. The first export is free under the app's license terms. A completed export lists the Premiere XML and editing notes in `output_files`. Import the XML in Premiere and compare the flagged sections with the Final Cut reference. Character spacing can differ between editors.

- [Synthetic example and expected timeline ranges](examples/README.md)
- [CLI commands, exit status and JSON fields](CLI-JSON.md)
- [Machine-readable JSON schema](cli-json-v1.schema.json)
- [Workflow for AI agents](SKILL.md)

## License

The [MIT License](LICENSE) covers the documentation, agent skill, JSON schema and synthetic sample in this repository. The Conform application and bundled CLI are separately licensed commercial software.
