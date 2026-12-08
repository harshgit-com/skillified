import { awardCertificate } from "./certificate.js";
import { getApprovedCourseVideo } from "./firebase.js";
const COURSES={
 "digital-marketing":{video:"of4L9c2Fdoo",title:"Digital Marketing Full Course (2025)",creator:"Intellipaat",sessions:[["Marketing foundations",0],["Audience research",1943],["Content strategy",4308],["Social media planning",5722],["Search marketing foundations",15297],["Paid campaign setup",16063],["Campaign keywords and metrics",18166],["Campaign optimisation",36041]]},
 "graphic-design":{video:"e_dv7GBHka8",title:"Graphic Design Full Course",creator:"Lets Uncover",sessions:[["Design principles",0],["Design fundamentals",98],["Composition and layout",394],["Colour theory",1043],["Typography",2039],["Canva design",2633],["Photoshop and creative tools",5520],["Branding and portfolio project",18944]]},
 "excel":{video:"4hv6R3aUSjs",title:"MS Excel Full Course Basic to Advanced",creator:"Computer Tech Academy",sessions:[["Spreadsheet basics",0],["Cell references and formatting",114],["Data cleaning and organisation",638],["Filtering and data tools",1758],["Core formulas and functions",2789],["Logical functions",6262],["Lookup functions",7383],["Pivot tables and practical analysis",11513]]},
 "ai-tools":{video:"YhRfgYH_AoU",title:"Prompt Engineering Full Course",creator:"The iScale",sessions:[["AI fundamentals",0],["How language models work",380],["Structured prompting",1175],["Practical prompting labs",1343],["Zero-shot and few-shot prompting",1726],["Reasoning and prompt frameworks",2152],["AI workflows and automation",3035],["Research and productivity project",3320]]},
 "video-editing":{video:"KYoCofR2TYY",title:"CapCut Video Editing Tutorial for Beginners",creator:"Kevin Stratvert",sessions:[["Editing foundations and setup",0],["Timeline and interface",32],["Importing and organising media",106],["Cutting and trimming clips",257],["Clip properties and pacing",927],["Voice-over and audio",1454],["Music, effects and transitions",2661],["Captions, colour and export",3444]]}
};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const VIDEO_LANGUAGES=["English","Hinglish","Hindi","Marathi","Gujarati","Tamil","Telugu","Bengali"];
const embed=(id,t)=>"https://www.youtube.com/embed/"+id+"?start="+t+"&rel=0&enablejsapi=1";
const watch=(id,t)=>"https://www.youtube.com/watch?v="+id+"&t="+t+"s";
function renderNotes(data,title){
 const list=items=>Array.isArray(items)?items.map(x=>"<li>"+esc(typeof x==="string"?x:x?.title?x.title+": "+(x.explanation||""):JSON.stringify(x))+"</li>").join(""):"";
 return '<div class="study-notes coding-session-notes"><div class="study-note-head"><span>SKILLIFIED · REVISION NOTES</span><button class="btn btn-outline btn-sm guided-pdf" type="button">Create session PDF</button></div><h3>'+esc(data.title||title+" — Revision Notes")+'</h3><h4>Learning objectives</h4><ul>'+list(data.learningObjectives)+'</ul><h4>Key concepts</h4><ul>'+list(data.keyConcepts)+'</ul><h4>Worked example</h4><p>'+esc(data.workedExample||"")+'</p><h4>Step-by-step guide</h4><ol>'+list(data.stepByStep)+'</ol><h4>Common mistakes</h4><ul>'+list(data.commonMistakes)+'</ul><h4>Practice task</h4><p>'+esc(data.practiceTask||"")+'</p><h4>Quick recap</h4><ul>'+list(data.recap)+'</ul></div>';
}
function quizMarkup(data,title,total){
 const qs=Array.isArray(data?.questions)?data.questions:[];
 if(!qs.length)return '<p class="error-text">No questions were returned. Please try again.</p>';
 return '<form class="study-notes guided-quiz"><h3>'+esc(data.title||title)+'</h3><p class="muted small">'+total+' questions · Pass mark 70% · Choose one answer for each question.</p>'+
 qs.map((q,i)=>'<div class="quiz-generated-question"><b>'+(i+1)+'. '+esc(q.question)+'</b>'+q.options.map((o,j)=>'<label class="quiz-option"><input type="radio" name="q-'+i+'" value="'+j+'" required>'+esc(o)+'</label>').join("")+'</div>').join("")+
 '<button class="btn btn-primary mt" type="submit">Submit test</button><div class="guided-result"></div></form>';
}
export function guidedCoursePage(skill,profile={}){
 const course=COURSES[skill.id];if(!course)return '<div class="engine-page"><h1>Course coming soon</h1></div>';
 const sessions=course.sessions.slice(0,3);
 const passed=new Set((profile.guidedCoursePassedSessions?.[skill.id]||[]).filter(x=>["0","1","2"].includes(String(x))));
 const studyLanguage=profile.language==="Other"?(profile.otherLanguage||"Other"):(profile.language||"English");const savedNotes=profile.guidedCourseNotes?.[skill.id]||{};
 const count=passed.size,active=sessions.findIndex((_,i)=>!passed.has(String(i)));
 const cards=sessions.map(([name,start],i)=>{
  const unlocked=i===0||passed.has(String(i-1)),done=passed.has(String(i));
  return (i===0?'<div class="course-module-heading"><span>MODULE '+(Math.floor(i/3)+1)+' · '+["Foundations","Core skills","Practical application"][Math.floor(i/3)]+'</span></div>':"")+'<article id="guided-'+skill.id+'-'+i+'" class="module-card coding-session-card guided-card '+(unlocked?"":"coding-session-locked")+'" data-guided-card="'+i+'" data-session-locked="'+(!unlocked)+'"><div class="module-number">'+String(i+1).padStart(2,"0")+'</div><div class="module-main"><div class="coding-session-top"><div><h3>'+esc(name)+'</h3><p class="coding-session-summary">Session '+(i+1)+'</p></div><span class="pill '+(done?"":"pending")+' coding-session-status">'+(done?"Completed":unlocked?"Not completed":"Locked")+'</span></div>'+
  '<div class="coding-session-content" '+(unlocked?"":"hidden")+'><div class="coding-video-wrap"><iframe loading="eager" src="'+"about:blank"+'" data-video-src="" data-video-id="" data-lesson-id="'+skill.id+'-'+i+'" title="'+esc(name)+'" allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'+
  '<div class="coding-video-meta"><span>No approved video selected yet.</span><a href="#" target="_blank" rel="noopener noreferrer" hidden>Open this lesson on YouTube ↗</a></div><div class="module-actions"><button class="btn btn-outline btn-sm guided-notes-button" data-session="'+i+'">'+(savedNotes[String(i)]?"Refresh revision notes":"Create revision notes")+'</button><button class="btn btn-outline btn-sm guided-quiz-button" data-session="'+i+'">Practice test</button></div><div class="generated-material guided-notes-target">'+(savedNotes[String(i)]?renderNotes(savedNotes[String(i)],name):"")+'</div><div class="generated-material guided-quiz-target"></div></div>'+
  (unlocked?"":'<div class="coding-lock-overlay"><div class="coding-lock-icon">🔒</div><b>Session locked</b><span>Pass the previous session test to unlock this lesson.</span></div>')+'</div></article>';
 }).join("");
 const allDone=count===sessions.length;
 return '<div class="engine-page coding-course-page guided-course" data-skill="'+skill.id+'"><div class="engine-heading course-heading"><a class="text-link" href="#learning">← My learning</a><span class="eyebrow">Guided course · '+esc(studyLanguage)+' video options</span><h1>'+esc(skill.name)+'</h1><p>'+esc(skill.desc)+' Watch the selected lesson, pass its practice test and unlock the next session.</p><div class="coding-course-summary"><div><b class="coding-progress-count">'+count+' / '+sessions.length+'</b><span>Sessions completed</span></div><div class="coding-progress-track"><span class="coding-progress-fill" style="width:'+Math.round(count/sessions.length*100)+'%"></span></div><span class="coding-final-status">'+(allDone?"Final assessment unlocked":"Final assessment locked")+'</span></div></div>'+
 '<div class="coding-course-notice"><b>Your study language: <span class="current-study-language">'+esc(studyLanguage)+'</span></b><label class="field-hint" for="guided-video-language">Change lesson video language</label><select id="guided-video-language" data-course-language>'+VIDEO_LANGUAGES.map(x=>'<option value="'+esc(x)+'" '+(studyLanguage===x?'selected':'')+'>'+esc(x)+'</option>').join("")+'</select><span>Curated course resources are selected for each language. External course links open in a new tab.</span></div>'+
 '<nav class="coding-session-jump" aria-label="Course session progress"><span>Course sessions</span>'+sessions.map((s,i)=>i===0||passed.has(String(i-1))?'<a href="#guided-'+skill.id+'-'+i+'" data-guided-jump="'+i+'">'+(i+1)+'</a>':'<span class="coding-session-jump-locked">'+(i+1)+' 🔒</span>').join("")+'</nav>'+
 '<section class="module-list"><h2>Course sessions</h2>'+cards+'</section><section class="panel coding-final-panel"><div><span class="eyebrow">Course completion</span><h2>Final assessment</h2><p>Pass all three lesson tests in this module to unlock the final assessment.</p></div><button class="btn btn-primary guided-final-button" '+(allDone?"":"disabled")+'>Start final assessment</button><div id="guided-final-result"></div></section></div>';
}
export function bindGuidedCourse({user,skill,profile={},saveProfile,saveAttempt,toast}){
 const root=document.querySelector(".guided-course");if(!root)return;
 const course=COURSES[skill.id];const sessions=course.sessions.slice(0,3);let learner={...profile},passed=new Set((learner.guidedCoursePassedSessions?.[skill.id]||[]).filter(x=>["0","1","2"].includes(String(x))));
 const persist=async data=>{await saveProfile(data);learner={...learner,...data};};
 const request=async(action,topic)=>{
  const token=await user.getIdToken();
  const res=await fetch("/api/learning",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({action,skill:skill.name,topic,language,level:learner.qualification||"Beginner",qualification:learner.qualification||"",standard:learner.standard||"",currentStatus:learner.currentStatus||"",englishLevel:learner.englishLevel||"",goal:learner.goal||""})});
  const json=await res.json();if(!res.ok)throw new Error(json.error||"Could not create the test.");return json.result;
 };
 let language=learner.language==="Other"?(learner.otherLanguage||"Other"):(learner.language||"English");
 const loadLessonVideo=async(index,{force=false}={})=>{
  const card=root.querySelector('[data-guided-card="'+index+'"]');if(!card||card.dataset.sessionLocked==="true")return false;
  const frame=card.querySelector("iframe[data-video-src]"),meta=card.querySelector(".coding-video-meta span");
  if(!frame||(!force&&frame.dataset.videoLoaded==="true"))return Boolean(frame?.dataset.videoLoaded==="true");
  frame.dataset.videoLoading="true";
  if(meta)meta.textContent="Checking approved "+language+" lesson…";
  try{
   const approved=await getApprovedCourseVideo(skill.id,String(index),language);
   if(!approved)throw new Error("No curated "+language+" resource is available for this lesson yet.");
   const link=card.querySelector(".coding-video-meta a");
   if(approved.externalUrl){
    frame.removeAttribute("src");frame.hidden=true;frame.dataset.videoLoaded="external";
    if(meta)meta.textContent=approved.title+(approved.channel?" · "+approved.channel:"")+(approved.note?" — "+approved.note:"");
    if(link){link.href=approved.externalUrl;link.hidden=false;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open curated "+language+" course ↗";}
   } else {
    frame.hidden=false;
    const embedUrl="https://www.youtube.com/embed/"+approved.videoId+"?start="+(approved.startSeconds||0)+"&rel=0&playsinline=1&enablejsapi=1&origin="+encodeURIComponent(window.location.origin);
    frame.dataset.videoSrc=embedUrl;frame.dataset.videoId=approved.videoId;frame.referrerPolicy="strict-origin-when-cross-origin";frame.src=embedUrl;frame.dataset.videoLoaded="true";
    if(meta)meta.textContent=approved.title+(approved.channel?" · "+approved.channel:"");
    if(link){link.href="https://www.youtube.com/watch?v="+approved.videoId+"&t="+(approved.startSeconds||0)+"s";link.hidden=false;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open this lesson on YouTube ↗";}
   }
   return true;
  }catch(error){
   frame.removeAttribute("src");frame.hidden=false;frame.dataset.videoLoaded="false";
   const link=card.querySelector(".coding-video-meta a");if(link)link.hidden=true;
   if(meta)meta.textContent=error.message;
   return false;
  }finally{frame.dataset.videoLoading="false";}
 };
 const progress=()=>{const n=passed.size;root.querySelector(".coding-progress-count").textContent=n+" / "+sessions.length;root.querySelector(".coding-progress-fill").style.width=(n/sessions.length*100)+"%";root.querySelector(".coding-final-status").textContent=n===sessions.length?"Final assessment unlocked":"Final assessment locked";if(n===sessions.length)root.querySelector(".guided-final-button").disabled=false;};
 const activate=i=>{
  const card=root.querySelector('[data-guided-card="'+i+'"]');if(!card||card.dataset.sessionLocked==="true")return;
  root.querySelectorAll(".guided-card iframe[data-video-src]").forEach(frame=>{if(frame.closest(".guided-card")!==card){try{frame.contentWindow?.postMessage(JSON.stringify({event:"command",func:"pauseVideo",args:[]}),"https://www.youtube.com");}catch(error){}}});
  const frame=card.querySelector('iframe[data-video-src]');if(frame){loadLessonVideo(i).then(()=>{if(frame.dataset.videoLoaded==="true")frame.src=frame.dataset.videoSrc+(frame.dataset.videoSrc.includes("?")?"&":"?")+"autoplay=1&mute=1";});}
 };
 const bindJumps=()=>root.querySelectorAll("[data-guided-jump]").forEach(a=>{if(a.dataset.bound)return;a.dataset.bound="1";a.addEventListener("click",()=>activate(Number(a.dataset.guidedJump)));});
 const bindTest=(form,questions,index,final)=>{
  if(!form)return;form.addEventListener("submit",async e=>{
   e.preventDefault();const btn=form.querySelector('button[type="submit"]');if(btn.disabled)return;btn.disabled=true;
   const values=new FormData(form),correct=questions.filter((q,i)=>Number(values.get("q-"+i))===Number(q.correctIndex)).length,score=Math.round(correct/questions.length*100),ok=score>=70;
   questions.forEach((q,i)=>{const selected=Number(values.get("q-"+i));form.querySelectorAll(".quiz-generated-question")[i]?.querySelectorAll(".quiz-option").forEach((opt,j)=>{opt.classList.toggle("is-correct",j===Number(q.correctIndex));opt.classList.toggle("is-wrong",j===selected&&selected!==Number(q.correctIndex));});});
   form.querySelector(".guided-result").innerHTML='<div class="quiz-feedback-summary"><b>'+(ok?"Passed":"Try again")+' · '+score+'%</b></div>';
   try{
    await saveAttempt?.({name:skill.name+(final?" · Final assessment":" · Session "+(index+1)),skillId:skill.id,score,date:new Date().toLocaleDateString()});
    if(!final&&ok&&!passed.has(String(index))){
     passed.add(String(index));await persist({guidedCoursePassedSessions:{...(learner.guidedCoursePassedSessions||{}),[skill.id]:Array.from(passed)}});
     const current=root.querySelector('[data-guided-card="'+index+'"]');current.querySelector(".coding-session-status").textContent="Completed";
     const next=root.querySelector('[data-guided-card="'+(index+1)+'"]');
     if(next){next.dataset.sessionLocked="false";next.classList.remove("coding-session-locked");next.querySelector(".coding-session-content").hidden=false;next.querySelector(".coding-session-status").textContent="Not completed";next.querySelector(".coding-lock-overlay")?.remove();
      const locked=Array.from(root.querySelector(".coding-session-jump").children).find(x=>x.classList.contains("coding-session-jump-locked")&&x.textContent.trim().startsWith(String(index+2)));
      if(locked){const a=document.createElement("a");a.href="#guided-"+skill.id+"-"+(index+1);a.dataset.guidedJump=String(index+1);a.textContent=String(index+2);locked.replaceWith(a);bindJumps();}
      requestAnimationFrame(()=>{activate(index+1);next.scrollIntoView({behavior:"smooth",block:"start"});});
     }
     progress();toast("Session passed. The next session is now unlocked.");
    }else if(!ok)toast("You need 70% to pass. You can retry the test.");
    if(final&&ok){await awardCertificate({skillId:skill.id,skillName:skill.name,learnerName:learner.name||user.displayName||user.email?.split("@")[0]||"Learner",score,certificates:learner.earnedCertificates||[],saveProfile:persist,toast});}
   }catch(err){toast("Score shown, but progress could not sync: "+err.message);}
   finally{btn.disabled=false;btn.textContent="Submit test again";}
  });
 };
 bindJumps();
 const languageSelect=root.querySelector("[data-course-language]");
 languageSelect?.addEventListener("change",async()=>{
  const selected=languageSelect.value;
  try{
   await persist({language:selected});
   language=selected==="Other"?(learner.otherLanguage||"Other"):selected;
   const label=root.querySelector(".current-study-language");if(label)label.textContent=language;
   languageSelect.disabled=true;
   let updated=0,kept=0;
   for(let i=0;i<sessions.length;i++){
    const card=root.querySelector('[data-guided-card="'+i+'"]');
    if(card&&card.dataset.sessionLocked!=="true"){
     if(await loadLessonVideo(i,{force:true}))updated++;else kept++;
    }
   }
   if(kept===0)toast("Course resources updated for "+language+".");
   else if(updated>0)toast(updated+" resource(s) updated. "+kept+" lesson(s) are unavailable in this language.");
   else toast("No curated resources are available for "+language+". Check the message under each lesson.");
  }catch(error){toast("Could not save language preference: "+error.message);}
  finally{languageSelect.disabled=false;}
 });
 if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){const index=Number(entry.target.dataset.guidedCard);loadLessonVideo(index);observer.unobserve(entry.target);}
  }),{rootMargin:"250px"});
  root.querySelectorAll(".guided-card").forEach(card=>observer.observe(card));
 }
 loadLessonVideo(0);
 root.querySelectorAll(".guided-notes-button").forEach(btn=>btn.addEventListener("click",async()=>{
  const i=Number(btn.dataset.session),card=btn.closest(".guided-card"),target=card.querySelector(".guided-notes-target");btn.disabled=true;btn.textContent="Creating notes…";
  try{const data=await request("lesson",sessions[i][0]);const all={...(learner.guidedCourseNotes||{})},bySkill={...(all[skill.id]||{}),[String(i)]:data};all[skill.id]=bySkill;await persist({guidedCourseNotes:all});target.innerHTML=renderNotes(data,sessions[i][0]);btn.textContent="Refresh revision notes";}
  catch(err){target.innerHTML='<p class="error-text">'+esc(err.message)+'</p>';btn.textContent="Try again";}
  finally{btn.disabled=false;}
 }));
 root.addEventListener("click",event=>{
  const pdf=event.target.closest(".guided-pdf");if(!pdf)return;
  const notes=pdf.closest(".coding-session-notes"),PDF=window.jspdf?.jsPDF;if(!notes||!PDF){toast("PDF generator is unavailable. Refresh and try again.");return;}
  try{const doc=new PDF({orientation:"portrait",unit:"mm",format:"a4"}),margin=17,width=doc.internal.pageSize.getWidth()-34,height=doc.internal.pageSize.getHeight();let y=20;
   const add=(value,size=10,bold=false)=>{const t=String(value||"").replace(/[^\x20-\x7E]/g," ").replace(/\s+/g," ").trim();if(!t)return;doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(size);const lines=doc.splitTextToSize(t,width);if(y+lines.length*5>height-18){doc.addPage();y=20;}doc.text(lines,margin,y);y+=lines.length*5+3;};
   add("SKILLIFIED | REVISION NOTES",10,true);add(notes.querySelector("h3")?.textContent||"Course revision notes",17,true);
   notes.querySelectorAll("h4,p,li").forEach(el=>add(el.textContent,el.tagName==="H4"?12:10,el.tagName==="H4"));
   doc.save("Skillified_"+skill.id+"_session_revision_notes.pdf");toast("Session PDF downloaded.");
  }catch(err){toast("Could not create PDF: "+err.message);}
 });
 root.querySelectorAll(".guided-quiz-button").forEach(btn=>btn.addEventListener("click",async()=>{
  const i=Number(btn.dataset.session),target=btn.closest(".guided-card").querySelector(".guided-quiz-target");btn.disabled=true;btn.textContent="Preparing test…";
  try{const data=await request("quiz",sessions[i][0]);target.innerHTML=quizMarkup(data,sessions[i][0]+" practice test",8);bindTest(target.querySelector(".guided-quiz"),data.questions,i,false);}
  catch(err){target.innerHTML='<p class="error-text">'+esc(err.message)+'</p>';}
  finally{btn.disabled=false;btn.textContent="Practice test";}
 }));
 root.querySelector(".guided-final-button").addEventListener("click",async e=>{
  const btn=e.currentTarget;if(passed.size!==8)return;btn.disabled=true;btn.textContent="Preparing final test…";
  try{const data=await request("finalQuiz",skill.name+" complete course final assessment");const target=root.querySelector("#guided-final-result");target.innerHTML=quizMarkup(data,skill.name+" final assessment",20);bindTest(target.querySelector(".guided-quiz"),data.questions,null,true);}
  catch(err){toast(err.message||"Could not prepare the final test.");}
  finally{btn.disabled=false;btn.textContent="Start final assessment";}
 });
 progress();
}
