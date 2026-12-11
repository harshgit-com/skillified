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
      else if (ch === "\\") escaped = true;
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
    const text = event.segs.map(part => part.utf8 || "").join("").replace(/\s+/g," ").trim();
    return text && Number.isFinite(event.tStartMs) ? [{start:event.tStartMs/1000,text}] : [];
  }).sort((a,b)=>a.start-b.start);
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
  let captions = [];
  try { captions = await discoverCaptionTracks(videoId); } catch {}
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
  if (!captions.length) throw new Error("Skillified could not retrieve English captions for this video. The video may have captions that YouTube does not expose to the server, or captions may be disabled. Choose a caption-enabled lesson or add an approved transcript.");
  if (!Array.isArray(sessions) || !sessions.length || sessions.length > 20) throw new Error("The course timeline is missing. Refresh the course and try again.");
  const segments = sessions.map(session => {
    const start = Math.max(0, Number(session.start) || 0);
    const end = session.end == null ? Infinity : Number(session.end);
    if (end <= start) throw new Error("The lesson timeline is invalid.");
    const lines = captions.filter(line => line.start >= start && line.start < end);
    return lines.length ? "SESSION: "+String(session.title || "Lesson")+"\n"+lines.map(line=>"["+clock(line.start)+"] "+line.text).join("\n") : "";
  }).filter(Boolean);
  if (!segments.length) throw new Error("No English captions were found inside this session's video timeline.");
  return segments.join("\n\n").slice(0,50000);
}
