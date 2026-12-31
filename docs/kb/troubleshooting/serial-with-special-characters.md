---
title: A Host Is Not Found by a Serial Number With & or <
aliases:
    - A Host Is Not Found by a Serial Number With & or <
    - serial number shows &amp;
    - inventory refused Invalid Host serial number
description: Why FOG does not find a computer by its hardware when the serial number has a character such as &, < or a quote, and why the serial shows &amp;
context_id: serial-with-special-characters
tags:
    - troubleshooting
    - hosts
    - inventory
---

# A Host Is Not Found by a Serial Number With `&` or `<`

## Symptom

A computer has a serial number with one of the characters `&`, `<`, `>` or a
quote, for example `A&B-9`. The setting `FOG_HOST_IDENTIFY_SMBIOS` is on.

- FOG does not find the host by its hardware, so it goes by the MAC address only.
- In `register` mode, the computer registers, and FOG then refuses its inventory.
- The API and some pages show the serial as `A&amp;B-9`.

## Cause

The inventory task stored the serial in the form for a web page (`A&amp;B-9`).
The registration, the network boot and the FOG Agent used the serial as the
firmware gives it (`A&B-9`). The two did not match.

## Fixed in

The stable release of January 11, 2027, and `dev-branch` now. See FOGProject/fogproject#4546.

After the update, FOG finds the host also when it still has the old form. The next
inventory of the host stores the true serial.

## Before the update

Add the MAC addresses of the computer to its host. FOG then finds the host without
the serial.
