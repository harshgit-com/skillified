const SKILLS = [
  {id:"digital-marketing",name:"Digital Marketing",icon:"↗",interests:["digital marketing","marketing","social media","business","content","advertising"],goals:["freelancing","job","business","portfolio"],why:"Useful for building campaigns, growing audiences and measuring results."},
  {id:"graphic-design",name:"Graphic Design",icon:"✦",interests:["graphic design","design","art","branding","visual","creative"],goals:["freelancing","job","portfolio","business"],why:"Builds visual communication skills and a portfolio of practical work."},
  {id:"excel",name:"MS Excel",icon:"▦",interests:["excel","data","office","analytics","finance","business"],goals:["job","business","improve current skills"],why:"A practical foundation for organising information, reporting and office work."},
  {id:"coding",name:"Coding / Programming",icon:"⌘",interests:["coding","programming","technology","web","software","computer"],goals:["job","freelancing","portfolio","explore"],why:"Develops logical thinking and lets you build real digital projects."},
  {id:"ai-tools",name:"AI Tools & Productivity",icon:"✧",interests:["ai","artificial intelligence","productivity","automation","technology"],goals:["job","freelancing","business","improve current skills"],why:"Helps you use AI responsibly to research, create and streamline tasks."},
  {id:"video-editing",name:"Video Editing",icon:"▶",interests:["video editing","editing","film","content","youtube","media","creative"],goals:["freelancing","job","portfolio","business"],why:"Turns raw footage into finished content and demonstrable creative work."}
];

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const field = (label,name,options,required=true,value="") => `<div class="field"><label for="on-${name}">${label}</label><select id="on-${name}" name="${name}" ${required?"required":""}><option value="">Choose one</option>${options.map(x=>`<option value="${escapeHTML(x)}" ${value===x?"selected":""}>${escapeHTML(x)}</option>`).join("")}</select></div>`;

export function recommendationScores(profile={}) {
  const interests=(profile.interests||[]).map(x=>x.toLowerCase());
  const goal=(profile.goal||"").toLowerCase();
  return SKILLS.map(skill=>{
    const hits=skill.interests.filter(tag=>interests.some(i=>i.includes(tag)||tag.includes(i))).length;
    const interestScore=Math.min(40,hits*16);
    const goalScore=skill.goals.some(g=>goal.includes(g))?25:10;
    const learnerLevel=profile.qualification==="10th"||profile.qualification==="Below 10th"?12:18;
    const languageScore=profile.language==="English"?15:15;
    const contextScore=profile.currentStatus==="Working"||profile.currentStatus==="Freelancing"?15:12;
    const score=Math.min(100,interestScore+goalScore+learnerLevel+languageScore+contextScore);
    return {...skill,score,reason:hits?skill.why:`A useful complementary skill for your goal of ${profile.goal||"building practical skills"}.`};
  }).sort((a,b)=>b.score-a.score);
}

export function onboardingPage(user,profile={}) {
  const existing=profile.interests||[];
  const checkboxes=SKILLS.map(s=>`<label class="interest-choice"><input type="checkbox" name="interests" value="${s.name}" ${existing.includes(s.name)?"checked":""}><span>${s.icon} ${s.name}</span></label>`).join("");
  return `<div class="engine-page"><div class="engine-heading"><span class="eyebrow">Let's personalise your learning</span><h1>Build your learning profile.</h1><p>Answer a few quick questions. We'll recommend skill paths and study resources that match your background and preferred language.</p></div><form id="onboarding-form" class="panel engine-form">
    <div class="engine-section"><h3>1. Your education</h3><p>We'll use this to set an appropriate starting level.</p><div class="engine-grid">
      ${field("Highest qualification","qualification",["Below 10th","10th","12th","Diploma","Undergraduate","Graduate","Postgraduate","Other"],true,profile.qualification||"")}
      ${field("What are you currently doing?","currentStatus",["School student","College student","Working","Freelancing","Job seeking","Not currently studying"],true,profile.currentStatus||"")}
      <div class="field"><label for="on-standard">Current class / year (if applicable)</label><input id="on-standard" name="standard" placeholder="e.g. FY BSc, 12th, Final year, Not applicable" value="${escapeHTML(profile.standard||"")}"></div>
      ${field("Preferred study language","language",["English","Hindi","Marathi","Gujarati","Other"],true,profile.language||"")}
      <div class="field"><label for="on-otherLanguage">If you selected Other, specify your language</label><input id="on-otherLanguage" name="otherLanguage" placeholder="e.g. Tamil, Bengali, Telugu" value="${escapeHTML(profile.otherLanguage||"")}"></div>
      ${field("How comfortable are you with English?","englishLevel",["Beginner","Intermediate","Fluent"],true,profile.englishLevel||"")}
      ${field("Your main goal","goal",["Get a job","Start freelancing","Improve current skills","Build a portfolio","Grow my business","Explore and discover"],true,profile.goal||"")}
    </div></div>
    <div class="engine-section"><h3>2. What interests you?</h3><p>Select all the skills you are interested in. You can change these later.</p><div class="interest-grid">${checkboxes}</div></div>
    <div class="engine-actions"><span class="muted small">Your answers are saved to your private learner profile.</span><button class="btn btn-primary" type="submit">Get my recommendations →</button></div>
  </form></div>`;
}

