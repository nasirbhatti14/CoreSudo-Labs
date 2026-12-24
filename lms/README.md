# CoreSudo Labs Internship LMS

A standalone, Spark-plan-compatible Learning Management System built with **React (Vite)**, **Tailwind CSS v4**, and **Firebase (Authentication + Firestore)**. Designed for deployment at **`https://lms.coresudolabs.dev`** on Netlify.

> **Free Spark plan only:** This app uses **no** Firebase Storage, **no** Cloud Functions, and **no** backend/server code. All authorization is enforced directly by `firestore.rules`.

---

## Features

- **Role-based access (`admin` / `intern`)** validated against `users/{uid}` with `status == "active"`.
- **Admin Console (`/admin/*`)**
  - **Applications:** Filter (`pending`/`approved`/`rejected`), view details, reject, or approve. Clicking **Approve** generates a 12-character temporary password via `crypto.getRandomValues`, creates the intern's Auth user via a secondary Firebase app instance (keeping you signed in), assigns the next sequential `internId` (`CSL-2026-0001`, ...) inside a Firestore transaction, creates `users/{uid}`, updates `applications/{id}`, and opens a **One-Time Credentials Modal** (copy fields, copy message, open Email, or open WhatsApp). The temporary password is never stored anywhere and is wiped when the modal closes.
  - **Interns:** Track progress bars, mark fee paid, mark completed, send password reset emails, and deactivate/reactivate accounts.
  - **Tasks:** Create, edit, and delete track-specific tasks with deadlines, order, required flag, and validated `https://` resource links.
  - **Submissions:** Filter by status/track, inspect submitted `https://` links and notes, and approve or request changes with feedback. Shows a **Resubmitted** badge when an intern updates links after feedback.
  - **Certificates:** Eligibility checklist (all required tasks approved + fee paid + marked completed). Generates a random non-guessable ID (`CSL-CERT-YYYY-XXXXXXXX`), saves the certificate document and links `certificateId` onto the intern's profile, previews the certificate, and downloads an A4 landscape PDF with a verification QR code.
- **Intern Portal (`/dashboard`, `/tasks`, `/tasks/:id`, `/certificate`)**
  - Forced password change on first login (`/change-password`).
  - No public signup UI; inactive or Auth-only accounts are signed out immediately.
  - Link-only task submissions (`https://` validated, optional note, no file uploads). Resubmission allowed when status is `needs_changes`.
  - Certificate locked checklist until eligible and issued; instant preview and PDF download with QR code once issued.
- **Search engine protection:** `public/robots.txt` disallows crawling, `index.html` includes `noindex, nofollow`, and `netlify.toml` sets `X-Robots-Tag: noindex, nofollow`.

---

## Step 1: Firebase Project Setup

1. Open [Firebase Console](https://console.firebase.google.com/) and create (or select) your project on the free **Spark** plan.
2. Go to **Build → Authentication → Sign-in method** and enable **Email/Password**.
   - Recommended: In **Authentication → Settings → User actions**, disable **Email enumeration protection** only if desired, or keep it enabled (the app shows safe generic messages for login and password resets).
3. Go to **Build → Firestore Database** and create your database in production mode.
4. Go to **Project settings → General → Your apps → Web app**, register a web app (e.g., `CoreSudo LMS`), and copy the config values.
5. Open `src/firebase.js` and replace the placeholder strings with your Firebase web config:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

---

## Step 2: Deploy Firestore Security Rules

Deploy `firestore.rules` from this folder so all access restrictions are active:

**Option A — Firebase Console (quickest):**
1. Go to **Firestore Database → Rules**.
2. Replace the contents with the contents of `lms/firestore.rules`.
3. Click **Publish**.

**Option B — Firebase CLI:**
```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # Select your project and point rules to firestore.rules
firebase deploy --only firestore:rules
```

---

## Step 3: Create the First Admin User

Because there is no public signup and `users/{uid}` documents are admin-locked, create your first admin account manually once in the Firebase Console:

1. Go to **Authentication → Users → Add user**.
2. Enter your founder email and a strong password, then click **Add user**.
3. Copy the **User UID** created for that user.
4. Go to **Firestore Database → Start collection**:
   - Collection ID: `users`
   - Document ID: paste your copied **User UID**
   - Add these exact fields:
     - `fullName` (string): `Nasir Iqbal`
     - `email` (string): your admin email
     - `role` (string): `admin`
     - `status` (string): `active`
     - `mustChangePassword` (boolean): `false`
5. Click **Save**. You can now sign in at `/login` and access `/admin`.

---

## Step 4: Local Development

```bash
cd lms
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

Output is written to `lms/dist/`.

---

## Step 5: Deploy to Netlify (`https://lms.coresudolabs.dev`)

1. Push the `lms/` folder to a Git repository (or keep it inside your main monorepo).
2. In Netlify, choose **Add new site → Import an existing project**.
3. Configure build settings (automatically matched by `netlify.toml`):
   - **Base directory:** `lms` (leave blank if `lms/` is the repo root)
   - **Build command:** `npm run build`
   - **Publish directory:** `dist` (or `lms/dist` if Netlify requires it without base directory)
4. Deploy the site. `netlify.toml` handles:
   - SPA fallback redirect (`/* -> /index.html 200`)
   - Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
   - `X-Robots-Tag: noindex, nofollow`
5. Add your custom domain:
   - In Netlify go to **Domain management → Add domain alias** and enter `lms.coresudolabs.dev`.
   - At your DNS provider for `coresudolabs.dev`, add a `CNAME` record:
     - **Name:** `lms`
     - **Target:** `<your-site-name>.netlify.app`
   - Enable HTTPS (free Let's Encrypt certificate provisioned automatically by Netlify).
6. In **Firebase Console → Authentication → Settings → Authorized domains**, add `lms.coresudolabs.dev` (and `localhost` for testing).

---

## Step 6: Connecting Applications from `coresudolabs.dev`

Your main website submits new internship applications directly into the Firestore `applications` collection with these exact allowed fields (enforced by `firestore.rules`):

```json
{
  "fullName": "Applicant Name",
  "email": "applicant@example.com",
  "phone": "03001234567",
  "university": "University Name",
  "track": "Python Development",
  "message": "Short motivation message",
  "status": "pending",
  "createdAt": "<serverTimestamp()>"
}
```

Ensure the `track` value matches one of the tracks in `src/utils/constants.js`:
- `Python Development`
- `AI / Machine Learning`
- `Web Development`
- `Data Analysis`
- `UI/UX Design`
- `Cybersecurity Basics`

---

## Optional: Public Verification Page on `coresudolabs.dev`

Certificates include a QR code pointing to:

```text
https://coresudolabs.dev/certificate-verify?id=CSL-CERT-2026-XXXXXXXX
```

Because `firestore.rules` allows public single-document reads (`allow get: if true`) on `certificates/{certId}` while denying collection listing (`allow list: if isAdmin()`), your main site can verify any certificate ID directly with `getDoc(doc(db, 'certificates', id))` without exposing other interns' records.
