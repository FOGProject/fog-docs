---
title: Dead UEFI boot entry cleanup
aliases:
    - Dead UEFI boot entry cleanup
    - cleanbootentries
description: How FOS removes dead UEFI boot entries after a deploy, the lines it prints, and why it keeps or removes each entry
context_id: uefi-boot-entry-cleanup
tags:
    - uefi
    - boot-entries
    - imaging
    - fos
    - reference
---

# Dead UEFI boot entry cleanup

A deploy over another operating system can leave UEFI boot entries for
partitions or files that are gone. FOS can remove these dead entries after a
deploy.

FOS does this only when the FOG server sends `cleanbootentries=1`. Any other
value is off. The additional `cleanorphanedbootentries=1` flag extends the
check when conservative cleanup is enabled. To turn it on for an image, select
[Remove dead UEFI boot entries](https://docs.fogproject.org/en/latest/management/web/images/#remove-dead-uefi-boot-entries).

FOS does not create, repair, rename or reorder entries. It only
removes dead entries. A failed cleanup never fails a deploy.

## When an entry is removed

FOS needs proof from the disk. One of these must be true:

- The partition of the entry was on a target disk before this deploy, and is on
  no disk now.
- The partition of the entry is on a target disk now, and its boot file is not
  on that partition.

With conservative cleanup, everything else stays. FOS uses GPT partition IDs
and reads the IDs of the target disks before the first write.

The additional choice can remove a known Windows Boot Manager, shim or GRUB
entry with a short GPT path when FOS can read the connected disks and the
referenced partition is absent. A disconnected disk can produce the same result
as a deleted partition. This choice can remove its firmware entry. FOS keeps
unrecognized or protected entries and skips additional removal when it cannot
account for the disks.

FOS cannot account for the disks when a disk controller has no driver in FOS. An
example is a machine whose firmware sets the disks to Intel RAID mode, so that FOS
sees no NVMe disk. The additional choice then removes nothing more on that machine.

FOS also obeys these rules:

- One entry that can start must remain in the boot order. A network (PXE) entry
  counts. If none would remain, FOS removes nothing.
- A boot file name is not case-sensitive. A `/` in the path counts the same as
  a `\`.
- Before FOS says that a file is missing, it reads the whole partition without
  an error and looks again.
- FOS writes the new boot order first, and reads it back. Then it deletes the
  entries. If the firmware refuses the new order or stores a wrong one, FOS
  deletes nothing.

The check runs after the
[[kb/how-tos/post-download-scripts#UEFI boot entries that a script adds|post-download scripts]],
just before FOS tells the server that the task is complete.

## Result lines

FOS prints the result on the screen of the host. A check starts with this line:

```
 * Checking the UEFI boot entries
```

Then FOS prints one line for each entry. `<number>` is the number of the entry,
and `<label>` is its name. A line has no label when FOS cannot parse the entry.

```
   Removed Boot<number> (<label>): <reason>
   Kept Boot<number> (<label>): <reason>
   Not removed Boot<number> (<label>): <reason>
```

The last line counts the entries. The `not removed` part shows only when an
entry could not be removed.

```
 * UEFI boot entries: <count> removed, <count> kept, <count> not removed
```

FOS also sends the lines to the task log as a warning, under the heading
`UEFI boot entries after the deploy:`.

## Why an entry was removed

| Reason | Meaning |
| --- | --- |
| `its partition is gone from the disk` | The partition was on a target disk before this deploy, and is on no disk now. |
| `its boot file <path> is not on the disk` | The partition is there, and the boot file is not on it. |
| `its known system loader references a partition on no connected disk` | The additional image choice is enabled and no detected disk contains the partition. |

## Why an entry was kept

| Reason | Meaning |
| --- | --- |
| `its boot file is on the disk` | The entry is not dead. |
| `its partition was not on this disk before the deploy` | There is no proof that the entry is dead. The entry can be from an older deploy, or for a disk that is not connected. If the power fails during the cleanup, the next deploy keeps the dead entries with this reason. They are out of the boot order then. |
| `FOS could not read the disk before the deploy` | FOS does not know which partitions were there. |
| `FOS cannot read its partition` | The partition is there, but FOS cannot check it for the boot file. |
| `FOS cannot read it` | FOS cannot parse the entry. |
| `it does not start from a disk partition` | The entry names no disk partition. |
| `it starts from a USB or network device` | The entry is for a USB or network device. |
| `its device path has a form that FOS does not check` | For example, the path has two disk nodes, or a node after the file. |
| `its partition has no GPT ID` | FOS identifies only GPT partitions. |
| `it names no boot file` | There is no file to look for. |
| `FOS cannot read the name of its boot file` | FOS cannot use the file name in the entry. |
| `it is turned off` | The entry is not active. |
| `it is a firmware entry` | The entry is hidden, or it is not an ordinary boot entry. |
| `the next start uses it` | `BootNext` names the entry. |
| `this start used it` | `BootCurrent` names the entry. |
| `FOS cannot read the partitions of another disk` | FOS cannot rule out that the entry is for that disk. |
| `its partition is on another disk` | The entry can be for that disk. The first FOS version with this option says `a partition on another disk has the same ID`. |
| `FOS cannot account for all connected disks` | The additional cleanup cannot establish that the referenced partition is absent. |
| `it is not a known system loader with a short GPT device path` | The entry is outside the additional cleanup's supported path and loader list. |
| `it has a protected boot label` | A known loader path can also serve a recovery or diagnostic entry, so the additional cleanup preserves these entries. |
| `the connected disks or boot pointers changed during the check` | FOS leaves the extra candidates alone if the inventory or boot selection changes. |
| `it changed during the check` | The entry is not what FOS judged. |
| `no other entry would remain in the boot order` | FOS removes nothing in this case. |

## Entries that were not removed

In both cases the entry is already out of the boot order.

| Reason | Meaning |
| --- | --- |
| `it changed during the check. It is no longer in the boot order` | The entry changed before FOS could delete it. |
| `the firmware refused. It is no longer in the boot order` | The firmware did not delete the entry. |

## Nothing removed

When FOS stops the cleanup, it prints a `Kept` line for each entry that it
already decided to keep. Then it prints:

```
 * UEFI boot entries: nothing removed. <why>
```

| `<why>` | Meaning |
| --- | --- |
| `FOS cannot read the partition table of <disk>` | FOS cannot tell which partitions are on the disk now. |
| `FOS cannot read the boot order` | FOS cannot read `BootOrder`, `BootNext` or `BootCurrent`. |
| `The boot order changed during the check` | FOS does not write over the change. |
| `The firmware did not accept the new boot order` | The old order is still there. |
| `The firmware stored a wrong boot order. FOS put the old one back` | The old order is back. |
| `The firmware stored a wrong boot order, and FOS could not put the old one back. Check the boot order in the firmware setup` | Check the boot order in the firmware setup of the host. |

## Not checked

In these cases FOS does not check the entries at all.

| Line | In the task log |
| --- | --- |
| `UEFI boot entries: not checked. This computer did not start in UEFI mode` | No |
| `UEFI boot entries: not checked. This deploy did not write the whole image` | No |
| `UEFI boot entries: not checked. FOS has no record of the disk before the deploy` | Yes |
| `UEFI boot entries: not checked. FOS cannot read the firmware variables` | Yes |

A deploy does not write the whole image when `imgPartitionType` is not `all`,
or when `nombr=1`.

## Good to know

- When you deploy the same image again, FOS keeps each entry whose boot file is
  on the disk. The partition IDs stay the same.
- Some firmware makes an entry again at the next start. FOS cannot prevent
  that.

## See also

- [[kb/how-tos/post-download-scripts|Post Download Scripts]]
- [[uefi-boot-entries|Managing UEFI Boot Entries (efibootmgr)]]
