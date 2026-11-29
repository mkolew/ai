# Skill: marketplace-authoring

Keeps this marketplace in order, including the plugins that live in their own repositories as
git submodules (`skills/gameplay-promo`, `skills/copy-editor`). You work only inside this repo; the
skill does the submodule chores.

## Install

```bash
/plugin install marketplace-authoring --marketplace mkolew/ai
```

## What it handles

| Submodule drawback                               | What the skill does                                                          |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| Empty folders after a plain clone                | `git submodule update --init` and `submodule.recurse true`                   |
| Detached HEAD inside a submodule                 | Switches to `main` and pulls before any edit                                 |
| Pointer must be bumped after every plugin change | Commits and pushes inside the submodule first, then commits the pointer here |
| Pointer to an unpushed commit                    | Refuses: checks the submodule isn't ahead of its remote                      |
| Noisy `git status`                               | `ignore = dirty` in `.gitmodules`                                            |
| Installed users never see the change             | Bumps `version` in the plugin's `plugin.json`                                |

It also scaffolds a new external plugin (repo layout, submodule, marketplace entry, README row) and
walks through adding an in-repo skill.

## Example

> update copy-editor: add more words to the Dutch false-friends table

It switches `skills/copy-editor` to `main`, edits it, runs the plugin's `pnpm verify`, bumps the
version, commits and pushes in the copy-editor repo, then commits
`chore(copy-editor): bump to <sha>` here.

More prompts: [examples/prompts.md](examples/prompts.md).
