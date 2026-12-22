---
title: FOG 1.7 Changes
aliases:
    - FOG 1.7 Changes
    - 1.7 Docs
description: The pages that describe what is new in FOG 1.7, gathered in one place
context_id: fog-1-7-changes-home
tags:
    - 1_7-changes
    - home
---

# FOG 1.7 Changes

FOG 1.7.0 (released 2026-12-10) continues the 1.6 line. Everything in the 1.6
docs applies to 1.7. This page gathers the pages that describe what is new in
1.7. Each page below has an "Applies to FOG 1.7" note on the section or
feature that is new. For the full list of changes, read the
[release notes](https://github.com/FOGProject/fogproject/releases/tag/1.7.0).

## Installation

- [[1.6/installation/server/command-line-options|Fog installer command line options]]

## Management

- [[management/web/roles|Roles & Permissions]]
- [[1.6/management/web/site-scoping|Site Scoping]]
- [[1.6/management/web/groups|Group Management]]
- [[1.6/management/web/hosts|Host Management]]
- [[1.6/management/web/images|Image Management]]
- [[management/web/image-archive|Image Archive]]
- [[1.6/management/web/storage-node|Storage Node Management]]
- [[management/web/storage-sync|Storage Sync]]
- [[management/web/post-download-scripts-editor|Post-download Scripts Editor]]
- [[management/web/fos-secrets|FOS Secrets]]
- [[management/web/snapins|Snapin Management]]
- [[management/web/tasks|Task Management]]
- [[1.6/management/web/multicast|Multicast Sessions]]
- [[1.6/management/web/reports|Report Management]]
- [[management/web/dashboard|Dashboard]]
- [[1.6/management/web/config|Fog Configuration]]
- [[management/web/network|Network]]
- [[management/web/registration-profiles|Quick Registration Profiles]]
- [[management/web/software|Software Management]]
- [[1.6/management/fos/using-fog-boot-menu|Using the FOG Boot Menu]]

## API

Start at [[kb/integrations/api|the API page]]. The 1.7 line added:

- [[kb/integrations/api-v1#Boot PINs|Boot PIN routes]] (FOG 1.7.0)
- [[kb/integrations/api-versioning#The prefix|Versioning]]: `/api/v1` (FOG 1.7.1)
- [[kb/integrations/api-problems|Problem documents]], [[kb/integrations/api-write-safety|ETags and Idempotency-Key]] and [[kb/integrations/api-write-safety#Rate limits|rate limits]] (FOG 1.7.1)
- [[kb/integrations/api-v1#Scopes and expiry|Token scopes and expiry]] and [[kb/integrations/api-v1#OAuth 2.0 client credentials|OAuth 2.0 client credentials]] (FOG 1.7.2)
- [[kb/integrations/webhooks|Webhooks]] (FOG 1.7.2)
- [[kb/integrations/api-expansion-and-pagination#Sorting, fields, filter operators and cursor paging|Sorting, fields, filters and cursor paging]] (FOG 1.7.2)
- [[kb/integrations/api-v1#HTTPS|HTTPS]]: a Bearer token needs HTTPS on `/api/v1` (FOG 1.7.2)

## Knowledge Base

- [[1.6/kb/reference/csv_import_export|CSV Import / Export]]
- [[kb/reference/disk-health-check|Disk Health Check Before Deploy]]
- [[kb/reference/https-deploy|HTTPS Image Deploy]]
- [[kb/customization/ipxe|Customizing FOG iPXE Settings]]
- [[kb/how-tos/ipv6-network-boot|Boot FOG over IPv6]]
- [[kb/troubleshooting/firmware-update-capsule-skipped-or-not-applied|Firmware Update Skips a Capsule or the Capsule Is Not Applied]]
- [[kb/troubleshooting/firmware-update-no-lvfs-signature-verified|Firmware Update Refused - No LVFS Signature Verified]]
- [[kb/troubleshooting/replication-cannot-run-as-storage-account|Replication Cannot Run as the Storage Account]]
- [[kb/troubleshooting/replication-refused|Replication Refused — Not Syncing Snapin or Image]]
- [[kb/troubleshooting/secure-boot-dbx-update-refused|Secure Boot dbx Update Refused]]
- [[kb/troubleshooting/troubleshoot-tftp|Troubleshooting TFTP]]
