---
title: Captured Field Empty After Remote Image Sync
aliases:
    - missing capture date after remote pull
description: Why a synchronized image can have an empty Captured field and how FOG fills it in
context_id: remote-image-captured-field-empty
tags:
    - troubleshooting
    - kb
    - images
    - remote-fog-servers
    - 1_8-changes
---

# Captured Field Empty After Remote Image Sync

>[!info] Applies to FOG 1.8 and later
>The same-generation backfill is planned for a future release. Follow the
>[Core pull request](https://github.com/FOGProject/fogproject/pull/3201) for its status.

## Symptom

The destination image has an empty **Captured** field after it was successfully pulled from a remote FOG server. The source image shows its original capture time.

## Cause

FOG 1.8.1.30 copied the capture time when a pull landed a new source generation. A destination that had already pulled the current generation could keep the empty field on later syncs. [FOG issue #3050](https://github.com/FOGProject/fogproject/issues/3050)

## Fix

Once both servers run a release with the fix, the next automatic sync fills in the missing value when the source offers a verified copy and the local image still matches the last successful pull. The image files stay in place and the two generation numbers stay the same.

For a manual link, click **Pull now** on the updated destination. An older source can also fill in the field through **Pull now** if its transfer grant includes the capture time. If the source has no recorded capture time, the destination keeps its existing value.

## See also

- [[management/web/remote-fog-servers|Remote FOG Servers]]
