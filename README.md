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

With the server running, paste a YouTube link in the public site’s link tile and choose **Open in local app**. Confirm with **Analyze**. Alternatively, open [Rallycut locally](http://127.0.0.1:8765/) and paste a public YouTube link. Choose **Analyze**. Only use videos you have permission to download. The local server contacts YouTube and temporarily stores the full video. Allow enough space for the download and conversion. Private, restricted or live videos may fail. Press Ctrl+C to stop the server.

### Import speed and quality

Fast prefers a combined MP4 stream up to 480p. Sharper requests video up to 720p with separate audio when available. If the preferred format is unavailable, the importer tries another compatible stream. Export resolution depends on the imported file. Choose Sharper before analysis if you need more detail. The full video downloads before analysis begins. A local MP4 skips this step.

## Credits

Rallycut adapts [VolleyFlow 0.20.0](https://volleyflow-cgge.netlify.app/) by SueMarsR with a new interface, Japanese and Korean translations and local YouTube import. The original MITNC-1.0 terms, including Section 2, apply to this derivative. See [license and third-party notices](LICENSE). The optional importer uses yt-dlp and imageio-ffmpeg.

## Auto stats (Beta)

After analysis, expand **Auto stats** to see the kept rally count, combined duration and suggested contacts. Use **Review** to jump to a clip. Suggestions are estimates. The editor does not identify athletes, determine which team touched the ball or infer outcomes.

Rename the ten player slots under **Edit player names**. Select a set, player, action and outcome, then log one action per touch. The box score updates automatically. Use the set filter for individual sets or match totals. Stats CSV exports the current view. Log CSV exports all actions. A blocked attack counts as an attack error. Points include kills, aces, solo blocks and half a point per assisted block.

Names and actions stay in this browser for the matching file metadata. Removing a clip from the edit does not remove logged actions. Use × to remove an incorrect entry. Export before clearing browser data or switching devices. The hosted and local versions have separate browser storage.
