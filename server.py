from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import re,sys,subprocess,tempfile,shutil,threading,imageio_ffmpeg
from pathlib import Path

port=int(sys.argv[1]) if len(sys.argv)>1 else 8765
host=f'127.0.0.1:{port}'
active=None
lock=threading.Lock()
class Handler(SimpleHTTPRequestHandler):
 def end_headers(self):
    self.send_header('Cache-Control','no-store')
    super().end_headers()
 def send_head(self):
    if self.path.split('?')[0] not in ('/','/index.html','/youtube.js'):
        return self.send_error(404)
    return super().send_head()
 def do_GET(self):
    if self.path!='/progress': return super().do_GET()
    if self.headers.get('Host')!=host or self.headers.get('X-Rallycut')!='1':
        return self.send_error(403)
    folder=active
    size=0
    if folder:
        try:
            size=sum(p.stat().st_size for p in Path(folder).glob('match*') if not p.is_symlink())
        except OSError: pass
    payload=str(size).encode()
    self.send_response(200)
    self.send_header('Content-Type','text/plain')
    self.send_header('Content-Length',str(len(payload)))
    self.end_headers()
    self.wfile.write(payload)
 def do_POST(self):
    global active
    if self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host:
        return self.send_error(403)
    if not re.fullmatch('/import/(?:fast/)?[a-zA-Z0-9_-]{11}',self.path):
        return self.send_error(400)
    if not lock.acquire(False): return self.send_error(409)
    try:
        with tempfile.TemporaryDirectory() as folder:
            active=folder
            out=Path(folder)/'match.mp4'
            quality='bv[height<=720][vcodec^=avc1]+ba[ext=m4a]/b[ext=mp4][vcodec^=avc1]'
            if self.path.startswith('/import/fast/'):
                quality=('b[ext=mp4][vcodec^=avc1][height<=480][protocol=https]/'
                         'bv[height<=480][vcodec^=avc1]+ba[ext=m4a]/'+quality)
            (Path(folder)/'ffmpeg').symlink_to(imageio_ffmpeg.get_ffmpeg_exe())
            cmd=[sys.executable,'-m','yt_dlp','--ignore-config','--no-playlist','--js-runtimes','node',
                '--ffmpeg-location',folder,'--merge-output-format','mp4','--match-filter','!is_live',
                '-f',quality,'--concurrent-fragments','4',
                '--quiet','--no-warnings','-o',str(out),'https://www.youtube.com/watch?v='+self.path[-11:]]
            result=subprocess.run(cmd,timeout=3600)
            if result.returncode or not out.exists(): return self.send_error(422)
            self.send_response(200)
            self.send_header('Content-Type','video/mp4')
            self.send_header('Content-Length',str(out.stat().st_size))
            self.end_headers()
            with out.open('rb') as f: shutil.copyfileobj(f,self.wfile)
    except subprocess.TimeoutExpired: self.send_error(504)
    finally:
        active=None
        lock.release()
ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
