export const VIDEO_LANGUAGES = ["English","Hinglish","Hindi","Marathi","Gujarati","Tamil","Telugu","Bengali"];
export const COURSE_VIDEO_CATALOG = [
 {id:"digital-marketing",name:"Digital Marketing",modules:[
  {name:"Marketing foundations",lessons:["Marketing foundations","Audience research","Content strategy"]},
  {name:"Campaign channels",lessons:["Social media planning","Search marketing foundations","Paid campaign setup"]},
  {name:"Measurement and practice",lessons:["Campaign keywords and metrics","Campaign optimisation"]}]},
 {id:"graphic-design",name:"Graphic Design",modules:[
  {name:"Design foundations",lessons:["Design principles","Design fundamentals","Composition and layout"]},
  {name:"Visual systems",lessons:["Colour theory","Typography","Canva design"]},
  {name:"Creative production",lessons:["Photoshop and creative tools","Branding and portfolio project"]}]},
 {id:"excel",name:"MS Excel",modules:[
  {name:"Spreadsheet foundations",lessons:["Spreadsheet basics","Cell references and formatting","Data cleaning and organisation"]},
  {name:"Working with data",lessons:["Filtering and data tools","Core formulas and functions","Logical functions"]},
  {name:"Analysis and practice",lessons:["Lookup functions","Pivot tables and practical analysis"]}]},
 {id:"ai-tools",name:"AI Tools & Productivity",modules:[
  {name:"AI foundations",lessons:["AI fundamentals","How language models work","Structured prompting"]},
  {name:"Prompting practice",lessons:["Practical prompting labs","Zero-shot and few-shot prompting","Reasoning and prompt frameworks"]},
  {name:"AI workflows",lessons:["AI workflows and automation","Research and productivity project"]}]},
 {id:"video-editing",name:"Video Editing",modules:[
  {name:"Editing foundations",lessons:["Editing foundations and setup","Timeline and interface","Importing and organising media"]},
  {name:"Editing workflow",lessons:["Cutting and trimming clips","Clip properties and pacing","Voice-over and audio"]},
  {name:"Finishing and delivery",lessons:["Music, effects and transitions","Captions, colour and export"]}]},
 {id:"coding",name:"Coding / Programming — Python for Beginners",modules:[
  {name:"Python foundations",lessons:["Python basics and setup","Variables and strings","Numbers and type conversion"]},
  {name:"Control flow",lessons:["Comparisons and conditional logic","For loops and iterables","While loops and repetition"]},
  {name:"Reusable code",lessons:["Functions and reusable code","Function arguments and parameters"]}]}
];
export function lessonOptions(courseId){
 const course=COURSE_VIDEO_CATALOG.find(item=>item.id===courseId);
 return course?course.modules.flatMap((module,moduleIndex)=>module.lessons.map((title,lessonIndex)=>({id:course.id==="coding"?"py-0"+(moduleIndex*3+lessonIndex+1):String(moduleIndex*3+lessonIndex),title,module:module.name}))):[];
}
