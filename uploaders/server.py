"""Backend for the Reel uploader UI — no database, everything in memory.

Instagram: Graph API Reels flow from socialsyncs-yt (instagram.service.ts), but using
           resumable upload so a LOCAL file can be posted (no public video_url needed).
YouTube:   same logic as ../yt/upload_youtube_shorts.py; client_secret_*.json + youtube_token.json are in this folder.

Run:  python server.py        -> http://localhost:3500  (API; the React dev server proxies /api here)
"""
import glob
import json
import os
import re
import tempfile
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

import requests

BASE = os.path.dirname(os.path.abspath(__file__))
YT_DIR = BASE  # client_secret_*.json and youtube_token.json live next to this file
DIST = os.path.join(BASE, "web", "dist")
TMP_DIR = os.path.join(tempfile.gettempdir(), "reel-uploader")
os.makedirs(TMP_DIR, exist_ok=True)


def load_env(path):
    if not os.path.exists(path):
        return
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_env(os.path.join(BASE, ".env"))
PORT = int(os.environ.get("PORT", "3500"))
IG_VERSION = os.environ.get("IG_GRAPH_API_VERSION", "v22.0")
IG_GRAPH = f"https://graph.facebook.com/{IG_VERSION}"
IG_RUPLOAD = f"https://rupload.facebook.com/ig-api-upload/{IG_VERSION}"


# ---------------------------------------------------------------- in-memory state
uploads = {}  # upload_id -> {"path", "size", "name", "refs"}
jobs = {}     # job_id -> {"platform", "stage", "progress", "message", "url", "error"}
lock = threading.Lock()


def release_upload(upload_id):
    with lock:
        up = uploads.get(upload_id)
        if not up:
            return
        up["refs"] -= 1
        if up["refs"] <= 0:
            uploads.pop(upload_id, None)
            try:
                os.remove(up["path"])
            except OSError:
                pass


class ProgressFile:
    """File wrapper so requests sends Content-Length and we can report progress."""

    def __init__(self, path, on_progress):
        self.f = open(path, "rb")
        self.size = os.path.getsize(path)
        self.sent = 0
        self.on_progress = on_progress

    def __len__(self):
        return self.size

    def read(self, n=-1):
        chunk = self.f.read(1024 * 1024 if n is None or n < 0 else n)
        self.sent += len(chunk)
        self.on_progress(self.sent / self.size if self.size else 1)
        return chunk

    def close(self):
        self.f.close()


# ---------------------------------------------------------------- Instagram
def ig_creds():
    user_id, token = os.environ.get("IG_USER_ID"), os.environ.get("IG_ACCESS_TOKEN")
    if not user_id or not token:
        raise RuntimeError("Set IG_USER_ID and IG_ACCESS_TOKEN in reel-uploader/.env")
    return user_id, token


def ig_graph(method, path, params):
    _, token = ig_creds()
    r = requests.request(method, f"{IG_GRAPH}{path}", params=params,
                         headers={"Authorization": f"Bearer {token}"}, timeout=60)
    data = r.json() if r.content else {}
    if not r.ok or "error" in data:
        err = data.get("error", {})
        raise RuntimeError(err.get("error_user_msg") or err.get("message") or f"Instagram API error {r.status_code}")
    return data


def ig_create_container(user_id, caption, share_to_feed, thumb_offset_ms=None):
    params = {
        "media_type": "REELS",
        "upload_type": "resumable",
        "caption": caption,
        "share_to_feed": "true" if share_to_feed else "false",
    }
    if thumb_offset_ms is not None:
        params["thumb_offset"] = str(thumb_offset_ms)  # cover = frame at this many ms
    return ig_graph("POST", f"/{user_id}/media", params)["id"]


def ig_send_video(job, up, cid, token):
    """POST the file to rupload once. Returns None on success, else an error message."""
    body = ProgressFile(up["path"], lambda p: job.update(progress=p))
    try:
        r = requests.post(f"{IG_RUPLOAD}/{cid}", data=body, timeout=None, headers={
            "Authorization": f"OAuth {token}",
            "offset": "0",
            "file_size": str(up["size"]),
        })
    except requests.RequestException as e:
        return f"network error: {e}"
    finally:
        body.close()
    try:
        data = r.json() if r.content else {}
    except ValueError:
        data = {}
    if r.ok and data.get("success") is not False and "debug_info" not in data:
        return None
    print(f"[instagram] rupload failed for container {cid}: HTTP {r.status_code} {r.text[:1000]}", flush=True)
    return (data.get("debug_info") or {}).get("message") or r.text or f"HTTP {r.status_code}"


