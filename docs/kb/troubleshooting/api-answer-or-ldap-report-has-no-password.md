---
title: An API Answer or the LDAP Report Has No Password
aliases:
    - An API answer or the LDAP report has no password any more
    - An API Answer or the LDAP Report Has No Password
description: A script no longer finds a stored secret in an API answer or in the LDAP report
context_id: api-answer-or-ldap-report-has-no-password
tags:
    - troubleshooting
    - api
    - plugins
---

# An API Answer or the LDAP Report Has No Password

## Symptom

A script reads one of these values from a location, location association, ntfy or
LDAP report answer. The answer no longer holds the value:

- a storage node password or key;
- a host secret;
- the LDAP bind password;
- the ntfy credentials.

## Cause

These answers do not hold stored secrets. This is on purpose.

## Changed in

fog-plugins v1.6.46 or later.

## Workaround

None. Change the script so that it does not need the value from these answers.
