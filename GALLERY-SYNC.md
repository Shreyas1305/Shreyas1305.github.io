# Portfolio gallery sync

The gallery imports only the three shared folders: Videos n pic, Volunteering and Participate. Do not place confidential material in these folders: imports are public on GitHub. No filename changes are needed before uploading. New PDFs are exported page by page; photos are optimized and videos are transcoded to MP4. Existing files are retained; this is append-only. Removal or replacement of an already-imported Drive file requires manual repository maintenance. Do not publish the CERTIFICATION root, Course or Rank folders automatically.

The "Sync public Drive gallery" workflow runs hourly or manually from Actions. Public Drive listing uses gdown and can fail if Google changes its folder interface, throttles downloads, or sharing is revoked. Failed runs do not commit partial results. Check Actions for errors. The initial 29 media files are matched by name; future files are tracked by Drive ID.

GitHub Pages branch deployments are not triggered by GITHUB_TOKEN pushes. The website discovers new GitHub gallery filenames via the public contents API and uses raw GitHub media URLs for them; after a normal Pages deployment the same files also exist on the site. Public GitHub API rate limits or caching can delay discovery. A normal user commit redeploys the static site. No Google credentials are stored or published.

This automation does not create or alter Drive files. For newly scanned PDFs, preserve correct page orientation in the PDF before uploading.
