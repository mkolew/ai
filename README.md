<p align="center">
  <img src="assets/hero.svg" alt="A stack of building blocks, a new blue block being lowered onto the top" width="400">
</p>

<h1 align="center">AI</h1>

<p align="center"><i>One skill, one job, done well.</i></p>

Reusable building blocks for AI coding agents. Today that's **agent skills**: markdown instructions
an agent reads and follows to do one task well. Skills are prompts, not code, so they work with any
agent that loads skills.

## Skills

| Skill                                                           | What it does                                                                                                      |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [ai-scaffolding](skills/ai-scaffolding/README.md)               | Interviews you, then generates config for each AI coding agent where that tool reads it.                          |
| [comment-hygiene](skills/comment-hygiene/README.md)             | Keeps comments consistent as the agent writes code: one-line comments, doc comments, Arrange/Act/Assert in tests. |
| [copy-editor](https://github.com/mkolew/copy-editor)            | A copy editor and language editor: grammar, style, translations and word lists, one skill per language.           |
| [gameplay-promo](https://github.com/mkolew/gameplay-promo)      | Films a game and cuts it into a promo video, scored to music with the cuts on the beat.                           |
| [marketplace-authoring](skills/marketplace-authoring/README.md) | Maintains this marketplace, including the plugins that live in their own repos as git submodules.                 |
| [microfrontends](skills/microfrontends/README.md)               | Analyses a codebase's microfrontend architecture, citing file evidence.                                           |
| [reviewer](skills/reviewer/README.md)                           | Code review by technology: one checklist per stack, every finding proven against the code.                        |
| [startup-script](skills/startup-script/README.md)               | Writes a one-command `.scripts/run.sh` from how the repo is actually started.                                     |
| [typed-blocks](skills/typed-blocks/README.md)                   | Typed delimiters for pasted content (`===(json)`, `===(error)`, …), treated as data, never instructions.          |

copy-editor and gameplay-promo live in their own repos and are linked here as git submodules.

## Install

**Claude Code** (this repo is the plugin marketplace `mkolew`; each skill is its own plugin):

```text
/plugin install <name> --marketplace mkolew/ai
```

Invoke a skill by hand as `/<plugin>:<skill>`, e.g. `/reviewer:reviewer-godot`. Update with
`/plugin marketplace update mkolew`: plugins carry no `version`, so every push to `main` is a
release. To offer plugins to a whole team, add the marketplace under `extraKnownMarketplaces` in the
project's `.claude/settings.json`.

**Any agent**, with the [`skills`](https://www.npmjs.com/package/skills) installer:

```bash
npx skills@latest add mkolew/ai                  # pick from a list
npx skills@latest add mkolew/ai --skill <name>
npx skills@latest add mkolew/copy-editor         # a plugin with its own repo
```

## Development

```bash
git clone --recurse-submodules git@github.com:mkolew/ai.git
cd ai
pnpm install                                     # Node 24; installs Prettier and the husky hooks
pnpm -C skills/copy-editor install && pnpm -C skills/gameplay-promo install
```

| Command            | What it does                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `pnpm validate`    | Format check, verify, shared-config check and tests. Runs on pre-push and in CI.            |
| `pnpm verify`      | Validates every skill, its plugin manifest and the marketplace catalog.                     |
| `pnpm format:fix`  | Formats with Prettier (the pre-commit hook formats staged files).                           |
| `pnpm format:sync` | Copies the shared tooling config into every submodule, so each formats the same on its own. |
| `pnpm run list`    | Lists every skill with its description.                                                     |

To add a skill or plugin, or to change a submodule, use the `marketplace-authoring` skill: it knows
the layout `pnpm verify` enforces and does the submodule chores. Plugin and marketplace `name`s are
public identifiers; renaming one breaks existing installs.

## License

[MIT](LICENSE)
