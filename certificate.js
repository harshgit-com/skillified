const BRAND={navy:[16,27,53],blue:[71,104,237],teal:[23,168,137],muted:[104,116,139]};
const clean=value=>String(value??"").replace(/[<>]/g,"").trim();
const slug=value=>String(value||"course").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function newId(){return "SKL-"+new Date().getFullYear()+"-"+Math.random().toString(36).slice(2,8).toUpperCase();}
export async function awardCertificate({skillId,skillName,learnerName,score,certificates=[],saveProfile,toast}){
 const existing=certificates.find(item=>item.skillId===skillId);
 const certificate=existing||{id:newId(),skillId,skillName:clean(skillName),learnerName:clean(learnerName),score:Number(score),date:new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"long",year:"numeric"}),issuedAt:new Date().toISOString(),type:"course-completion"};
 if(!existing){await saveProfile({earnedCertificates:[...certificates,certificate]});}
 try{await downloadCertificatePdf(certificate);toast(existing?"Your certificate PDF is ready again.":"Congratulations! Your course certificate is ready.");}
 catch(error){toast("Certificate saved, but PDF download failed: "+error.message);}
 return certificate;
}
async function logoPng(){
 try{const response=await fetch("/assets/01ca87e1-d4a5-42e8-a016-9655020df959.png");if(!response.ok)return null;const blob=await response.blob(),url=URL.createObjectURL(blob);
  try{const img=new Image();img.src=url;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});const canvas=document.createElement("canvas");canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;canvas.getContext("2d").drawImage(img,0,0);return canvas.toDataURL("image/png");}
  finally{URL.revokeObjectURL(url);}
 }catch{return null;}
}
export async function downloadCertificatePdf(certificate){
 const PDF=window.jspdf?.jsPDF;if(!PDF)throw new Error("The PDF generator is not ready. Refresh the page and try again.");
 const doc=new PDF({orientation:"landscape",unit:"mm",format:"a4"}),w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight();
 doc.setProperties({title:"Skillified Course Completion Certificate",subject:certificate.skillName,author:"Skillified"});
 doc.setFillColor(246,248,252);doc.rect(0,0,w,h,"F");doc.setDrawColor(...BRAND.blue);doc.setLineWidth(1.1);doc.roundedRect(9,9,w-18,h-18,3,3,"S");doc.setDrawColor(...BRAND.teal);doc.setLineWidth(.45);doc.roundedRect(13,13,w-26,h-26,2,2,"S");
 const logo=await logoPng();if(logo)doc.addImage(logo,"PNG",w/2-38,18,76,29);else{doc.setTextColor(...BRAND.navy);doc.setFont("helvetica","bold");doc.setFontSize(25);doc.text("Skillified",w/2,34,{align:"center"});}
 doc.setTextColor(...BRAND.blue);doc.setFont("helvetica","bold");doc.setFontSize(10);doc.text("CERTIFICATE OF COMPLETION",w/2,59,{align:"center"});
 doc.setTextColor(...BRAND.muted);doc.setFont("helvetica","normal");doc.setFontSize(11);doc.text("This certificate is proudly presented to",w/2,76,{align:"center"});
 doc.setTextColor(...BRAND.navy);doc.setFont("helvetica","bold");doc.setFontSize(28);doc.text(clean(certificate.learnerName||"Learner"),w/2,94,{align:"center"});
 doc.setDrawColor(...BRAND.teal);doc.setLineWidth(.8);doc.line(w/2-38,100,w/2+38,100);
 doc.setTextColor(...BRAND.muted);doc.setFont("helvetica","normal");doc.setFontSize(11);doc.text("for successfully completing the learning path",w/2,114,{align:"center"});
 doc.setTextColor(...BRAND.blue);doc.setFont("helvetica","bold");doc.setFontSize(21);doc.text(clean(certificate.skillName||"Skillified Course"),w/2,129,{align:"center"});
 doc.setTextColor(...BRAND.navy);doc.setFont("helvetica","bold");doc.setFontSize(12);doc.text("Final assessment score: "+(Number(certificate.score)||0)+"%",w/2,145,{align:"center"});
 doc.setTextColor(...BRAND.muted);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text("Date of issue: "+clean(certificate.date||""),w/2,159,{align:"center"});doc.setFontSize(8);doc.text("Certificate ID: "+clean(certificate.id||""),w/2,169,{align:"center"});
 doc.setFontSize(7);doc.text("Issued by Skillified for successful completion of this learning path and its final assessment.",w/2,183,{align:"center"});doc.text("This is a course completion certificate, not a government or third-party accreditation.",w/2,188,{align:"center"});
 doc.save("Skillified_"+slug(certificate.skillName)+"_Certificate.pdf");
}