export function recommendationsPage(profile) {
  const ranked=recommendationScores(profile);
  return `<div class="engine-page"><div class="engine-heading"><span class="eyebrow">Your personalised shortlist</span><h1>Skill paths picked for your goals.</h1><p>These recommendations use your interests, current situation and goal. You can enrol in any path or explore all six.</p></div><div class="recommend-grid">${ranked.slice(0,3).map((s,i)=>`<article class="recommend-card ${i===0?"recommend-best":""}"><div class="recommend-top"><span class="skill-icon">${s.icon}</span><span class="pill blue">${i===0?"Top match":`Match ${s.score}%`}</span></div><h3>${s.name}</h3><p>${s.reason}</p><div class="recommend-why"><b>Why this may suit you</b><span>${s.score}% recommendation score based on your answers.</span></div><button class="btn btn-primary engine-enrol" data-skill="${s.id}">Enrol in this path →</button></article>`).join("")}</div><div class="engine-bottom"><a class="btn btn-outline" href="#onboarding-edit">Edit my answers</a><a class="text-link" href="#skills">Explore all skill paths →</a></div></div>`;
}

export function coursePage(skill,profile,materials={}) {
  const topics=skill.topics||[];
  const language=profile.language==="Other"?(profile.otherLanguage||"Other"):(profile.language||"English");
  const modules=topics.map((topic,i)=>{
    const ytQuery=encodeURIComponent(`${skill.name} ${topic} tutorial ${language}`);
    const saved=materials[topic];
    const completed=(profile.completedModules?.[skill.id]||[]).includes(topic);
    return `<article class="module-card"><div class="module-number">${String(i+1).padStart(2,"0")}</div><div class="module-main"><h3>${escapeHTML(topic)}</h3><p>Module ${i+1} · ${i===topics.length-1?"Practical application":"Concepts, examples and practice"}</p><div class="module-actions"><a class="btn btn-soft btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=${ytQuery}">Find ${escapeHTML(language)} videos ↗</a><button class="btn btn-outline btn-sm generate-lesson" data-topic="${escapeHTML(topic)}">${saved?"Open study notes":"Create AI study notes"}</button><button class="btn btn-outline btn-sm generate-quiz" data-topic="${escapeHTML(topic)}">Practice quiz</button><button class="btn btn-outline btn-sm complete-module" data-topic="${escapeHTML(topic)}">${completed?"✓ Completed":"Mark complete"}</button></div><div class="generated-material" id="material-${i}">${saved?renderLesson(saved):""}</div></div></article>`;
  }).join("");
  return `<div class="engine-page"><div class="engine-heading course-heading"><a class="text-link" href="#learning">← My learning</a><span class="eyebrow">${escapeHTML(language)} learning resources</span><h1>${escapeHTML(skill.name)}</h1><p>${escapeHTML(skill.desc)} Study videos, create original notes and practise each topic.</p><div class="course-tools"><button class="btn btn-primary generate-course">Generate my course roadmap</button><button class="btn btn-outline" onclick="window.print()">Save page as PDF</button></div></div><div class="course-layout"><section class="module-list"><h2>Learning modules</h2>${modules}</section><aside class="panel course-aside"><h3>Your learning preferences</h3><p><b>Qualification:</b> ${escapeHTML(profile.qualification||"Not set")}</p><p><b>Current status:</b> ${escapeHTML(profile.currentStatus||"Not set")}</p><p><b>Study language:</b> ${escapeHTML(language)}</p><p><b>Goal:</b> ${escapeHTML(profile.goal||"Not set")}</p><div class="admin-callout">Video links open YouTube search results in your selected language. Review the channel and lesson before relying on a video.</div><div id="course-roadmap"></div></aside></div></div>`;
}

