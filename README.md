# Skillified

**Prove what you can actually do.**  
Learn. Demonstrate. Get Verified.

Skillified is a skills-first learning and assessment platform. The first version includes a public marketing site, learner workspace, practice assessments, admin workspace and a credential verification interface.

## Initial skill categories
- Digital Marketing
- Graphic Design
- MS Excel
- Coding / Programming
- AI Tools & Productivity
- Video Editing

## Run locally
This is a static front-end prototype. Open `index.html` in a browser or serve the folder with any static web server.

## Demo access
- Learner: `learner@skillified.demo` with any password of at least 6 characters
- Admin: `admin@skillified.demo` with any password of at least 6 characters

Demo sign-in and learner progress are stored in browser localStorage. This is **not production authentication** and must not be used for real accounts or sensitive data.

## Current implementation
- Responsive public landing page and skill catalogue
- Learner login and registration flows (local prototype)
- Learner dashboard, learning paths, practice assessments, profile and credential area
- Admin login and management views for learners, skills, assessments, question bank, practical reviews, credentials, reports and settings
- Public credential lookup interface
- Search/filter interaction in admin tables

## Production work still required
Before public launch, connect a secure backend (for example Firebase Authentication and Firestore or an equivalent service), enforce role-based access on the server, implement password reset and email verification, persist records securely, add admin audit logging, build assessment randomisation and integrity controls, implement practical rubric review and credential issuance/revocation, and configure privacy/terms and backups.

AI-generated assessment questions must be reviewed by qualified subject experts. Similarity checks can support review but should not be represented as foolproof cheating detection. Only use learning materials and video content with appropriate rights and permissions.

## Development status
Initial UI and front-end prototype. No real authentication, payments, email delivery, database, or production credential registry is connected yet.
