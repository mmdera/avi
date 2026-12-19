# Aviyanshi — Academic Dashboard

## npm / local development
This is now an npm-managed Vite project. Install Node.js 20 or newer, open a terminal in this folder, then run:

```bash
npm install
npm run dev
```

To create and preview the production build:

```bash
npm run build
npm run preview
```

The production website is generated in `dist/`. The GitHub Actions workflow builds and deploys it automatically when you push to `main`.


A premium, responsive student dashboard designed for GitHub Pages. It uses Supabase for live storage and administrator-only editing. **You do not redeploy when adding tests, changing marks, ticking a test, or recording a reward.**

## What is included
- Public dashboard: Aviyanshi Verma, Class XII · PCB, introduction and overall performance.
- Test schedule with date, subject, marks, completion tick and reward earned.
- Overall score calculated as **total marks obtained ÷ total maximum marks across tests with marks entered × 100**.
- Reward balance = total reward earned on tests − total amount recorded as credited/withdrawn.
- Admin sign-in for adding/editing/deleting tests, updating marks, ticking completion and recording credits.
- Responsive layout for desktop, tablet and mobile.

## 1. Create the Supabase backend
1. Go to https://supabase.com and create a project.
2. In **Project Settings → API**, copy the Project URL and anon/public key.
3. In **SQL Editor**, run all SQL from `supabase-setup.sql`.
4. In **Authentication → Users**, add your own admin user (email + password). Disable public sign-ups in Authentication settings so only users you create can sign in.
5. Copy the admin user's UUID from the Users page. In the SQL policy section, replace `PASTE_ADMIN_USER_UUID_HERE` with that UUID, then run the two `CREATE POLICY` statements. (If you already ran the whole script, drop the two policies first using the DROP statements included in the SQL file.)

## 2. Connect the website
Open `app.js` and replace:
```js
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
```
with your project's URL and anon/public key. **Never put a service_role key in website code.** The public anon key is designed to be used in a browser; Row Level Security is what protects the data.

## 3. Deploy to GitHub Pages
1. Create a new GitHub repository, for example `aviyanshi-dashboard`.
2. Upload the entire project folder contents, including `package.json`, `vite.config.js`, and `.github/workflows/deploy.yml`.
2. Push all project files and folders to the repository (including the hidden `.github` folder).
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Open the published URL after GitHub Pages finishes deploying.

## 4. Daily use
- Public dashboard: anyone with the URL can view it. Aviyanshi does not get editing controls.
- You: click **Admin access**, sign in, then use **Add test**. Enter marks whenever you have them.
- Tick the circle to mark a test completed. Use the pencil to edit and × to delete.
- Set the reward earned for a test. When you actually pay/withdraw an amount, click **Record credit**. The pending balance updates automatically.

## Security and notes
- Editing is enforced by Supabase Row Level Security, not merely hidden buttons.
- Keep your admin password private and do not share it with your sister.
- This is a public read-only dashboard by design. Do not enter sensitive personal information.
- Google Fonts and the Supabase JavaScript client load from external CDNs.
- The score is weighted by maximum marks (total obtained / total possible), which is more meaningful when tests have different maximum marks.
