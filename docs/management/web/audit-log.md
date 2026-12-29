---
title: Audit Log
aliases:
    - Audit Log
description: the sign-in source that the audit log records for an API request, and the row for a sign-in that changes API access
context_id: audit-log
tags:
    - management
    - web-management
    - audit
---

# Audit Log

>[!info] Applies to FOG 1.6 and later

## Sign-in source

The sign-in source of an audit log row says how the request signed in. It does
not say how the account is set up.

For a request that signs in to the [[kb/integrations/api-v1#Authentication|API]]
with a credential, the audit log records one of these values:

| Sign-in source | The request signed in with |
|---|---|
| `bearer` | An API token, or a token that an OAuth client got |
| `user-token` | The `fog-api-token` and `fog-user-token` headers |
| `basic` | Basic auth with the `fog-api-token` header |

A request that uses the browser session keeps the source of that session, for
example `oidc`.

A row for an API request that signed in with a credential, written before FOG
recorded these values, keeps an empty sign-in source.

## A sign-in that changes API access

A sign-in can turn the API access of a user off or on. See
[[management/web/users#API access of a directory user|API access of a directory user]].
Such a sign-in writes one `user.api.signin` row about that account, with the old
and new values.

- If FOG cannot store the audit row, the sign-in still changes the API access.
- If FOG refuses to save the change, the row is marked `failed`, or it is
  removed when the save is rolled back.
