import { useEffect, useRef, useState } from "react";

const IG_CAPTION_MAX = 2200;
const YT_TITLE_MAX = 100;

const PLATFORM_LABEL = { instagram: "Instagram Reel", youtube: "YouTube Short" };

function formatSize(bytes) {
  if (bytes > 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

// Stream the raw file to the local backend with progress.
function uploadFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/upload?name=${encodeURIComponent(file.name)}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      const data = JSON.parse(xhr.responseText || "{}");
      xhr.status < 300 ? resolve(data) : reject(new Error(data.error || "Upload failed"));
    };
    xhr.onerror = () => reject(new Error("Could not reach the local server. Is `python server.py` running?"));
    xhr.send(file);
  });
}

export default function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [caption, setCaption] = useState("");
  const [title, setTitle] = useState("");
  const [platforms, setPlatforms] = useState({ instagram: true, youtube: true });
  const [privacy, setPrivacy] = useState("private");
  const [shareToFeed, setShareToFeed] = useState(true);
  const [coverTime, setCoverTime] = useState(null); // seconds; null = Instagram picks
  const [coverThumb, setCoverThumb] = useState(null); // data URL preview of chosen frame
  const [dragging, setDragging] = useState(false);
  const videoRef = useRef(null);

  const [busy, setBusy] = useState(false);
  const [localProgress, setLocalProgress] = useState(0);
  const [jobs, setJobs] = useState({}); // platform -> job
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => setStatus(null));
  }, []);

  useEffect(() => {
    if (!file) return setPreviewUrl(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Poll job status while any job is running.
  useEffect(() => {
    const running = Object.values(jobs).filter((j) => !["done", "error"].includes(j.stage));
    if (!running.length) return;
    const t = setTimeout(async () => {
      const updates = await Promise.all(
        running.map((j) => fetch(`/api/jobs/${j.id}`).then((r) => r.json()).catch(() => j))
      );
      setJobs((prev) => {
        const next = { ...prev };
        updates.forEach((u) => u.platform && (next[u.platform] = u));
        return next;
      });
    }, 1500);
    return () => clearTimeout(t);
  }, [jobs]);

  const allFinished =
    Object.keys(jobs).length > 0 && Object.values(jobs).every((j) => ["done", "error"].includes(j.stage));
  useEffect(() => {
    if (allFinished) setBusy(false);
  }, [allFinished]);

  const pickFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("video/")) return setError("Please choose a video file (.mp4 / .mov).");
    setError("");
    setFile(f);
    setJobs({});
    setCoverTime(null);
    setCoverThumb(null);
  };

  // Use the frame currently shown in the preview as the Instagram cover.
  function pickCoverFrame() {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    setCoverTime(v.currentTime);
    try {
      const c = document.createElement("canvas");
      c.width = 180;
      c.height = Math.round((180 * v.videoHeight) / (v.videoWidth || 1));
      c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      setCoverThumb(c.toDataURL("image/jpeg", 0.8));
    } catch {
      setCoverThumb(null);
    }
  }

  const selected = Object.keys(platforms).filter((p) => platforms[p]);
  const ytTitle = (title || caption.split("\n")[0] || "").trim();
  const captionTooLong = platforms.instagram && caption.length > IG_CAPTION_MAX;
  const canSubmit = file && selected.length && !busy && !captionTooLong && (!platforms.youtube || ytTitle);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError("");
    setJobs({});
    setLocalProgress(0);
    try {
      const { uploadId } = await uploadFile(file, setLocalProgress);
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uploadId, caption, title: ytTitle, platforms: selected, privacy, shareToFeed, coverTime }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Publish failed");
      const initial = {};
      for (const [platform, id] of Object.entries(data.jobs)) {
        initial[platform] = { id, platform, stage: "queued", progress: 0, message: "Starting…" };
      }
      setJobs(initial);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setCaption("");
    setTitle("");
    setJobs({});
    setError("");
    setLocalProgress(0);
    setCoverTime(null);
    setCoverThumb(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="page">
      <header>
        <h1>Reel Uploader</h1>
        <p className="sub">Paste a caption, pick a video, post it as an Instagram Reel and a YouTube Short.</p>
        <div className="accounts">
          <Account
            label="Instagram"
            ok={typeof status?.instagram === "string"}
            text={
              typeof status?.instagram === "string"
                ? `@${status.instagram}`
                : status?.instagram?.error || "checking…"
            }
          />
          <Account
            label="YouTube"
            ok={status?.youtube?.connected}
            text={status?.youtube?.connected ? "token found" : "will ask you to sign in on first upload"}
          />
        </div>
      </header>

      <form className="grid" onSubmit={handleSubmit}>
        <section className="card">
          <label className="label">Video</label>
          <div
            className={`drop ${dragging ? "drag" : ""} ${file ? "has-file" : ""}`}
            onClick={() => !busy && inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); !busy && pickFile(e.dataTransfer.files[0]); }}
          >
            {previewUrl ? (
              <video ref={videoRef} src={previewUrl} controls muted className="preview" onClick={(e) => e.stopPropagation()} />
            ) : (
              <div className="drop-empty">
                <strong>Browse a file</strong> or drop it here
                <span>Vertical 9:16 MP4 works best on both platforms</span>
              </div>
            )}
          </div>
          <input ref={inputRef} type="file" accept="video/*" hidden onChange={(e) => pickFile(e.target.files[0])} />
          {file && (
            <div className="file-meta">
              <span title={file.name}>{file.name}</span>
              <span>{formatSize(file.size)}</span>
              {!busy && (
                <button type="button" className="link" onClick={() => inputRef.current?.click()}>Change</button>
              )}
            </div>
          )}
          {file && platforms.instagram && (
            <div className="cover-pick">
              <label className="label">Instagram cover</label>
              <div className="cover-row">
                {coverThumb && <img src={coverThumb} alt="Chosen cover frame" className="cover-thumb" />}
                <span className="muted">
                  {coverTime == null ? "Auto (Instagram picks)" : `Frame at ${coverTime.toFixed(2)}s`}
                </span>
                <button type="button" disabled={busy} onClick={pickCoverFrame}>Use this frame</button>
                {coverTime != null && (
                  <button type="button" className="link" disabled={busy}
                    onClick={() => { setCoverTime(null); setCoverThumb(null); }}>Reset</button>
                )}
              </div>
              <span className="muted">Pause the preview on the frame you want, then click "Use this frame".</span>
            </div>
          )}
        </section>

        <section className="card">
          <div className="label-row">
            <label className="label" htmlFor="caption">Caption / description</label>
            <span className={`count ${captionTooLong ? "over" : ""}`}>{caption.length} / {IG_CAPTION_MAX}</span>
          </div>
          <textarea
            id="caption"
            rows={9}
            value={caption}
            disabled={busy}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={"Paste your caption here…\n\n#shorts #animation"}
          />

          <div className="label-row">
            <label className="label" htmlFor="title">YouTube title</label>
            <span className={`count ${ytTitle.length > YT_TITLE_MAX ? "over" : ""}`}>
              {ytTitle.length} / {YT_TITLE_MAX}
            </span>
          </div>
          <input
            id="title"
            type="text"
            value={title}
            disabled={busy || !platforms.youtube}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={caption.split("\n")[0] || "Defaults to the first line of the caption"}
          />

          <label className="label">Post to</label>
          <div className="platforms">
            {Object.keys(PLATFORM_LABEL).map((p) => (
              <label key={p} className={`chip ${platforms[p] ? "on" : ""}`}>
                <input
                  type="checkbox"
                  checked={platforms[p]}
                  disabled={busy}
                  onChange={(e) => setPlatforms({ ...platforms, [p]: e.target.checked })}
                />
                {PLATFORM_LABEL[p]}
              </label>
            ))}
          </div>

          <div className="options">
            {platforms.instagram && (
              <label className="opt">
                <input type="checkbox" checked={shareToFeed} disabled={busy}
                  onChange={(e) => setShareToFeed(e.target.checked)} />
                Also show the Reel in the Instagram feed
              </label>
            )}
            {platforms.youtube && (
              <label className="opt">
                YouTube visibility
                <select value={privacy} disabled={busy} onChange={(e) => setPrivacy(e.target.value)}>
                  <option value="private">Private</option>
                  <option value="unlisted">Unlisted</option>
                  <option value="public">Public</option>
                </select>
              </label>
            )}
          </div>

          {error && <div className="error">{error}</div>}

          <div className="actions">
            <button type="submit" className="primary" disabled={!canSubmit}>
              {busy ? "Uploading…" : "Upload"}
            </button>
            {allFinished && <button type="button" onClick={reset}>Post another</button>}
          </div>
        </section>
      </form>

      {(busy || Object.keys(jobs).length > 0) && (
        <section className="card progress-card">
          <Step label="Sending file to local server" stage={localProgress >= 1 ? "done" : "uploading"}
            progress={localProgress} message={localProgress >= 1 ? "Ready" : "Reading file…"} />
          {Object.values(jobs).map((j) => (
            <Step key={j.platform} label={PLATFORM_LABEL[j.platform]} stage={j.stage}
              progress={j.progress} message={j.message} url={j.url} />
          ))}
        </section>
      )}
    </div>
  );
}

function Account({ label, ok, text }) {
  return (
    <div className="account">
      <span className={`dot ${ok ? "ok" : "warn"}`} />
      <strong>{label}</strong>
      <span className="muted">{text}</span>
    </div>
  );
}

function Step({ label, stage, progress, message, url }) {
  const pct = stage === "done" ? 100 : Math.round((progress || 0) * 100);
  const indeterminate = ["container", "processing", "publishing", "auth", "queued"].includes(stage);
  return (
    <div className={`step ${stage}`}>
      <div className="step-head">
        <strong>{label}</strong>
        <span className="muted">
          {stage === "uploading" ? `${pct}% · ` : ""}{message}
        </span>
      </div>
      <div className={`bar ${indeterminate ? "indeterminate" : ""}`}>
        <div style={{ width: `${indeterminate ? 100 : pct}%` }} />
      </div>
      {url && <a href={url} target="_blank" rel="noreferrer">{url}</a>}
    </div>
  );
}
