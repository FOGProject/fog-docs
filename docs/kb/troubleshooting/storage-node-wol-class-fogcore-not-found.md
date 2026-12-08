---
title: Wake-on-LAN Fails Through a Storage Node — Class "FOGCore" not found
aliases:
    - Storage node Wake-on-LAN returns HTTP 500
    - "Class \"FOGCore\" not found"
    - "\"FOGCore\" is a core class and core is no longer aliased into the global namespace"
description: Why hosts behind a storage node do not wake after an upgrade to FOG 1.6
context_id: storage-node-wol-class-fogcore-not-found
tags:
    - troubleshooting
    - storage
    - wake-on-lan
---

# Wake-on-LAN Fails Through a Storage Node — Class "FOGCore" not found

>[!info] FOG 1.6 and later
>The fix is on `dev-branch` now ([issue #2594](https://github.com/FOGProject/fogproject/issues/2594)). It reaches stable with the next release.

## Symptom

Hosts on the subnet of a storage node do not wake. Hosts on the subnet of the main server wake as usual.

The web server error log on the storage node shows these lines:

```
FOG autoloader: "FOGCore" is a core class and core is no longer aliased into the global namespace. Use FOG\Base\FOGCore -- either as a `use` import or fully qualified. See ADR 0013.
PHP Fatal error:  Uncaught Error: Class "FOGCore" not found in /var/www/html/fog/management/index.php:25
```

The request `POST /fog/management/index.php?node=client&sub=wakeEmUp` to the storage node returns `HTTP 500`.

## Cause

The main server asks each storage node to send the Wake-on-LAN packet on the node's own subnet. The storage node installer writes a short `management/index.php` that handles this request. In FOG 1.6, that file still called the class `FOGCore` by its old global name. FOG 1.6 keeps its core classes in the `FOG\` namespace only, so PHP stops with a fatal error. The node sends no packet.

## Fix

Update the storage node to a FOG version that has the fix, then run the installer on the storage node again. The installer writes a new `management/index.php` each time it runs.

## Workaround on earlier versions

On the storage node, open `/var/www/html/fog/management/index.php`. Replace this line:

```php
FOGCore::getClass('FOGPageManager')->render();
```

with this line:

```php
(new \FOG\Base\FOGPageManager())->render();
```

The next installer run writes the file again, so the workaround lasts until the node runs a fixed installer.
