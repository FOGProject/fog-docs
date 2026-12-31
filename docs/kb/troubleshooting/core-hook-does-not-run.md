---
title: A Hook in the Web Folder Is Set to Active but Does Not Run
aliases:
    - A Hook in the Web Folder Is Set to Active but Does Not Run
    - Core hook does not run
description: Why a hook or an event in src/Hooks or src/Events with active = true never ran, which version fixes it, and where to keep a hook of your own
context_id: core-hook-does-not-run
tags:
    - troubleshooting
    - hooks
    - web-ui
---

# A Hook in the Web Folder Is Set to Active but Does Not Run

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#4614)

## Symptom

You change `public $active = false;` to `public $active = true;` in one of the
example hooks of FOG, or you add a hook of your own. The file is in `src/Hooks`
or `src/Events` of the FOG web folder. Nothing happens, and no log has a message
about it.

Hooks of plugins run.

## Cause

FOG loaded the class to read `$active`. The next step started only classes that
were not loaded yet, so it skipped each class that is active. FOG 1.6.0 and later
versions have this fault.

## Fix

Update to `dev-branch`. The next stable release has the fix too.

The update replaces the web folder, so the change that you made there is gone.
Make it again after the update, or move your hook to a plugin (next section).

If the file has an error, or its constructor stops with one, FOG skips the hook
and writes a line to the PHP error log of the web server. The line starts with
`FOG startClassFromFiles:` and names the class.

## Keep your hook at an update

The installer deletes the web folder and lays down a new one at each run. A file
that you added is gone from it, and an example hook is off again. The old web
folder is in `fog_web_<version>.BACKUP` in the backup folder, which is `/home` by
default.

Put your hook in a plugin of your own under `/opt/fog/plugins/`. An update does
not touch that folder. See
[[development/plugin-development|Plugin Development]] and the
[[development/storage-node-selection-hooks#Example: override the optimal node|example of a hook]].

## Workaround on older versions

Put the hook in a plugin. Plugins do not have this fault.
