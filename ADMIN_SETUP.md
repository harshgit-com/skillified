# Skillified administrator setup

The administrator login is restricted to **thecoder531@gmail.com**. The site checks both the exact verified email and the Firebase Authentication custom claim `admin: true`. The email allowlist alone does not grant access.

## Grant the admin permission once

1. Make sure `thecoder531@gmail.com` has signed in to Skillified with Google at least once. This creates the Firebase Authentication user record. Sign out after that first sign-in.
2. Open [Google Cloud Shell](https://shell.cloud.google.com/) while signed in with the Google account that owns the `skillified-b5a07` Firebase project.
3. In Cloud Shell, run:

```bash
git clone https://github.com/harshgit-com/skillified.git
cd skillified
gcloud config set project skillified-b5a07
gcloud auth application-default login
npm install --no-save firebase-admin
node scripts/grant-admin.mjs
```

4. Complete Google's sign-in prompt if it appears. The account needs permission to manage Firebase Authentication users in this project. If the script reports that the user does not exist, sign in once to Skillified with the approved Google account and rerun it.
5. Return to Skillified, sign out, open `/#admin-login`, and choose **Continue with Google** using `thecoder531@gmail.com`.

The script only grants the administrator claim to the one approved email. It preserves any other existing custom claims. It does not ask for or store a password, API key, or service-account private key.

## Security

- Keep `firestore.rules` published. Admin reads/writes are protected by the server-issued custom claim.
- Never grant the `admin` claim from browser code.
- Do not share Cloud Shell credentials or terminal output containing access tokens.
