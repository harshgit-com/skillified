import { createRemoteJWKSet, jwtVerify } from "jose";

const PROJECT_ID = "skillified-b5a07";
const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const LANGUAGES = {
  English: { code: "en", label: "English" },
  Hindi: { code: "hi", label: "Hindi" },
  Hinglish: { code: "hi", label: "Hindi or Hinglish" },
  Marathi: { code: "mr", label: "Marathi" },
  Gujarati: { code: "gu", label: "Gujarati" },
  Tamil: { code: "ta", label: "Tamil" },
  Telugu: { code: "te", label: "Telugu" },
  Bengali: { code: "bn", label: "Bengali" }
};
const SKILLS = new Set(["Digital Marketing","Graphic Design","MS Excel","Coding / Programming","AI Tools & Productivity","Video Editing"]);
const cache = new Map();

function send(res,status,body){
  res.statusCode=status;
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.end(JSON.stringify(body));
}
function clean(value,max=120){return typeof value==="string"?value.trim().slice(0,max):"";}
function youtubeFailure(data,status,stage){
  const apiError=data?.error||{};
  const reason=clean(apiError.errors?.[0]?.reason,80)||"unknown";
  const message=clean(apiError.message,180)||"YouTube API request failed.";
  console.error("[youtube-api] request failed",{stage,httpStatus:status,reason,message});
  let userMessage=message;
  if(reason==="keyInvalid"||/API key not valid/i.test(message)){
    userMessage="YouTube rejected the configured API key (keyInvalid). Verify YOUTUBE_API_KEY in this Vercel project's Production environment and redeploy.";
  }else if(reason==="accessNotConfigured"){
    userMessage="YouTube Data API v3 is not enabled for the Google Cloud project that owns this API key.";
  }else if(/referer|ipAddress|ipRefererBlocked/i.test(reason+" "+message)){
    userMessage="Google blocked this server request because of the API key's application restrictions. For this Vercel server-side key, remove application restrictions.";
  }else if(/quota|dailyLimitExceeded/i.test(reason+" "+message)){
    userMessage="The YouTube Data API quota has been exceeded for the Google Cloud project that owns this key.";
  }else if(status===403){
    userMessage="Google denied the YouTube API request. Check the API key restrictions, enabled API and quota in the key's Google Cloud project.";
  }
  return {error:userMessage,diagnostic:{stage,httpStatus:status,reason}};
}

export default async function handler(req,res){
  if(req.method!=="POST")return send(res,405,{error:"Method not allowed."});
  const origin=req.headers.origin;
  if(origin&&origin!==`https://${req.headers.host}`)return send(res,403,{error:"Cross-origin requests are not allowed."});
  const auth=req.headers.authorization||"";
  if(!auth.startsWith("Bearer "))return send(res,401,{error:"Please sign in again."});
  try{
    const {payload}=await jwtVerify(auth.slice(7),JWKS,{issuer:`https://securetoken.google.com/${PROJECT_ID}`,audience:PROJECT_ID});
    if(!payload.sub||payload.sub.length>128)return send(res,401,{error:"Invalid administrator session."});
    if(payload.admin!==true)return send(res,403,{error:"Video discovery is available to administrators only."});
  }catch{return send(res,401,{error:"Your sign-in session could not be verified. Please sign in again."});}
  const body=typeof req.body==="object"&&req.body?req.body:(()=>{try{return JSON.parse(req.body||"{}")}catch{return {}}})();
  const skill=clean(body.skill,80),topic=clean(body.topic,120),requested=clean(body.language,40),excludeVideoId=clean(body.excludeVideoId,32);
  if(!SKILLS.has(skill)||!topic)return send(res,400,{error:"Choose a valid skill and lesson topic."});
  const lang=LANGUAGES[requested]||{code:"en",label:requested||"English"};
  const youtubeKey=clean(process.env.YOUTUBE_API_KEY,300);
  if(!youtubeKey)return send(res,503,{error:"Video search is not configured. Add YOUTUBE_API_KEY in Vercel."});
  const key=`${skill}|${topic}|${lang.code}|${lang.label}|${excludeVideoId}`.toLowerCase();
  const cached=cache.get(key);
  if(cached&&Date.now()-cached.at<6*60*60*1000)return send(res,200,{video:cached.video,cached:true});
  try{
    const query=`${skill} ${topic} tutorial ${lang.label} ${requested==="Hinglish"?"Hinglish Hindi":""}`.trim();
    const searchUrl=new URL("https://www.googleapis.com/youtube/v3/search");
    searchUrl.search=new URLSearchParams({part:"snippet",type:"video",maxResults:"25",order:"relevance",q:query,relevanceLanguage:lang.code,safeSearch:"strict",videoEmbeddable:"true",key:youtubeKey}).toString();
    const searchResponse=await fetch(searchUrl);
    const searchData=await searchResponse.json();
    if(!searchResponse.ok){const failure=youtubeFailure(searchData,searchResponse.status,"search");return send(res,502,failure);}
    const ids=(searchData.items||[]).map(item=>item.id?.videoId).filter(Boolean);
    if(!ids.length)return send(res,404,{error:`No suitable ${requested||"English"} lesson video was found for this topic. Try another lesson later.`});
    const detailUrl=new URL("https://www.googleapis.com/youtube/v3/videos");
    detailUrl.search=new URLSearchParams({part:"snippet,contentDetails,statistics,status",id:ids.join(","),key:youtubeKey}).toString();
    const detailResponse=await fetch(detailUrl);
    const detailData=await detailResponse.json();
    if(!detailResponse.ok){const failure=youtubeFailure(detailData,detailResponse.status,"videos.list");return send(res,502,failure);}
    const videos=(detailData.items||[]).filter(v=>v.status?.embeddable!==false&&v.contentDetails?.duration&&v.id!==excludeVideoId);
    if(!videos.length)return send(res,404,{error:"No embeddable lesson video was found for this topic."});
    const ranked=videos.map(v=>{
      const text=`${v.snippet?.title||""} ${v.snippet?.description||""}`.toLowerCase();
      const terms=topic.toLowerCase().split(/[^a-z0-9]+/).filter(t=>t.length>3);
      const relevance=terms.filter(t=>text.includes(t)).length;
      const views=Number(v.statistics?.viewCount||0);
      return {v,score:relevance*100+Math.min(Math.log10(views+1)*4,32)};
    }).sort((a,b)=>b.score-a.score);
    const chosen=ranked[0].v;
    const video={
      id:chosen.id,
      title:chosen.snippet?.title||"Lesson video",
      channel:chosen.snippet?.channelTitle||"",
      description:(chosen.snippet?.description||"").slice(0,500),
      duration:chosen.contentDetails.duration,
      url:`https://www.youtube.com/watch?v=${chosen.id}`,
      embedUrl:`https://www.youtube.com/embed/${chosen.id}?rel=0`
    };
    cache.set(key,{at:Date.now(),video});
    return send(res,200,{video,cached:false});
  }catch(error){
    return send(res,502,{error:String(error.message||"Unable to search YouTube videos.").slice(0,220)});
  }
}
