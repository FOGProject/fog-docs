---
title: Server Identity
aliases:
    - Server Identity
    - Server Label
    - FOG_SERVER_LABEL
    - FOG_SERVER_COLOR
description: show which FOG server you are signed in to, with a label, a color, the host name and the IP address on every page
context_id: server-identity
tags:
    - management
    - web-management
    - web-ui
---

# Server Identity

In FOG 1.9 and later, every signed-in page shows which FOG server you are on.
Use it when you manage more than one FOG server, for example a production
server and a test server, or a server that pulls images from another one
([[remote-fog-servers|Remote FOG Servers]]). The web pages of two FOG servers
look the same, so a change can go to the wrong one.

## What the page shows

The top bar shows:

- the server's host name and IP address, always. The IP address is the one
  your browser reached. On a narrow screen only the label shows.
- the label, when you set one, as a badge.
- a colored stripe at the top of the bar, when you set a color. The badge
  takes the same color.

When a label is set, the browser tab title starts with it, for example
`Production · Hosts`.

The sign-in page shows none of this, so the server tells nothing about itself
to a person who is not signed in.

## Set the label and the color

1. Go to **FOG Configuration → FOG Settings**.
2. Open **Rebranding**.
3. In **FOG_SERVER_LABEL**, type a short name, for example `Production`,
   `Test`, `Backup` or `Remote Site`. FOG shows up to 32 characters.
4. In **FOG_SERVER_COLOR**, pick a color.

Each setting saves when you leave the field. Reload a page to see the change.

Leave both settings empty to show only the host name and the IP address. Both
are empty after an install or an upgrade.

FOG accepts the color only as six hex digits, for example `C0392B`. FOG ignores
any other value and shows no color.

## See also

- [[remote-fog-servers|Remote FOG Servers]]
- [[config|FOG Configuration]]
