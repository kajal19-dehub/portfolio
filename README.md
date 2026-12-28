# Kajal Dwivedi · Developer portfolio

A static, horizontally navigable portfolio built with React, TypeScript, Vite, Canvas and Web Audio. Fonts and photographs are served locally. No API keys or backend are needed.

## Run locally

Use Node.js 20.19+ or 22.12+ and npm. In PowerShell, run these commands from the project directory.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL Vite prints. Use the sidebar, arrow keys, a horizontal trackpad gesture or a swipe. On phone and tablet layouts, the menu opens from the top right. Longer panels scroll vertically. Section links use hashes such as `#projects`. The sound setting stays in this browser. The operating system's reduced-motion setting skips text reveals and freezes both the portraits and the coding backdrop.

## Change the content

Edit [src/data/portfolio.ts](src/data/portfolio.ts). The biography and name also populate the HTML metadata at build time. Optional contact destinations disappear when omitted. Use an international phone number for WhatsApp. Leave availability unset to show the student status. For a public résumé, put an approved copy in `public/resume/` and set `resumeUrl` to its root-relative URL. The original PDF in the workspace is kept out of the production build.

- Replace `public/images/profile.png` and `public/images/contact.png` to update the portraits. For JPG or WebP, change the paths in the data file too. The root PNG files are original inputs. Only the copies under `public` ship.
- The ASCII converter samples the actual image on an offscreen canvas. It expects a centered face on a transparent, black or neutral gray background. Tune the defaults in `src/components/AsciiPortrait.tsx` and the contact settings in `src/components/Sections.tsx`. Set threshold to zero to disable the gray backdrop filter. Reload the page after replacing a file.
- Add a project to `projects` with a title, description, stack of technology names and optional repository or demo URL. Cards without a URL are plain articles. The grid fits up to three columns. Technology names map to icons in `Sections.tsx`. Unmapped names remain readable text.
- Add experience, education, certifications and achievements to their respective arrays. A milestone can include a root-relative logo path and credential URL.

## Check and preview

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npx.cmd playwright install chromium --only-shell
npm.cmd test
npm.cmd run preview
```

The browser installation is needed once per Playwright browser version. The test starts its own preview server using the existing `dist` folder. Rebuild before testing changes. It checks all six panels, contact targets, animation, sound, reduced motion, touch, keyboard and scrolling. The link assertions match Kajal's current content and should change when destinations are edited. Desktop and mobile screenshots go to [previews](previews/). Extra sizes and interaction frames go to `tmp/checks`.

## Static deployment

Build with `npm run build` and publish **only** `dist/` at the domain root. Review [CONTENT-TODO.md](CONTENT-TODO.md) first. The photos, email and WhatsApp number in the build will be public. The navigation uses URL fragments so a server-side route fallback is unnecessary.

| Host | Setup |
| --- | --- |
| Vercel | Import a repository containing the app, choose Vite and set the output directory to `dist`. |
| Cloudflare Pages | Connect the repository, choose the Vite preset, set the build command to `npm run build` and the output directory to `dist`. Alternatively upload the built directory through Direct Upload. |
| Cloudflare Workers Static Assets | Set the assets directory to `./dist` and use the static asset deployment workflow. No Worker script is required. |
| Netlify | Set the build command to `npm run build` and publish directory to `dist`. |

## Reference and differences

The [reference site](https://portfolio.harishankar-suresh.workers.dev/) guided the typography and navigation. The headline reads “Think. Build. Refine.” The floating words and operators are editable in `src/components/AnimatedBackground.tsx`.

On each section entry, the heading cycles through symbols and resolves from left to right in about a second. The effect is shared across all six sections in `src/components/AnimatedHeading.tsx`. Screen readers get the final title throughout, and reduced motion skips the effect.

The home portrait grows up to 620 px across on desktop. Both portraits stay in place. A few colored ASCII characters change every 180 milliseconds and return to their original values after about a second. The animation pauses when the portrait is offscreen or the browser tab is hidden.

Flipzon, WasteZero and AI Image Generator appear in that order. The timeline includes the supplied education, training and credentials, with icons where institution artwork was unavailable. The title bar controls are decorative, like those in the reference.
