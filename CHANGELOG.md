# Changelog of the `openlab` branch

The `openlab` branch of this repository is Open Lab's fork of
[lab.js](https://github.com/FelixHenninger/lab.js). It serves the study builder
at https://builder.open-lab.online.

The fork starts from upstream `main` at commit `b8206ad7` (30 October 2025),
whose library and builder are version 23.0.0-alpha9. Upstream has had no
commits since (checked 15 December 2026). This file lists everything the branch
adds; numbers in parentheses are pull requests in this repository. Upstream's
own releases are archived on Zenodo under
[10.5281/zenodo.597045](https://doi.org/10.5281/zenodo.597045), the releases of
this fork under
[10.5281/zenodo.25238585](https://doi.org/10.5281/zenodo.25238585).

Participants on Open Lab run studies on Open Lab's own copy of lab.js 20.2.4, so
the library changes below reach only the builder's preview and studies exported
from the builder.

## Unreleased

### Library

- A screen that is answered before its first frame no longer stops the study.
  This could happen with a key press within a few milliseconds of the screen
  appearing, after a screen that ended with a timeout (such as a fixation
  cross). The study then waited indefinitely for the previous screen to be
  torn down, without an error message, and did not save the answered
  screen's row. The row is now saved; it has no duration, because the screen
  had not been drawn yet (#13).

## 23.0.0-alpha9-openlab.1 (2026-12-15)

Archived on Zenodo: [10.5281/zenodo.25238586](https://doi.org/10.5281/zenodo.25238586).

### Open Lab integration (builder)

- A study opened from Open Lab (`?t=<task id>`) is loaded from Open Lab's server.
  "Save to Open Lab" in the save menu, and the upload button in the toolbar,
  send the study back to the same task; "View task on Open Lab" opens it.
  Other studies are sent with "Upload to Open Lab…", now to
  research.open-lab.online. A study file over 100 MB is refused before the
  upload starts (2026-10-29).
- The upload dialog says that the study arrives on Open Lab as a task (#4).
- The assembled study also carries its component tree as a serialised
  expression (`studyTree`), which Open Lab's own assembler reads (2026-10-29).
- Hidden in the user interface: the Plugins tab of the study options
  (2026-10-29) and the Pavlovia export (see Builder). The code behind them is
  unchanged. The other export options, hidden since 2026-04-26, are back (#9).

### Builder

- Footer: a link to the builder's source code, with its licences. The Legal
  page shows Open Lab's legal notice (#8).
- Save menu: the export options are back: generic web host, Netlify, generic
  survey tools, JATOS, The Experiment Factory and the Psych-DS sidecar
  template. Pavlovia stays hidden, because its plugin saves the data on an
  event that lab.js 23 does not emit, so a study would run without saving
  anything (#9).
- JATOS export: the study sends its data to JATOS once it is complete. On
  lab.js 23 the exported study ended without sending them (#9).
- Preview: restarting a finished preview no longer asks "Leave site?"; closing
  the preview window still does (#1).
- Preview: the builder asks the server for the preview's copy of the library
  on every load, so a new library reaches returning users right after a
  deploy instead of after the browser's cache expires (#3).
- Tree: the "+" between components is laid over the gap instead of widening
  it, so the tree no longer shifts under the cursor (#1).
- Tree: a component dragged down within its own parent lands in the gap it
  was dropped on, not one place lower (#2).
- Tree: the last gap of a nested list can be reached while dragging (#2).
- Canvas: Escape closes the fill menu's colour field and the text menu's size
  field (#1).
- Saving: the last open tab (`_tab`) is no longer written into study files (#1).
- Loop: with a placeholder as the sample size, the menu keeps the label of the
  chosen mode (#2).
- Timeout: the field warns when a placeholder names a parameter that is not
  defined on the component or around it (#2).
- Timeline: gain, pan, ramp up and ramp down take effect; they are moved into
  each item's payload when the study is assembled (#6).

### Library

- Submit plugin, used by the Netlify export: the data are submitted once the
  study is complete (`lock`). Before, the plugin waited for an event that
  lab.js 23 does not emit, and nothing was submitted (#9).
- Canvas frame: placeholders in the frame's HTML context are filled in, as in
  the HTML frame (#2).
- Timeline: placeholders (such as a sound file chosen with the file button)
  are filled in before the timeline is created, so the preview no longer
  stops on "Loading Experiment"; a timeline item that is torn down twice no
  longer throws (#5).
- Canvas: areas of interest are hit-tested correctly on high-resolution
  screens with the default settings. From upstream pull request
  FelixHenninger/lab.js#268 by jdpigeon (#7).
- Scripts (hooks) no longer fire once more each time the same component is
  prepared again, e.g. after `this.rerun()`. From upstream pull request
  FelixHenninger/lab.js#269 by jdpigeon (#7).
