# jackjliu.com

Personal site for Jack J. Liu. Plain HTML, CSS, and JavaScript with no build step. It is hosted on Cloudflare, which publishes from the GitHub repository `jackliu098/jackliu098.github.io`.

## Files

```
index.html               The page. The introduction, My journey introduction, Faith statement, Beyond finance, and Contact text are written here.
testimony.html           My testimony, in seven chapters. Chapter 5 has the Selah photo, the video, and my original written testimony.
projects/specsight.html  The SpecSight slides, shown one after another, with the financial slides (18 to 21) linked at the top.
404.html                 Shown for broken links.
css/styles.css           All styling. Colors and fonts are the variables at the top.
js/content.js            Your content: today, journey, ventures, work, experience, education.
js/main.js               Builds the page from content.js and runs the constellation, contact dialog, and video. Rarely needs editing.
worker/                  The contact form's server side. Runs on Cloudflare, not in the browser.
wrangler.jsonc           Tells Cloudflare how to publish the site and run the worker.
.assetsignore            Files in this folder that should not be public on the website.
assets/
  images/                Portrait and the Rutgers Business School photo.
  photos/                Photos in Where I am today, My journey, Recent ventures, Experience & service, Beyond finance, and the testimony.
  selah/                 The Selah testimony video (under 25 MB), its poster image, and captions.
  resume/                Jack-Liu-Resume.pdf and its preview image.
  projects/              SpecSight presentation PDF and slide images. Future project files go here.
  favicon.svg            Browser-tab icon (the JL mark).
  apple-touch-icon.png   Home-screen icon on phones.
favicon.ico              The same icon for browsers that only look for this file.
robots.txt, sitemap.xml  For search engines.
```

## Preview on your computer

From this folder:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173. Stop it with Ctrl+C. The contact form does not run in this preview, because its server side only runs on Cloudflare; the dialog shows the email and LinkedIn options instead.

## Updating the site

Most content is in `js/content.js`. Each part has a short comment and, where useful, a template to copy.

| To change | Edit |
| --- | --- |
| Email, LinkedIn, GitHub, resume link, testimony page link | `links` in `js/content.js` |
| Where I am today (rewrite each semester) | `today` |
| My journey: the three paths and their moments | `journey` |
| Recent ventures | `ventures` |
| Selected work | `work` |
| Experience & service | `experience` |
| Schools, GPA, coursework | `education` |
| Introduction, Psalm 115:1, My journey introduction, Faith statement, Rethinking Networking, Beyond finance (with the restaurant photo), Contact, footer, and the photo beside Where I am today | `index.html` |
| The testimony | `testimony.html` |
| Colors and fonts | top of `css/styles.css` |

**Journey moments.** Each moment needs `when` and `title`. Leave `text` as "" until you have written it; the star still shows its date and title. Add `future: true` to moments still ahead, and they fade into the distance. A moment can also have an `image` or a `verse`, shown beside its text, and `link: chapter("making-room")` links it to a chapter of the testimony. For more than one link, use `links: [ ... ]` instead; a link with `video: "selah-dialog"` opens the Selah video on the page.

**Where the stars sit.** The map is one night sky (about 1600 × 1000 units, Christ at the center, 800 × 400). Each star's position is set by hand in `SKY` near the top of the journey code in `js/main.js`: one `[x, y, size]` entry per moment, in the same order as `js/content.js`, plus `branches` for extra lines between moments that belong together. If you add a moment, add a position for it there too (a moment without one is placed next to the last star of its path). Labels place themselves around each star and hide rather than overlap when space is tight; the star stays selectable. To give a moment the soft animated glow kept for the ones that matter most, add `highlight: true` to it in `js/content.js` (now: Finding Community at Rutgers, Sharing My Testimony, Selah — Making Room, Developing SpecSight, Rutgers Business School). Visitors can drag the map, zoom with the wheel, a trackpad pinch or two fingers, or use the − + and reset buttons; zooming far enough out of a moment or a path returns to the level above.

**Recent ventures.** List entries earliest first and give each a `term` (for example `"Fall 2026"`). Every entry shows. Once there is more than one term, each term gets a small heading, the newest term comes first, and entries inside a term stay earliest first. An entry can have `link`, or `links: [ ... ]` for more than one.

**Photos in Recent ventures.** Add `image`, `imageAlt` (what the photo shows), and optionally `imageFocus` to keep part of the photo in view when it is cropped, for example `"50% 60%"` to keep the lower middle.

**Photos in Experience & service.** Add `photos` to an entry: two photos side by side, a landscape (4:3) one first and a portrait (3:4) one second, each with `src`, `alt`, `caption`, `width`, and `height`. `focus` works like `imageFocus`.

**Typography.** Body text is upright Source Sans 3; headings are upright Newsreader. Nothing on the site is italic. Scripture (`<figure class="verse">`) is the only text with special emphasis, so personal statements stay ordinary paragraphs.

