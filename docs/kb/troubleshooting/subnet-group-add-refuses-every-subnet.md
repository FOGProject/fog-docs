---
title: Subnet Group Add Page Refuses Every Subnet
aliases:
    - Subnet Group Add Page Refuses Every Subnet
    - Please enter a valid CIDR subnet
description: Why the Subnet Group add page refuses a correct subnet, and which version fixes it
context_id: subnet-group-add-refuses-every-subnet
tags:
    - troubleshooting
    - plugins
---

# Subnet Group Add Page Refuses Every Subnet

## Symptom

On **Subnet Groups → Create New Subnet Group**, FOG refuses every subnet, also a
correct one such as `192.168.1.0/24`:

```
Please enter a valid CIDR subnet. Can be a comma seperated list.
```

## Cause

The pattern that the add page used to check the list was broken. No list could
pass it.

## Fixed in

fog-plugins v1.6.47 or later.

## Workaround

Create the subnet group with **Subnet Groups → Import Subnet Groups** or with the
[[kb/integrations/api|REST API]]. In an earlier version the API answers a create
with a 500 error although it saves the group. Look in the list before you try
again. Earlier versions also do not check the subnets there.
Check the format yourself: `a.b.c.d/0-32`, with commas between subnets. A wrong
entry can stop client check-in. See
[[subnet-group-stops-check-in-arithmeticerror|Client Check-in or Network Boot Fails With an ArithmeticError]].
