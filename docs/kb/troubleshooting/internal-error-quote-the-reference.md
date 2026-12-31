---
title: A Page Says "An internal error occurred. Quote the reference"
aliases:
    - A Page Says "An internal error occurred. Quote the reference"
    - An internal error occurred. Quote the reference in instance to the administrator.
    - Quote the reference in instance
description: What the reference of an internal error is, and how to find the cause in the error log of the web server
context_id: internal-error-quote-the-reference
tags:
    - 1_8-changes
    - troubleshooting
    - web-ui
    - logs
---

# A Page Says "An internal error occurred. Quote the reference"

## Symptom

You save or delete something, and the page shows:

```text
An internal error occurred. Quote the reference in instance to the administrator.
Reference: 6f0c2a9e1b7d4c35a8e2f19d03b7c6aa
```

## Cause

Something failed on the server, often in the database. The page does not show
the cause, because it can name parts of the database. The error log of the web
server has it.

## What to do

Search the error log of the web server for the reference. The paths depend on
the Linux distribution:

```bash
sudo grep -rn 6f0c2a9e1b7d4c35a8e2f19d03b7c6aa /var/log/apache2 /var/log/httpd /var/log/nginx /var/log/php*
```

The line starts with `FOG API`, the reference, and the address of the page. The
cause comes after it. Correct the cause, and try again.

If you cannot read the log, send the reference and the time to the
administrator of the server.

## The page shows no reference

Before the January 11, 2027 stable release, the page shows the first sentence
only. Search the same log for `FOG API` at the time of the message.

## See also

- [API Errors: the request id](https://docs.fogproject.org/en/latest/kb/integrations/api-problems/#the-request-id)
