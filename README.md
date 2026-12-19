# Carlo Beschi

[Live site](https://carlobeschi.github.io/website/) · [Test and publish](https://github.com/carlobeschi/website/actions/workflows/site.yml)

The site is static. All links to local assets are relative. The first public version is tagged `v0.11`.

## V2 workflow

1. Start a feature branch from the latest origin/main. Work in v2 and run `npm run preview` at [the fixed local address](http://127.0.0.1:64412/). Run `npm run build` after edits to refresh the served files. Test and commit each coherent change locally. Keep private material outside the public repository.
2. On approval to push, push only the feature branch and open a pull request for full checks. The branch is public. Pages remains unchanged.
3. On separate approval to publish, merge the verified pull request into main. Check the Actions deployment and [live V2](https://carlobeschi.github.io/website/v2/).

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

Pushes to main run `npm run test:quick` on desktop and touch-sized mobile Chromium. The quick checks cover the original homepage and a visitor journey through all three v2 pages. A newer push cancels superseded tests without interrupting an active Pages deployment.

Pull requests and manual runs use the full suite. Before a release, choose **Test and publish → Run workflow**. Leave the publish checkbox off for a test-only run. Only main can be deployed.

The full suite covers desktop Chromium, mobile WebKit and landscape Chromium. It checks navigation, images, layout and dialogue behaviour. LinkedIn destinations are checked without sending requests to LinkedIn.

## V2 photo to-do

- [ ] For launch, choose 12 photos for /me and review their captions. Mix work and everyday life, serious and playful moments, early days and recent years. Alternate portraits with places and objects. Favour vertical shots where they work well in the enlarged print.
- [ ] After launch, explore a pool of 30–40 photos and a shuffle that preserves that mix across visits. The current preview already varies some frames. Expanding the pool and refining the rotation can wait.
