# Mayank Tanwar

Personal portfolio built with React, TypeScript and Vite. A single canvas morphs between project and career illustrations as the visitor scrolls. Touch layouts include chapter navigation and controls for stepping between entries.

## Local development

Use Node.js 22.12+ on the 22.x line and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The Vite servers serve the frontend only. To run the email endpoint locally, follow [the email setup guide](EMAIL_SETUP.md).

## Netlify

The repository uses the existing Netlify site configuration in [netlify.toml](netlify.toml). The build command is `npm run build`, the publish directory is `build`, and the functions directory is `netlify/functions`. The production branch is `main`.

Keep the Gmail settings in Netlify's environment variables for Functions. The direct email link works independently of the form.

## Editing the site

- Update work history, projects and links in `src/components/Portfolio.tsx`.
- Keep the ordered work and role shapes in `src/components/Scene.tsx` in sync with those entries.
- Edit particle geometry in `src/components/geometry.ts` and transitions in `src/components/render.ts`.
- Replace `public/Mayank-Tanwar-Resume.pdf` to update the download.
