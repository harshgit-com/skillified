# Skillified

**Prove what you can actually do.**  
Learn. Demonstrate. Get Verified.

## Firebase project

This build connects to Firebase project **skillified-b5a07**.

### Firebase console setup

1. Open Firebase Console → Authentication → Sign-in method.
2. Enable **Email/Password** and **Google**.
3. Create a Firestore database.
4. Publish the repository's `firestore.rules` in Firestore → Rules.
5. In Authentication → Settings → Authorized domains, add your deployed domain (and localhost for local testing).
6. Create the first administrator using Firebase Admin SDK in a trusted server environment. Set the custom claim `admin: true` for that user's UID. Never grant admin access from browser code or a client-editable Firestore field.

## Vercel setup for AI learning

1. Import/connect this repository to Vercel and deploy the project.
2. In Vercel → Project → Settings → Environment Variables, add:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini API key (keep it secret).
   - Environments: Production, Preview and Development as required.
3. Redeploy after saving the environment variable. Vercel applies environment variable changes to new deployments only.
4. The `/api/learning` serverless endpoint verifies the signed-in Firebase ID token before it sends a request to Gemini. The Gemini key is read only by the server and is never shipped to the browser.
5. The API uses Gemini 3.5 Flash-Lite for original course roadmaps, lesson notes and practice quizzes. It does not copy YouTube transcripts or reproduce paid course material.

The API route uses the `jose` dependency to verify Firebase ID tokens against Google's public signing keys. No Firebase service-account private key is required for this endpoint.

## Personalised learning flow

- First learner sign-in (Google or email/password) opens the onboarding questionnaire until the learner completes it.
- The learner profile captures qualification, current study/work status, current class/year, preferred language, English comfort, goal and skill interests.
- A deterministic recommendation algorithm ranks the six starter skill paths and explains why each may fit.
- Enrolling adds the selected path to the learner's Firestore enrolments.
- Each path has eight starter modules. YouTube buttons open language-specific YouTube search results.
- Learners can generate an original AI study lesson, a course roadmap and topic-wise practice quizzes.
- Topic quizzes are scored and saved as practice attempts. Learners can mark modules complete; progress is saved in their learner profile.
- Study notes and roadmaps can be printed and saved as PDF using the browser's Print → Save as PDF option.

## Important limitations

- YouTube links currently open a language-specific YouTube search results page, not a hand-picked individual video. Direct video recommendations require a separate YouTube Data API integration and API key.
- Browser Print → Save as PDF is used for the first PDF workflow; it is not a server-generated PDF file.
- AI-generated lessons and quizzes should be treated as learning aids. Review important content and do not treat practice scores as verified qualifications.
- AI practice quizzes are formative practice, not high-stakes proctored assessments. They do not guarantee prevention of cheating.
- AI-generated study notes are currently generated on demand; persistent personal notes/library syncing can be added in the next iteration.
- Rate limits and usage monitoring should be configured before a public launch to control AI costs.
- The existing admin workspace still contains illustrative sample records; full admin CRUD, practical review workflows and credential issuance are not yet implemented.
- Do not deploy publicly until Firestore rules, Authentication, authorized domains and separate learner/admin accounts have been tested.

## Implemented Firebase integration

- Email/password learner registration and login
- Google sign-in
- Password reset helper
- Administrator sign-in checks the verified `admin` custom claim
- Learner profile stored in `users/{uid}`
- Enrolments stored in `users/{uid}/enrollments/{skillId}`
- Practice attempts stored in `users/{uid}/assessmentAttempts`
- Firestore rules restrict learner data to its owner and admin-claim users

## Local run

Serve this folder with a local web server (for example VS Code Live Server). ES modules and Firebase authentication do not work reliably when opening `index.html` directly as a `file://` URL.

For local AI API testing, use `vercel dev` and configure the same environment variables in Vercel's Development environment. Do not commit `.env.local` or API keys.


## Coding / Python session pilot

The Coding / Programming path now has an initial English Python pilot:
- Eight ordered sessions use timestamped links into the reviewed Python Full Course for Beginners video by Programming with Mosh.
- Each session can generate and save original AI revision notes aligned to its topic, plus a separate browser Print → Save as PDF action for that session.
- Each session has an AI-generated practice test. A score of 70% or higher records that session as complete in the learner profile.
- The 20-question final assessment is shown as locked until all eight session tests are passed.
- The revision notes are topic-aligned learning material, not a transcript or a claim that the AI has read the full video captions.
- Session revision notes now download as a generated PDF file in the browser using jsPDF. A working internet connection is required to load the PDF library from its CDN.
- This pilot applies only to Coding / Programming. Other skill paths retain the previous learning experience.

The pilot still needs end-to-end testing on the deployed Vercel site with Firebase sign-in, Firestore profile writes and a configured GEMINI_API_KEY. Do not treat it as production-verified until those checks pass.


## Python pilot follow-up fixes
- Python sessions unlock in order: Session 1 is available first; each next session shows only its title and an animated lock until the previous session test is passed. The sequential pilot uses a fresh progress field so any completion records from earlier testing cannot accidentally unlock every session.
- Each session revision-notes panel includes a direct PDF download. The PDF contains that session's saved notes, course/session title and page numbering.
