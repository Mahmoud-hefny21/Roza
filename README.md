# Our Little Story

An illustrated December story with a photographic hero, sealed letter, interactive Christmas tree, scrapbook, timeline, live clock, five gifts, music and a final dedication.

## Make it yours

Open [src/data/site-content.ts](src/data/site-content.ts) in a text editor. Change the text inside the quotes. Keep the punctuation around each entry. Save and refresh the browser. The names and events are fictional. All media is local.

1. **Photos.** Copy your JPEGs to [public/images](public/images) and replace the files in the table below. Use the exact lowercase filenames. For PNG or WebP, change the matching path in the content file too. A file saved at `public/images/paris.webp` uses the path `/images/paris.webp`. Update the corresponding `alt` descriptions for screen readers.
2. **Music.** Replace [public/music/story.mp3](public/music/story.mp3) with your MP3. Set `music.title` to its name. Change `music.path` if using a different filename. The instrumental starts when the visitor opens the story, then loops without a visible player. Use device volume controls.
3. **Names.** Change `coupleNames.first` and `coupleNames.second`. The first person signs the letter and ending. The cover initials update automatically. Set the cover title and subtitle in `hero`. Its last word gets the script treatment. Change `hero.line` for the sentence beneath the names.
4. **Date.** Set `relationshipStartDate` to a date like `2025-02-14` for midnight UTC. For a precise instant include the offset, such as `2025-02-14T19:30:00+02:00`. The counter uses elapsed 24-hour days and stays at zero before that time. The printed date uses UTC.
5. **Love letter.** Change `letter.title`, `letter.body` and `letter.closing`. Paste paragraphs between the two backticks around the body. Leave a blank line between paragraphs. Avoid backticks and dollar signs followed by opening braces inside the text.
6. **Memories.** Copy one complete entry inside `memories`, including its braces. Separate entries with commas. Change `image`, `alt`, `caption` and `story`. To remove one, delete that entry and its trailing comma. Keep at least one. There is no gallery limit. The tree takes the first seven items from `ornaments` followed by `memories`.
7. **Timeline.** Edit `timeline` in chronological order. Each entry takes a date, title and description. The optional `memory` number selects a gallery photo starting at 0. Recheck these numbers after removing or reordering photos. Delete the memory field to show just the text.
8. **Gift messages.** Edit each title and message inside `gifts`. Copy or remove complete entries to change the count.
9. **Final surprise.** Edit `final.message` between its backticks. Line breaks are preserved. Change `final.signature`, the final photo, its alt text and the background as desired.

| File in public/images | Use |
| --- | --- |
| hero.jpg | Full-screen wide photograph after opening |
| couple-01.jpg | Portrait in the finale |
| memory-01.jpg through memory-05.jpg | Scrapbook, tree and timeline |
| tree-01.jpg and tree-02.jpg | First two photo ornaments |
| background.jpg | Night sky behind the finale |
| cover.webp and portrait.webp | Landscape and portrait cover illustrations. Keep both for the default design. |
| fir.webp, stationery.webp and gifts.webp | Decorative tree, letter backdrop and three gift designs in a single strip |

## Hidden notes and sound

The first visit stops at the sealed letter. Open it and close the reader to reveal the remaining chapters. Swipe down the page or choose **Continue our story** to go to the tree. Returning to the cover resets this sequence.

The same [content file](src/data/site-content.ts) holds the extra messages.

- Tap the glowing heart above the cover title to toggle `coverNote`. A locked entrance hides this note.
- Select the star at the top of the tree for `treeNote`. The discovery count tracks ornaments opened directly.
- Swipe through the mobile album or use its arrows. Open a photograph and use swipes or the left and right keyboard arrows. Escape closes the viewer.
- Set the optional `detail` field of each timeline item for its expandable memory.
- Choose **Count every second** to switch the clock to total seconds.
- Open all gifts to reveal `giftNote`. Discovery progress lasts until you return to the cover or reload.
- Choose **Make a wish** in the finale to light up the sky and show `final.wish`.

