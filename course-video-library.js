export const VIDEO_LANGUAGES = ["English","Hinglish","Hindi","Marathi","Gujarati","Tamil","Telugu","Bengali"];
export const COURSE_VIDEO_CATALOG = [
 {id:"digital-marketing",name:"Digital Marketing",modules:[{name:"Marketing foundations",lessons:["Marketing foundations","Audience research","Content strategy"]}]},
 {id:"graphic-design",name:"Graphic Design",modules:[{name:"Design foundations",lessons:["Design principles","Design fundamentals","Composition and layout"]}]},
 {id:"excel",name:"MS Excel",modules:[{name:"Spreadsheet foundations",lessons:["Spreadsheet basics","Cell references and formatting","Data cleaning and organisation"]}]},
 {id:"ai-tools",name:"AI Tools & Productivity",modules:[{name:"AI foundations",lessons:["AI fundamentals","How language models work","Structured prompting"]}]},
 {id:"video-editing",name:"Video Editing",modules:[{name:"Editing foundations",lessons:["Editing foundations and setup","Timeline and interface","Importing and organising media"]}]},
 {id:"coding",name:"Coding / Programming — Python for Beginners",modules:[{name:"Python foundations",lessons:["Python basics and setup","Variables and strings","Numbers and type conversion"]}]}
];
export const INITIAL_VIDEO_MAPPINGS = [
 {skillId:"digital-marketing",lessonId:"0",language:"English",video:{videoId:"of4L9c2Fdoo",title:"Digital Marketing Full Course",channel:"Intellipaat",startSeconds:0}},
 {skillId:"digital-marketing",lessonId:"1",language:"English",video:{videoId:"of4L9c2Fdoo",title:"Digital Marketing — Audience Research",channel:"Intellipaat",startSeconds:1943}},
 {skillId:"digital-marketing",lessonId:"2",language:"English",video:{videoId:"of4L9c2Fdoo",title:"Digital Marketing — Content Strategy",channel:"Intellipaat",startSeconds:5722}},
 {skillId:"graphic-design",lessonId:"0",language:"English",video:{videoId:"YqQx75OPRa0",title:"Beginning Graphic Design: Fundamentals",channel:"GCF LearnFree",startSeconds:0}},
 {skillId:"graphic-design",lessonId:"1",language:"English",video:{videoId:"_2LLXnUdUIc",title:"Beginning Graphic Design: Color",channel:"GCF LearnFree",startSeconds:0}},
 {skillId:"graphic-design",lessonId:"2",language:"English",video:{videoId:"a5KY1HNKQB8",title:"Beginning Graphic Design: Layout and Composition",channel:"GCF LearnFree",startSeconds:0}},
 {skillId:"excel",lessonId:"0",language:"English",video:{videoId:"4hv6R3aUSjs",title:"MS Excel Full Course — Spreadsheet Basics",channel:"Computer Tech Academy",startSeconds:0}},
 {skillId:"excel",lessonId:"1",language:"English",video:{videoId:"4hv6R3aUSjs",title:"Excel — Cell References and Formatting",channel:"Computer Tech Academy",startSeconds:114}},
 {skillId:"excel",lessonId:"2",language:"English",video:{videoId:"4hv6R3aUSjs",title:"Excel — Data Cleaning and Organisation",channel:"Computer Tech Academy",startSeconds:638}},
 {skillId:"ai-tools",lessonId:"0",language:"English",video:{videoId:"YhRfgYH_AoU",title:"Prompt Engineering Full Course — AI Fundamentals",channel:"The iScale",startSeconds:0}},
 {skillId:"ai-tools",lessonId:"1",language:"English",video:{videoId:"YhRfgYH_AoU",title:"How Language Models Work",channel:"The iScale",startSeconds:519}},
 {skillId:"ai-tools",lessonId:"2",language:"English",video:{videoId:"YhRfgYH_AoU",title:"Structured Prompting",channel:"The iScale",startSeconds:1175}},
 {skillId:"video-editing",lessonId:"0",language:"English",video:{videoId:"KYoCofR2TYY",title:"CapCut Video Editing Tutorial for Beginners",channel:"Kevin Stratvert",startSeconds:0}},
 {skillId:"video-editing",lessonId:"1",language:"English",video:{videoId:"KYoCofR2TYY",title:"CapCut — Timeline and Interface",channel:"Kevin Stratvert",startSeconds:32}},
 {skillId:"video-editing",lessonId:"2",language:"English",video:{videoId:"KYoCofR2TYY",title:"CapCut — Importing and Organising Media",channel:"Kevin Stratvert",startSeconds:106}},
 {skillId:"coding",lessonId:"py-01",language:"English",video:{videoId:"K5KVEU3aaeQ",title:"Python Basics and Setup",channel:"Programming with Mosh",startSeconds:0}},
 {skillId:"coding",lessonId:"py-02",language:"English",video:{videoId:"K5KVEU3aaeQ",title:"Python — Variables and Strings",channel:"Programming with Mosh",startSeconds:1891}},
 {skillId:"coding",lessonId:"py-03",language:"English",video:{videoId:"K5KVEU3aaeQ",title:"Python — Numbers and Type Conversion",channel:"Programming with Mosh",startSeconds:3243}}
];
export function lessonOptions(courseId){
 const course=COURSE_VIDEO_CATALOG.find(item=>item.id===courseId);
 return course?course.modules.flatMap((module,moduleIndex)=>module.lessons.map((title,lessonIndex)=>({id:course.id==="coding"?"py-0"+(moduleIndex*3+lessonIndex+1):String(moduleIndex*3+lessonIndex),title,module:module.name}))):[];
}

export const DIGITAL_MARKETING_LANGUAGE_RESOURCES = {
 English: {videoId:"of4L9c2Fdoo",title:"Digital Marketing Full Course",channel:"Intellipaat",startSeconds:[0,1943,5722]},
 Hinglish: {externalUrl:"https://www.youtube.com/results?search_query=digital+marketing+full+course+hinglish",title:"Digital Marketing lessons in Hinglish",channel:"YouTube",note:"A verified full Hinglish playlist was not found; this opens matching YouTube results instead of mislabelling a Hindi course."},
 Hindi: {externalUrl:"https://sikhami.com/course/gAFdGfcE1DEcdVga4P8G",title:"Digital Marketing Full Course in Hindi",channel:"WsCube Tech",note:"Free course built from the creator's public YouTube playlist."},
 Marathi: {externalUrl:"https://yunova.in/skills/digital-marketing/marathi",title:"Digital Marketing in Marathi",channel:"YUNOVA",note:"Curated Marathi video lessons."},
 Gujarati: {externalUrl:"https://yunova.in/skills/digital-marketing/gujarati",title:"Digital Marketing in Gujarati",channel:"YUNOVA",note:"Curated Gujarati video lessons."},
 Tamil: {videoId:"8-ySmWaIH54",title:"Digital Marketing Full Course in Tamil",channel:"Simplified E-learning",startSeconds:[268,52000,23945]},
 Telugu: {externalUrl:"https://yunova.in/skills/digital-marketing/telugu",title:"Digital Marketing in Telugu",channel:"YUNOVA",note:"Free curated Telugu YouTube lessons."},
 Bengali: {externalUrl:"https://yunova.in/skills/digital-marketing/bengali",title:"Digital Marketing in Bengali",channel:"YUNOVA",note:"Curated Bengali video lessons."}
};
