---
title: Cached WinGet Install Fails with 0x8A150004
aliases:
    - Cached WinGet Install Fails with 0x8A150004
    - Opening manifest failed
description: A WinGet entry with Cache on this server fails on every host with exit code 2316632068 (0x8A150004), Opening manifest failed
context_id: winget-cached-install-fails-0x8a150004
tags:
    - 1_6-changes
    - troubleshooting
    - software
    - fog-agent
---

# Cached WinGet Install Fails with 0x8A150004

>[!info] Applies to FOG 1.6 and later

## Symptom

Every WinGet entry with **Cache on this server** turned on fails on the hosts.
The host's **Software Status** tab shows exit code `2316632068`
(`0x8A150004`). The details show:

```
[YAML:Parser] while parsing a block mapping [line 1; col 1] did not find expected key
0x8a150004 : Opening manifest failed
```

The same packages install without the cache. The FOG server shows no
download of a cached installer, because WinGet stops before the download.

## Cause

The FOG web server collapses runs of whitespace in every reply, to make HTML
pages smaller. Earlier 1.6 builds also did this to the JSON reply that sends
the FOG Agent its software entries. The cached manifest is YAML inside that
JSON, and YAML uses its spaces for structure. Each two-space indent arrived as
one space, so WinGet could not read the manifest.

`winget validate` reports a different error for a cached manifest: "Field
value is not supported. [ManifestType] Value: merged". That message does not
cause this failure. `winget install --manifest` and `winget upgrade --manifest`
accept a `merged` manifest.

## Fixed in

dev-branch, from the merge of
[fogproject#2341](https://github.com/FOGProject/fogproject/pull/2341). It
reaches stable on the next monthly merge. A reply with a JSON Content-Type now
goes out unchanged. No schema update and no FOG Agent update are needed.

## Workaround for older versions

Turn off **Cache on this server** for the entry. The hosts then install from
the internet, as before.
