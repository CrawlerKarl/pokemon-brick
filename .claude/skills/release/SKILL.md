---
name: release
description: Publish the public AETHERFALL site from this workshop.
disable-model-invocation: true
---

# Release the public game

Pushing `main` of `CrawlerKarl/aetherfall` publishes https://crawlerkarl.github.io/aetherfall/. Release what is merged on this
repository's `main`, not a branch.

1. Update to `origin/main` with a clean tree. Run `npm test` if this commit has no full green run yet.
2. Make `dist-aetherfall/` a fresh checkout of the public repository's `main`. If the folder already exists, check that it has
   nothing unpushed first. The build keeps its `.git` and `thunder-pass/`.
3. Start a release branch inside it, then run `npm run build-dist` alone. Do not pipe it or chain a commit to it. It takes a
   lock because two builds at once once shipped a release without its art.
4. Continue only if it exits 0 and prints `RESIDUE: none`. Then look at `git -C dist-aetherfall status --short`. Deleted
   files need an explanation, and `thunder-pass/` must be untouched.
5. Commit, push the branch and open a pull request there. Merge it, since Karl asked for the release.
6. Wait for the Pages run to finish. Open the live site and an edition link (`?skin=aetherfall`), and confirm the change is there.

Tell Karl what changed for players and what to try on the phone. To undo a release, revert its merge in the public repository.
