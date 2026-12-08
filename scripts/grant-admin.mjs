import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = "skillified-b5a07";
const approvedEmail = "thecoder531@gmail.com";

initializeApp({ credential: applicationDefault(), projectId });

const auth = getAuth();
const user = await auth.getUserByEmail(approvedEmail);

if (user.email?.toLowerCase() !== approvedEmail || user.emailVerified !== true) {
  throw new Error("The approved Google account must exist in Firebase Authentication and have a verified email.");
}

await auth.setCustomUserClaims(user.uid, {
  ...(user.customClaims || {}),
  admin: true
});

console.log(`Administrator permission granted to ${approvedEmail}.`);
console.log("Sign out of Skillified, then sign in again using Administrator access.");
