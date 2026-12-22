# Pathfolio

**200 résumés. One opening.**

Imagine hiring one intern. You open the first résumé and read every line. By the 87th, the same templates, buzzwords and lists of skills blur together. You see “Generative AI” again and move on.

**You just skipped Brenda’s award-winning project.**

Brenda built an AI tool that turned a butterfly image into a bank card chip design. She checked it against the standard layout to make sure it covered all six required contact areas. A recruiter scanning a skills list could miss the most interesting part of her work.

Pathfolio turns a résumé into an interactive portfolio. Employers can open the project, see the design and ask Brenda how she tested it. Students can show the decisions behind their work and try tasks from a job before applying.

![The opening slide shows three nearly identical résumés. Brenda’s is number 87 of 200.](docs/intro.png)

## Run the demo

Use Node.js 22.13 or later with built-in SQLite. Node.js 24 is recommended. Start the server from the repository root.

```sh
npm start
```

Open [Pathfolio](http://127.0.0.1:4173/). The three slides, sample portfolios, applicant review and role demos work without an account or API key. There are no npm dependencies to install.

On macOS, you can also double-click **Pathfolio.command**. Press Return at the optional key prompt to skip AI. The launcher opens your browser and keeps any key you enter in the server process for that session. Leave Terminal running and press Control-C to stop.

## Camera swipes

In [Discover](http://127.0.0.1:4173/#discover) or [applicant review](http://127.0.0.1:4173/#review/demo-software), choose **Camera swipes** and allow camera access. Hold one hand near the center of the mirrored preview until prompted. Move left to **Like** and open the journey or right to **Pass**. Center your hand again before each swipe. In applicant review, gestures save the same decisions as the buttons.

Use HTTPS or localhost with an internet connection. After permission, the browser downloads MediaPipe from jsDelivr and the hand model from Google Cloud Storage. Video is processed locally. Choose **Stop camera** to turn it off. Leaving the deck or hiding the tab also stops capture.

## Hackathon walkthrough

The 200 applications are an illustrative hiring scenario. Advance at your own pace with the arrow keys, on-screen controls or a horizontal swipe. Select the Pathfolio logo to replay the opening. The links below use the default local server.

| Slide | What to say |
| --- | --- |
| [01 · Problem](http://127.0.0.1:4173/#intro) | “Imagine 200 applications for one internship. How many times can you read the same list of skills before you start skimming? You just passed résumé 87. Let me show you what you missed.” |
| [02 · Solution](http://127.0.0.1:4173/#intro/solution) | “Pathfolio lets us open the project behind that line. Brenda’s tool turned a butterfly into a chip design. The hard part was keeping all six contact areas intact.” |
| [03 · Impact](http://127.0.0.1:4173/#intro/impact) | “Now I can ask Brenda how she tested that design. She gets to explain her engineering decisions, and I can hear how she thinks.” |

**Go straight from the pitch to the product.** Select **Explore Brenda’s portfolio → View projects → Gen-AI Smart Cards**. Open **Explore project** and scroll through the gallery from the butterfly design to the contact layout. Press Escape to return to the profile. Opening the portfolio leaves the shortlist unchanged.

Choose a perspective for the rest of the demo.

- **Employer** — Open the [candidate gallery](http://127.0.0.1:4173/#discover/overview) and choose **Journey** on Brenda’s card. Select **Temasek Polytechnic** in her highlights to see the project, award and suggested interview question. Then open the [software internship preview](http://127.0.0.1:4173/#review/demo-software) to see skill matches for a specific job.
- **Employee** — Open the [AI Trainer town](http://127.0.0.1:4173/#jobs/linkedin-4399894425). Choose **Stations → Module lab** to arrange the steps of an AI lesson, or **Start shift** to try the nine activities in order. **Role details** opens the job description. Practice progress stays in the browser and is separate from applications.

## Explore hiring and job search

**Skip to Discover** opens the candidate deck. **Find jobs** opens job search. Inside the app, switch between **Employee** and **Employer** in the header. Switching views keeps your account and permissions. To test both account types, use different email addresses and switch with **Account → Log out**.

### Employer

- [Discover](http://127.0.0.1:4173/#discover) includes Daniel Quek, Brenda Lau Zhuo Min and six fictional students. Filter by field or use **Candidate overview** to search, switch between grid and list, and open a portfolio or journey. **Flip me** shows the candidate’s notes.
- **Like** shortlists the candidate and opens their journey. **Pass** advances to the next card. Swipe or press ← to like and → to pass. In a journey, use the arrows to visit stages, **Map** to see the islands and Escape to exit. The 3D view uses WebGL with a simpler fallback.
- In [My openings](http://127.0.0.1:4173/#hiring), guests can review fictional applicants. Preview decisions reset on reload. Choose **Review applicants → Applicant overview** to search or filter by status within one opening.
- In applicant review, a checkmark marks a direct skill or language match. A sparkle suggests a possible transferable skill. Hover, focus or tap to see why. Local keyword rules can miss context and never change applicant order or decisions. Discover’s highlighted traits are for display only.

To post a job, choose **Log in → Employer → Create an account**, then **My openings → Post a job**. Paste duties or import a TXT or Markdown description up to 3,000 characters. Use one duty per line. **Preview town** builds up to nine practice stations locally. Optional AI generation uses the title, description and skills. Check the exercises before posting and regenerate after changing those fields. Only the posting employer can review that job’s applications, close it or reopen it.

### Employee

Search [Find jobs](http://127.0.0.1:4173/#jobs) by title, company, location, description or skills. Filter by employment type, then choose **View role** to try a role demo. Swipe left to save and see details or right to pass. Buttons, arrow keys and **Undo swipe** also work.

Match percentages show how many distinct listed skills overlap with your published profile or draft, including common aliases. If a listing has no skills list, Pathfolio checks how many of your skills appear in its description. Guests without their own skills can explore matches with Arjun Nair’s fictional profile. The percentage measures skill overlap only. You cannot apply with the sample.

For an opening posted on Pathfolio, create an **Employee** account, publish your profile, then select **Apply with profile** and confirm the role. The employer receives a snapshot including any contact details you added. Later edits leave earlier applications unchanged. **Applied** tracks these submissions. The ten curated LinkedIn listings are snapshots and may expire. Applications for those roles happen on LinkedIn.

## Build a portfolio

Open [Create your card](http://127.0.0.1:4173/#create) in the Employee view. Sign in first if you plan to apply. Guest profiles and drafts stay in the current browser.

1. **Skills & personality** — Add skills, languages and traits. Review the editable notes. Local previews work without AI.
2. **Avatar** — Create a monogram, import an illustration, select a sample or generate an avatar from a portrait. Skills and traits suggest up to two props. **Use these settings in ChatGPT** provides the prompt and style template. **Photo depth effect only** keeps the photo recognisable and shares its front view if published.
3. **Cover & path** — Add schools first. Assign experiences and awards to a school’s castle, **Work** or **Cover only**. The first three school experiences get houses. Additional roles appear in the details panel. Expand **Journey highlights** to record a result or lesson. Check dates and placements with **Preview castle journey**.
4. **Projects** — Add project titles, summaries and landscape images, or generate missing covers locally.
5. **Publish** — Preview your journey and check any contact details. **Publish** saves the profile to your account or guest browser. **Download portfolio** creates a standalone HTML copy for sharing. Open it in a browser before sending. **Restore download** can replace your draft from a compatible export with a still avatar.

### Import a résumé or LinkedIn profile

Choose **Import résumé or LinkedIn**. Upload a text-based PDF, DOCX or TXT file up to 5 MB, or paste text. The limits are 20 PDF pages and 80,000 characters. For scans, paste the text. A LinkedIn URL adds a contact link only.

Check the extracted text. The parser looks for English headings such as Education, Experience, Projects and Skills. Put each entry on its own line, for example `Designer at Studio A | 2023 – Present`. Select **Review details**, choose the fields to keep, then **Add to draft**. Email and LinkedIn are unchecked by default. Check the suggested project covers and school placements. Repeat imports skip recognised duplicates. If **Review duplicate imports** appears in Publish, preview the proposed changes before applying them to the draft.

Import runs locally. The source file and pasted text stay in the browser. Publishing, applying and optional AI requests share the relevant fields described here.

### Optional Chrome extension

1. Start Pathfolio at the default address. In `chrome://extensions`, enable Developer mode, choose **Load unpacked** and select [linkedin-extension](linkedin-extension/). Pin **Send to Pathfolio**.
2. Open your own English LinkedIn profile, expand shortened descriptions and scroll to load the sections you want. Click the extension to open a local review tab.
3. Check grouped jobs, dates and project titles. Save only the entries you want.

The extension reads visible profile text on click and hands it to the local review form. It requests active-tab, scripting and local host access. Use it only with a trusted local server. It does not request credentials, read cookies or publish. You can also copy the text yourself and choose **Import copied LinkedIn profile** in the app.

## Configuration and storage

Copy [.env.example](.env.example) to `.env` for local settings and restart the server after changes. Keep credentials and private data out of commits and shared copies.

| Setting | Purpose |
| --- | --- |
| `PORT`, `HOST` | Defaults to `127.0.0.1:4173`. For another port, run `PORT=4180 npm start`. Use the same address to keep browser drafts available. |
| `PATHFOLIO_DATA` | Private directory for `pathfolio.sqlite`. Defaults to `.data/`. Accounts, published account profiles, jobs, application snapshots and decisions live here. |
| `OPENAI_API_KEY` | Enables optional server-side generation. Calls can incur charges and require model access and credit. |
| `OPENAI_IMAGE_MODEL`, `IMAGE_QUALITY` | Avatar defaults are `gpt-image-2.6-sunburst` and `medium`. The model must support two input images and opaque WebP output. |
| `OPENAI_TEXT_MODEL` | Overrides the defaults for profile notes (`gpt-6-luna`) and role exercises (`gpt-4.1-mini`). |
| `ACCESS_CODE`, `MAX_PER_DAY` | Optional code for all three AI actions. The avatar limit defaults to five requests per IP per day and resets on server restart. |

Generating notes sends skills, languages, traits and expression settings to OpenAI. Avatar generation sends a resized portrait, style template, props and appearance settings. The server does not store the original portrait on the account. Generating role exercises sends the job title, description and skills. Playing a published demo makes no AI calls.

Browser storage holds drafts, local media, practice progress and guest choices. Export before clearing site data. This single-server prototype needs Node and persistent storage for accounts and hiring. Static hosting supports the guest experience only. There is no email verification, password recovery or live job feed. Before public use, plan for HTTPS with `SECURE_COOKIES=1`, verified identities, recovery, abuse prevention, spending controls, backups and data retention.

## Development

Run these checks before opening a pull request.

```sh
npm run build
npm test
```

The build regenerates `portfolio-template.js` for offline downloads. Run `node build-export.js ../Brenda-Pathfolio.html` to also produce a standalone example. The introduction and hiring interface stay out of portfolio downloads.

Tests cover journey placement, avatar props, skill matching, mocked avatar generation, an isolated SQLite hiring flow and profile imports. They make no paid API calls. Font licences are in [fonts](fonts/). See [job-sources.txt](job-sources.txt) for job photography credits. Bundled browser libraries include Three.js, Delaunator and MediaPipe in [mp](mp/) and document readers in [import/lib](import/lib/README.md).
