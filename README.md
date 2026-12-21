# poftioa
<p align="center">
  <img src="screenshot.png"
       alt="Poftioa website preview"
       width="800">
</p>
A small, hand-drawn-feeling gallery of Python animations. The website plays the supplied MP4 recordings directly in the selected card. The original Python source files remain in `animations/`.

## Run locally

Requirements: Node.js 20.19+ and npm. There are no third-party JavaScript packages to install.

```bash
npm run dev
```

Open the local URL printed by the server (normally `http://localhost:5173`). The server supports HTTP byte-range requests so browsers can begin loading an MP4 without downloading the entire file first.

## Production build

```bash
npm run build
npm run preview
```

The production website is copied to `dist/`. Vercel uses the included `vercel.json` configuration and publishes that folder.

## Website behavior

- Select a card to expand it and play its matching video.
- Videos are loaded only when selected, play inline, and loop.
- Selecting another animation stops and unloads the previous video.
- **get the code** displays a note that all scripts are in `animations/`, then redirects to the public repository after five seconds: <https://github.com/tsmp60/poftioa>.

## Animation source files

The original Python scripts are stored in `animations/`:

- `glowing_lilies.py`
- `lily_bouquet.py`
- `love_heart.py`
- `tulip_bouquet.py`

The corresponding optimized 720p MP4 recordings are in `public/videos/`. The gallery preview artwork is in `public/images/`.

## Run a Python animation locally

Python 3.10+ is recommended. Install its runtime dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Run an individual script, for example:

```bash
python animations/glowing_lilies.py
```

See the source files for the controls supported by each animation.

## Credits and redistribution

The four Python scripts and matching preview images were supplied with the project. Attribution notes are in `ATTRIBUTION.md` and `THIRD_PARTY_NOTICES.md`. 

Animation inspiration was taken from Instagram and some online codes

This project Used AI for help