def ig_container_has_video(cid):
    """True if Instagram already received the video despite an error response."""
    # Only FINISHED is trusted: a fresh resumable container can already read IN_PROGRESS
    # before any bytes arrive, so treating that as success could hang on a bad container.
    try:
        s = ig_graph("GET", f"/{cid}", {"fields": "status_code,status"})
    except Exception:  # noqa: BLE001
        return False
    print(f"[instagram] container {cid} status after error: {s}", flush=True)
    return s.get("status_code") == "FINISHED"


def ig_upload_with_retry(job, up, cid, token):
    """Send the video, retrying transient rupload errors. Returns None or the last error."""
    delays = [5, 15, 30]
    err = None
    for attempt in range(len(delays) + 1):
        if attempt:
            job.update(progress=0, message=f"Instagram upload hiccup ({err}). Retry {attempt}/{len(delays)}…")
            time.sleep(delays[attempt - 1])
        err = ig_send_video(job, up, cid, token)
        if err is None or ig_container_has_video(cid):
            return None
    return err


def run_instagram(job, up, caption, share_to_feed, thumb_offset_ms=None):
    user_id, token = ig_creds()
    job.update(stage="container", message="Creating Reel container…")
    cid = ig_create_container(user_id, caption, share_to_feed, thumb_offset_ms)

    job.update(stage="uploading", message="Sending video to Instagram…")
    err = ig_upload_with_retry(job, up, cid, token)
    if err is not None:
        # Last resort: a fresh container, one more try.
        job.update(stage="container", progress=0, message="Retrying with a new Reel container…")
        cid = ig_create_container(user_id, caption, share_to_feed, thumb_offset_ms)
        job.update(stage="uploading", message="Sending video to Instagram…")
        err = ig_send_video(job, up, cid, token)
        if err is not None and not ig_container_has_video(cid):
            raise RuntimeError(f"Instagram upload failed after retries: {err}")

    job.update(stage="processing", progress=1, message="Instagram is processing the video…")
    start = time.time()
    while True:
        s = ig_graph("GET", f"/{cid}", {"fields": "status_code,status"})
        code = s.get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Instagram processing failed: {s.get('status') or code}")
        if time.time() - start > 15 * 60:
            raise RuntimeError("Timed out waiting for Instagram to process the video")
        time.sleep(5)

    job.update(stage="publishing", message="Publishing…")
    media_id = ig_graph("POST", f"/{user_id}/media_publish", {"creation_id": cid})["id"]
    try:
        job["url"] = ig_graph("GET", f"/{media_id}", {"fields": "permalink"}).get("permalink")
    except Exception:
        pass
    job.update(stage="done", message="Published on Instagram")


# ---------------------------------------------------------------- YouTube (from upload_youtube_shorts.py)
YT_SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
YT_TOKEN = os.path.join(YT_DIR, "youtube_token.json")
yt_lock = threading.Lock()


def yt_service():
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    with yt_lock:
        creds = None
        if os.path.exists(YT_TOKEN):
            creds = Credentials.from_authorized_user_file(YT_TOKEN, YT_SCOPES)
        if not creds or not creds.valid:
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
            else:
                secrets = glob.glob(os.path.join(YT_DIR, "client_secret_*.json"))
                if not secrets:
                    raise RuntimeError(f"No client_secret_*.json found in {YT_DIR}")
                flow = InstalledAppFlow.from_client_secrets_file(secrets[0], YT_SCOPES)
                creds = flow.run_local_server(port=0)  # opens browser for Google sign-in
            with open(YT_TOKEN, "w") as f:
                f.write(creds.to_json())
        return build("youtube", "v3", credentials=creds)


