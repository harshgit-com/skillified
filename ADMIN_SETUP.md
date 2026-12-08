# Skillified administrator access

The only administrator account is **thecoder531@gmail.com**.

## Sign in

1. Open Skillified and choose **Administrator access**.
2. Select **Continue with Google**.
3. Choose **thecoder531@gmail.com**.

No separate admin password, custom claim, Cloud Shell command, or manual user provisioning is required. Google must return a verified email for this account.

## One-time Firebase setup

After this change is deployed, publish the repository's updated `firestore.rules` in Firebase Console:

1. Open Firebase Console → **skillified-b5a07** → **Firestore Database** → **Rules**.
2. Replace the existing rules with the contents of `firestore.rules` from the deployed version of this repository.
3. Click **Publish**.

The rules grant admin database permissions only when the authenticated Firebase token contains the exact email `thecoder531@gmail.com` and `email_verified == true`. This is enforced by Firestore, not just by hiding the admin page in the browser.

Do not add a broad email-domain rule or remove the verified-email condition. All other signed-in accounts remain learners and cannot access admin-only Firestore operations.
