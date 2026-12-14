---
title: Image transfer between FOG servers
aliases:
    - Image transfer between FOG servers
    - Remote pull source setup
    - imagetransfer.pull
description: How to set up a source FOG server so that another FOG server can pull its images, what every default install needs, and what fails silently when a precondition is missing
context_id: image-transfer-between-fog-servers
tags:
    - 1_7-changes
    - reference
    - imaging
    - storage
    - security
---

# Image transfer between FOG servers

>[!note] FOG 1.7.2 and later
>This page applies to FOG 1.7.2 and later, and to `dev-branch` now. Both
>servers need it. An older source server lists no images. An older puller has
>no **Remote FOG Servers** page.

An independent FOG server can pull images from this server. The puller uses an
API token with one permission, `imagetransfer.pull`. This page describes the
source setup. See [[remote-fog-servers|Remote FOG Servers]] for the puller.

The puller starts every transfer. The source never pushes.

## How it works

1. The puller lists the images that the source offers. It sends the API token as
   a Bearer token.
2. The puller asks for a grant for one image. The source answers with a
   short-lived transfer token, the generation, the SHA-256 of the manifest, and
   the address and TLS pin of one storage node.
3. The puller reads the manifest and the files from that node. It sends the
   transfer token, not the API token.
4. The puller checks the manifest against the SHA-256 in the grant, and checks
   each file against the manifest. The node is not trusted for integrity.

The transfer token reads one generation of one image from one node. It expires
in about an hour. The grant routes are on `/api/v1` only. They accept a Bearer
token only. The older API credentials cannot mint a grant.

## Set up the source

1. Make sure the FOG API is on (`FOG_API_ENABLED`).
2. Create a role that holds `imagetransfer.pull`. See
   [[roles|Roles & Permissions]]. A role that holds `*` has it already.
3. Create an API-only user with that role.
4. Create an API token for that user. Scope the token to `imagetransfer.pull`.
   Set an expiry if you can. See [[users|User Management]].
5. For each image to share, open the image and tick **Allow remote pull**. Save.
6. Make sure the image is verified at its current generation on a node. See
   **Integrity** in [[images|Image Management]].
7. On that node, tick **Serve images over HTTPS**. See
   [[storage-node|Storage Node Management]].
8. Give the puller's admin the TLS pin that the source shows on
   **FOG Configuration → Certificates**, in the line **TLS pin for remote FOG
   servers**. The admin compares it with the pin that the puller reads.

An image without the **Allow remote pull** box is not listed, and a grant for it
answers 404. The box is off for every image after an upgrade.

A user with `*` can mint a grant with a full-scope token. Only an image with the
box ticked is readable. Scope each token to `imagetransfer.pull`.

## Preconditions

A default install pulls nothing. Set every item. Each failure shows a message,
except where the table says it is silent.

| Side | Precondition | Default | If it is missing |
|---|---|---|---|
| Source | `FOG_API_ENABLED` | on | The list fails like any API call with the API off. |
| Source | An API-only user whose role holds `imagetransfer.pull`, and a Bearer token | none | The connect test answers 401 or 403. |
| Source | The image has **Allow remote pull** ticked | off | The image is not listed. A grant answers 404. |
| Source | The image is verified at its current generation on a node | not verified | The list shows the image as not ready. A grant answers 409. |
| Source | That node has **Serve images over HTTPS** and a TLS pin | off | A grant answers 409 `no_serving_node`. |
| Puller | `SYNCREPLICATORGLOBALENABLED` | on | No pull pass runs. No error shows. |
| Puller | `SYNCREPLICATORIMAGESENABLED` | on when the row is missing | No pull pass runs. No error shows. |
| Puller | The FOGSyncReplicator service runs, with the storage account, `setpriv` and `imagepull.php` | installed | The image shows the step 2 message. |
| Puller | `remote.key` exists | made by the installer | FOG refuses to save a token. |
| Puller | The master of the target storage group is on the puller | none | The form refuses the group. |
| Puller | `.fog-pull` is on the same file system as the storage root | true on a default install | The image shows the step 2 placement message. |
| Puller | Free space for the changed files of the image, plus 256 MiB | none | The image fails with the space needed and the space free. |
| Puller | The puller reaches the web address of the source, and port 443 of the storage node | none | **Unreachable since** or the error of curl. |
| Puller | The `remoteserver` permission for the admin | no role | The page is not available. |

Two failures show no error. If a puller shows no pull at all, check the two
`SYNCREPLICATOR` settings first. If the source lists an image as not ready, check
the integrity state and the HTTPS box of the serving node.

## Old versions

The source routes and the puller page ship in the same release. A source server
without slice 3a has no list route. A puller that talks to it lists no images. A
puller without slice 3b has no page to pull from.

## A stolen portable server

The puller keeps the API token in its database, encrypted with `remote.key`. Root
on the puller has both. Revoke the token on the source if you lose a puller. An
expiry on the token limits the time.

## See also

- [[remote-fog-servers|Remote FOG Servers]]
- [[https-deploy|HTTPS Image Deploy]]
- [[images|Image Management]]
- [[storage-node|Storage Node Management]]
