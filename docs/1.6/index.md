---
title: FOG 1.6 Changes
aliases:
    - FOG 1.6 Changes
    - FOG 1.6 Differences
    - 1.6 Docs
description: The pages where FOG 1.6 behaves differently from 1.5, gathered in one place
context_id: fog-1-6-differences-home
tags:
    - 1_6-changes
    - home
---

# FOG 1.6 Changes

FOG 1.6.0 was released on 2026-11-02. This page gathers the pages that describe what
is different from FOG 1.5. For the FOG 1.5 docs, go to
[docs.fogproject.org/en/1.5](https://docs.fogproject.org/en/1.5/).

## Installation

- [[installation/server/install-fog-server|Install Fog Server]]
- [[installation/server/command-line-options|Fog installer command line options]]
- [[installation/server/migrating-fog-server|Migrating FOG Server]]
- [[installation/network-setup/dhcp-server-settings|DHCP Server Settings]]
- [[installation/network-setup/proxy-dhcp|ProxyDHCP]]

## Management

- [[management/web/plugins|Plugins]]
- [[management/web/ldap|LDAP Authentication]]
- [[management/web/site-scoping|Site Scoping]]
- [[management/web/hosts|Host Management]]
- [[management/web/groups|Group Management]]
- [[management/web/reports|Report Management]]
- [[management/web/storage-node|Storage Node Management]]
- [[management/web/config|Fog Configuration]]
- [[management/web/images|Image Management]]
- [[management/web/multicast|Multicast Sessions]]
- [[management/web/languages|Interface Languages]]
- [[management/server/install-fogsettings|.fogsettings]]
- [[management/fos/using-fog-boot-menu|Using the FOG Boot Menu]]

## API

Start at [[kb/integrations/api|the API page]]. FOG 1.6 added:

- [[kb/integrations/api-v1#Bearer token (recommended)|Bearer API tokens]]
- [[kb/integrations/api-expansion-and-pagination|Pagination and expansion]]: `?expand`, paging and `pluginItems`
- [[kb/integrations/api-openapi-reference|API Documentation Page]]: the OpenAPI document

## Knowledge Base

- [[kb/reference/ping-hosts-service|The Ping Hosts Service]]
- [[kb/reference/pki-zones|FOG PKI Infrastructure]]
- [[kb/reference/netboot-transport-and-pki|Netboot Transport and PKI]]
- [[kb/reference/csv_import_export|CSV Import / Export]]
- [[kb/reference/referential-integrity|Referential Integrity]]
- [[kb/reference/virus-scan-removed|The virus scan is gone in 1.6]]
- [[kb/reference/bringing-your-own-ca|Bringing Your Own CA]]
- [[kb/reference/secure-boot-trust-stores|Secure Boot: The Two Trust Stores]]
- [[kb/reference/secure-boot-technical-details|Secure Boot Technical Details]]
- [[kb/reference/pki-glossary|PKI Glossary]]
- [[kb/how-tos/secure-boot-mok-enrollment|Secure Boot: MOK Enrollment]]
- [[kb/how-tos/secure-boot-signing|Secure Boot Signing]]
- [[kb/troubleshooting/database-schema-update|Database Schema Update]]
- [[kb/troubleshooting/primary-mac-address-issues|Primary MAC Address Issues]]

## Features with no 1.5 equivalent at all

These pages describe things that FOG 1.5 does not have in any form:
[[oidc|OpenID Connect Sign-in]],
[[local-login|The Local Login Page]], [[local-esp-boot|Local ESP Boot]],
[[secure-boot-setup-mode-enrollment|Secure Boot: Setup Mode Enrollment]],
[[api-openapi-reference|OpenAPI Reference]],
[[group-shared-state|Group Shared State]],
[[bundles|Bundles]],
[[storage-node-selection-hooks|Storage Node Selection Hooks]],
[[plugin-schema-migrations|Plugin Schema Migrations]], and
[[roles|Roles & Permissions]] (1.5's equivalent is the accesscontrol plugin,
covered in [the 1.5 Plugins page](https://docs.fogproject.org/en/1.5/management/web/plugins/)).
