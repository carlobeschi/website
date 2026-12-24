# Site checks · 19 December 2026

Local GitHub Pages build, tested in Chrome. Scope covers ten HTML files, including both versions of the home address. This is a targeted review, not a WCAG certification.

## Home and keyboard access

- The professional introduction sits below the headline. It wraps to two centred lines on narrow phones.
- Checked 1440×900, 1280×720, 1152×648, 1024×768, 844×390, 390×844, 375×812, 375×667, 360×640 and 320×568. No horizontal overflow or overlaps between tree buttons, article and film strips. At 320×568 and 360×640 the footer needs a short vertical scroll.
- Opened all 13 photo buttons in one random draw using Enter, checked enlarged images and descriptions, and closed with Escape. Thumbnails use empty alt because their buttons already name the photo. The print receives a description when opened. Checked a tree story, arrow navigation, focus return and Credits.
- Pixelation now masks pixels while leaving the original image accessible. Confirmed both island buttons have names during the animation on a fresh load. All four article links appeared in the accessibility tree.
- Opened all 16 talk images with Enter, including the archive, checked the pictures and closed with Escape. Added descriptions to the 12 enlargements that previously repeated the title and year. Added talk and year to repeated media link names.
- The attic boat has an image description. The notebook link now uses the handwritten text for its name. Decorative attic illustrations keep empty alt.

## Files and external destinations

70 distinct literal local asset and page references found in the built HTML, CSS and JS all resolve on disk. The browser also requested /favicon.ico at the host root, which returned 404 on the test server. The ten source pages retain noindex.

45 external destinations after combining time offsets and duplicate URLs. No missing destination found. **Two Vimeo embeds refused playback.**

| Group | Count | Check |
| --- | ---: | --- |
| SlideShare | 19 | Browser titles confirmed after automated HTTP requests returned challenge pages. |
| Treatwell and LinkedIn | 4 | Both articles and the profile confirmed in Chrome. The POLIMI post returned the expected page. Access without a LinkedIn session may vary. |
| YouTube | 11 | Titles and oEmbed data returned. Player metadata reported OK and permitted embedding. |
| Vimeo | 2 | Both source pages returned expected titles. Both player URLs returned a privacy error. Pavia now links directly to Vimeo from the screen, time link and list. The channel URL retains #t=2m36s. |
| External PDFs | 3 | Agile Cambridge 2017 programme (3 pages), 2023 slides (17), thesis (499). Parsed with pdfinfo. |
| Other | 6 | WordPress, The Motion, two PairBench GitHub links and two InfoQ interviews returned expected pages. |

The local CV (2 pages), poem (1) and essay (24) opened with pdfinfo. All three lack PDF structure tags. Keep the HTML CV available and prioritise tagged PDF export when updating the CV.

## Remaining checks

- The Chrome checks used simulated viewport sizes. Test on a physical phone with VoiceOver and check actual audio, playback and start times on Vimeo and YouTube. No live playback was started during this review.
- The standalone Chromium test process failed at macOS bootstrap. The new Playwright regression test was syntax-checked only. Run it in CI on the next approved push.

## 24 December 2026 · Pre-launch review

Checked the 12 main pages locally at 320, 390 and 1280 CSS pixels in Chromium with reduced motion. One visible H1 per page and no skipped visible heading levels in the initial views. The automated axe checks found no violations in these views. Keyboard checks included opening the photograph, closing with Escape and returning focus. The keynote excerpt now has selectable English captions. External players still need separate checks.

Each page has a canonical URL and a dedicated social preview. The Home alias uses the root URL. To rehearse the sitemap, run `npm run build && node tests/preview-sitemap.mjs`. This writes `dist/sitemap-preview.xml` outside the published directory. The draft leaves out the machine guide, aliases and redirects.

### Launch checklist

- [ ] Try VoiceOver on the tree, islands, TV controls and photo dialog. Check keyboard focus and contrast over the illustrations at enlarged text sizes.
- [ ] Ask a first-time visitor what Carlo works on and how they would continue a conversation. Give them five seconds before asking, without prompting them to look for a CV.
- [ ] Confirm which pages should be indexed. Update the noindex safeguards in the build and tests together. Keep redirects out of the sitemap. Check robots.txt, sitemap.xml, canonical links and the live headers after deployment.
- [ ] Compare mobile lab samples over several runs. Record field LCP, CLS and INP separately if traffic supports it.
- [ ] Check the keynote captions and playback on a real phone. Test the external video players too.
- [ ] Preview shared links in LinkedIn, Slack and WhatsApp. Verify title, image crop and destination for Home, Talks, Contacts and the CV.
- [ ] Repeat the mobile measurements for Home and Talks before deciding on performance changes.
- [ ] At launch, publish the reviewed sitemap and reference it in robots.txt. Verify the property in Google Search Console, submit the sitemap and inspect a sample of public URLs.
- [ ] Verify the website link in the CV and prepare the LinkedIn announcement after editorial sign-off.
