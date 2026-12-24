---
title: Client Check-in or Network Boot Fails With an ArithmeticError
aliases:
    - Client Check-in or Network Boot Fails With an ArithmeticError
    - Bit shift by negative number
description: A bad subnet in a subnet group stops client check-in and network boot
context_id: subnet-group-stops-check-in-arithmeticerror
tags:
    - troubleshooting
    - plugins
    - boot
---

# Client Check-in or Network Boot Fails With an ArithmeticError

## Symptom

With the Subnet Group plugin, client check-in or network boot fails. The PHP
error log shows:

```
Uncaught ArithmeticError: Bit shift by negative number
```

## Cause

A subnet group holds a bad subnet, such as `10.0.0.0/33` or
`10.0.0.0/255.255.255.0`. Earlier versions saved such a value and then failed
when they read it.

Other bad entries do not show an error, but put hosts in the wrong group:

- An entry with no mask, such as `10.0.0.5`, matches every IPv4 host.
- An entry with a leading zero, such as `010.0.0.0/8`, matches wrongly or never.

## Fixed in

fog-plugins v1.6.47 or later. FOG skips a stored bad entry. The entry matches no
host and stops nothing. FOG also refuses to save a bad list.

Correct the bad entry after the update. Until you do, the hosts that it was meant
for do not join the group.

## Workaround

1. Open **Subnet Groups → List All Subnet Groups**.
2. Find each entry that is not in the form `a.b.c.d/0-32`.
3. Open the subnet group, correct the **Subnets** field, and click **Update**.
