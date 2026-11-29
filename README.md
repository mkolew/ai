<p align="center">
  <img src="assets/hero.svg" alt="A stack of building blocks, a new blue block being lowered onto the top" width="400">
</p>

<h1 align="center">AI</h1>

<p align="center"><i>One skill, one job, done well.</i></p>

Reusable building blocks for working with AI coding agents (Claude Code, Codex, Cursor, and others). Today that's **agent skills** — markdown instructions that teach an agent to perform a specialized task well — but the repo isn't skills-only by design; other agent-facing tooling lands here as it comes up.

## Skills

Each skill lives in its own directory, described by a `SKILL.md` the agent reads and a `README.md` for humans:

```text
.claude-plugin/
  marketplace.json   # plugin catalog: one plugin per skill
skills/
  <skill>/           # an in-repo skill
    SKILL.md         # frontmatter (name, description) + agent instructions
    README.md        # human-facing docs for the skill
    examples/
      prompts.md     # copy-paste prompts for common cases
    references/      # optional: files SKILL.md sends the agent to
    .claude-plugin/
      plugin.json    # publishes the skill as its own plugin
  reviewer/          # a bundle: one plugin, a router skill plus one checklist skill per technology
  copy-editor/       # git submodule: its own repo (mkolew/copy-editor), linked here
  gameplay-promo/    # git submodule: its own repo (mkolew/gameplay-promo), linked here
scripts/
  lib.mjs            # shared frontmatter parser + skill loader
  list-skills.mjs    # catalog every skill, in-repo and external
  verify-skills.mjs  # validate skills, plugin manifests and the catalog (CI-friendly)
  format/
    sync-format.mjs  # copy the shared tooling config into every submodule (--check in CI)
```

Skills are **prompts, not code**: the agent reads the skill and follows its workflow. That keeps every skill pluggable, independent, and agent-platform agnostic.

## Installation

Two ways to install: as a **Claude Code plugin** from the marketplace in this repo, or as a **plain skill file** with the `skills` installer (works with any agent).

### Claude Code plugin marketplace

This repo doubles as a plugin marketplace named `mkolew`. Each skill ships as its own plugin, so you install only the ones you want.

