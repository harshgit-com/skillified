import { createRemoteJWKSet, jwtVerify } from "jose";
import { getVideoTranscript } from "./video-transcript.js";

const PROJECT_ID = "skillified-b5a07";
const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const requestWindows = new Map();

const SKILLS = new Set(["Digital Marketing","Graphic Design","MS Excel","Coding / Programming","AI Tools & Productivity","Video Editing"]);
const LANGUAGES = new Set(["English","Hindi","Marathi","Gujarati","Other"]);

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function safeText(value, max=180) {
  return typeof value === "string" ? value.trim().slice(0,max) : "";
}

async function translateTimestampedTranscript(transcript, apiKey) {
  const timestampPattern = /\[\d{2}:\d{2}\]/g;
  const originalTimestamps = transcript.match(timestampPattern) || [];
  if (!originalTimestamps.length) throw new Error("The lesson transcript has no usable timestamps.");
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
    method:"POST",
    headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},
    body:JSON.stringify({
      systemInstruction:{parts:[{text:"You are a precise subtitle translator. Translate the supplied timestamped transcript into clear English. Preserve every timestamp marker exactly, in the same order and exactly once. Do not summarize, omit, add, explain, or rearrange content. Return only the translated transcript."}]},
      contents:[{role:"user",parts:[{text:transcript}]}],
      generationConfig:{temperature:0,responseMimeType:"text/plain",maxOutputTokens:12000}
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || "The lesson transcript could not be translated into English.");
  const translated = data?.candidates?.[0]?.content?.parts?.map(part=>part.text||"").join("").trim() || "";
  const translatedTimestamps = translated.match(timestampPattern) || [];
  if (!translated || JSON.stringify(translatedTimestamps)!==JSON.stringify(originalTimestamps)) {
    throw new Error("The English translation did not preserve the lesson timestamps. Please retry; no test was generated.");
  }
  return translated;
}

