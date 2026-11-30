# Scholarship Eligibility And Academic Application Tracking System

A frontend-only web app (HTML5, CSS3, vanilla JavaScript, LocalStorage) with a **Student portal** and an **Admin portal** sharing the same data.
All scholarships and accounts are **sample/demonstration data**, not real schemes.

## Structure
```
index.html      login + student registration
student.html    student portal      admin.html   admin portal
css/style.css   all styling (Flexbox + Grid, responsive)
js/common.js    LocalStorage data layer, sample data, shared UI helpers, router
js/eligibility.js  eligibility calculation
js/auth.js  js/student.js  js/admin.js
```

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@demo.edu | admin123 |
| Student | student@demo.edu | student123 |
| Student (has sample applications) | priya@demo.edu | student123 |

Reset demo data: browser DevTools → Application → Local Storage → delete `sat_db` and `sat_session`.

## Run locally
Open `index.html` in a browser, or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Demo flow for a viva
1. Student logs in, completes profile, checks Eligibility Checker, applies (upload PDF/JPG/PNG up to 2 MB).
2. Admin logs in → All Applications → Review → Approve / Reject / Request documents (remark required for the last two).
3. Student sees the new status, tracker, remarks and notification. A rejected document can be re-uploaded.

## Upload to GitHub
```
git init
git add .
git commit -m "Scholarship tracking system"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

## Deploy to Vercel
1. Push the contents of this project folder to the **root** of your GitHub repository (so `index.html` is at the repository root).
2. In Vercel, import that repository.
3. Set **Framework Preset** to `Other` and leave **Build Command** and **Install Command** empty.
4. Set **Output Directory** to `.` (the project root), then deploy.

This is a static HTML/CSS/JavaScript demo; it does not need a build step or `package.json`.

## Other deployment options
- **GitHub Pages:** repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save. Site appears at `https://<username>.github.io/<repo-name>/`.
- **Netlify:** drag-and-drop the project folder at app.netlify.com/drop (or connect the GitHub repo; no build command, publish directory `/`).

## Important limitations (demo mode)
- LocalStorage is **not secure**. Passwords are stored in plain text and uploaded documents are only *simulated* (file name and size are saved, not the file). A real system needs a backend (e.g. Firebase Auth, Firestore, Storage) with hashed passwords and secure file storage.
- Data lives only in each browser, so admin and student must use the same browser to see shared changes.
