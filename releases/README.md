## Maintaining release notes

After deployment, suggest a version and explain the user-visible change in a sentence. Use a patch for refinements, a minor version for a new feature or reading path, a major version for a substantial change in site structure. Group related PRs. Reserve Git tags for confirmed milestones. The first tag is v0.11 and the later labels on this page are retrospective.

From a clean checkout of the merged revision, run `python3 releases/measure.py RUN_ID` using the successful pull request workflow ID. The PR head must be available locally. The script checks tree equality, builds the site and reads the GitHub Actions logs via gh. Copy only the resulting JSON object to the beginning of metrics.json. Keep the raw logs out of the repository. Do this before log expiry.

Add a row to notes in build.mjs with the same run ID. Check the generated page with npm run build. Publish the snapshot with the next change. No extra deployment is required for a change to the notes themselves. The size describes the measured revision, excluding later edits. Revisit the parser if the CI matrix or output format changes.

## AI readers

When publishing, compare the generated machines.html and llms.txt with Home, Work and the online CV. The opening line, Work heading, essays, talk list and selected source links are generated. Review the role, team size, experiment results and essay summaries by hand when they change. Check that new Work flags appear in the puzzle, Home structured data, the Markdown files and both guides. Keep More unlisted. Check the CV download and its return link after replacing the PDF.
