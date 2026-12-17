---
title: A set -e Script Stops When It Sources funcs.sh
aliases:
    - A set -e Script Stops When It Sources funcs.sh
    - Post-download script stops at funcs.sh
    - Post-init script with set -e exits
    - i915.modeset in Host Kernel Arguments ends the script
description: A post-download, post-init, or other script that runs with set -e stops silently when it sources funcs.sh, because a kernel argument such as i915.modeset=0 or a word with a semicolon fails in FOS's kernel-line loop
context_id: set-e-script-stops-at-funcs-sh
tags:
    - troubleshooting
    - fos
    - kernel-arguments
    - postdownload
---

# A set -e Script Stops When It Sources funcs.sh

>[!info] Fixed in the next FOS release, promoted to Latest
>A FOG server gets the fix when it installs the FOS init from that release. The **Initrd Update** tab on **Imaging → Boot → Kernels & Inits** installs it (**FOG Configuration → Initrd Update** in FOG 1.8.0 and earlier).

## Symptom

You wrote a script that runs in FOS with `set -e`, such as a post-download
script or a post-init script. The script sources
`/usr/share/fog/lib/funcs.sh`. The script stops at that line, with no error
message. When the script is a post-download script, the task stops with it.

The host's kernel arguments contain one of these words:

- a module option with a dot in its name, such as `i915.modeset=0` or
  `libata.force=noncq`
- a value with a semicolon, such as `a=x;b=1`

FOS's own task scripts do not use `set -e`, so a task with no custom script
is not affected.

## Cause

When `funcs.sh` loads, it reads each `name=value` word of the kernel command
line and exports it as a shell variable. A word fails there in two cases:

- A dotted name such as `i915.modeset` is not a valid shell variable name.
  The export fails.
- In `a=x;b=1`, the part after the semicolon runs as a command. That command
  is not found.

Under `set -e`, a failed command ends the shell. So the script ends inside
`funcs.sh`, before its next line.

The words come from the host's **Host Kernel Arguments**, the task type's
kernel arguments, and the **FOG_KERNEL_ARGS** setting.

## Fix

The new FOS init skips a word that fails and reads the next word. The
script goes on, and every other kernel argument is set as before. A dotted
option still reaches the kernel; only the shell variable is not made.

## Workaround for older inits

Remove the word from the host's **Host Kernel Arguments** (Host Management
→ the host → **Host Kernel Arguments**). If the word is in the task type's
kernel arguments or in **FOG_KERNEL_ARGS**, remove it there.

If the host needs the kernel option, keep it and remove `set -e` from your
script before the line that sources `funcs.sh`. You can turn it back on
after that line.
