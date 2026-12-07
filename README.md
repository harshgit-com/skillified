# Skillified

**Prove what you can actually do.**  
Learn. Demonstrate. Get Verified.

## Firebase project
This build connects to Firebase project **skillified-b5a07**.

### Firebase console setup (required)
1. Open Firebase Console → Authentication → Sign-in method.
2. Enable **Email/Password**.
3. Open Firestore Database and create a database (production mode; choose a region appropriate for your users).
4. Publish the repository's `firestore.rules` in Firestore → Rules.
5. In Authentication → Settings → Authorized domains, add your deployed domain (and localhost for local testing).
6. Create the first administrator using Firebase Admin SDK in a trusted server environment. Set the custom claim `admin: true` for that user's UID, then sign out/in again. Never grant admin access from browser code or a client-editable Firestore field.

Example Admin SDK operation (run only in a trusted server or Cloud Shell with Admin SDK credentials):
```js
await getAuth().setCustomUserClaims("FIREBASE_USER_UID", { admin: true });
```

## Implemented Firebase integration
- Email/password learner registration and login
- Password reset helper (wired into the login form)
- Administrator sign-in checks the verified `admin` custom claim
- Learner profile stored in `users/{uid}`
- Enrolments stored in `users/{uid}/enrollments/{skillId}`
- Practice attempts stored in `users/{uid}/assessmentAttempts`
- Firestore rules restrict learner data to its owner and admin-claim users

## Important scope and limitations
- Practice checks are still sample questions and do **not** issue verified credentials.
- Admin management tables still contain illustrative sample rows; full admin CRUD, question authoring, practical review workflows and credential issuance are not yet implemented.
- No payment processing, email verification, file uploads or production credential registry is included.
- Do not deploy publicly until you publish and test Firestore rules, enable Authentication, configure the first admin custom claim and test with separate learner/admin accounts.
- Firebase web config is client-side configuration, not an Admin SDK secret. Never commit service-account JSON or private keys.

## Local run
Serve this folder with a local web server (for example VS Code Live Server). ES modules and Firebase authentication do not work reliably when opening `index.html` directly as a `file://` URL.
