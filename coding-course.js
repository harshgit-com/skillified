import { awardCertificate } from "./certificate.js";
import { getApprovedCourseVideo } from "./firebase.js";
const VIDEO_ID = "K5KVEU3aaeQ";
const VIDEO_LANGUAGES=["English","Hinglish","Hindi","Marathi","Gujarati","Tamil","Telugu","Bengali"];
const VIDEO_TITLE = "Python Full Course for Beginners";
const VIDEO_CHANNEL = "Programming with Mosh";
const PASS_MARK = 70;
export const PYTHON_SESSIONS = [
 {id:"py-01",title:"Python basics and setup",summary:"Understand Python, set up your editor and run your first program.",start:0,topics:"Python overview, installing Python, interpreter, code editor and first Python program"},
 {id:"py-02",title:"Variables and strings",summary:"Store information, name variables clearly and work with text.",start:1904,topics:"Variables, naming rules, strings, escape sequences, formatted strings and string methods"},
 {id:"py-03",title:"Numbers and type conversion",summary:"Work with numeric values, calculations and converting data types.",start:3243,topics:"Numbers, arithmetic, numeric expressions and type conversion"},
 {id:"py-04",title:"Comparisons and conditional logic",summary:"Make decisions using comparisons, if statements and logical operators.",start:4003,topics:"Comparison operators, if and else, ternary operator, logical operators and short-circuit evaluation"},
 {id:"py-05",title:"For loops and iterables",summary:"Repeat tasks with for loops and understand iterable values.",start:5058,topics:"For loops, for-else, nested loops and iterables"},
 {id:"py-06",title:"While loops and repetition",summary:"Use while loops safely and avoid accidental infinite loops.",start:5794,topics:"While loops, loop conditions, infinite loops and exercises"},
 {id:"py-07",title:"Functions and reusable code",summary:"Create functions to organise code into reusable blocks.",start:6313,topics:"Defining functions, calling functions, return values and reusable code"},
 {id:"py-08",title:"Function arguments and parameters",summary:"Pass information into functions and use different argument styles.",start:6457,topics:"Arguments, parameters, types of functions, keyword arguments, default arguments and *args"}
];
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const watchURL = start => "https://www.youtube.com/watch?v="+VIDEO_ID+"&t="+start+"s";
const embedURL = start => "https://www.youtube.com/embed/"+VIDEO_ID+"?start="+start+"&rel=0&enablejsapi=1";
const listHTML = items => Array.isArray(items)?items.map(item=>"<li>"+esc(typeof item==="string"?item:item&&item.title?item.title+": "+(item.explanation||""):JSON.stringify(item))+"</li>").join(""):"";
function renderNotes(data,s){
 if(!data||typeof data!=="object")return "";
 return '<div class="study-notes coding-session-notes"><div class="study-note-head"><span>SKILLIFIED · SESSION '+s.id.slice(-2)+' REVISION NOTES</span><button class="btn btn-outline btn-sm" type="button" data-pdf-session="'+s.id+'">Create session PDF</button></div>'+
 '<p class="coding-note-meta">'+esc(s.title)+' · Video: '+VIDEO_CHANNEL+'</p><h2>'+esc(data.title||s.title+" — Revision Notes")+'</h2>'+
 '<p class="coding-source-note">Original AI-generated revision material aligned to this session topic. It is not a transcript or a word-for-word summary of the video.</p>'+
 '<h4>Learning objectives</h4><ul>'+listHTML(data.learningObjectives)+'</ul><h4>Key concepts</h4><ul>'+listHTML(data.keyConcepts)+'</ul>'+
 '<h4>Worked example</h4><p>'+esc(data.workedExample||"")+'</p><h4>Step-by-step guide</h4><ol>'+listHTML(data.stepByStep)+'</ol>'+
 '<h4>Common mistakes</h4><ul>'+listHTML(data.commonMistakes)+'</ul><h4>Practice task</h4><p>'+esc(data.practiceTask||"")+'</p><h4>Quick recap</h4><ul>'+listHTML(data.recap)+'</ul></div>';
}
function renderQuiz(data,s,isFinal){
 const qs=Array.isArray(data&&data.questions)?data.questions:[];
 if(!qs.length)return '<p class="error-text">No questions were returned. Please try again.</p>';
 const questionHTML=qs.map((q,i)=>'<div class="quiz-generated-question"><b>'+(i+1)+'. '+esc(q.question)+'</b>'+
 (Array.isArray(q.options)?q.options.map((o,j)=>'<label class="quiz-option"><input type="radio" name="q-'+i+'" value="'+j+'" required>'+esc(o)+'</label>').join(""):"")+'</div>').join("");
 return '<form class="study-notes coding-quiz-form"><h3>'+esc(data.title||(isFinal?"Python final assessment":s.title+" practice test"))+'</h3>'+
 '<p class="muted small">'+(isFinal?"20 questions":"8 questions")+' · Pass mark 70% · Choose one answer for each question.</p>'+questionHTML+
 '<button class="btn btn-primary mt" type="submit">Submit '+(isFinal?"final assessment":"practice test")+'</button><div class="coding-quiz-result"></div></form>';
}
export function codingCoursePage(skill,profile={}){
 const completed=new Set(profile.codingCoursePassedSessionsV2||[]),notes=profile.codingCourseNotes||{};
 const count=PYTHON_SESSIONS.filter(s=>completed.has(s.id)).length;
 const firstIncomplete=PYTHON_SESSIONS.findIndex(s=>!completed.has(s.id));
 const activeSessionIndex=firstIncomplete<0?0:firstIncomplete;
 const cards=PYTHON_SESSIONS.map((s,i)=>{
  const done=completed.has(s.id),unlocked=i===0||completed.has(PYTHON_SESSIONS[i-1].id);
  return (i===0||i===3||i===6?'<div class="course-module-heading"><span>MODULE '+(Math.floor(i/3)+1)+' · '+["Foundations","Core skills","Practical application"][Math.floor(i/3)]+'</span></div>':"")+'<article id="session-'+s.id+'" class="module-card coding-session-card '+(unlocked?"":"coding-session-locked")+'" data-session-card="'+s.id+'" data-session-locked="'+(!unlocked)+'"><div class="module-number">'+String(i+1).padStart(2,"0")+'</div><div class="module-main">'+
  '<div class="coding-session-top"><div><h3>'+esc(s.title)+'</h3><p class="coding-session-summary">'+esc(s.summary)+'</p></div><span class="pill '+(done?"":"pending")+' coding-session-status">'+(done?"Completed":unlocked?"Not completed":"Locked")+'</span></div>'+
  '<div class="coding-session-content" '+(unlocked?"":"hidden")+'>'+
  '<div class="coding-video-wrap"><div class="video-empty-state">Approved lesson video will appear here once added by Skillified.</div><iframe hidden loading="eager" src="'+"about:blank"+'" data-video-src="" data-lesson-id="'+s.id+'" title="'+esc(s.title)+'" allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'+
  '<div class="coding-video-meta"><span>No approved video selected yet.</span><a href="#" target="_blank" rel="noopener noreferrer" hidden>Open this lesson on YouTube ↗</a></div>'+
  '<div class="module-actions"><button class="btn btn-outline btn-sm coding-generate-notes" data-session="'+s.id+'">'+(notes[s.id]?"Refresh revision notes":"Create revision notes")+'</button><button class="btn btn-outline btn-sm coding-generate-quiz" data-session="'+s.id+'">Practice test</button></div>'+
  '<div class="generated-material coding-session-material" data-material="'+s.id+'">'+(notes[s.id]?renderNotes(notes[s.id],s):"")+'</div><div class="generated-material coding-session-quiz" data-quiz="'+s.id+'"></div></div>'+
  (unlocked?"":'<div class="coding-lock-overlay"><div class="coding-lock-icon">🔒</div><b>Session locked</b><span>Pass the previous session test to unlock this lesson.</span></div>')+'</div></article>';
 }).join("");
 const locked=count!==8;
 return '<div class="engine-page coding-course-page"><div class="engine-heading course-heading"><a class="text-link" href="#learning">← My learning</a><span class="eyebrow">Pilot course · personalised video lessons</span><h1>Python for Beginners</h1>'+
 '<p>Learn the foundations in three modules containing eight lessons. Watch the selected lesson, create revision notes, pass its practice test and track your progress.</p>'+
 '<div class="coding-course-summary"><div><b class="coding-progress-count">'+count+' / 8</b><span>Sessions completed</span></div><div class="coding-progress-track"><span class="coding-progress-fill" style="width:'+Math.round(count/8*100)+'%"></span></div><span class="coding-final-status">'+(locked?"Final assessment locked":"Final assessment unlocked")+'</span></div></div>'+
 '<div class="coding-course-notice"><b>Your study language: <span class="current-study-language">'+esc(profile.language==="Other"?(profile.otherLanguage||"Other"):(profile.language||"English"))+'</span></b><label class="field-hint" for="python-video-language">Change lesson video language</label><select id="python-video-language" data-course-language>'+VIDEO_LANGUAGES.map(x=>'<option value="'+esc(x)+'" '+((profile.language||"English")===x?'selected':'')+'>'+esc(x)+'</option>').join("")+'</select><span>Only centrally approved videos are shown. If a language is unavailable, the lesson stays unavailable rather than showing a different language.</span></div>'+
 '<nav class="coding-session-jump" aria-label="Course session progress"><span>Course sessions</span>'+PYTHON_SESSIONS.map((s,i)=>i===0||completed.has(PYTHON_SESSIONS[i-1].id)?'<a href="#session-'+s.id+'" aria-label="Go to session '+(i+1)+'">'+(i+1)+'</a>':'<span class="coding-session-jump-locked" aria-disabled="true" title="Pass the previous session to unlock">'+(i+1)+' 🔒</span>').join("")+'</nav><section class="module-list"><h2>Course sessions</h2>'+cards+'</section>'+
 '<section class="panel coding-final-panel" id="coding-final-panel"><div><span class="eyebrow">Course completion</span><h2>Python final assessment</h2><p>Complete and pass all eight lesson tests across three modules to unlock the 20-question final assessment.</p></div>'+
 '<button class="btn btn-primary coding-final-button" '+(locked?"disabled":"")+'>Start final assessment</button><div id="coding-final-quiz">'+(profile.codingCourseFinalScore!=null?'<p class="coding-final-score">Previous final score: '+Number(profile.codingCourseFinalScore)+'%</p>':"")+'</div></section>'+
 '<aside class="coding-course-footnote">The video is hosted by its original creator on YouTube. Skillified provides the learning sequence, original revision material and practice assessments.</aside></div>';
}
export function bindCodingCourse({user,profile={},saveProfile,saveAttempt,toast}){
 if(!document.querySelector(".coding-course-page"))return;
 let learnerProfile={...profile};
 const completed=new Set(learnerProfile.codingCoursePassedSessionsV2||[]);
 const sessions=new Map(PYTHON_SESSIONS.map(s=>[s.id,s]));
 const persist=async data=>{await saveProfile(data);learnerProfile={...learnerProfile,...data};};
 const apiRequest=async(action,topic)=>{
  const token=await user.getIdToken();
  const response=await fetch("/api/learning",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({
   action,skill:"Coding / Programming",topic,language:learnerProfile.language==="Other"?(learnerProfile.otherLanguage||"English"):(learnerProfile.language||"English"),
   level:learnerProfile.qualification||"Beginner",qualification:learnerProfile.qualification||"",standard:learnerProfile.standard||"",
   currentStatus:learnerProfile.currentStatus||"",englishLevel:learnerProfile.englishLevel||"",goal:learnerProfile.goal||""
  })});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not create learning material.");return data.result;
 };
 let language=learnerProfile.language==="Other"?(learnerProfile.otherLanguage||"Other"):(learnerProfile.language||"English");
 const loadPythonVideo=async(sessionId,{force=false}={})=>{
  const card=document.querySelector('[data-session-card="'+sessionId+'"]');if(!card||card.dataset.sessionLocked==="true")return false;
  const frame=card.querySelector("iframe[data-video-src]"),meta=card.querySelector(".coding-video-meta span");
  if(!frame||(!force&&frame.dataset.videoLoaded==="true"))return Boolean(frame?.dataset.videoLoaded==="true");
  frame.dataset.videoLoading="true";if(meta)meta.textContent="Checking approved "+language+" lesson…";
  try{
   const approved=await getApprovedCourseVideo("coding",sessionId,language);
   if(!approved)throw new Error("No approved "+language+" video is available for this lesson yet.");
   const embedUrl="https://www.youtube.com/embed/"+approved.videoId+"?rel=0";
   frame.dataset.videoSrc=embedUrl;frame.hidden=false;const empty=frame.parentElement.querySelector(".video-empty-state");if(empty)empty.hidden=true;frame.src=embedUrl;frame.dataset.videoLoaded="true";
   if(meta)meta.textContent=approved.title+(approved.channel?" · "+approved.channel:"");
   const link=card.querySelector(".coding-video-meta a");if(link){link.href="https://www.youtube.com/watch?v="+approved.videoId;link.hidden=false;link.textContent="Open this lesson on YouTube ↗";}
   return true;
  }catch(error){
   frame.removeAttribute("src");frame.hidden=true;const empty=frame.parentElement.querySelector(".video-empty-state");if(empty)empty.hidden=false;frame.dataset.videoLoaded="false";
   const link=card.querySelector(".coding-video-meta a");if(link)link.hidden=true;
   if(meta)meta.textContent=error.message;
   return false;
  }finally{frame.dataset.videoLoading="false";}
 };
 const activateSession=(sessionId)=>{
  const card=document.querySelector('[data-session-card="'+sessionId+'"]');
  if(!card||card.dataset.sessionLocked==="true")return;
  document.querySelectorAll(".coding-session-card iframe[data-video-src]").forEach(frame=>{
   if(frame.closest(".coding-session-card")!==card){
    try{frame.contentWindow?.postMessage(JSON.stringify({event:"command",func:"pauseVideo",args:[]}),"https://www.youtube.com");}catch(error){}
   }
  });
  const frame=card.querySelector("iframe[data-video-src]");
  if(frame){
   loadPythonVideo(sessionId).then(()=>{if(frame.dataset.videoLoaded==="true")frame.src=frame.dataset.videoSrc+(frame.dataset.videoSrc.includes("?")?"&":"?")+"autoplay=1&mute=1";});
  }
 };
 const bindSessionLinks=()=>document.querySelectorAll(".coding-session-jump a").forEach(link=>{if(link.dataset.videoBound==="true")return;link.dataset.videoBound="true";link.addEventListener("click",()=>{
  const sessionId=link.getAttribute("href")?.slice("#session-".length);
  if(sessionId)activateSession(sessionId);
 });});
 const unlockNextSession=passedId=>{
  const index=PYTHON_SESSIONS.findIndex(s=>s.id===passedId),next=PYTHON_SESSIONS[index+1];
  if(!next)return;
  const card=document.querySelector('[data-session-card="'+next.id+'"]');
  if(card&&card.dataset.sessionLocked==="true"){
   card.dataset.sessionLocked="false";card.classList.remove("coding-session-locked");
   const content=card.querySelector(".coding-session-content");if(content)content.hidden=false;
   card.querySelector(".coding-session-status")?.replaceChildren(document.createTextNode("Not completed"));
   const overlay=card.querySelector(".coding-lock-overlay");overlay?.remove();
   const nav=document.querySelector(".coding-session-jump");
   const oldLink=Array.from(nav?.children||[]).find(el=>el.classList.contains("coding-session-jump-locked")&&el.textContent.trim().startsWith(String(index+2)));
   if(oldLink){const link=document.createElement("a");link.href="#session-"+next.id;link.setAttribute("aria-label","Go to session "+(index+2));link.textContent=String(index+2);oldLink.replaceWith(link);bindSessionLinks();}
  }
  activateSession(next.id);
 };
 bindSessionLinks();
 const languageSelect=document.querySelector("[data-course-language]");
 languageSelect?.addEventListener("change",async()=>{
  const selected=languageSelect.value;
  languageSelect.disabled=true;
  try{
   await persist({language:selected});
   language=selected==="Other"?(learnerProfile.otherLanguage||"Other"):selected;
   const label=document.querySelector(".current-study-language");if(label)label.textContent=language;
   for(const session of PYTHON_SESSIONS){
    const card=document.querySelector('[data-session-card="'+session.id+'"]');
    if(card&&card.dataset.sessionLocked!=="true")await loadPythonVideo(session.id,{force:true});
   }
   toast("Lesson videos updated for "+language+".");
  }catch(error){toast("Could not save language preference: "+error.message);}
  finally{languageSelect.disabled=false;}
 });
 if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){loadPythonVideo(entry.target.dataset.sessionCard);observer.unobserve(entry.target);}
  }),{rootMargin:"250px"});
  document.querySelectorAll(".coding-session-card").forEach(card=>observer.observe(card));
 }
 const firstUnlocked=PYTHON_SESSIONS.find(s=>!completed.has(s.id))||PYTHON_SESSIONS[0];
 if(firstUnlocked)loadPythonVideo(firstUnlocked.id);
 const updateProgress=()=>{
  const count=completed.size,el=document.querySelector(".coding-progress-count"),fill=document.querySelector(".coding-progress-fill"),status=document.querySelector(".coding-final-status"),button=document.querySelector(".coding-final-button");
  if(el)el.textContent=count+" / 8";if(fill)fill.style.width=Math.round(count/8*100)+"%";
  if(status)status.textContent=count===8?"Final assessment unlocked":"Final assessment locked";if(button&&count===8)button.disabled=false;
 };
 const recordAttempt=async(name,score)=>{if(saveAttempt)await saveAttempt({name,skillId:"coding",score,date:new Date().toLocaleDateString()});};
 const bindQuiz=(form,questions,session,isFinal)=>{
  if(!form)return;
  form.addEventListener("submit",async event=>{
   event.preventDefault();const button=form.querySelector('button[type="submit"]');if(button.disabled)return;button.disabled=true;
   const values=new FormData(form),correct=questions.filter((q,i)=>Number(values.get("q-"+i))===Number(q.correctIndex)).length;
   const score=Math.round(correct/questions.length*100),passed=score>=PASS_MARK,result=form.querySelector(".coding-quiz-result");
   questions.forEach((q,i)=>{const question=form.querySelectorAll(".quiz-generated-question")[i],selected=Number(values.get("q-"+i));question?.querySelectorAll(".quiz-option").forEach((option,j)=>{option.classList.toggle("is-correct",j===Number(q.correctIndex));option.classList.toggle("is-wrong",j===selected&&selected!==Number(q.correctIndex));});});
   result.innerHTML='<div class="quiz-feedback-summary"><b>'+(passed?"Passed":"Try again")+' · '+score+'%</b></div>';
   try{
    if(isFinal){
     await persist({codingCourseFinalScore:score,codingCourseFinalPassed:passed});
     const status=document.querySelector(".coding-final-status");if(status)status.textContent=passed?"Final assessment passed":"Final assessment available to retake";
     const scoreEl=document.querySelector(".coding-final-score");
     if(scoreEl)scoreEl.textContent="Latest final score: "+score+"%";
     else document.getElementById("coding-final-quiz")?.insertAdjacentHTML("beforeend",'<p class="coding-final-score">Latest final score: '+score+'%</p>');
     await recordAttempt("Python course · Final assessment",score);
     if(passed){await awardCertificate({skillId:"coding",skillName:"Python for Beginners",learnerName:learnerProfile.name||user.displayName||user.email?.split("@")[0]||"Learner",score,certificates:learnerProfile.earnedCertificates||[],saveProfile:persist,toast});}
    }else{
     await recordAttempt(session.title+" · Practice test",score);
     if(passed&&!completed.has(session.id)){
      completed.add(session.id);await persist({codingCoursePassedSessionsV2:Array.from(completed)});
      const badge=document.querySelector('[data-session-card="'+session.id+'"] .coding-session-status');
      if(badge){badge.textContent="Completed";badge.classList.remove("pending");}
      updateProgress();unlockNextSession(session.id);toast("Session passed. The next session is now unlocked.");
     }else if(!passed)toast("You need 70% to complete this session. You can retry the test.");
    }
   }catch(error){toast("Score shown, but progress could not sync: "+error.message);}
   finally{button.disabled=false;button.textContent="Submit "+(isFinal?"final assessment":"practice test")+" again";}
  });
 };
 document.querySelectorAll(".coding-generate-notes").forEach(button=>button.addEventListener("click",async()=>{
  const s=sessions.get(button.dataset.session),card=button.closest(".coding-session-card"),target=card?.querySelector(".coding-session-material");if(!s||!target)return;
  button.disabled=true;button.textContent="Creating notes…";
  try{const data=await apiRequest("lesson",s.topics),all={...(learnerProfile.codingCourseNotes||{}),[s.id]:data};await persist({codingCourseNotes:all});target.innerHTML=renderNotes(data,s);button.textContent="Refresh revision notes";}
  catch(error){target.innerHTML='<p class="error-text">'+esc(error.message)+'</p>';button.textContent="Try again";}
  finally{button.disabled=false;}
 }));
 document.querySelectorAll(".coding-generate-quiz").forEach(button=>button.addEventListener("click",async()=>{
  const s=sessions.get(button.dataset.session),target=button.closest(".coding-session-card")?.querySelector(".coding-session-quiz");if(!s||!target)return;
  button.disabled=true;button.textContent="Preparing test…";
  try{const data=await apiRequest("quiz",s.topics);target.innerHTML=renderQuiz(data,s,false);bindQuiz(target.querySelector(".coding-quiz-form"),data.questions,s,false);}
  catch(error){target.innerHTML='<p class="error-text">'+esc(error.message)+'</p>';}
  finally{button.disabled=false;button.textContent="Practice test";}
 }));
 document.querySelector(".coding-final-button")?.addEventListener("click",async event=>{
  const button=event.currentTarget;if(completed.size!==8)return;button.disabled=true;button.textContent="Preparing final test…";
  try{const data=await apiRequest("finalQuiz","Full Python beginner course covering all eight sessions");const target=document.getElementById("coding-final-quiz");target.innerHTML=renderQuiz(data,null,true);bindQuiz(target.querySelector(".coding-quiz-form"),data.questions,null,true);}
  catch(error){toast(error.message||"Could not prepare the final assessment.");}
  finally{button.disabled=false;button.textContent="Start final assessment";}
 });
 document.querySelector(".coding-course-page")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-pdf-session]");if(!button)return;
  event.preventDefault();
  const session=sessions.get(button.dataset.pdfSession);
  const notes=learnerProfile.codingCourseNotes?.[button.dataset.pdfSession];
  const PDF=window.jspdf?.jsPDF;
  if(!session||!notes){toast("Create the revision notes first, then download the PDF.");return;}
  if(!PDF){toast("PDF generator is still loading. Refresh the page and try again.");return;}
  try{
   const doc=new PDF({orientation:"portrait",unit:"mm",format:"a4"});
   const pageWidth=doc.internal.pageSize.getWidth(),pageHeight=doc.internal.pageSize.getHeight();
   const margin=17,contentWidth=pageWidth-margin*2;
   let y=22;
   const clean=value=>String(value??"").replace(/[^\x20-\x7E]/g," ").replace(/\s+/g," ").trim();
   const addText=(value,size=10,bold=false,after=4)=>{
    const text=clean(value);if(!text)return;
    doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(size);
    const lines=doc.splitTextToSize(text,contentWidth);
    const lineHeight=size*0.48+1.5;
    if(y+lines.length*lineHeight>pageHeight-20){doc.addPage();y=20;}
    doc.text(lines,margin,y);y+=lines.length*lineHeight+after;
   };
   const addSection=(heading,items)=>{
    addText(heading,12,true,2);
    (Array.isArray(items)?items:[]).forEach((item,index)=>{
     const value=typeof item==="string"?item:item&&typeof item==="object"?(item.title?item.title+": "+(item.explanation||""):JSON.stringify(item)):String(item);
     addText((index+1)+". "+value,10,false,2);
    });
    y+=2;
   };
   doc.setProperties({title:"Skillified - "+session.title+" Revision Notes",subject:"Python course session revision notes",author:"Skillified"});
   doc.setFillColor(16,27,53);doc.rect(0,0,pageWidth,12,"F");
   doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(9);doc.text("SKILLIFIED | LEARN. DEMONSTRATE. GET VERIFIED.",margin,8);
   doc.setTextColor(25,35,55);
   addText("PYTHON FOR BEGINNERS",9,true,3);
   addText("Session "+session.id.slice(-2)+" - "+session.title,18,true,3);
   addText("Video reference: "+VIDEO_TITLE+" by "+VIDEO_CHANNEL,9,false,2);
   addText("Revision notes generated for this session topic. These notes are not a video transcript.",8,false,7);
   addSection("Learning objectives",notes.learningObjectives);
   addSection("Key concepts",notes.keyConcepts);
   addText("Worked example",12,true,2);addText(notes.workedExample,10,false,6);
   addSection("Step-by-step guide",notes.stepByStep);
   addSection("Common mistakes",notes.commonMistakes);
   addText("Practice task",12,true,2);addText(notes.practiceTask,10,false,6);
   addSection("Quick recap",notes.recap);
   const total=doc.getNumberOfPages();
   for(let page=1;page<=total;page++){
    doc.setPage(page);doc.setDrawColor(220,224,232);doc.line(margin,pageHeight-14,pageWidth-margin,pageHeight-14);
    doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(110,118,130);
    doc.text("Skillified | Python for Beginners",margin,pageHeight-8);
    doc.text("Page "+page+" of "+total,pageWidth-margin,pageHeight-8,{align:"right"});
   }
   doc.save("Skillified_Python_"+session.id.toUpperCase()+"_Revision_Notes.pdf");
   toast("Your session PDF has been downloaded.");
  }catch(error){toast("Could not create the PDF: "+error.message);}
 });
 updateProgress();
}
