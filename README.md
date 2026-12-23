# Carlo Beschi

[Live site](https://carlobeschi.com/) · [Test and publish](https://github.com/carlobeschi/website/actions/workflows/site.yml)

The site is static. All links to local assets are relative. The first public version is tagged `v0.11`.

## Public routes

Home uses `./` (served as `index.html`), so navigation works at the domain root and under a preview subpath. Work, Talks, Contacts, CV and More use `work.html`, `talks.html`, `contacts.html`, `cv.html` and `more.html`. More opens *Along the way*.

The build redirects old `now.html` and `attic.html` bookmarks and their `v2/` equivalents. The old `v2/more.html` goes to Talks. At the root, `more.html` with a TV or channel parameter or the `#index` fragment redirects to Talks with JavaScript. Other parameters and fragments survive. A bare `more.html` now opens *Along the way*.

## Publishing workflow

GitHub Pages is the official site. The site source lives at the repository root. The build creates redirects for old /v2/ bookmarks. All pages keep noindex until the indexing decision changes.

1. Start a feature branch from the latest origin/main. Test and commit locally. Run `npm run preview` at [the fixed local address](http://127.0.0.1:64412/) and rebuild after edits. Keep private material outside the public repository.
2. On approval to push, push the branch and open a pull request for full checks. The branch is public. Pages remains unchanged.
3. An explicit request to publish on GitHub Pages authorises the push and release. Merge the verified pull request into main, check the deployment and [live site](https://carlobeschi.com/), then remove the merged branch.

## Preview and test

Use Node.js 22 and Python 3. Install the development dependencies and browser binaries once.

```sh
npm ci
npx playwright install chromium webkit
npm test
```

To preview the same files that go to Pages, run `npm run build`, then `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Open [the local page](http://127.0.0.1:8000/website/).

## Pull request previews

On each successful PR run, open the **preview-pr** artifact in the Actions summary (GitHub sign-in required, retained for 14 days). Extract it and open `dist/website/index.html`. The `preview/` folder contains desktop, mobile and landscape screenshots.

For branches in this public repository, look for **Open website preview** in the PR conversation. The bot updates one comment with the tested commit and a direct link via raw.githack.com. Check the commit if a newer run is pending or failed. The archive works independently of that third-party service. Forks get the archive only.

## Publishing

Add any new public assets to the allowlist in `tests/build.mjs`. Keep unpublished work out of this public repository.

Pull requests run Playwright without deploying. On main, GitHub Actions deploys the tested files from `dist/website` only if the tests pass. Keep Pages set to GitHub Actions. On failure, download the screenshot and trace from that run within five days. Open the trace locally with `npx playwright show-trace path/to/trace.zip`.

Pushes to main run the `test:quick` checks on desktop and touch-sized mobile Chromium. The quick checks cover the homepage, island articles, talks, Along the way and old bookmarks. A newer push cancels superseded tests without interrupting an active Pages deployment.

Pull requests and manual runs use the full suite. Before a release, choose **Test and publish → Run workflow**. Leave the publish checkbox off for a test-only run. Only main can be deployed.

Chromium and WebKit run on separate runners. Each builds once while installing Chromium or pulling the official Playwright image matching the installed package. The preview combines the Chromium build with screenshots from both jobs. Pushes to main run a single Chromium job and publish the exact directory it checked.

The full suite covers desktop Chromium, mobile WebKit and landscape Chromium. It checks navigation, images, layout and dialogue behaviour. LinkedIn destinations are checked without sending requests to LinkedIn.

## Photo to-do

- [ ] For launch, choose 12 photos for /me and review their captions. Mix work and everyday life, serious and playful moments, early days and recent years. Alternate portraits with places and objects. Favour vertical shots where they work well in the enlarged print.
- [ ] After launch, explore a pool of 30–40 photos and a shuffle that preserves that mix across visits. The current preview already varies some frames. Expanding the pool and refining the rotation can wait.

## Release notes

Home → Credits → [Release notes](https://carlobeschi.com/releases.html). Follow the [release maintenance guide](releases/README.md) after publishing. Suggest a version for user-facing changes. Reserve 1.0 for Carlo’s launch decision.