The music keeps playing while you scroll, open a memory or return to the cover. Some mobile browsers may need the next tap after a password check. Optional winter ambience and sound effects default to off. Change `music.breeze` or `music.effects` to `true` to layer them over the music. The chapter menu has been removed. Use the scroll links or the Back to cover link at the end.

The cover artwork, title and subtitle are public. The metadata keeps search indexing disabled by default.

Use centered subjects for square crops. Export JPEGs around 1600–2200 pixels on the long side and strip GPS metadata. For a previously published image, use a new filename and update its path if a cached copy persists. See [stock photo sources](PHOTOS.md).

## Preview and verify

Use Node.js 24 LTS or a compatible newer release. In a terminal opened in this folder run

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). In Windows PowerShell, use npm.cmd if npm scripts are blocked. Stop the server with Ctrl+C before running a production build.

```sh
npm run build
npm test
npm start
```

The browser tests launch their own production servers on ports 3891 and 3892. They use Edge on Windows. Elsewhere install Chromium with `npx playwright install chromium`. Tests exercise the supplied sample layout, media, keyboard dialogs, all gifts, navigation, counter, accessibility scans and password sessions. Check your own crops and text wraps after edits.

## Optional password and personal media

Click **Open Our Story** to show the heart lock when a password is configured. Wrong guesses get playful replies with unlimited retries. Change the public clue in `password.hint` in the content file, or set it to an empty string to hide it. Leave the password itself out of the clue. The local workspace uses a sample passcode. The ZIP and Git exclude `.env.local`, so a new deployment stays open until you set the variable. Copy `.env.example` to `.env.local` and set `STORY_PASSWORD` to a long random password. Restart the server. On Vercel set the same variable in each relevant environment and redeploy. Never use a NEXT_PUBLIC_ prefix. The password setting in the content file reads this server variable automatically. Change `password.hours` to adjust session duration.

The server checks the password before returning personal story data and signs an expiring HttpOnly SameSite cookie. Production sessions require HTTPS apart from localhost browser exceptions. Change the secret and redeploy to invalidate existing cookies on the updated deployment. Already opened pages can still display their content. Use hosting rate limits for a public endpoint.

**Photographs and music are publicly reachable by URL.** The cover, title and subtitle are visible before sign-in. Files in the [Next.js public folder](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder) and optimized image URLs are outside the story gate. For sensitive material keep the GitHub repository private and enable [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection) covering production, previews and old deployments before uploading. Check plan availability and test direct image URLs in a signed-out browser. If full protection is unavailable, keep sensitive files offline until you have private storage and authenticated media delivery.

## GitHub and Vercel

1. Create an empty private GitHub repository. Review what you are committing and exclude private files you do not want uploaded. The ignore file excludes local secrets, dependencies and build output.
2. In the project folder run the following, replacing the example repository URL.

```sh
git init -b main
git add .
git status
git commit -m "Build Our Little Story"
git remote add origin https://github.com/YOUR-NAME/our-little-story.git
git push -u origin main
```

3. In Vercel choose Add New Project, [import the GitHub repository](https://vercel.com/docs/git/vercel-for-github) and keep the Next.js preset and repository root. Leave the default build and output settings. This project requires a server runtime for the entrance.
4. Set the optional environment variable, deploy the sample first and verify your access settings. Push your customized version after reviewing privacy. Check the deployed link on a phone, including audio and a direct media URL.


## Snowfall

[Snowfall.tsx](src/components/Snowfall.tsx) renders one fixed canvas above the page. It ignores pointer events, pauses in hidden tabs and stops when the browser requests reduced motion. The density calculation in resize scales with viewport area. The settle animation in [globals.css](src/app/globals.css) adds snow to alternate photo ornaments and gift lids. These are decorative effects and require no personal content.

