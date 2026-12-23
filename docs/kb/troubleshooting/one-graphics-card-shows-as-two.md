---
title: One Graphics Card Shows as Two in the Host Inventory
aliases:
    - GPU Vendor Is Cut at a Comma
    - AMD Graphics Card Shows Twice
description: Why a host with one graphics card showed two on its Inventory tab, or a product that starts with Inc., and which release shows it correctly
context_id: one-graphics-card-shows-as-two
tags:
    - troubleshooting
    - hosts
    - inventory
---

# One Graphics Card Shows as Two in the Host Inventory

## Symptom

On the **Inventory** tab of a host, you see one of these:

- One graphics card shows as two. **GPU-0 Vendor** is `Red Hat` and
  **GPU-1 Vendor** is `Inc.`
- **GPU-0 Vendor** is `Advanced Micro Devices`, and **GPU-0 Product** is
  `Inc. [AMD/ATI]` in place of the name of the card.

## Cause

The name of the vendor has a comma in it, for example
`Advanced Micro Devices, Inc.` FOG cut the name at that comma.

## Fixed in

FOG BUILD and later releases. The tab shows the correct names at once, also for
a host whose inventory is old. You do not have to run the inventory again.

The hardware report shows the stored text. For a host that FOS inventoried, that
text is correct after the next inventory with a FOS release that has the fix.
