"""Download one match and publish an atomic progress snapshot for the local UI."""
from collections import deque
import json
import math
import sys
import time
from pathlib import Path
from yt_dlp import YoutubeDL
from yt_dlp.postprocessor.common import PostProcessor
from yt_dlp.utils import match_filter_func


class Progress(PostProcessor):
    def __init__(self, folder):
        super().__init__()
        self.folder = folder
        self.last = self.percent = 0
        self.samples = deque()
        self.sizes = {}
        self.received = {}

    def run(self, info):
        for stream in info.get('requested_formats') or [info]:
            self.sizes[stream['format_id']] = stream.get('filesize') or stream.get('filesize_approx')
        return [], info

    def update(self, event):
        now = time.monotonic()
        finished = event['status'] == 'finished'
        if not finished and now - self.last < .2:
            return
        self.last = now
        key = event['info_dict']['format_id']
        current = event.get('downloaded_bytes') or 0
        self.received[key] = current
        self.sizes[key] = (current if finished else None) or event.get('total_bytes') or event.get('total_bytes_estimate') or self.sizes.get(key)
        got = sum(self.received.values())
        total = sum(self.sizes.values()) if all(self.sizes.values()) else 0
        complete = finished and self.sizes.keys() == self.received.keys()
        if not self.samples:
            self.samples.append((now, 0))
        self.samples.append((now, got))
        while len(self.samples) > 2 and now - self.samples[1][0] >= 10:
            self.samples.popleft()
        start, previous = self.samples[0]
        speed = (got - previous) / (now - start) if now - start >= .45 else 0
        eta = None
        if total:
            self.percent = max(self.percent, min(99, int(100 * got / total)))
            if speed > 0 and got < total:
                eta = math.ceil((total-got)/speed)
        snapshot = dict(percent=100 if complete else self.percent if total else None,
                        eta=eta, downloaded=got, complete=complete)
        tmp = self.folder / 'progress.tmp'
        tmp.write_text(json.dumps(snapshot))
        tmp.replace(self.folder / 'progress.json')


if __name__ == '__main__':
    folder, quality, url = sys.argv[1:]
    tracker = Progress(Path(folder))
    options = dict(format=quality, noplaylist=True, merge_output_format='mp4',
                   ffmpeg_location=folder, outtmpl=str(Path(folder)/'match.mp4'),
                   js_runtimes={'node': {}}, match_filter=match_filter_func('!is_live'),
                   concurrent_fragment_downloads=4, quiet=True, no_warnings=True,
                   noprogress=True, progress_hooks=[tracker.update])
    with YoutubeDL(options) as ydl:
        ydl.add_post_processor(tracker, when='before_dl')
        sys.exit(ydl.download([url]))
