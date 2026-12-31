---
title: Server Identity
aliases:
    - Server Identity
    - Server Label
    - FOG_SERVER_LABEL
    - FOG_SERVER_COLOR
    - FOG_IPXE_USE_SERVER_COLOR
    - FOG_IPXE_SHOW_SERVER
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
([Remote FOG Servers](https://docs.fogproject.org/en/latest/management/web/remote-fog-servers/)). The web pages of two FOG servers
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

The sign-in page shows none of this. The network boot menu shows it only when you
turn that on, see [[#Show the server in the network boot menu]].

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

## Show the server in the network boot menu

The network boot menu can show the same server. Go to **FOG Configuration → FOG
Settings → FOG Boot Settings**. Both settings are off after an install or an
upgrade.

| Setting | What it does |
|---|---|
| **FOG_IPXE_USE_SERVER_COLOR** | The background of the menu gets the color of **FOG_SERVER_COLOR**. FOG picks white or black text, whichever is easier to read. The other `FOG_IPXE` color settings are not used while it is on. |
| **FOG_IPXE_SHOW_SERVER** | The bottom right of the menu shows the label, the host name and the IP address, for example `Production - fogserver (10.255.20.1)`. |

- Every person who can start a computer from the network sees them, without a
  sign-in. That is why they are off.
- Your own background picture stays. The color does nothing then, and the server
  text is a line under the host line. See
  [iPXE boot menu background](https://docs.fogproject.org/en/latest/management/server/supported-customizations/#ipxe-boot-menu-background).
- A computer that starts from a storage node shows the host name and the IP
  address of that node.
- The text line can hold only plain English letters, digits and signs. FOG leaves
  out a label with another letter there, and shows the host name and the address.

## See also

- [Remote FOG Servers](https://docs.fogproject.org/en/latest/management/web/remote-fog-servers/)
- [[config|FOG Configuration]]
