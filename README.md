# Carlo Beschi

[Live site](https://carlobeschi.github.io/website/) · [Test and publish](https://github.com/carlobeschi/website/actions/workflows/site.yml)

The site is static. All links to local assets are relative. The first public version is tagged `v0.11`.

## Preview and test

Use Node.js 22 and Python 3. Install the development dependencies and browser binaries once.

```sh
npm ci
npx playwright install chromium webkit
npm test
```

To preview the same files that go to Pages, run `npm run build`, then `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Open [the local page](http://127.0.0.1:8000/website/).

## Publishing

Add any new public assets to the allowlist in `tests/build.mjs`. Keep unpublished work out of this public repository.

Pull requests run Playwright without deploying. On main, GitHub Actions deploys the tested files from `dist/website` only if the tests pass. Keep Pages set to GitHub Actions. On failure, download the screenshot and trace from that run within five days. Open the trace locally with `npx playwright show-trace path/to/trace.zip`.

The suite covers desktop Chromium, mobile WebKit and landscape Chromium. It checks navigation, images, layout and dialogue behaviour. LinkedIn destinations are checked without sending requests to LinkedIn.