def run_youtube(job, up, title, description, privacy):
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    job.update(stage="auth", message="Connecting to YouTube…")
    yt = yt_service()
    tags = list(dict.fromkeys(re.findall(r"#(\w+)", description)))[:30] or ["shorts"]
    body = {
        "snippet": {
            "title": title[:100],
            "description": description,
            "tags": tags,
            "categoryId": "1",  # Film & Animation
        },
        "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": False},
    }
    media = MediaFileUpload(up["path"], mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    job.update(stage="uploading", message="Uploading to YouTube…")
    resp = None
    try:
        while resp is None:
            status, resp = req.next_chunk()
            if status:
                job["progress"] = status.progress()
    except HttpError as e:
        if e.resp.status == 403 and b"quota" in e.content.lower():
            raise RuntimeError("Daily YouTube API quota hit (about 6 uploads/day by default). Try again tomorrow.")
        raise RuntimeError(f"YouTube upload failed: {e}")
    job.update(stage="done", progress=1, url=f"https://youtube.com/shorts/{resp['id']}",
               message=f"Uploaded to YouTube ({privacy})")


# ---------------------------------------------------------------- job runner
def start_job(platform, upload_id, fn, *args):
    job_id = uuid.uuid4().hex
    job = {"id": job_id, "platform": platform, "stage": "queued", "progress": 0,
           "message": "Starting…", "url": None, "error": None}
    jobs[job_id] = job
    up = uploads[upload_id]

    def worker():
        try:
            fn(job, up, *args)
        except Exception as e:  # noqa: BLE001
            job.update(stage="error", error=str(e), message=str(e))
        finally:
            release_upload(upload_id)

    threading.Thread(target=worker, daemon=True).start()
    return job_id


# ---------------------------------------------------------------- HTTP
class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def send_json(self, code, obj):
        data = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n) or b"{}")

    def do_GET(self):
        url = urlparse(self.path)
        try:
            if url.path == "/api/status":
                ig = None
                try:
                    user_id, _ = ig_creds()
                    ig = ig_graph("GET", f"/{user_id}", {"fields": "username"}).get("username")
                except Exception as e:  # noqa: BLE001
                    ig = {"error": str(e)}
                return self.send_json(200, {
                    "instagram": ig,
                    "youtube": {"connected": os.path.exists(YT_TOKEN)},
                })
            if url.path.startswith("/api/jobs/"):
                job = jobs.get(url.path.rsplit("/", 1)[-1])
                return self.send_json(200, job) if job else self.send_json(404, {"error": "Job not found"})
            return self.serve_static(url.path)
        except Exception as e:  # noqa: BLE001
            self.send_json(500, {"error": str(e)})

    def do_POST(self):
        url = urlparse(self.path)
        try:
            if url.path == "/api/upload":
                # Raw file body streamed from the browser to a temp file.
                name = parse_qs(url.query).get("name", ["video.mp4"])[0]
                ext = os.path.splitext(name)[1] or ".mp4"
                upload_id = uuid.uuid4().hex
                path = os.path.join(TMP_DIR, upload_id + ext)
                remaining = int(self.headers.get("Content-Length") or 0)
                size = remaining
                with open(path, "wb") as f:
                    while remaining > 0:
                        chunk = self.rfile.read(min(1024 * 1024, remaining))
                        if not chunk:
                            break
                        f.write(chunk)
                        remaining -= len(chunk)
                uploads[upload_id] = {"path": path, "size": size, "name": name, "refs": 0}
                return self.send_json(200, {"uploadId": upload_id, "size": size})

            if url.path == "/api/publish":
                b = self.read_json()
                upload_id = b.get("uploadId")
                if upload_id not in uploads:
                    return self.send_json(400, {"error": "Upload not found. Pick the file again."})
                caption = b.get("caption", "")
                title = (b.get("title") or caption.split("\n", 1)[0] or uploads[upload_id]["name"]).strip()
                platforms = b.get("platforms") or []
                if not platforms:
                    return self.send_json(400, {"error": "Choose at least one platform."})
                if "instagram" in platforms:
                    if len(caption) > 2200:
                        return self.send_json(400, {"error": "Instagram caption is longer than 2200 characters."})
                    ig_creds()
                uploads[upload_id]["refs"] = len(platforms)
                out = {}
                if "instagram" in platforms:
                    cover = b.get("coverTime")  # seconds into the video, or None for auto
                    thumb_ms = max(0, int(round(float(cover) * 1000))) if cover is not None else None
                    out["instagram"] = start_job("instagram", upload_id, run_instagram,
                                                 caption, bool(b.get("shareToFeed", True)), thumb_ms)
                if "youtube" in platforms:
                    out["youtube"] = start_job("youtube", upload_id, run_youtube,
                                               title, caption, b.get("privacy", "private"))
                return self.send_json(200, {"jobs": out})

            self.send_json(404, {"error": "Not found"})
        except Exception as e:  # noqa: BLE001
            self.send_json(500, {"error": str(e)})

    def serve_static(self, path):
        """Serve the built React app (web/dist) when present."""
        rel = path.lstrip("/") or "index.html"
        full = os.path.normpath(os.path.join(DIST, rel))
        if not full.startswith(DIST) or not os.path.isfile(full):
            full = os.path.join(DIST, "index.html")
        if not os.path.isfile(full):
            return self.send_json(404, {"error": "UI not built. Run `npm run dev` in web/ or `npm run build`."})
        types = {".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
                 ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon"}
        data = open(full, "rb").read()
        self.send_response(200)
        self.send_header("Content-Type", types.get(os.path.splitext(full)[1], "application/octet-stream"))
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    print(f"Reel uploader API on http://localhost:{PORT}")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
