# Conform for Mac

Move an editable timeline between Final Cut Pro and Premiere Pro, find a title by its exact text, or save a corrected copy and check what changed. Conform reads local project files and writes new files. It does not generate footage, launch either editor or control an open timeline.

For the local extension in Claude Desktop, see [Desktop setup and examples](DESKTOP.md).

## Before you start with Claude Code or Cowork

- Use Claude Code on your Mac or a local Cowork session with access to the app, project folder and Node.js 20 or newer. The local tools do not run in standard Claude chat. The host must be able to start `node` from its PATH.
- Install the [direct edition of Conform](https://conform.zunoworks.ai/en/) in Applications as Conform.app. Use version 1.0.14 or later. The Mac App Store edition lacks the required command-line tool.
- Create a dedicated folder named Conform inside Movies in your home folder. Work on copies. Place the timeline directly in this folder. Referenced media must be local, inside the folder, and linked correctly. Use filenames without directory paths in requests.
- For a local checkout with Claude Code, run `claude --plugin-dir ./plugins/conform` from the repository root and start a new conversation. Remove that option to stop loading the plugin. In Cowork, disable the installed plugin to disconnect it.

The plugin is free. Conform includes three successful writes in total across the direct Mac app, CLI and AI integrations. Each conversion or saved title edit counts once, including a previous free export. Diagnosis, finding titles and checking a saved copy stay free. Further writes require a [Conform license](https://conform.zunoworks.ai/en/). Your Claude plan may have separate charges.

## Try the public sample

Save [input.fcpxml](https://github.com/zunoworks/conform/blob/main/examples/input.fcpxml) using Download raw file. Put it in the Conform folder. Try these requests in order. The last two requests each use one write.

1. “Use Conform to diagnose input.fcpxml. Explain anything I should review. Do not export.”
2. “Find the exact title Baseline in input.fcpxml. Tell me how many matches you found and where they are.”
3. “If there is exactly one Baseline title in input.fcpxml, change it to Opening in a new file named Revised.fcpxml. Verify the saved copy against the original.”
4. “Diagnose Revised.fcpxml and convert it to a new Premiere interchange file named Premiere.xml. List the output files and the checks left for me.”

## Reading the results

A finding is a review item. Several findings may refer to one clip. A completed export can still require review. For the reverse direction, use a Premiere interchange XML. Title edits require supported editable titles in FCPXML or a closed Premiere project (.prproj). For repeated titles, use the sequence timecode or the occurrence. If sequence timing is unavailable, a local offset alone cannot identify the right occurrence. Verification checks the saved file. Open it in the destination editor to judge appearance and playback. Optional comparison of two supplied MOV exports checks a specified region, frame range and stereo PCM audio.

If tools are missing, check the session type and Node.js availability. If a file is rejected, check the direct app, folder and media links. If a write stops, inspect the destination before trying again. Use a fresh name for every new output. Disable the plugin before removing the app.

## Data and support

The adapter runs locally. It uses macOS signature and XML utilities and calls the signed Conform app. It does not upload project files or media. Claude receives tool arguments and results, including filenames, requested text, timing, checksums and summaries. Only use material you have permission to share in this way. Keep private footage and reports out of chat. Other tools in your session have their own permissions. Local outputs remain until you delete them.

[Privacy](https://conform.zunoworks.ai/en/privacy.html) · [Support](https://conform.zunoworks.ai/en/contact.html) · info@zunoworks.ai

The MIT license in this folder covers the adapter only. The Conform application and its bundled command-line tool are licensed separately.
