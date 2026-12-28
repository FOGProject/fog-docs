---
title: The List of Plugins Could Not Be Read From the Database
aliases:
    - The list of plugins could not be read from the database. Try again.
    - Service unavailable
description: FOG refuses each page while it cannot read the list of plugins; what the page means and what to check
context_id: plugin-list-could-not-be-read
tags:
    - troubleshooting
    - web-ui
    - plugins
---

# The List of Plugins Could Not Be Read From the Database

## Symptom

Each page of the FOG web interface answers with:

> Service unavailable. The list of plugins could not be read from the database.
> Try again.

On an older version you see the same text as raw data, with braces and quotes,
and you cannot sign out. A click in the menu leaves the page gray.

## Cause

A plugin can limit what a user may see and do. So FOG shows no page while it
does not know which plugins are on. The database did not answer the question:
it is starting, has no free connection, or has a damaged table.

## What to do

- Select **Try again**. A short fault of the database is then over.
- When it stays: check that the database service runs, that its disk has free
  space, and read its log.
- Select **Sign out** to leave FOG in this state. This does not sign you out of
  an external sign-in provider, because that needs its plugin. Sign out there
  too, or close the browser.

## Fixed in

The page with the two buttons is on `dev-branch` now. It is in stable with the
next release.
