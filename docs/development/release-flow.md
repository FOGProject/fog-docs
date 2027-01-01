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

FOG has one line for the current release and one line for the next release. While a
release candidate is out, there can be a third line, for the release after it. This page
says what each branch holds, and how a change gets from one branch to the next.

One question decides most of it: **is a release candidate out?** The
[releases page](https://github.com/FOGProject/fogproject/releases) shows it. A
pre-release such as `1.9.0-RC-2` is out, and the release `1.9.0` is not.

## The branches

| Branch | Update channel | What it holds | Example version | Shown as |
|---|---|---|---|---|
| `master` | none | The last full release, and nothing after it | `1.8.1` | 1.8.1 |
| `stable` | `stable` | The last full release, with the fixes and small improvements since then. A new build comes out on the 11th of each month | `1.8.1.1299` | 1.8.1-Stable |
| `dev-branch` | `patches` | The fixes and small improvements for the current release. The next build of `stable` comes from here. While a release candidate is out, it gets severe fixes only | `1.8.1.1410` | 1.8.1-Patches |
| `working-*` | `beta` follows the newest one | The next release: new features, major changes, and changes that can break something. While its release candidate is out, it takes the fixes for that candidate | `1.9.0-beta.6981` | 1.9.0-Beta. While its release candidate is out: 1.9.0-RC-Patches |
| `rc-*` | `rc` | A release candidate: the next release, ready for a last test | `1.9.0-RC-1` | 1.9.0-RC-1 |

An `rc-*` branch starts with the first release candidate. After the release it moves to
the release and stays for a while, so that servers on the `rc` channel can still update.

## How a change moves

### No release candidate is out

```mermaid
flowchart LR
    fix([Fix or small improvement]) --> dev[dev-branch]
    feature([New feature or major change]) --> working["working-*"]
    dev -->|on the 11th of each month| stable[stable]
    dev -->|merge-up| working
```

- **A fix or a small improvement** goes into `dev-branch`. A user on the `patches`
  channel gets it at once. A user on `stable` gets it with the next build, on the
  11th of the month.
- **A new feature or a major change** goes into the newest `working-*` branch.

### A release candidate is out

The example is `1.9.0-RC-2`. Its branch for fixes is `working-1.9`.

```mermaid
flowchart LR
    severe([Severe fix]) --> dev[dev-branch]
    fix([Fix or small improvement]) --> w9[working-1.9]
    feature([New feature or major change]) --> w10[working-1.10]
    dev -->|on the 11th of each month| stable[stable]
    dev -->|merge-up| w9
    w9 -->|for each release candidate| rc[rc-1.9.0]
    w9 -->|merge-up| w10
```

- **A fix or a small improvement** goes into `working-1.9`. That branch is for the release
  candidate what `dev-branch` is for `stable`. A user on the `rc` channel gets the fix
  with the next candidate. A user on `stable` gets it with 1.9.0.
- **A severe fix** goes into `dev-branch` when the current release has the bug too. Severe
  means a security bug, data loss, or that FOG cannot install, boot or image. Users of the
  current release must not wait for 1.9.0 for these.
- **A new feature or a major change** is for the release after 1.9. It goes into
  `working-1.10`. A maintainer creates that branch while the candidate is out. Before
  that, the work waits as a draft pull request.

### Always

- **Nobody makes the same fix twice.** A fix goes into one branch. A merge then carries it
  to the later branches. This is the *merge-up*.
- A later branch is never merged into an earlier one. That would give beta features to the
  users of the current release.

[Stable Release Workflow](stable-release-workflow.md) describes the build on the 11th.

## From beta to release

The example is FOG 1.9.0.

| Step | What happens |
|---|---|
| Beta | New features go into `working-1.9` |
| First candidate | `rc-1.9.0` is made from `working-1.9`, and `1.9.0-RC-1` is released. From now on, `working-1.9` takes only fixes and small improvements, and `dev-branch` takes only severe fixes. New features are for the release after 1.9 |
| Next beta | The maintainer can start `working-1.10` while the candidate is out. Then it is the beta, and each server on the `beta` channel moves to it with its next update |
| Next candidate | When the maintainer decides that it is time, `working-1.9` is merged into `rc-1.9.0`, and the next number is released. Between two candidates, `rc-1.9.0` does not change |
| Last merge | `working-1.9` is merged into `rc-1.9.0` one last time |
| Release | The candidate becomes `1.9.0`. `master`, `stable` and `dev-branch` all move to it |
| After the release | `dev-branch` takes the fixes for 1.9. `working-1.9` is deleted. `working-1.10` is the next release, and starts now if it does not exist yet |

A release candidate is for a test server. It has all features of the release, and it
gets fixes until no important problem is left.

## Version numbers

| Version | Meaning |
|---|---|
| `1.8.0`, `1.9.0` | A new release with new features. It comes from an `rc-*` or a `working-*` branch |
| `1.8.1` | A named release from `dev-branch`. The maintainer makes one when `dev-branch` holds more than small fixes |
| `1.8.1.1299` | Release 1.8.1 with 1299 commits after it, on `stable` or `dev-branch` |
| `1.9.0-beta.6981` | A build of `working-1.9`. The number only goes up. The web interface shows `1.9.0-Beta`, or `1.9.0-RC-Patches` while a 1.9.0 release candidate is out: the build has the fixes for the next candidate |
| `1.9.0-RC-1` | The first candidate of 1.9.0 |

[Version Sync Automation](version-sync-automation.md) describes how FOG makes the
number.

## Which channel to use

| You want | Channel |
|---|---|
| A server that you depend on | `stable` |
| A fix that is not in a stable build yet | `patches`. While a release candidate is out, most fixes are in the next candidate: `rc`, on a test server |
| To test the next release before it comes out | `rc`, on a test server |
| To test new features while they are built | `beta`, on a test server |

See
[[installation/server/install-fog-server#Update from a script or cron|Update from a script or cron]]
for the update command. An update to a newer release changes the database, and there
is no way back without a backup.

## Which branch to send a change to

| Your change | No release candidate is out | A release candidate is out |
|---|---|---|
| A bug fix, or a small improvement that cannot break anything | `dev-branch` | the `working-*` branch of the candidate: `working-1.9` for `1.9.0-RC-2` |
| A severe fix: security, data loss, or FOG cannot install, boot or image | `dev-branch` | `dev-branch`, when the current release has the bug. If not, the `working-*` branch of the candidate |
| A bug that only the beta has | the newest `working-*` branch | the oldest `working-*` branch that has the bug |
| A new feature or a major change | the newest `working-*` branch | ask in the issue first |

Report a security bug
[privately](https://github.com/FOGProject/fogproject/security/policy) first.

Do not send a pull request to `master`, `stable` or `rc-*`. The maintainer moves these
branches.

## How this compares with other projects

This is a common way to release software. A maintenance line for the current release
and a development line for the next one is also what Git does, with its `maint` and
`master` branches. A branch for release candidates is the *release branch* of the
Gitflow model. The special part in FOG is that a line has two branches: one that takes the
changes, and one that users follow. `dev-branch` feeds `stable` once a month, and
`working-1.9` feeds `rc-1.9.0` with each candidate. So a fix is tested before most users
get it.
