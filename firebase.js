import { INITIAL_VIDEO_MAPPINGS, DIGITAL_MARKETING_LANGUAGE_RESOURCES } from "./course-video-library.js";\nimport { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut, sendPasswordResetEmail, updateProfile, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, addDoc, serverTimestamp, query, orderBy, getDocs } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDnaxuMX9y-4KPHsZpt6qm-qYVUhQIpVmQ",
  authDomain: "skillified-b5a07.firebaseapp.com",
  projectId: "skillified-b5a07",
  storageBucket: "skillified-b5a07.firebasestorage.app",
  messagingSenderId: "831868200932",
  appId: "1:831868200932:web:94ea453d4cdb2194fb09f1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

function friendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "An account already exists with this email. Please log in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Choose a stronger password (at least 6 characters).",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account was found for this email.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
    "auth/operation-not-allowed": "Email/password sign-in is not enabled in Firebase Authentication."
  };
  const message = messages[error.code] || error.message || "Something went wrong.";
  return new Error(message);
}

export async function registerLearner({name,email,password,goal}) {
  try {
    const credential = await createUserWithEmailAndPassword(auth,email,password);
    await updateProfile(credential.user,{displayName:name});
    await setDoc(doc(db,"users",credential.user.uid),{
      uid:credential.user.uid,name,email,goal,role:"learner",visibility:"Private",
      createdAt:serverTimestamp(),updatedAt:serverTimestamp()
    });
    return credential.user;
  } catch(error) { throw friendlyError(error); }
}

export async function signInAdminWithGoogle() {
  try {
    const credential=await signInWithPopup(auth,googleProvider);
    const email=String(credential.user.email||"").toLowerCase();
    const token=await credential.user.getIdTokenResult(true);
    if(email!=="thecoder531@gmail.com"||!credential.user.emailVerified){await signOut(auth);throw new Error(email!=="thecoder531@gmail.com"?"Only the approved administrator Google account can access this area.":"Google must confirm this account email before administrator access is allowed.");}
    return credential.user;
  } catch(error) { throw friendlyError(error); }
}

export async function signInWithGoogle() {
  try {
    const credential=await signInWithPopup(auth,googleProvider);
    const email=String(credential.user.email||"").toLowerCase();
    if(email==="thecoder531@gmail.com"&&credential.user.emailVerified)return credential.user;
    const profileRef=doc(db,"users",credential.user.uid);
    const profileSnap=await getDoc(profileRef);
    if(!profileSnap.exists()){await setDoc(profileRef,{uid:credential.user.uid,name:credential.user.displayName||"Learner",email:credential.user.email,photoURL:credential.user.photoURL||null,goal:"Student",role:"learner",visibility:"Private",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});}
    return credential.user;
  } catch(error) { throw friendlyError(error); }
}

export async function signInLearner(email,password) {
  try {
    const credential=await signInWithEmailAndPassword(auth,email,password);
    if(String(credential.user.email||"").toLowerCase()==="thecoder531@gmail.com"){await signOut(auth);throw new Error("This account is reserved for administrator access. Use Continue with Google on the Administrator page.");}
    return credential.user;
  } catch(error) { throw friendlyError(error); }
}

export async function signInAdmin(email,password) {
  try {
    if(String(email||"").trim().toLowerCase()!=="thecoder531@gmail.com")throw new Error("Administrator access is restricted to the approved Google account.");
    const credential=await signInWithEmailAndPassword(auth,email,password);
    if(!credential.user.emailVerified){await signOut(auth);throw new Error("Google must confirm this account email before administrator access is allowed.");}
    return credential.user;
  } catch(error) { throw friendlyError(error); }
}

export async function signOutUser(){return signOut(auth);}
export async function sendPasswordReset(email){try{return await sendPasswordResetEmail(auth,email)}catch(error){throw friendlyError(error)}}
export function subscribeToAuth(callback){return onAuthStateChanged(auth,callback);}

export async function saveLearnerProfile(uid,data) {
  await setDoc(doc(db,"users",uid),{...data,uid,role:"learner",updatedAt:serverTimestamp()},{merge:true});
}
export async function updateLearnerProfile(uid,data) {
  await setDoc(doc(db,"users",uid),{...data,updatedAt:serverTimestamp()},{merge:true});
}
export async function saveEnrollment(uid,skillId) {
  await setDoc(doc(db,"users",uid,"enrollments",skillId),{skillId,status:"active",enrolledAt:serverTimestamp(),unenrolledAt:null},{merge:true});
}
export async function setEnrollmentInactive(uid,skillId) {
  await setDoc(doc(db,"users",uid,"enrollments",skillId),{skillId,status:"inactive",unenrolledAt:serverTimestamp()},{merge:true});
}

