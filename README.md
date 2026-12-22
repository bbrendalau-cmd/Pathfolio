# Pathfolio

## Team setup

Clone this repository and use Node.js 24. Run `npm start` from the project folder and open http://127.0.0.1:4173. There are no npm dependencies to install. Each developer uses their own local database and browser drafts. Leave AI disabled or configure your own key in a local `.env` file using `.env.example`.

Create a branch for your changes. Run `npm run build` to refresh the downloadable portfolio template and `npm test` before opening a pull request. Keep credentials and private user data out of commits.

## Start on a Mac

1. Unzip the folder. Double-click **Pathfolio.command** inside it. The launcher looks for Node.js on your PATH and can also use the Node runtime bundled with the ChatGPT desktop app. If needed, install Node.js 24.
2. For AI images, enter an OpenAI API key at the hidden Terminal prompt. Press Return to skip AI. The launcher keeps a typed key in the server process for this run. Keep it private. Never put the key in your portfolio, browser form or a shared ZIP.
3. Your browser opens automatically. If needed, open [Pathfolio on this computer](http://127.0.0.1:4173). Keep Terminal running. Control-C stops the server.

The development preview provided with this project uses port 4174 and its own database. The unzipped app starts with a separate database. Use the same installation and URL each time to keep your profiles and drafts together.

### Terminal alternative

Use Node.js 22.13 or later with built-in SQLite. No dependency installation is needed. In the Pathfolio folder run the following command.

```sh
node server.js
```

The default host is 127.0.0.1 and port is 4173. To change the port use `PORT=4180 node server.js`. Opening index.html directly supports browsing only some features. Use the server for accounts, applications, AI and the photo depth tool.

## Try both roles

Use the **Employee** and **Employer** buttons in the header. Employee opens job search. Employer opens hiring. Guests can explore example openings and review fictional applicants before logging in. Preview decisions last until reload. Switching views preserves the current account and its permissions. Only an employer account can post jobs or review its own real applicants. Only an employee account can submit applications.

- **Employer** — Choose Log in → Employer → Create an account. Post an opening in My openings. Each job has its own applications. Review applicants, swipe left to shortlist and open the journey, or swipe right to pass. Use the status filter to revisit decisions. Close or reopen the job from My openings.
- **Job seeker** — Use a different email to create a Job seeker account. Open Create your card, fill out the steps below and publish. Find jobs searches titles, companies, locations, descriptions and skills. Use the employment type filter, swipe left to save and see details, or swipe right to pass. The buttons and arrow keys also work. Use Undo swipe for the last choice. Open a job posted directly on Pathfolio, select Apply with profile and confirm the employer and role. The employer receives the portfolio as it was when you applied, including the contact email if you added one. Updating your portfolio leaves earlier applications unchanged.
- **Guest** — The home page opens Employer → Discover. Choose **Like** to shortlist someone and see their journey, or **Pass** to see the next profile. Select **Employee** to browse jobs. Ten curated LinkedIn listings open on LinkedIn for applications. The summaries are snapshots and availability can change. Discover includes Daniel Quek, Brenda Lau Zhuo Min and six fictional student cards. Opening a journey shows highlights first when available. Select a highlight to explore its stage or project. In Cover & path, expand Journey highlights under a school or role to add a result or lesson. Guest drafts, saves and shortlists stay in that browser. Sign in first to build a portfolio for applications. To switch roles, select Account → Log out.

## Import a résumé or LinkedIn profile

In **Create your card**, choose **Import résumé or LinkedIn**. Upload a text-based PDF, DOCX or TXT file up to 5 MB, or paste profile text. For LinkedIn, use a saved profile PDF or copy the profile sections. A LinkedIn URL alone adds a contact link. Pathfolio does not fetch the page or sign in to LinkedIn.

Check the extracted text, then choose **Review details**. The local parser looks for English headings such as Skills, Languages, Personality, Education, Experience, Projects and Awards. Use one entry per line, for example `Designer at Studio A | 2023 – Present` or `Campus map: An accessible wayfinding app`. Scans need pasted text. Complex layouts may need corrections. The limits are 20 PDF pages and 80,000 characters.

Select the details to keep and choose **Add to draft**. Email and LinkedIn are unchecked by default because they appear on the published journey and in downloads. Existing entries are kept, and exact duplicates are skipped. New drafts can use a starter avatar with local skill badges. Change the illustration in Avatar, check the dates and castle assignments in Cover & path, then add project images and review before publishing.

Import runs in the browser without an API key. Only the selected draft details and avatar are saved. The source file and pasted text are not uploaded. Publishing, applying, and using AI later share the relevant fields as described below.

### One-click import in Chrome

1. Start Pathfolio at http://127.0.0.1:4173. Open `chrome://extensions`, enable Developer mode and choose **Load unpacked**. Select the repository's `linkedin-extension` folder. Pin **Send to Pathfolio**.
2. Open your own English LinkedIn profile at www.linkedin.com/in/… and scroll to load the sections you want. Expand any shortened descriptions. Click the extension once. It opens a new local review tab. If you see an exclamation mark, hover over the extension for guidance.
3. Review the suggested fields. LinkedIn groups some jobs by company, and layout changes or collapsed sections may cause missing or misclassified details. Check project titles derived from Selected Work. Save only the entries you want.

The extension uses activeTab and scripting on click and requests local host access for the handoff. Only run it with a trusted Pathfolio server at the default address. It reads rendered text, keeps selected sections in memory, and fills the local review form. It does not request credentials, access cookies, or publish. For a setup-free alternative, copy your profile text and choose **Import copied LinkedIn profile** inside the import dialog.

Avatar initials and geometric project covers are rendered locally. Existing cards can use **Create a monogram avatar** in Avatar and **Generate missing project covers** in Projects. Roles with dates entirely within one school's timeline go to that school. Other roles go to Work. Generated projects follow matching awards or schools, then Work or the last available stage.

## Browse the overviews

In **Find jobs → Overview**, the [job menu](http://127.0.0.1:4173/#jobs/overview) shows every active opening, including roles you saved or passed. Search by role, company or skill, or filter by employment type. Choose a hot dog for the description or select **Try demo** for the interactive town. Use the arrows to cycle through featured roles. The icons in the floating toolbar open search and switch between grid and list views.

In **Discover → Candidate overview**, the [candidate gallery](http://127.0.0.1:4173/#discover/overview) shows the profiles available in Discover. Select a portrait to see a portfolio, or choose **Journey** to explore the candidate’s path. Opening a profile here leaves its shortlist status unchanged.

To see the applicants for one opening, use **My openings → Review applicants → Applicant overview**. Filter by decision or search within that opening. The employer preview uses sample profiles.

## Try a role

Select **View role** in Find Jobs or open the [AI Trainer town](http://127.0.0.1:4173/#jobs/linkedin-4399894425) as a guest or job seeker. Choose a building, open Stations, or use Start shift. The AI Trainer example covers nine tasks. Try routing sample messages in Module lab, fielding questions in Live workshop and adjusting the stock threshold in Case studio. Role details opens the job description and application options. Practice progress stays in this browser and is separate from applications.

Employers can paste duties or import a .txt or .md description with up to 3,000 characters in **Post a job**. Use one duty per line. **Preview town** builds a local example with up to nine stations. **Generate with AI** sends the job title, description and skills to OpenAI using the server key and can incur charges. It uses OPENAI_TEXT_MODEL if configured and otherwise defaults to gpt-4.1-mini. Check the simulated tasks before publishing. Changes to those fields clear the generated exercises. Regenerate to use the revised brief. Candidates can play published demos without any API calls.

## Create a profile

1. Add skills, languages and personality traits. Generate creates editable notes. A local vocabulary handles previews and provides a fallback if the text model is unavailable. With AI enabled, Generate sends those fields to OpenAI. Check what the notes say about you before publishing.
2. In Avatar, upload a well-lit portrait. Pathfolio automatically picks up to two distinct props from Step 1. Skills take priority, followed by personality traits. For example, cutting hair and crochet select scissors and yarn with a hook. Use Edit Step 1 to update the choices. New props appear in the next generated image. Editing the text does not start a paid image request. The default outfit is a white blouse with the first two buttons open. The default expression and hair come from your photo.
3. **Generate avatar** sends a resized copy of the portrait, the supplied style template and selected options to OpenAI through the server. The returned illustration becomes the avatar. The original upload is held in page memory for this step. The server does not save it to the account. The sample portrait is the illustration supplied by Brenda. Her source photo is excluded from the distribution.
4. Without a key, use the example, import an illustration or expand **Use these settings in ChatGPT** to download the template and copy the prompt. Attach your photo first and the template second, then import your result. **Photo depth effect only** is a separate local tool that retains photographic detail. Publishing that option shares a front view of the photo with the portfolio.
5. Fill in Cover & path and add projects. Include contact details only if you want employers to receive them. In **Step 03**, add your schools first. Use **Journey castle** under each experience and award. Select a school to place an experience or award in that castle. The first three experiences get individual houses on the school grounds. Additional roles appear in the details panel. Click a house to visit it. Brenda’s GovTech internship and Chinese tutoring each have a house at Temasek Polytechnic. Choose **Work** for the career stage or **Cover only** to keep an entry off the map. The cover shows the first three entries in each category. Leave unknown dates blank. Check your choices with **Preview castle journey**.
6. Preview the journey and publish. Your account portfolio is available to you and shared with each employer when you apply. **Download portfolio** exports a view-only HTML file including the avatar, journey, projects, notes and any contact details. Open in a full browser and review before sharing.

## Skill percentages in Find jobs

Cards and job descriptions show the percentage of distinct listed skills that match your published profile or draft. Jobs without a skills list show the percentage of your profile skills mentioned in the description. The comparison counts direct matches and common aliases. Guests without their own skills and employers previewing the employee view can explore matches using Arjun Nair’s fictional profile. Select **View profile** to see his portfolio. The sample cannot be submitted as an application. These percentages describe skill overlap only.

## Skill matches in applicant review

Open **My openings → Review applicants**. A white glow with a checkmark means a published skill or language appears in the opening’s skills or description, including common aliases. A sparkle marks a possible transferable skill. For example, running can suggest determination for a job that involves debugging. Hover, focus or tap an icon to read the connection. Press Escape or tap again to dismiss it. **Flip me** also shows the applicant’s own notes.

These suggestions use local keyword rules and can miss context. Treat them as interview prompts. They never change an applicant’s status or order. Discover highlights the first two skills or traits for emphasis. Only applicant review shows job matches.

## Explore

Select **Flip me** for the employer notes. Scroll to Projects, hover over a cover or choose a case study. The arrows and horizontal swipe move through images. Click a photo to enlarge it. A left swipe on a candidate opens the castle journey. Pick a stage, use the arrow keys or select Map to see all islands. Click the ground to move the character, drag to pan and use the zoom controls. Escape returns from a project or journey. The 3D view needs WebGL and includes a simpler fallback.

## Server settings and storage

For persistent settings, copy .env.example to .env in this folder and edit the private copy. The server loads it at startup. Restart after changes. The server reads img/avatar-template.png for each new image request. The image model defaults to gpt-image-2.6-sunburst using the [image edit API](https://developers.openai.com/api/reference/resources/images/methods/edit/). The text model defaults to gpt-6-luna. Both can be changed in .env. Image edits require a model supporting two image inputs and opaque WebP output. AI calls can incur API charges. A configured key only enables the buttons. Successful generation also requires model access and available API credit.

ACCESS_CODE optionally gates avatar, profile note and role simulation generation. MAX_PER_DAY is an in-memory limit per IP for avatar requests that resets on restart. Accounts, jobs, application snapshots and decisions live in .data/pathfolio.sqlite by default. PATHFOLIO_DATA can point to a private persistent folder. Keep the database and .env out of any shared copy. Drafts and local media use browser storage, which has size limits. Save an export before clearing site data.

This is a local single-server app. Static hosting alone cannot run the account and hiring service. Before inviting public users, arrange persistent hosting, HTTPS with SECURE_COOKIES=1, verified identities, account recovery, abuse prevention, spending controls, backups and a data retention policy. The prototype has no email verification or delivery, password recovery or live third-party job feed.

## Development

Run `node tests/avatar.cjs` for mocked OpenAI requests and `node tests/hiring.cjs` for an isolated SQLite account and application flow. The tests make no paid API calls. Run `node build-export.js ../Brenda-Pathfolio.html` after changing the profile renderer, styles, fonts, journey or project assets. This regenerates portfolio-template.js and the standalone example. Font licences are bundled in fonts/. The original project supplied the Three.js, Delaunator and MediaPipe files in mp/.
