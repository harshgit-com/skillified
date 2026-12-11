import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const clock = seconds => {
  const n = Math.max(0, Math.floor(Number(seconds) || 0));
  return String(Math.floor(n / 60)).padStart(2,"0") + ":" + String(n % 60).padStart(2,"0");
};

function parseJsonObject(source, marker) {
  const markerAt = source.indexOf(marker);
  if (markerAt < 0) return null;
  const start = source.indexOf("{", markerAt + marker.length);
  if (start < 0) return null;
  let depth = 0, quoted = false, escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (ch === "\\\\") escaped = true;
      else if (ch === '"') quoted = false;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) {
      try { return JSON.parse(source.slice(start, i + 1)); } catch { return null; }
    }
  }
  return null;
}

function parseJson3(data) {
  if (!Array.isArray(data?.events)) return [];
  return data.events.flatMap(event => {
    if (!Array.isArray(event.segs)) return [];
    const text = event.segs.map(part => part.utf8 || "").join("").replace(/\\s+/g," ").trim();
    return text && Number.isFinite(event.tStartMs) ? [{start:event.tStartMs/1000,text}] : [];
  }).sort((a,b)=>a.start-b.start);
}

function timestampSeconds(value) {
  const parts = value.trim().replace(",",".").split(":");
  if (parts.length !== 2 && parts.length !== 3) return NaN;
  const seconds = Number(parts.pop());
  const minutes = Number(parts.pop());
  const hours = parts.length ? Number(parts.pop()) : 0;
  return hours * 3600 + minutes * 60 + seconds;
}

function parseApprovedTranscript(source) {
  const normalized = String(source || "").replace(/^\\uFEFF/,"").replace(/\\r/g,"");
  const blocks = normalized.split(/\\n\\s*\\n/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split("\\n").map(line=>line.trim()).filter(Boolean);
    const timingIndex = lines.findIndex(line=>line.includes("-->"));
    if (timingIndex < 0) continue;
    const match = lines[timingIndex].match(/((?:\\d{1,2}:)?\\d{2}:\\d{2}[.,]\\d{3})\\s*-->\\s*((?:\\d{1,2}:)?\\d{2}:\\d{2}[.,]\\d{3})/);
    if (!match) continue;
    const start = timestampSeconds(match[1]);
    const text = lines.slice(timingIndex+1).join(" ").replace(/<[^>]*>/g,"").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/\\s+/g," ").trim();
    if (Number.isFinite(start) && text) cues.push({start,text});
  }
  return cues.sort((a,b)=>a.start-b.start);
}

async function loadApprovedTranscript(videoId) {
  const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/transcripts");
  for (const extension of ["vtt","srt"]) {
    try {
      const source = await readFile(path.join(directory, videoId + "." + extension), "utf8");
      const cues = parseApprovedTranscript(source);
      if (cues.length) return cues;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  return [];
}

async function fetchCaptionTrack(track) {
  const url = new URL(track.baseUrl);
  url.searchParams.set("fmt","json3");
  const response = await fetch(url,{headers:{"User-Agent":"Mozilla/5.0 (compatible; Skillified/1.0)"},signal:AbortSignal.timeout(12000)});
  if (!response.ok) return [];
  const data = await response.json();
  return parseJson3(data);
}

async function discoverCaptionTracks(videoId) {
  const page = await fetch("https://www.youtube.com/watch?v="+videoId,{
    headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36","Accept-Language":"en-US,en;q=0.9"},
    signal:AbortSignal.timeout(12000)
  });
  if (!page.ok) throw new Error("YouTube did not allow Skillified to inspect this lesson's caption tracks (HTTP "+page.status+").");
  const html = await page.text();
  const player = parseJsonObject(html,"ytInitialPlayerResponse");
  const tracks = player?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
  const english = tracks.filter(track => /^en(?:[-_]|$)/i.test(track.languageCode || ""));
  english.sort((a,b)=>Number(Boolean(a.kind==="asr"))-Number(Boolean(b.kind==="asr")));
  for (const track of english) {
    try {
      const captions = await fetchCaptionTrack(track);
      if (captions.length) return captions;
    } catch {}
  }
  return [];
}

export async function getVideoTranscript(videoId, sessions) {
  if (!/^[A-Za-z0-9_-]{11}$/.test(String(videoId || ""))) throw new Error("The selected lesson video ID is invalid.");
  // A reviewed, repository-managed transcript is authoritative and avoids YouTube's
  // server-side caption restrictions. File names are tied to the exact YouTube video ID.
  let captions = await loadApprovedTranscript(videoId);
  if (!captions.length) {
    try { captions = await discoverCaptionTracks(videoId); } catch {}
  }
  // Fallback for videos that expose timed-text but omit the player caption-track list.
  if (!captions.length) {
    const urls = [
      "https://www.youtube.com/api/timedtext?v="+videoId+"&lang=en&fmt=json3",
      "https://www.youtube.com/api/timedtext?v="+videoId+"&lang=en&fmt=json3&kind=asr",
      "https://www.youtube.com/api/timedtext?v="+videoId+"&lang=en-US&fmt=json3"
    ];
    for (const url of urls) {
      try {
        const response = await fetch(url,{headers:{"User-Agent":"Mozilla/5.0 (compatible; Skillified/1.0)"},signal:AbortSignal.timeout(9000)});
        if (!response.ok) continue;
        captions = parseJson3(await response.json());
        if (captions.length) break;
      } catch {}
    }
  }
  if (!captions.length) throw new Error("Captions are not available to Skillified for this lesson. An approved transcript has not been added yet. Please try again after the course team adds the matching .vtt or .srt transcript.");
  if (!Array.isArray(sessions) || !sessions.length || sessions.length > 20) throw new Error("The course timeline is missing. Refresh the course and try again.");
  const segments = sessions.map(session => {
    const start = Math.max(0, Number(session.start) || 0);
    const end = session.end == null ? Infinity : Number(session.end);
    if (end <= start) throw new Error("The lesson timeline is invalid.");
    const lines = captions.filter(line => line.start >= start && line.start < end);
    return lines.length ? "SESSION: "+String(session.title || "Lesson")+"\\n"+lines.map(line=>"["+clock(line.start)+"] "+line.text).join("\\n") : "";
  }).filter(Boolean);
  if (!segments.length) throw new Error("No transcript text was found inside this session's video timeline. Check the approved transcript and lesson timestamps.");
  return segments.join("\\n\\n").slice(0,50000);
}
