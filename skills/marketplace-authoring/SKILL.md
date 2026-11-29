---
name: marketplace-authoring
description: 'Maintain the mkolew/ai skills marketplace, including plugins that live in their own repositories as git submodules (gameplay-promo, copy-editor). Use when the user types /marketplace-authoring, or asks to add a skill or plugin to the marketplace, edit, release or bump a plugin that is a submodule, set up a fresh clone, or sync submodules ("add a new plugin", "update copy-editor", "bump the submodule"). Handles the submodule chores automatically: initialising them, switching off detached HEAD before editing, committing and pushing inside the submodule before bumping the pointer in this repo, version bumps, marketplace entries and README rows.'
license: MIT
---

# Marketplace authoring

This repo (`mkolew/ai`) is a Claude Code plugin marketplace. Plugins come in two kinds:

- **In-repo** plugins live in `skills/<name>/` (`source: "./skills/<name>"` in `.claude-plugin/marketplace.json`).
- **External** plugins live in their own repository. They are checked out at `skills/<name>/` as a **git submodule**, so the folder links across on GitHub, and their marketplace entry has `source: { "source": "github", "repo": "mkolew/<name>" }`. `.gitmodules` says which folders are submodules.

The user works only inside this repo. You handle the submodule chores so they never have to remember them.

## Rules for submodules

- **Never edit a submodule on a detached HEAD.** Before any change: `git -C skills/<name> switch main && git -C skills/<name> pull --ff-only`.
- **Inside out.** Commit and push inside the submodule first. Only then stage the pointer in this repo (`git add skills/<name>`).
- **Never commit a pointer to an unpushed commit.** `git -C skills/<name> status -sb` must not say `ahead`. Otherwise every other clone breaks.
- **One pointer bump per change.** Commit it as `chore(<name>): bump to <short-sha>` with a one-line summary of what changed.
- Every submodule in `.gitmodules` carries `branch = main` and `ignore = dirty`. Add them when missing: `git config -f .gitmodules submodule.skills/<name>.branch main` (and `.ignore dirty`).
- Commit and push only when the user asks, or when their standing workflow says to. Their personal repos push straight to `main`.

## Tasks

### Set up a clone

```bash
git submodule update --init --recursive
git config submodule.recurse true   # pull/checkout then keep submodules in step
pnpm install && pnpm -C skills/copy-editor install && pnpm -C skills/gameplay-promo install   # Prettier + husky hooks in each repo
# Submodules clone over HTTPS, which can't push without a token: push over SSH instead.
git submodule foreach 'git remote set-url --push origin "git@github.com:mkolew/$(basename "$sm_path").git"'
```

Also run the last line after adding a new submodule. If a push fails with `could not read Username`, this step was skipped.

Check with `git submodule status`. A leading `-` means the submodule isn't initialised.

### Edit an external plugin

1. Switch the submodule to `main` and pull (rules above).
2. Make the change inside `skills/<name>/`.
3. Run its own checks there: `pnpm validate` (format + verify), and `pnpm test` if it has one.
4. Bump `version` in `skills/<name>/.claude-plugin/plugin.json`, and in `package.json` if present: patch for fixes, minor for new behaviour. Installed users only get the change when the version moves.
5. Commit and push inside the submodule.
6. In this repo: `git add skills/<name>`, commit the pointer bump, run `pnpm verify`, push.

### Pull in changes made elsewhere

When a plugin repo moved on outside this checkout:

```bash
git submodule update --remote --merge
```

Then commit each moved pointer as in step 6.

### Add an external plugin

1. The user creates the empty GitHub repo `mkolew/<name>`. You can't create repos for them.
2. Scaffold it, following `skills/copy-editor/` or `skills/gameplay-promo/`:
   - `.claude-plugin/plugin.json`: name, description, version, license, author, homepage, repository, keywords
   - `.claude-plugin/marketplace.json`: one entry with `source: "./"`, so the repo installs on its own
   - `skills/<skill>/SKILL.md`: one folder per skill; frontmatter `name` matches the folder
   - `scripts/verify-skill.mjs`, and a `package.json` with the pnpm, Prettier and husky setup of `skills/copy-editor/package.json`
   - `.prettierignore`, `.lintstagedrc.mjs`, and `.github/workflows/ci.yml` running `pnpm validate`
   - `README.md`, `LICENSE` (MIT), `.gitignore`

   After adding the submodule (step 4), run `pnpm format:sync` to copy the shared config into it, then `pnpm install` inside it.

3. Commit and push the plugin repo to `main`. A submodule can only point at a pushed commit.
4. Here: `git submodule add https://github.com/mkolew/<name>.git skills/<name>`, then set `branch` and `ignore` as above.
5. Add the marketplace entry with the `github` source and a `category`.
6. Add a row to the "Available skills" table in `README.md`, linking to the GitHub repo.
7. Run `pnpm verify` (it skips submodule folders and checks only that external entries name a `repo`), then `claude plugin validate .`.

### Add an in-repo skill

Follow "Adding a new skill" in `README.md`. `pnpm verify` enforces it:

- `SKILL.md`, `README.md`, `examples/prompts.md` and `.claude-plugin/plugin.json` with `author.name`
- a marketplace entry whose `source` is `./skills/<name>`

Bump `version` in `plugin.json` on every meaningful change.

## Before you finish

- `git submodule status` shows no `+` (a pointer differing from the checkout) unless you meant to commit it.
- `pnpm verify` passes.
- Tell the user what was committed and pushed in each repo, with the short SHAs.