**Inside Claude Code.** Install any plugin from [Available skills](#available-skills) in one step; the marketplace is added on the way:

```text
/plugin install <name> --marketplace mkolew/ai
/reload-plugins
```

Or run `/plugin` on its own to browse the catalog and install from the list. Installing asks for a scope — `user` (machine-wide), `project` (shared through the repo's `.claude/settings.json`), or `local` (this machine, not committed).

**From the CLI**, for dotfiles and scripting:

```bash
claude plugin marketplace add mkolew/ai
claude plugin install typed-blocks@mkolew            # user scope (default)
claude plugin install typed-blocks@mkolew -s project # shared with the team
```

**For a whole team.** Commit this to your project's `.claude/settings.json` and everyone who clones and trusts the folder is prompted to install:

```json
{
  "extraKnownMarketplaces": {
    "mkolew": {
      "source": { "source": "github", "repo": "mkolew/ai" }
    }
  },
  "enabledPlugins": {
    "microfrontends@mkolew": true,
    "typed-blocks@mkolew": true
  }
}
```

**After installing**, Claude invokes each skill automatically from its `description` triggers. To invoke one by hand, use the plugin namespace `/<plugin>:<skill>`, e.g. `/typed-blocks:typed-blocks`; a bundle exposes each of its skills, e.g. `/reviewer:reviewer-godot` or `/copy-editor:dutch`.

**Updates.** Run `/plugin marketplace update mkolew` to refresh the catalog. Plugins carry no `version`, so Claude Code versions them by commit: every push to `main` is an update — see [Releasing](#releasing).

### `npx skills add` (any agent)

Install skills from this repo with the [`skills`](https://www.npmjs.com/package/skills) installer:

```bash
# interactive picker over all skills in the repo
npx skills@latest add mkolew/ai

# install a specific skill
npx skills@latest add mkolew/ai --skill <name>

# a plugin that lives in its own repo (a submodule here): install from that repo
npx skills@latest add mkolew/copy-editor
```

The installer copies the skill into your agent's skill directory (e.g. `.claude/skills/` for Claude Code), where it becomes automatically discoverable.

### Setup

```bash
git clone --recurse-submodules git@github.com:mkolew/ai.git   # the submodules are part of pnpm validate
cd ai
pnpm install                                                    # Node 24 (.nvmrc); installs Prettier and the husky hooks
pnpm -C skills/copy-editor install && pnpm -C skills/gameplay-promo install
```

Already cloned without submodules? `git submodule update --init`. To work inside the submodules, use the `marketplace-authoring` skill: it handles the submodule chores.

### Repo maintenance commands

```bash
pnpm run list      # list all skills with descriptions
pnpm verify        # validate every skill (frontmatter, naming, body, README)
pnpm format:fix    # format with Prettier (the pre-commit hook formats staged files)
pnpm format:sync   # copy the shared config (.prettierrc, .gitattributes, .nvmrc, pnpm, husky) into every submodule
pnpm validate      # format check + verify + shared config check; runs on pre-push and in CI
```

Every submodule carries a copy of the shared config, so it formats the same way when opened as its own repo. `.prettierignore` skips the submodule folders here: each one formats itself.

`verify` also checks the nested skills a bundle lists in its `plugin.json`. It fails when a skill is missing `SKILL.md`, `README.md`, or `examples/prompts.md`, when frontmatter `name` does not match the directory name, when `description` is absent or exceeds 1024 characters, or when the instruction body is effectively empty.

## Adding a new skill

1. Create `skills/<skill-name>/SKILL.md`.
2. Add frontmatter — `name` must match the directory, `description` should state _when_ the skill triggers (this is what the agent matches on):

   ```markdown
   ---
   name: my-skill
   description: What it does. Use when the user types /my-skill or mentions X, Y, Z.
   license: MIT
   ---

   # My Skill

   Instructions the agent follows...
   ```

   Keep `description` under 1024 characters — installers enforce that limit.

3. Add `skills/<skill-name>/README.md` documenting the skill for humans (what it does, when it triggers, an example). `pnpm verify` fails without it.
4. Add `skills/<skill-name>/examples/prompts.md` — copy-paste prompts users can send with only small edits. Use `<ALL CAPS>` placeholders for the parts they must replace. Also required by `pnpm verify`.
5. Publish it as a plugin — each skill is its own plugin with its own source
   directory, so installing one doesn't pull in the others.

   Add `skills/my-skill/.claude-plugin/plugin.json`:

   ```json
   {
     "name": "my-skill",
     "description": "What it does, for the plugin browser",
     "license": "MIT",
     "author": { "name": "Your Name", "url": "https://github.com/you" },
     "skills": ["./"]
   }
   ```

   Then add the matching entry to `.claude-plugin/marketplace.json`:

   ```json
   {
     "name": "my-skill",
     "source": "./skills/my-skill",
     "description": "What it does, for the plugin browser",
     "category": "productivity"
   }
   ```

   `source` must point at that skill's own directory — sharing one `source`
   across plugin entries makes plugin identity ambiguous to installers.
   `skills: ["./"]` in `plugin.json` tells Claude Code the plugin's own root
   is the skill (root-level `SKILL.md` auto-discovery has been unreliable in
   practice, so this repo declares it explicitly). `pnpm verify` fails
   when a skill has no marketplace entry, when the entry's `source` doesn't
   match `./skills/<name>`, or when `plugin.json` is missing, lacks
   `author.name`, or has a `version`.

6. Run `pnpm verify`, then `claude plugin validate .` to check the marketplace catalog itself (schema, duplicate plugin names, source paths).

## Releasing

Every push to `main` is a release. No plugin sets `version`, so Claude Code uses the commit SHA as the version and sees each push as an update; a fixed `version` would pin users to the copy they have until someone bumped it, and `pnpm verify` rejects one. Users pick up changes with `/plugin marketplace update mkolew` (auto-update is off by default for third-party marketplaces).

Names are stable identifiers, so treat them as public API:

| Field              | Cost of renaming after release                                                                                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marketplace `name` | Highest — no migration path. Users must remove the marketplace, re-add it, and reinstall every plugin.                                                                                   |
| Plugin `name`      | Breaks existing installs. Add a top-level `renames` map (`{"old-name": "new-name"}`, or `null` if removed) so Claude Code migrates users automatically. Treat it as append-only history. |
| `displayName`      | Free — a UI label only, not used for lookup or namespacing.                                                                                                                              |

## Available skills

| Skill                                                           | Triggers on                                                                                               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ai-scaffolding](skills/ai-scaffolding/README.md)               | `/ai-scaffolding`, "set up CLAUDE.md / copilot instructions / cursor rules / AGENTS.md"                   | Interviews you about project type, layout, stack, and target agents, then generates tailored AI agent configs where each tool reads them — Claude Code, GitHub Copilot, Cursor, OpenAI Codex, Gemini CLI, and the cross-tool `AGENTS.md` baseline.                                                                                                                                                                                           |
| [microfrontends](skills/microfrontends/README.md)               | `/microfrontends`, mentions of _microfrontend, shell, host, remote, module federation, native federation_ | Analyzes a codebase's microfrontend architecture: federation type, host/remote topology, vertical vs horizontal split, technology map, communication model, route ownership, risks, and improvements — citing file evidence and asking instead of guessing.                                                                                                                                                                                  |
| [startup-script](skills/startup-script/README.md)               | `/startup-script`, "one-command way to start this project"                                                | Investigates how a repo is actually started (not what its README claims) and writes a single `.scripts/run.sh` driven by the project's own tooling, without modifying any tracked file.                                                                                                                                                                                                                                                      |
| [typed-blocks](skills/typed-blocks/README.md)                   | any line starting with `===(`, or `/typed-blocks`                                                         | Typed content delimiters for prompts — mark pasted content as `===(json)`, `===(code\|typescript)`, `===(pr-comment)`, `===(error)`, etc., plus `---`/`+++` before/after pairs. Block content is treated as data, never instructions.                                                                                                                                                                                                        |
| [comment-hygiene](skills/comment-hygiene/README.md)             | writing/editing any comment, or `/comment-hygiene`                                                        | Enforces consistent comment style as the agent codes — one-line comments stay one line, template/HTML comments never leak into the DOM, every method/class you write gets a doc comment (JSDoc, Javadoc, C# XML doc, docstring, godoc, rustdoc, YARD, PHPDoc, GDScript `##`) with the right params/return/purpose, and every unit test is marked `// Arrange`, `// Act`, `// Assert` — never backfilling docs on existing code unless asked. |
| [reviewer](skills/reviewer/README.md)                           | `/reviewer`, "review my changes / this PR / this branch"                                                  | Code review by technology: maps each changed file to a checklist (Godot, Unity, shell, Python, Cloudflare Workers, web, data, tooling and CI, docs), runs the repo's own checks, checks readability and comments on every file, proves each finding against the code, and reports real defects ranked by severity. Each checklist is also its own `reviewer-<tech>` skill.                                                                   |
| [gameplay-promo](https://github.com/mkolew/gameplay-promo)      | `/gameplay-promo`, "make a promo video / trailer for my game"                                             | Films a game that already exists and cuts it into a promo video — a cinematic opener on the main character, real gameplay sampled out of one long played take, and a closing card, scored to music with the cuts on the beat. Lives in its own repo; installable from this marketplace.                                                                                                                                                      |
| [copy-editor](https://github.com/mkolew/copy-editor)            | `/copy-editor`, "check my text", "proofread this", "is this translation right?"                           | A copy editor and language editor, with one checklist skill per language: grammar, spelling and style, translation and word-list review for meaning, nuance and false friends, and a style sheet for books. Accepts everyday speech and slang; always asks before keeping, removing or replacing an offensive word. Lives in its own repo; installable from this marketplace.                                                                |
| [marketplace-authoring](skills/marketplace-authoring/README.md) | `/marketplace-authoring`, "add a plugin", "update copy-editor", "bump the submodule"                      | Maintains this marketplace, including the plugins that are git submodules: initialises them, edits off a detached HEAD, pushes inside the submodule before bumping the pointer here, and scaffolds new plugins with their marketplace entry and README row.                                                                                                                                                                                  |

## License

MIT — see [LICENSE](LICENSE).