function renderLesson(data) {
  if(!data || typeof data!=="object") return "";
  const list=(items)=>Array.isArray(items)?items.map(x=>`<li>${escapeHTML(typeof x==="string"?x:x.title?x.title+": "+x.explanation:JSON.stringify(x))}</li>`).join(""):"";
  return `<div class="study-notes" id="print-study-notes"><div class="study-note-head"><span>SKILLIFIED · ORIGINAL STUDY NOTES</span><button class="btn btn-outline btn-sm" onclick="window.print()">Print / Save PDF</button></div><h2>${escapeHTML(data.title||"Study notes")}</h2><h4>Learning objectives</h4><ul>${list(data.learningObjectives)}</ul><h4>Key concepts</h4><ul>${list(data.keyConcepts)}</ul><h4>Worked example</h4><p>${escapeHTML(data.workedExample||"")}</p><h4>Step-by-step guide</h4><ol>${list(data.stepByStep)}</ol><h4>Common mistakes</h4><ul>${list(data.commonMistakes)}</ul><h4>Practice task</h4><p>${escapeHTML(data.practiceTask||"")}</p><h4>Quick recap</h4><ul>${list(data.recap)}</ul></div>`;
}

export function bindLearningEngine({user,profile,saveProfile,saveEnrollment,saveAttempt,toast,go,skills}) {
  const onboarding=document.getElementById("onboarding-form");
  onboarding?.addEventListener("submit",async e=>{
    e.preventDefault();
    const form=new FormData(onboarding);
    const data={qualification:form.get("qualification"),currentStatus:form.get("currentStatus"),standard:form.get("standard"),language:form.get("language"),otherLanguage:form.get("otherLanguage"),englishLevel:form.get("englishLevel"),goal:form.get("goal"),interests:form.getAll("interests"),onboardingCompleted:true};
    if(!data.interests.length){toast("Select at least one skill interest.");return;}
    const button=onboarding.querySelector('button[type="submit"]');button.disabled=true;button.textContent="Saving your profile…";
    try{await saveProfile(data);go("recommendations");}
    catch(err){toast(err.message||"Could not save your profile.");button.disabled=false;button.textContent="Get my recommendations →";}
  });

  document.querySelectorAll(".engine-enrol").forEach(button=>button.addEventListener("click",async()=>{
    const id=button.dataset.skill;button.disabled=true;button.textContent="Enrolling…";
    try{await saveEnrollment(id);toast("Added to My learning.");go("skill/"+id);}
    catch(err){toast(err.message||"Could not save your enrolment.");button.disabled=false;button.textContent="Enrol in this path →";}
  }));

  async function generate(action,topic,container) {
    const button=container?.closest(".module-card")?.querySelector(action==="lesson"?".generate-lesson":".generate-quiz");
    if(button){button.disabled=true;button.textContent="Creating…";}
    try{
      const token=await user.getIdToken();
      const response=await fetch("/api/learning",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},body:JSON.stringify({action,skill:skills.find(s=>s.id===location.hash.split("/")[1])?.name,topic,language:profile.language==="Other"?(profile.otherLanguage||"English"):profile.language,otherLanguage:profile.otherLanguage,level:profile.qualification,qualification:profile.qualification,standard:profile.standard,currentStatus:profile.currentStatus,englishLevel:profile.englishLevel,goal:profile.goal})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"AI generation failed.");
      if(action==="lesson"){const skillId=location.hash.split("/")[1],all={...(profile.courseMaterials||{})},bySkill={...(all[skillId]||{}),[topic]:data.result};all[skillId]=bySkill;await saveProfile({courseMaterials:all});profile.courseMaterials=all;container.innerHTML=renderLesson(data.result);container.dataset.saved="true";}
      else {const questions=data.result.questions||[];container.innerHTML=`<form class="study-notes generated-quiz-form"><h3>${escapeHTML(data.result.title||"Practice quiz")}</h3><p class="muted small">Choose one answer for each question.</p>${questions.map((q,i)=>`<div class="quiz-generated-question"><b>${i+1}. ${escapeHTML(q.question)}</b>${q.options.map((o,j)=>`<label class="quiz-option"><input type="radio" name="genq-${i}" value="${j}" required>${escapeHTML(o)}</label>`).join("")}</div>`).join("")}<button class="btn btn-primary mt" type="submit">Submit practice quiz</button><div class="quiz-score-result"></div></form>`;const quizForm=container.querySelector(".generated-quiz-form");quizForm?.addEventListener("submit",async event=>{event.preventDefault();const formData=new FormData(quizForm);const correct=questions.filter((q,i)=>Number(formData.get("genq-"+i))===Number(q.correctIndex)).length;const score=Math.round(correct/Math.max(questions.length,1)*100);const skill=skills.find(x=>x.id===location.hash.split("/")[1]);const result=quizForm.querySelector(".quiz-score-result");questions.forEach((q,i)=>{const question=quizForm.querySelectorAll(".quiz-generated-question")[i],selected=Number(formData.get("genq-"+i));question?.querySelectorAll(".quiz-option").forEach((option,j)=>{option.classList.toggle("is-correct",j===Number(q.correctIndex));option.classList.toggle("is-wrong",j===selected&&selected!==Number(q.correctIndex));});});result.innerHTML=`<div class="quiz-feedback-summary"><b>${score>=70?"Passed":"Try again"} · ${score}%</b></div>`;try{if(saveAttempt&&skill)await saveAttempt({name:skill.name+" · "+topic+" practice quiz",skillId:skill.id,score,date:new Date().toLocaleDateString()});}catch(err){toast("Score shown, but could not sync it: "+err.message);}}); }
    }catch(err){container.innerHTML=`<p class="error-text">${escapeHTML(err.message)}</p>`;}
    finally{if(button){button.disabled=false;button.textContent=action==="lesson"?"Regenerate study notes":"Regenerate quiz";}}
  }

  document.querySelectorAll(".generate-lesson").forEach(button=>button.addEventListener("click",()=>{
    const card=button.closest(".module-card");const container=card.querySelector(".generated-material");generate("lesson",button.dataset.topic,container);
  }));
  document.querySelectorAll(".generate-quiz").forEach(button=>button.addEventListener("click",()=>{
    const card=button.closest(".module-card");const container=card.querySelector(".generated-material");generate("quiz",button.dataset.topic,container);
  }));
  document.querySelectorAll(".complete-module").forEach(button=>button.addEventListener("click",async()=>{const skillId=location.hash.split("/")[1];const topic=button.dataset.topic;const completed={...(profile.completedModules||{})};const topics=new Set(completed[skillId]||[]);if(!topics.has(topic))topics.add(topic);completed[skillId]=Array.from(topics);button.disabled=true;try{await saveProfile({completedModules:completed});profile.completedModules=completed;button.textContent="✓ Completed";toast("Module progress saved.");}catch(err){toast(err.message||"Could not save progress.");button.disabled=false;}}));
  document.querySelector(".generate-course")?.addEventListener("click",async e=>{
    const button=e.currentTarget;button.disabled=true;button.textContent="Building your roadmap…";
    try{const token=await user.getIdToken();const skill=skills.find(s=>s.id===location.hash.split("/")[1]);const response=await fetch("/api/learning",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},body:JSON.stringify({action:"course",skill:skill.name,topic:"Complete course roadmap",language:profile.language==="Other"?(profile.otherLanguage||"English"):profile.language,otherLanguage:profile.otherLanguage,level:profile.qualification,qualification:profile.qualification,standard:profile.standard,currentStatus:profile.currentStatus,englishLevel:profile.englishLevel,goal:profile.goal})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not build roadmap.");const plan=data.result;document.getElementById("course-roadmap").innerHTML=`<div class="roadmap-result"><h3>${escapeHTML(plan.courseTitle||"Your course roadmap")}</h3><p>${escapeHTML(plan.summary||"")}</p><b>Estimated study time: ${escapeHTML(plan.estimatedHours||"")}</b>${(plan.modules||[]).map((m,i)=>`<div class="roadmap-module"><b>${i+1}. ${escapeHTML(m.title)}</b><p>${escapeHTML(m.description)}</p><small>Project: ${escapeHTML(m.project||"")}</small></div>`).join("")}<button class="btn btn-outline btn-sm" onclick="window.print()">Save roadmap as PDF</button></div>`;}
    catch(err){toast(err.message||"Roadmap generation failed.");}
    finally{button.disabled=false;button.textContent="Regenerate course roadmap";}
  });
}
