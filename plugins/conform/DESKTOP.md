# Conform for Claude Desktop on Mac

Use an existing edit in Final Cut Pro or Premiere Pro. Check the timeline, convert it in either direction, or save one title change in a copy and compare that copy with the original. Conform does not control a running editor or publish media.

## Set up

1. Install the [direct Mac edition](https://conform.zunoworks.ai/en/) as Conform.app in Applications. Use version 1.0.15 or later on an Apple silicon Mac running macOS 14 or later. The App Store edition lacks the required command-line tool.
2. Open the repository's `plugins/conform` folder in Terminal. To build the desktop extension from this source, run the following command there. Start with a new output path.

```sh
test ! -e Conform.mcpb && /usr/bin/zip -X Conform.mcpb manifest.json LICENSE DESKTOP.md server/index.mjs server/bridge.mjs server/media.mjs server/media.xsl
```

3. Open Conform.mcpb with Claude Desktop, review the permissions and choose a dedicated project folder. The extension uses Claude Desktop's Node.js runtime and requires version 20 or newer. Your organization may restrict extension installation.
4. Put copies of the files you intend to use directly inside that folder. Keep referenced media inside it. Use plain filenames without directory paths. Close any Premiere project before editing a title in it.

## Try a public example

Save [input.fcpxml](https://github.com/zunoworks/conform/blob/main/examples/input.fcpxml) with Download raw file in the selected folder. Try the prompts in order. The first two are free. Each of the last three uses one export if successful.

1. Check input.fcpxml before I move it to Premiere. Explain what needs review. Do not export.
2. Find the exact title Baseline in input.fcpxml. Tell me how many matches there are and where each starts.
3. If Baseline occurs once, change it to Opening in a new Revised.fcpxml. Verify the saved copy against input.fcpxml.
4. Check Revised.fcpxml and convert it to a new Premiere.xml. List the output files and the checks that remain.
5. Check Premiere.xml and convert it back to Return.fcpxml. Find the exact title Opening in that file.

The direct edition includes three successful writes per Mac shared across the app, command line and integrations. Subsequent writes require a valid license. Diagnosis, title lookup and verification are free. Your Claude plan is separate.

## What the results mean

Conversion accepts FCPXML and Premiere interchange XML. Title changes work on supported editable titles in FCPXML and closed Premiere projects. An unchanged original and a matching saved copy confirm a file change. Check playback, typography and audio in the destination editor. Several findings can refer to one clip. A completed export may still require review.

If a file is refused, check the folder, media links, file format and direct app installation. Never reuse an output name or repeat an interrupted write without inspecting its destination. Disable or remove the extension in Claude Desktop to disconnect it.

## Privacy and support

The extension processes files locally and does not upload project files or media. Claude receives the requested filenames and text, timing, checksums and result summaries. Only share authorized details. The AI provider handles chat history under its own terms. Local copies and reports remain until you delete them. The [MIT license](LICENSE) covers the adapter only. The Mac app and its CLI are licensed separately.

[Privacy](https://conform.zunoworks.ai/en/privacy.html) · [Support and security reports](https://conform.zunoworks.ai/en/contact.html) · info@zunoworks.ai