**Videos.** Cloudflare will not publish a single file over 25 MB, so shrink a video before adding it.

**Keep private files out.** Content packages come with briefs, reference documents, and drafts (`START-HERE.md`, `asset-map.csv`, `reference/`, transcripts). Don't copy them into this folder: the repository is public. `.gitignore` and `.assetsignore` list those names as a safety net.

**Use exact status words.** "Registered", "Selected for the volunteer team", "Attend events" and "Member" mean different things. Write the one your evidence supports.

**Replace the resume.** Save the new PDF over `assets/resume/Jack-Liu-Resume.pdf`, keeping the name. Then save a matching preview image over `assets/resume/Jack-Liu-Resume-preview.png`, or make one:

```bash
sips -s format png assets/resume/Jack-Liu-Resume.pdf --out assets/resume/Jack-Liu-Resume-preview.png -Z 2100
```

If the image's size changes, update the `width` and `height` on its `<img>` in the Resume section of `index.html` (now 1623 × 2100).

Keep the resume to one page. The Resume section shows that image as a single sheet inside a frame, with nothing to scroll inside it.

**Replace the photo.** Save a square image over `assets/images/jack-liu.jpg`. 800 × 800 pixels is plenty.

**If the page looks half-empty after an edit,** `content.js` has a typo, usually a missing comma or quote. Open the browser console (right-click, Inspect, Console) and it will name the line.

## The SpecSight presentation

`assets/projects/specsight-presentation.pdf` is the December 2026 version of the presentation (22 slides, 2.1 MB), used exactly as supplied. `assets/projects/specsight/` holds one 1920 × 1080 image per slide for the slides page, plus the 880 × 496 cover thumbnail used on the home page. Pages link to these files with `?v=2` so browsers and link previews fetch the new versions; raise the number if you replace them again, and update the size in the download labels on `projects/specsight.html` and in `js/content.js`.

The full business plan, the original 25-slide file, and the financial model are deliberately not in this folder. This repository is public, so anything saved here can be read and copied by anyone, even if no page links to it.

## The contact form

The "Contact Jack" button opens a dialog. It always offers your email address, a copy button, and LinkedIn. It also shows a message form, but only once the form can really deliver: the site asks `/api/contact` whether it has been set up, and hides the form if not. A message is reported as sent only after the email service accepts it.

The site runs on Cloudflare as a Worker named `jackliu098-github-io`. The code in `worker/` answers `/api/contact`; everything else is served straight from the files in this folder.

To switch the form on:

1. Create an account at [resend.com](https://resend.com) with the email address where you want to receive messages. The free plan was enough for a personal site when this was written; check their pricing page before relying on it.
2. In Resend, create an API key.
3. In the Cloudflare dashboard, open **Workers & Pages**, select `jackliu098-github-io`, then **Settings → Variables and Secrets**, and add both of these with the type **Secret**:
   - `RESEND_API_KEY`: the key from step 2
   - `CONTACT_TO`: the address that should receive messages
4. Publish the site once more (push any change) so the worker picks up the values.
5. Open the live site, select **Contact Jack**, and send yourself a message.

Until you verify your own domain in Resend, its test sender delivers only to the address you signed up with, so use that same address for `CONTACT_TO`. If you later verify `jackjliu.com` in Resend, add `CONTACT_FROM` (for example `Jack Liu website <hello@jackjliu.com>`).

The worker checks every message on the server, rejects obvious bots, and limits repeated sends from one visitor. For stronger protection, add a rate-limiting rule for `/api/contact` in Cloudflare under **Security**.

Never paste the API key into any file in this folder.

## Publishing a change

The folder structure matters: `index.html` looks for `css/styles.css`, `js/content.js`, `js/main.js`, and everything under `assets/`. Keep files in their folders.

1. Open GitHub Desktop. It lists every file you changed.
2. Type a short summary at the bottom left.
3. Select **Commit to main**.
4. Select **Push origin**.

Cloudflare notices the push and republishes the site, usually within a minute. If a change doesn't show up, refresh with Cmd+Shift+R to skip the browser's saved copy.

## How the hosting is set up

- **Code:** GitHub repository `jackliu098/jackliu098.github.io`, branch `main`.
- **Host:** a Cloudflare Worker named `jackliu098-github-io`, connected to that repository. Each push is published using `wrangler.jsonc`: the files in this folder become the website and `worker/` becomes its small server side.
- **Domain:** `jackjliu.com` and `www.jackjliu.com` are attached to that Worker. Cloudflare manages the DNS records and HTTPS.

Because the repository is named `jackliu098.github.io`, GitHub also publishes a copy at https://jackliu098.github.io. The contact form does not work on that copy, since GitHub cannot run the `worker` folder; visitors there get the email and LinkedIn options. To switch the copy off, open the repository's **Settings → Pages** on GitHub.
