---
title: Storage Node Selection Hooks
description: Describes new Fog 1.6 storage node selection hooks
context_id: storage-node-selection-hooks
aliases:
    - Storage Node Selection Hooks
    - Storage Node Selection
tags:
    - 1_6-changes
    - storage
    - storage-management
    - hooks
---

# Storage Node Selection Hooks

`StorageGroup` decides which storage node a host talks to for a given
operation. Two methods do the picking:

- **`getOptimalStorageNode()`** — chooses the best *deploy* node in the group
  (the online, enabled node with the lowest client load).
- **`getMasterStorageNode()`** — chooses the group's *master* node (used for
  captures, multicast, and replication sources).

Both fire a `HookManager` event just before they return, so a plugin or hook
can **inspect or override the chosen node** — including supplying a node when
FOG's own logic found none.

| Method | Event name |
|--------|------------|
| `getOptimalStorageNode()` | `OPTIMAL_STORAGE_NODE` |
| `getMasterStorageNode()` | `MASTER_STORAGE_NODE` |

---

## What the event passes

Each event receives the same three arguments, all **by reference**:

| Key | Type | Meaning |
|-----|------|---------|
| `StorageGroup` | `StorageGroup` | The group the selection is being made on (`$this`). |
| `StorageNodes` | `stdClass` | The decoded candidate node list FOG considered. |
| `StorageNode` | `StorageNode` \| `null` | FOG's chosen node, or `null` if none qualified. |

A hook overrides the result by **reassigning `$arguments['StorageNode']`**.
Because FOG's `processEvent` passes the argument array with reference elements,
that reassignment propagates back into the method. The `HOST_NEW_SETTINGS` and
`BOOT_TASK_NEW_SETTINGS` events work the same way.

To give the hosts of a place their own storage nodes, you need no plugin. Use a
site on the DHCP Scopes page (FOG 1.9 and later).

After the event, the method validates the (possibly replaced) node:

```php
if (empty($StorageNode) || !$StorageNode->isValid()) {
    throw new Exception(_('No nodes available'));        // optimal
    // or _('No master nodes available') for the master node
}
return $StorageNode;
```

So a hook may also **rescue** a failed selection by setting a valid
`StorageNode` where FOG would otherwise have thrown.

---

## Behavior when no hook is registered

Unchanged. With no listener, the chosen node passes straight through and the
methods behave exactly as before — the same node is returned, and the same
exception is thrown when nothing qualifies. (`isValid()` on the chosen node is
equivalent to the old `empty($winner)` / `empty($masternode)` check.)

Simply referencing either event name also auto-registers it under
**FOG Configuration → Hook & Event listing**, like every other FOG event.

---

## Example: override the optimal node

```php
<?php
namespace FOG\Hooks;

use FOG\Base\Hook;
use FOG\Items\StorageNode;

class MyStorageHook extends Hook
{
    public $name = 'MyStorageHook';
    public $description = 'Pick a storage node my own way';
    public $active = true;

    public function __construct()
    {
        parent::__construct();
        self::$HookManager->register(
            'OPTIMAL_STORAGE_NODE',
            [$this, 'pickNode']
        );
    }

    public function pickNode($arguments)
    {
        // Your own selection, e.g. by subnet or by weight. 3 is the ID of
        // a storage node on this server.
        $chosen = new StorageNode(3);

        if ($chosen->isValid()) {
            $arguments['StorageNode'] = $chosen;   // override FOG's choice
        }
    }
}
```

The name of the file is the name of the class: `MyStorageHook.php`. The folder
decides the namespace, and what turns the hook on:

| Where | File | Namespace | What turns it on |
|---|---|---|---|
| Your own plugin | `/opt/fog/plugins/mystorageplugin/src/Hooks/MyStorageHook.php` | `FOG\Plugins\Mystorageplugin\Hooks` | Install and activate the plugin |
| The web folder of FOG | `<webroot>/src/Hooks/MyStorageHook.php` | `FOG\Hooks` | `public $active = true;` in the class |

Use a plugin for a hook that you want to keep. The installer replaces the web
folder at each update, and your file goes with it. See
[[development/plugin-development|Plugin Development]] for the other files of a
plugin.

FOG can need up to five minutes to find a new file, because it keeps the list of
its files for that time. No restart is necessary.

>[!warning]
>Do not leave out the `namespace` line or the `use` lines. Without them, PHP
>stops with `Class "Hook" not found`. In a plugin, every page of FOG then fails
>until you correct or remove the file. In the web folder, the same happens on
>versions without the fix below. With the fix, FOG skips the hook and logs it.

>[!note]
>A hook in the web folder runs only with the fix of
>[fogproject#4614](https://github.com/FOGProject/fogproject/issues/4614). See
>[[kb/troubleshooting/core-hook-does-not-run|A hook that is set to active does not run]].
>The services that run as root do not load a hook that you put in the web
>folder. See [[service-code-folder|Where the FOG services load their code]].

The `MASTER_STORAGE_NODE` event works identically — just register on that name
instead.

---

## Call sites affected

Because the hooks live inside `StorageGroup` itself, *every* caller of these
two methods is covered, including paths that don't fire the surrounding
`*_NEW_SETTINGS` events — e.g. host tasking, the boot menu and the task queue.

See [`packages/web/src/Items/StorageGroup.php`](https://github.com/FOGProject/fogproject/blob/working-1.6/packages/web/src/Items/StorageGroup.php).
