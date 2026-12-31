---
title: Release Flow
description: What each FOG branch holds, how a change moves between the branches, and how a beta becomes a release candidate and then a release
context_id: release-flow
aliases:
    - Release Flow
    - FOG branches
    - FOG release cycle
tags:
    - development
    - release
---

# Release Flow

FOG has one line for the current release and one line for the next release. Each
line has its own branches. This page says what each branch holds, and how a change
gets from one branch to the next.

## The branches

| Branch | Update channel | What it holds | Example version | Shown as |
|---|---|---|---|---|
| `master` | none | The last full release, and nothing after it | `1.8.1` | 1.8.1 |
| `stable` | `stable` | The last full release, with the fixes and small improvements since then. A new build comes out on the 11th of each month | `1.8.1.1299` | 1.8.1-Stable |
| `dev-branch` | `patches` | Where fixes and small improvements for the current release go first. The next build of `stable` comes from here | `1.8.1.1410` | 1.8.1-Patches |
| `working-*` | `beta` | The next release: new features, major changes, and changes that can break something | `1.9.0-beta.6981` | 1.9.0-Beta |
| `rc-*` | `rc` | A release candidate: the next release, ready for a last test | `1.9.0-RC-1` | 1.9.0-RC-1 |

There is an `rc-*` branch only while a release candidate is out.

## How a change moves

```mermaid
flowchart LR
    fix([Fix or small improvement]) --> dev[dev-branch]
    feature([New feature or major change]) --> working["working-*"]
    dev -->|on the 11th of each month| stable[stable]
    dev -->|merge-up, so the beta has each fix| working
    working -->|for each release candidate| rc["rc-*"]
    rc -->|release| master[master]
    rc -->|release| stable
    rc -->|release| dev
```

- **A fix or a small improvement** goes into `dev-branch`. A user on the `patches`
  channel gets it at once. A user on `stable` gets it with the next build, on the
  11th of the month.
- **Each fix also goes into the next release.** `dev-branch` is merged into
  `working-*` regularly. This is the *merge-up*. Nobody makes the same fix twice.
- **A new feature or a major change** goes into the newest `working-*` branch.
- `working-*` is never merged into `dev-branch`. That would give beta features to the
  users of the current release.

[Stable Release Workflow](stable-release-workflow.md) describes the build on the 11th.

## From beta to release

The example is FOG 1.9.0.

| Step | What happens |
|---|---|
| Beta | New features go into `working-1.9` |
| First candidate | `rc-1.9.0` is made from `working-1.9`, and `1.9.0-RC-1` is released. From now on, `working-1.9` takes only fixes and small improvements. New features wait for the release after 1.9 |
| Next candidate | When the maintainer decides that it is time, `working-1.9` is merged into `rc-1.9.0`, and the next number is released. Between two candidates, `rc-1.9.0` does not change |
| Last merge | `working-1.9` is merged into `rc-1.9.0` one last time |
| Release | The candidate becomes `1.9.0`. `master`, `stable` and `dev-branch` all move to it |
| After the release | `dev-branch` takes the fixes for 1.9. A new `working-*` branch starts for the next release |

A release candidate is for a test server. It has all features of the release, and it
gets fixes until no important problem is left.

## Version numbers

| Version | Meaning |
|---|---|
| `1.8.0`, `1.9.0` | A new release with new features. It comes from an `rc-*` or a `working-*` branch |
| `1.8.1` | A named release from `dev-branch`. The maintainer makes one when `dev-branch` holds more than small fixes |
| `1.8.1.1299` | Release 1.8.1 with 1299 commits after it, on `stable` or `dev-branch` |
| `1.9.0-beta.6981` | A build of `working-1.9`. The number only goes up |
| `1.9.0-RC-1` | The first candidate of 1.9.0 |

[Version Sync Automation](version-sync-automation.md) describes how FOG makes the
number.

## Which channel to use

| You want | Channel |
|---|---|
| A server that you depend on | `stable` |
| A fix that is not in a stable build yet | `patches` |
| To test the next release before it comes out | `rc` |
| To test new features while they are built | `beta`, on a test server |

See
[Update from a script or cron](https://docs.fogproject.org/en/latest/installation/server/install-fog-server/#update-from-a-script-or-cron)
for the update command. An update to a newer release changes the database, and there
is no way back without a backup.

## Which branch to send a change to

| Your change | Base of the pull request |
|---|---|
| A bug that the current release also has | `dev-branch` |
| A bug that only the beta has | the newest `working-*` branch |
| A small improvement that cannot break anything | `dev-branch` |
| A new feature or a major change | the newest `working-*` branch. While a candidate is out, ask in the issue first |

Do not send a pull request to `master`, `stable` or `rc-*`. The maintainer moves these
branches.

## How this compares with other projects

This is a common way to release software. A maintenance line for the current release
and a development line for the next one is also what Git does, with its `maint` and
`master` branches. A branch for release candidates is the *release branch* of the
Gitflow model. The special part in FOG is that the maintenance line has two branches:
`dev-branch` gives a fix to users at once, and `stable` gives it to them once a month,
after more people have tested it.
