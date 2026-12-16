---
title: Storage Node Log Shows "The archive results are not sent"
aliases:
    - The archive results are not sent
    - The main server did not take the archive results
    - report key not enrolled
description: Why a storage node's image archive and restore results do not reach the FOG server, and how to enroll or approve its report key
context_id: archive-results-not-sent-report-key
tags:
    - troubleshooting
    - kb
    - storage-node
    - images
---

# Storage Node Log Shows "The archive results are not sent"

>[!info] Applies to FOG 1.8 and later

## Symptom

On a storage node, the FOGImageVerify log shows one of these lines, at most
once an hour:

```text
The archive results are not sent: this node has no report key
The archive results are not sent: no pin for the main server
The main server did not take the archive results (HTTP 401)
```

Image generations on the node stay pending, and a restore of a generation on
the node does not finish.

## Cause

From FOG 1.8, a storage node sends its archive and restore results to the FOG
server, signed with the node's own report key. The FOG server makes the
change only for a key that it has enrolled and approved. See
[[1.6/management/web/storage-node#The report key of a node|The report key of a node]].

| Line | Cause |
|---|---|
| this node has no report key | The node has no key file. The storage-node install did not run on this version, or it could not make the key. |
| no pin for the main server | The node does not know the TLS pin of the FOG server, so it does not send. |
| did not take the archive results (HTTP 401) | The FOG server does not know the key, or the key is waiting for approval. |

## Fix

- Open the node in **Storage Management** and read the **Report Key** row.
- If it shows **A different key is waiting for approval**, and you rebuilt or
  reinstalled the node, click **Approve pending key**.
- If it shows **Not enrolled**, run the installer on the node again. The
  installer prints "The master accepted this node's report key." when the
  enrollment works.
- For **no pin for the main server**, check the conditions in
  [[1.6/management/web/storage-node#The report key of a node|The report key of a node]].
  The FOG server must serve HTTPS (an `http-only` install sends nothing), its
  **FOG_WEB_HOST** setting must be its IP address, and an enabled storage node
  record at that address must hold the server's TLS pin.

Nothing is lost while the results wait. The node sends them again on its next
pass after the fix.