function buildPrompt(body, videoTranscript="") {
  const skill = safeText(body.skill,80);
  const topic = safeText(body.topic,140);
  const requestedLanguage = safeText(body.language,40);
  const language = LANGUAGES.has(requestedLanguage) ? requestedLanguage : (/^[A-Za-z][A-Za-z -]{1,39}$/.test(requestedLanguage) ? requestedLanguage : "English");
  const level = safeText(body.level,60) || "Beginner";
  const qualification = safeText(body.qualification,80);
  const standard = safeText(body.standard,80);
  const currentStatus = safeText(body.currentStatus,80);
  const englishLevel = safeText(body.englishLevel,40);
  const goal = safeText(body.goal,100);
  const context = `Learner qualification: ${qualification}. Current status: ${currentStatus}. Current class/year: ${standard}. English comfort: ${englishLevel}. Goal: ${goal}. Level: ${level}. Explain in ${language}; adjust vocabulary and pace to the learner, and keep technical terms in English with translations where helpful.`;
  if (!SKILLS.has(skill) || !topic) throw new Error("Choose a valid Skillified skill and topic.");
  if (body.action === "lesson") {
    return {
      system: "You are Skillified's expert instructional designer. Create original educational material, not copied transcripts or copyrighted course text. Be accurate, beginner-friendly, practical and structured. Return only valid JSON.",
      prompt: `Create a complete concise study lesson for the skill "${skill}" on "${topic}". ${context} Include: title, learningObjectives (3), keyConcepts (4-6 with explanation), workedExample, stepByStep (4-7 steps), commonMistakes (3), practiceTask, recap (3 bullets), and quiz (3 MCQs with options and correctIndex). Tailor examples to the learner's level and goal. Return JSON only.`
    };
  }
  if (body.action === "quiz" || body.action === "finalQuiz") {
    const finalAssessment = body.action === "finalQuiz";
    const count = finalAssessment ? 20 : 8;
    return {
      system: "You are Skillified's video-grounded assessment designer. The supplied timestamped captions are the ONLY source of truth. Never invent questions from outside knowledge. Return only valid JSON.",
      prompt: "Create " + count + " original multiple-choice " + (finalAssessment ? "comprehensive final assessment" : "practice") + " questions for \"" + skill + "\". " + context + " " + (finalAssessment ? "Cover the complete course proportionally across the supplied session transcripts." : "Cover only this session's supplied video segment; do not test concepts from other sessions.") + " Every question must be answerable from the captions and include videoTimestamp in mm:ss format, exactly 4 options, one correctIndex from 0 to 3, a concise transcript-grounded explanation, and difficulty. " + (finalAssessment ? "" : "Vary difficulty: 3 easy, 3 medium, 2 challenging. ") + "Return JSON as {title, questions:[{question,options,correctIndex,explanation,difficulty,videoTimestamp}]}\\n\\nTIMESTAMPED VIDEO CAPTIONS:\\n" + videoTranscript
    };
  }
  if (body.action === "course") {
    return {
      system: "You are Skillified's curriculum designer. Create an achievable, practical course roadmap. Return only valid JSON.",
      prompt: `Create an 8-module course plan for "${skill}". ${context} Return JSON as {courseTitle, summary, estimatedHours, modules:[{title,description,topics:[3-5 topics],project,successCriteria:[2-3]}]}. Progress from foundation to practical application. Do not invent qualifications or promise jobs/certificates.`
    };
  }
  throw new Error("Unsupported learning action.");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res,405,{error:"Method not allowed."});
  const origin = req.headers.origin;
  if (origin && origin !== `https://${req.headers.host}`) return send(res,403,{error:"Cross-origin requests are not allowed."});
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return send(res,401,{error:"Please sign in again."});
  try {
    const { payload } = await jwtVerify(auth.slice(7), JWKS, {
      issuer: `https://securetoken.google.com/${PROJECT_ID}`,
      audience: PROJECT_ID
    });
    if (!payload.sub || payload.sub.length > 128) return send(res,401,{error:"Invalid learner session."});
    const now=Date.now();
    const window=requestWindows.get(payload.sub) || {start:now,count:0};
    if(now-window.start>=60000){window.start=now;window.count=0;}
    window.count+=1;
    requestWindows.set(payload.sub,window);
    if(window.count>12) return send(res,429,{error:"You have reached the short-term AI study limit. Please wait a minute and try again."});
  } catch {
    return send(res,401,{error:"Your sign-in session could not be verified. Please sign in again."});
  }
  if (!process.env.GEMINI_API_KEY) return send(res,503,{error:"AI study generation is not configured yet. Check the GEMINI_API_KEY environment variable."});
  let body;
  try {
    body = typeof req.body === "object" && req.body ? req.body : JSON.parse(req.body || "{}");
  } catch { return send(res,400,{error:"Invalid request body."}); }
  try {
    const transcriptSessions = body.action === "quiz"
      ? [{title:body.sessionTitle,start:body.videoStart,end:body.videoEnd}]
      : body.sessions;
    let videoTranscript = "";
    if (body.action === "quiz" || body.action === "finalQuiz") {
      const source = await getVideoTranscript(body.videoId, transcriptSessions);
      // Translate caption text only after extracting the requested timeline segment.
      // Timestamp markers are checked before the assessment model receives the text.
      videoTranscript = await translateTimestampedTranscript(source.text, process.env.GEMINI_API_KEY);
    }
    const assessmentBody = body.action === "quiz" || body.action === "finalQuiz"
      ? {...body,language:"English"}
      : body;
    const {system,prompt}=buildPrompt(assessmentBody,videoTranscript);
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-goog-api-key":process.env.GEMINI_API_KEY},
      body:JSON.stringify({
        systemInstruction:{parts:[{text:system}]},
        contents:[{role:"user",parts:[{text:prompt}]}],
        generationConfig:{temperature:0.45,responseMimeType:"application/json",maxOutputTokens:5000}
      })
    });
    const data=await response.json();
    if(!response.ok) {
      const detail=data?.error?.message || "The AI provider could not complete this request.";
      return send(res,response.status===429?429:502,{error:detail.slice(0,240)});
    }
    const raw=data?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
    if(!raw) return send(res,502,{error:"The AI response was empty. Please try again."});
    let result;
    try { result=JSON.parse(raw); }
    catch {
      const cleaned=raw.replace(/^\`\`\`(?:json)?\s*/i,"").replace(/\s*\`\`\`$/,"");
      result=JSON.parse(cleaned);
    }
    if ((body.action === "quiz" || body.action === "finalQuiz") && (!Array.isArray(result?.questions) || result.questions.length !== (body.action === "finalQuiz" ? 20 : 8))) {
      return send(res,502,{error:"The video-based test could not be validated. Please try again."});
    }
    return send(res,200,{result});
  } catch(error) {
    return send(res,400,{error:error.message || "Unable to generate study material."});
  }
}