export async function getApprovedCourseVideo(skillId,lessonId,language) {
  if(skillId==="digital-marketing") {
    const resource=DIGITAL_MARKETING_LANGUAGE_RESOURCES[language];
    if(resource) {
      if(resource.externalUrl)return {...resource,language};
      if(resource.videoId)return {...resource,startSeconds:Number(resource.startSeconds?.[Number(lessonId)]??0),language};
    }
  }
  const local=INITIAL_VIDEO_MAPPINGS.find(item=>item.skillId===skillId&&String(item.lessonId)===String(lessonId)&&item.language===language);
  if(local)return {...local.video,language};
  try {
    const snap=await getDoc(doc(db,"courseVideos",String(skillId)+"_"+String(lessonId)));
    if(!snap.exists())return null;
    const entry=snap.data()?.languages?.[language];
    if(!entry?.approved||!/^([A-Za-z0-9_-]{11})$/.test(entry.videoId||""))return null;
    return {videoId:entry.videoId,title:entry.title||"Approved lesson video",channel:entry.channel||"",startSeconds:Number(entry.startSeconds)||0,language};
  } catch(error) { return null; }
}
export async function saveApprovedCourseVideo(skillId,lessonId,language,video) {
  const ref=doc(db,"courseVideos",String(skillId)+"_"+String(lessonId));
  const snap=await getDoc(ref);
  const languages={...(snap.exists()?snap.data().languages||{}:{})};
  languages[language]={videoId:video.videoId,title:video.title||"",channel:video.channel||"",startSeconds:Number(video.startSeconds)||0,approved:true,updatedAt:new Date().toISOString()};
  await setDoc(ref,{skillId,lessonId,languages,updatedAt:serverTimestamp(),updatedBy:auth.currentUser?.uid||null},{merge:true});
}

export async function seedInitialCourseVideos(entries=[]) {
  const results=await Promise.all(entries.map(async item=>{
    const ref=doc(db,"courseVideos",String(item.skillId)+"_"+String(item.lessonId));
    const snap=await getDoc(ref);
    const current=snap.exists()?snap.data()?.languages?.[item.language]:null;
    if(current?.approved&&current.videoId)return false;
    await saveApprovedCourseVideo(item.skillId,item.lessonId,item.language,item.video);
    return true;
  }));
  return results.filter(Boolean).length;
}

export async function saveAssessmentAttempt(uid,attempt) {
  await addDoc(collection(db,"users",uid,"assessmentAttempts"),{...attempt,createdAt:serverTimestamp()});
}
export async function loadLearnerData(uid) {
  const profileSnap=await getDoc(doc(db,"users",uid));
  const profile=profileSnap.exists()?profileSnap.data():{};
  const [enrollSnap,resultSnap]=await Promise.all([
    getDocs(collection(db,"users",uid,"enrollments")),
    getDocs(query(collection(db,"users",uid,"assessmentAttempts"),orderBy("createdAt","desc")))
  ]);
  return {
    ...profile,
    enrolled:enrollSnap.docs.filter(d=>d.data().status!=="inactive").map(d=>d.id),
    results:resultSnap.docs.map(d=>d.data()),
    credentials:profile.earnedCertificates||[]
  };
}


// Admin-only directory data. Firestore rules enforce the admin custom claim.
export async function getAdminLearners() {
  const snapshot = await getDocs(collection(db, "users"));
  const learners = await Promise.all(snapshot.docs.map(async item => {
    const data = item.data() || {};
    const enrollments = await getDocs(collection(db, "users", item.id, "enrollments"));
    const activeEnrollments = enrollments.docs.filter(row => row.data()?.status !== "inactive").length;
    return {
      uid: item.id,
      name: String(data.name || "Learner"),
      email: String(data.email || ""),
      joinedAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : "",
      enrolled: activeEnrollments,
      status: data.disabled === true ? "Disabled" : "Active"
    };
  }));
  return learners.sort((a,b) => a.name.localeCompare(b.name));
}
