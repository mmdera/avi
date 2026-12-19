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

## Administrator account
The sign-in form is prefilled with the administrator email `masterminddivyansh@gmail.com`. For security, the password is **not** stored in `app.js`, the ZIP, or the public GitHub repository.

Create the account yourself in **Supabase → Authentication → Users → Add user**. Enter that email and set a strong password (the password shared in chat is weak; choose a new, unique one instead). Confirm/create the user, copy its UUID, then replace `PASTE_ADMIN_USER_UUID_HERE` in the two admin policies in `supabase-setup.sql` and run those policies in the SQL Editor. Use your new password on the dashboard's Admin access form.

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


## Added preparation schedule and reward ledger update
The supplied preparation schedule has been transcribed into `seed-preparation-test-schedule.sql` (25 tests; dates and syllabus as shown, 30 marks each). It is a one-time import: run it once in Supabase SQL Editor after the `tests` table exists. Break days are intentionally not created as tests.

For the new per-entry reward ledger:
1. In Supabase SQL Editor, open `supabase-reward-ledger-migration.sql`.
2. The administrator UUID `469a401f-fd2a-41c4-96dc-886d700c0a85` has already been inserted into the supplied SQL scripts.
3. Run the SQL once. This creates the `reward_ledger` table and its public-read/admin-write policies.
4. Push the updated website to GitHub. The ledger balance can then be added from the dashboard. Each pending entry has its own **Transfer to credit** button; clicking it moves that entry from pending to credited without entering the amount again.

The existing `reward_credits` table is retained for any older credit records. New manual reward entries use `reward_ledger`. Test rewards and ledger entries both contribute to the earned balance.


## Important: fix missing tests and use the new credit controls
For the latest build, run **`supabase-repair-and-import.sql`** in Supabase SQL Editor. This single script creates/repairs the three required tables, installs public-read/admin-write policies using the configured admin UUID, and imports all 25 schedule rows. It is safe to run again: the schedule is keyed by date + subject + syllabus and uses `ON CONFLICT` to avoid duplicates. You no longer need to run the older separate schedule seed or reward-ledger migration files.

The dashboard now has two separate administrator actions:
- **Add credit**: records money already paid/withdrawn. Every direct credit adds to the **Total Credited** box.
- **Add ledger balance**: creates a pending ledger entry. Its **Shift to credit** button marks that exact entry as credited; it is then included in the same cumulative **Total Credited** box and removed from pending.

The top Total Credited card equals direct credits + all ledger entries shifted to credited. Pending balance equals unshifted ledger entries + test rewards.


## Automatic test rewards (marks ÷ 4)
The latest version calculates every test reward automatically as `marks obtained / 4`. The reward preview updates as marks are typed. Saving marks stores the calculated amount in `reward_amount`.

Each test has its own `reward_credited` flag. Uncredited test rewards contribute to Reward Balance and show **In the ledger**. Admins can click **Move to credited** on that test; the reward then moves out of Reward Balance and into Total Credited, and the public status changes to **Reward has been granted**.

Before deploying this version, run `supabase-test-reward-migration.sql` once in Supabase SQL Editor. It adds the `reward_credited` column and recalculates saved test reward amounts using marks ÷ 4. Then push the updated project to GitHub.


### Reward bonus threshold
The reward rule is now: **₹10 for marks ≥ 27.5; otherwise marks ÷ 4**. This rule is applied consistently to the live reward preview, saved test reward amount, test ledger status, and transfer-to-credit action. The migration recalculates existing test rewards using the same rule.


## Fix for admin button and schedule rendering
This build makes the reward calculation helper globally available, binds the Admin access button with an explicit click listener, adds cache-busting query strings to JS/CSS, and displays the exact Supabase error in the schedule area instead of silently showing zero tests. It also loads test records independently of reward-table failures.

After replacing the repository files and waiting for the GitHub Pages workflow to complete, hard-refresh with Ctrl+Shift+R. The sidebar connection indicator will show the live test count or the precise error if the tests query is denied.


## Fix for `app.js` 404 on GitHub Pages
The HTML now loads `app.js` as a Vite module entry (`type="module"`). Vite bundles it into `dist/assets` and rewrites the built HTML to the generated asset path. Do not manually point the deployed HTML to a raw `/app.js` file.

For deployment, upload the **contents** of this project folder to the repository root (index.html, app.js, style.css, package.json, vite.config.js, and `.github/workflows/deploy.yml`). Keep the workflow's Pages artifact path set to `./dist`. After pushing, verify the Actions build and deploy jobs both finish successfully, then hard-refresh the published site.


## Minimum marks reward rule
Reward calculation now follows all three rules:
- Marks 10.5 or below: ₹0
- Marks above 10.5 and below 27.5: marks ÷ 4
- Marks 27.5 or above: ₹10 fixed

The same rule is used in the live reward preview, saved test reward, pending balance, and transfer-to-credit calculation. The updated `supabase-test-reward-migration.sql` also recalculates existing saved test reward amounts with this rule; run it only if you want existing test rewards recalculated immediately.


Correction: the zero-reward cutoff is **10.5 marks inclusive**. Scores of 10.5 or less earn ₹0; scores above 10.5 and below 27.5 earn marks ÷ 4; scores of 27.5 or more earn ₹10.
