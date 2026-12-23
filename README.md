# Rallycut

Turn a fixed-camera volleyball match into highlights. Review detected rallies, trim clips, add slow-motion replays and export an MP4.

## Use a video file

Open [Rallycut](https://zekefreiheit.github.io/Rallycut/) in a recent desktop Chrome browser and choose a MOV or MP4. Video analysis happens on your device. For best results, keep both teams and the net in view.

## Import a public YouTube video

Install Python 3.11 or later and Node.js 22 or later. Download the repository as a ZIP and unzip it. On macOS, run `zsh "Start Rallycut.command"` in the project folder. Alternatively, on macOS or Linux run

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python server.py
```

Open [Rallycut locally](http://127.0.0.1:8765/) and paste a public YouTube link. Choose **Analyze**. Only use videos you have permission to download. The local server contacts YouTube and temporarily stores the full video. Allow enough space for the download and conversion. Private, restricted or live videos may fail. Press Ctrl+C to stop the server.

## Credits

Rallycut adapts [VolleyFlow 0.20.0](https://volleyflow-cgge.netlify.app/) by SueMarsR with a new interface, Japanese and Korean translations and local YouTube import. The original MITNC-1.0 terms, including Section 2, apply to this derivative. See [license and third-party notices](LICENSE). The optional importer uses yt-dlp and imageio-ffmpeg.
