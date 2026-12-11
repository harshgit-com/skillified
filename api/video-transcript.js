const clock = seconds => {
  const n = Math.max(0, Math.floor(Number(seconds) || 0));
  return String(Math.floor(n / 60)).padStart(2,"0") + ":" + String(n % 60).padStart(2,"0");
};

export async function getVideoTranscript(videoId, sessions) {
  if (!/^[A-Za-z0-9_-]{11}$/.test(String(videoId || ""))) throw new Error("The selected lesson video ID is invalid.");
  const urls = [
    "https://www.youtube.com/api/timedtext?v="+videoId+"&lang=en&fmt=json3&kind=asr",
    "https://www.youtube.com/api/timedtext?v="+videoId+"&lang=en&fmt=json3"
  ];
  let captions = [];
  for (const url of urls) {
    try {
      const response = await fetch(url, {headers:{"User-Agent":"Mozilla/5.0"}, signal:AbortSignal.timeout(9000)});
      if (!response.ok) continue;
      const data = await response.json();
      captions = (data.events || []).flatMap(event => {
        const text = (event.segs || []).map(part => part.utf8 || "").join("").replace(/\s+/g," ").trim();
        return text && Number.isFinite(event.tStartMs) ? [{start:event.tStartMs/1000,text}] : [];
      }).sort((a,b)=>a.start-b.start);
      if (captions.length) break;
    } catch {}
  }
  if (!captions.length) throw new Error("English captions are not publicly available for this video, so a video-based test cannot be generated. Please use a lesson with English captions or provide an approved transcript.");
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
