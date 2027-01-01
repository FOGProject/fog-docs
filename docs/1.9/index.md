---
title: FOG 1.9 Changes
aliases:
    - FOG 1.9 Changes
    - 1.9 Docs
description: The pages that describe what is new in FOG 1.9, gathered in one place
context_id: fog-1-9-changes-home
tags:
    - 1_9-changes
    - home
---

# FOG 1.9 Changes

FOG 1.9 is not released yet. You can test it as a release candidate
(`updatefog.sh --channel rc`). The `beta` channel is now FOG 1.10. See
[[development/release-flow|Release Flow]]. It continues
the 1.8 line, so everything in the 1.6, 1.7 and 1.8 docs applies to 1.9. This
page gathers the pages that describe what is new in 1.9. Each page below has
an "Applies to FOG 1.9 and later" note on the section that is new.

## Behavior changes

- FOS Latest uses Linux 7.3 from January 2027. Before, it used Linux 6.18. Linux
  removed the drivers of some old network cards, and `mount -t ntfs` no longer works
  in your own scripts. See
  [[kb/reference/hardware#Hardware that Linux 7.3 no longer supports|Hardware that Linux 7.3 no longer supports]].
- A deploy of one partition (**Partition N only** on the image) changes only that
  partition. The disk keeps its own identifiers, and the types and identifiers of
  all partitions. Before, FOS wrote the values of the image to all of them. If you
  restore the partitions of an image one by one, for example the EFI partition and
  then Windows, or if a Linux starts with `PARTUUID`, the boot files can name the
  identifiers of the image, and the computer may not start. Deploy the whole image
  once: after that, the disk has them. See [[management/web/images|Images]].
- **Enroll Secure Boot** changes no key when the FOG server does not answer, or
  when the task was canceled or replaced. The screen says so. If the server did not
  answer, the task runs again at the next network boot. Before, FOS enrolled
  anyway.
- A deploy, a capture or a multicast of one host is refused while a wipe, a
  firmware update or another task runs on that host. Before, FOG canceled that
  task without a question. Cancel it first if the host was turned off during the
  task. See
  [[deploy-cancels-running-task|A Deploy Cancels a Wipe or a Firmware Update That Runs]].
- A [[management/web/tasks#How the task ends|Firmware Update task]] that
  installed nothing, although an update was there, now ends as **Failed** with
  the reason in the task log. Before, it ended as Complete. The same applies
  when FOS could not find out if there is an update. A webhook or a script that
  watches for failed tasks now gets these too.
- On the dashboard, the
  [[management/web/dashboard#Needs attention|Needs attention]] card replaces
  **System Overview**. The server address, load and uptime are no longer on the
  dashboard. The load and uptime of each storage node are on its
  [[management/web/storage-node#Information tab|Information tab]]. The three
  messages about pending hosts, MACs and agents are now lines in the card. A
  plugin that hooks `DASHBOARD_SYSTEM_FIELDS` gets an empty `fields` array, so a
  plugin that changed one of the old rows finds nothing to change. Fields that a
  plugin adds show below the lines.
- In the lists **Storage Pools** of a storage node, **Deliveries** of a webhook
  and **Software** of a host, group or bundle, a click anywhere on a row
  selects it. There is no checkbox any more.
  In **Deliveries**, the arrow at the left of a row opens the attempts.
- Tables that hold all their rows in the browser and can have tall rows (for
  example Integrity, Storage Pools, Installed FOS boot files and VLANs) now
  scroll in their card and have no "entries per page" menu, unless
  `FOG_TABLE_SCROLL_MODE` is `paged`.
- The reports Files Deleted List, Full History, User Logins, Pending MAC
  Addresses and Host Product Keys, the Login, Task and Snapin History tabs of a
  group, and the lists of kernel and initrd downloads are no longer grouped.
  They scroll or have pages as `FOG_TABLE_SCROLL_MODE` says. In User Logins, a
  click on User Name now sorts by the user name.
- [[management/web/tasks#Find hosts with outdated firmware|Firmware → By host]],
  the lists on the **Overview** pages and
  [[management/web/network#Reservations|Network → Reservations]] now follow
  [[management/web/config#Table display mode (infinite scroll vs. paging)|FOG_TABLE_SCROLL_MODE]].
  With `infinite`, they have no pages. With `paged`, they have pages.
- The status scripts of the web UI ask for more. `status/kernelvers.php` with a
  `url` and `status/logtoview.php` need the `settings.view` permission, which
  their pages already need. `service/getversion.php` with a `url` needs a
  signed-in user. All three accept only the address of a storage node that the
  user can see. Another address is refused with `Host not allowed`. A script of
  your own that sends another address stops working: ask that machine directly.
  The version answers for clients and for hosts that image do not change.
- The master node of a storage group is a column of the Storage Nodes table.
  **Make master** asks first. Before you confirm, make sure that the new master
  has all images and snapins of the group. FOG copies them to the other nodes,
  replaces files that differ, and can delete files that the new master does not
  have. Captures also go to it. A master node that you move on the Storage Nodes
  tab into a group that has any node becomes a normal member. Then choose a new
  master for the group that it leaves, because replication there stops until
  then. A request for a node that is not in the group is refused with
  `This storage node is not in this storage group. Nothing was changed.` It
  shows when another user moved the node while the page was open. Load the page
  again. See
  [[management/web/storage-node#Change the master of a storage group|the master node steps]]
  and
  [[management/web/storage-node#Moving a master node|moving a master node]].
- The primary storage group of an image or a snapin is a column of the Storage
  Groups table. Tick a group and click **Make primary**. **Make primary** asks
  first. The checkbox of the primary group is locked while another group is
  associated: make another group primary first, or use **Remove selected**.
  Before you confirm, make sure that the group has the right copy. FOG copies a
  snapin from the primary group to the other groups and replaces their file. It
  does the same with the files of an image when no group has a newer copy. A
  request that names a group that is not associated is refused with
  `This storage group is not associated. Nothing was changed.` See
  [[management/web/images#Choose the primary storage group|the image steps]]
  and
  [[management/web/snapins#Choose the primary storage group|the snapin steps]].
  See also
  [[kb/troubleshooting/primary-storage-group-cannot-be-removed|removing the primary group]].
- [[management/web/roles#Who can change a task type through the API|Changing a task type through the API]]
  needs a role that can start all task types. Other roles get a 403 error.
- [[management/web/roles#Who can change a task type on the Task Types page|The Task Types page]]
  of the **tasktypeedit** plugin has the same rule. A role that can start only
  some task types can read the page, but it cannot save, import or delete there.
- [[management/web/config#Work on the ticked files|Local boot files]]: on
  the **Local files** tab, **Keep**, **Set as default** and **Delete** are now
  below the table and work on the ticked rows.
- [[management/web/config#Recently Deleted|Recently Deleted]] works on
  several items at once. **Restore selected** is on the left, beside **Delete
  permanently**. A click on a second row adds it to the selection.
- [[management/web/dashboard#Side menu|The sections of the side menu open and close]],
  and FOG remembers this for each user. A click on an area such as Hosts opens
  it and shows its Overview. Click the arrow to only open or close it.
- [[management/web/users#API access of a directory user|API access that an administrator turned off stays off]]
  for a person who signs in through LDAP or OpenID Connect. Before, the next
  sign-in turned it on again. After the update, a directory user whose API access
  is off keeps it off, also when **Allow API** is on. Turn it on once on the page
  of the user.
- The menu has no Create New entries for hosts, images and the other items whose
  list has an Add button. Open the list and click Add. Bookmarks to the old
  pages still work. Plugin entries stay. A new
  [[management/web/storage-sync#Add a custom item|Storage Sync item]] created
  from its list now opens its page.
- [[management/web/storage-node#Information tab|The Information tab of a storage node]]
  shows one card for the server and one table of network interfaces. Update the
  nodes to see the bars for memory and disk.
- [[management/web/images#A storage pool that waits for the newest copy|An extra storage pool gets all changed files of an image together]]:
  a pool of another storage node gets them in one cycle, and only after that
  node has confirmed every file of the image that it has. Until then the older
  copy stays whole, and the replicator log says
  `the copy on <node> is not confirmed: <reason>`. Check that FOGImageVerify
  runs on the receiving node, and that the sending node and its storage account
  can read each changed file. Correct the owner or the mode of such a file. A
  pool with no file of the image yet gets the whole image at once.
- [[management/web/tasks#The Tasks tab of a host and of a group|The Tasks tab of a host and of a group]]
  is one table. Choose a category above it, and click the name of a task to start
  it. The group tab now shows only the task types that your role can start.
  Wake-Up of a group is under Power.
- The **Secure Boot** page shows the state of the server and the steps first. The
  background is in closed sections below. The page now says that a file without
  a shim needs the certificate of the server in `db`. The MOK list is not
  enough. See [[kb/how-tos/secure-boot-mok-enrollment|MOK enrollment]] and
  [[kb/reference/secure-boot-trust-stores|the two trust stores]].
- The backup boot files on **Versions & Updates** are in the column **Backups**
  of the table. The closed section is gone. See
  [[management/web/config#Backup boot files|Backup boot files]].
- Export and Import are one menu entry, **Import & Export**, and one page. You
  see a part only when your role lets you use it. Bookmarks to the old pages
  still work. See [[kb/reference/csv_import_export|CSV Import / Export]].
- [[management/web/storage-node#Image deploys and captures from an extra address|A node serves images from its extra addresses]]:
  a node with an extra address, also one that you added only for multicast, now
  serves images over NFS from that address to the clients in the network scope
  of that address. A scope with no chosen storage nodes and no storage group can
  now choose such a node for image deploys and captures. It does not do so in
  every case, for example when **Serve images over HTTPS** is on and FOG has a
  certificate pin for the node. A NAS has no pin, so you usually do not need
  to change the box.
- [[management/web/network#Work on the ticked rows|DHCP scopes, reservations and DNS records]]:
  **Edit**, **Delete**, **Enable** and **Disable** are below the table and work
  on the ticked rows. No row has its own buttons any more.
- The [[management/web/network#VLANs|VLANs]] and
  [[management/web/network#DNS Names|DNS Names]] pages use the standard table:
  to remove a server name, you now tick it and click **Remove selected**, and
  FOG asks first. **Confirm** for a VLAN change is in a yellow line above the
  table, not in the row. A `POST` to
  `?node=network&sub=netdns` answers JSON with status 200, 403 or 422, not the
  page. A script that posts there must read the new answer.
- [[management/web/remote-fog-servers#The lists of the source|Source images, groups and snapins]]:
  the actions are below each table and work on the ticked rows.
  **Accept source copy** asks first. The snapin list shows all snapins, with no
  next page button.
- [[management/web/image-archive#Buttons below the table (FOG 1.9)|Restore, Delete, Protect and the label of a generation]]
  are below the table and work on the ticked rows.
- [[management/web/hardware-models#Rule order|Hardware model rules are one ordered list]]:
  FOG tries the rules from the top and stops at the first match. The upgrade
  keeps the order. A machine that got no model because two models matched it
  equally well now gets the first one.
- [[management/web/firmware-minimums#Set, edit or remove a minimum|The firmware minimums of a hardware model are a table]]:
  **Add firmware minimum**, **Edit selected** and **Remove selected** are below
  it. They replace the form and its checkbox **Remove minimum for this GUID**.
- [[installation/server/install-fog-server#Install backups|Install backups]]:
  a successful install keeps only the 3 most recent web copies and the 3 most
  recent database dumps, and removes the older ones. Copy a backup to another
  folder to keep it longer.
- [[installation/server/native-storage-pools|Native Image Storage Pools]] covers
  installer provisioning, filesystem UUID validation, and disk replacement.
  A pool can have a minimum of free space. Below it, FOG refuses a new capture
  with `The storage pool <folder> has <size> free, and its minimum is <size>.`
  A copy to that pool waits and tries again. Deploys and deletes still work. Free
  space on the disk, or lower the minimum of the pool.
  A user who may not see the storage node reads
  `The storage pool of this image is below its minimum free space.`
- A storage group that is deleted for good, by hand or by age, also loses its
  scripts in `/opt/fog/fos-scripts/<group ID>/`. Copy the scripts that you want
  to keep before that. A group in
  [[management/web/config#Recently Deleted|Recently Deleted]] keeps its
  scripts. When FOG cannot remove the folder, the group is still deleted, and
  the FOG error log names the folder.
- [[management/web/storage-node#Remove a pool|When you remove a storage pool]],
  the message names the `.chunks/fog-<ID>` folder of older image generations
  when it is there. FOG does not delete it.
- [[kb/troubleshooting/image-size-wrong-after-canceled-capture|A capture that does not finish keeps the stored size of the image]]:
  the size changes only when the capture finishes. Before, a canceled or failed
  capture could leave the image with no size, or with only a part of it.
- [[kb/troubleshooting/capture-refused-storage-node-ssh|A capture that FOG refuses because of SSH]]
  now says whether the storage node does not answer or FOG cannot sign in.
- [[management/web/storage-node#The key that can only read|A key that can only read]]:
  the installer adds one line to `~/.ssh/authorized_keys` of the storage user on
  the master and on each node. The key starts one script and nothing else.
- [[management/web/config#Images and snapins with their files|Held file deletes]]:
  when you delete an image or a snapin and select the box that removes its
  files, the files stay on the storage nodes. FOG removes them when you delete
  the item permanently from Recently Deleted, or when its copy is older than
  `FOG_RECYCLEBIN_RETENTION_DAYS` (default 30). So the disk space comes back
  later than in FOG 1.8.
- [[kb/integrations/api-versioning#The unversioned routes are frozen|API versioning]]:
  every answer on the unversioned API prefix carries a `Deprecation` header
- [[management/web/plugins#Notification plugins move into FOG in 1.10|The API of the Slack, ntfy and Pushbullet plugins]]
  gets a new address in FOG 1.10, because notifications become a part of FOG.
  Nothing changes in 1.9. A script that uses these addresses needs a change before
  you upgrade to 1.10.
- [[management/web/images#Old files of a failed capture (FOG 1.9)|Files of a failed capture]]:
  the files of a capture over HTTPS that failed are deleted after 7 days. Before,
  they stayed until you deleted them. The 7 days count from the last change in
  the folder, not from the upgrade. So older files go right after the upgrade.
  To keep them, copy them to another folder before you upgrade.
- [[kb/troubleshooting/check-in-refused-for-one-minute|A refused check-in stops]]:
  when the server has no task for a computer, FOS stops after about one minute and
  shows the reason. Before, it tried again without a limit. A computer that waits
  for its turn still waits. This needs FOS `20261228-164754` or newer.
- [[kb/troubleshooting/task-no-longer-active|FOS stops when its task is no longer active]]:
  when a task was canceled or replaced while the computer worked on it, FOS stops and
  shows the reason. Before, it could start, complete or end the new task. This needs FOS
  `20261231-144138` or newer.
- [[kb/troubleshooting/capture-could-not-read-partition-table|A capture stops without a partition table]]:
  FOS stops when it cannot read the partition table of a disk that has partitions.
  Before, the image got an empty table. This needs FOS `20261228-164754` or newer.
- [[kb/troubleshooting/capture-refused-deleted-image-folder#A snapin upload is refused (FOG 1.9)|A snapin upload is refused]]
  while a snapin in Recently Deleted holds the file, also when the saved copy of
  that snapin is damaged. Delete that snapin permanently, or use another file
  name.
- [[management/web/storage-node#The SSH host key check|FOG checks the SSH host key of a storage node]]:
  when another server answers at the address of a node, or when you replaced or
  reset the server, FOG does not sign in. A user with full access accepts the new
  key on the page of the node.
- [[management/web/storage-node#The report key of a node|A new report key of a node]]
  needs full access to approve when the node has reported its SSH host keys.
  Before, `storagenode.edit` was enough.
- [[management/web/config#Recently Deleted|Recently Deleted]] reports
  conflicting unique values when you restore plugin records.
- [[management/web/location#Move from the Location plugin|The Location plugin is retired]]:
  a site with no network replaces a location. Turn on the plugin and the plugin
  system before you upgrade.
- [[management/web/plugins#Move from the OU plugin|The OU plugin is retired]]:
  the **Organizational Unit** of the host replaces it. Check
  `FOG_DIRECTORY_PLACEMENT_ENABLED` before you upgrade.
- [[management/web/multicast#Which session a name joins|Multicast join by name]]:
  a join by name matches the image of the host, and `%` is no longer a wildcard.
  A [[management/fos/using-fog-boot-menu#When FOG refuses a multicast join|refused join]]
  shows its reason on the boot menu.
- [[management/web/tasks#Find hosts with outdated firmware|The list of firmware by device]]
  is now the **All devices** tab of the Firmware page. **By host** opens first.
  **Reported** is now a date in your time zone and format. Its filter offers
  before, after and between. A saved filter on **Reported** that uses contains,
  starts with or ends with loses that rule.
- The [[management/web/tasks#Find hosts with outdated firmware|**By host**]] table on the Firmware
  page has new columns for the BIOS. A layout of this table that you saved before is reset once.
- Forms hide a field while it does not apply. If a field that you expect is not
  on the page, set the field that it depends on first. Example: on a storage
  node, the option to accept uploads shows after you turn on HTTPS and set the
  certificate pin. A field that becomes necessary is marked as required. With
  fog-plugins v1.6.46 or later, the plugin forms do this too:
  [[management/web/ldap#The server form|LDAP]],
  [[management/web/oidc#Signing out|OpenID Connect]] and
  [[management/web/directory-groups#Directory Domains|Directory Domains]].
- [[management/web/wim-imaging#Change the path of a WIM image|A new path on a WIM image]]:
  the image deploys again only after FOG verifies it in the new folder. FOG
  refuses the new path while the image has an active task.
- [[management/web/plugins#Capone is retired in FOG 1.9|The Capone plugin is retired]]:
  Deploy by Hardware Model replaces it. The upgrade converts the Capone rules only
  when the plugin is active, so turn it on before you upgrade.
- [[kb/integrations/api-write-safety#Retry rules|A repeated API request]] with an
  `Idempotency-Key` gets its stored answer only while the caller has the same
  access as before. Otherwise the answer is a refusal. A script that repeats a
  request across the update can get 422 `idempotency.key_reused`. Check if the
  object exists before you send a new key.
- A new user needs the password in both password fields. FOG refuses a user
  with an empty confirmation, with the message "Confirm the password."
- **Client Settings** and **Modules** are one page,
  [[management/web/service#Agent/Client Settings|Agent/Client Settings]].
  The box **Enabled by Default** of a module now needs the permission
  `service.edit`. In FOG 1.8, `module.edit` was enough on the Modules page. A
  role that has `module.view` and `module.edit` can still add and remove the
  hosts of a module. Add `service.view` and `service.edit` to the role if it
  must also change the default.
- [[management/web/roles#All is not the same as Administrator|A role holds only the permissions that you tick]].
  Before, a role with every box of an area ticked also got each new permission
  of that area. After an update, look at the roles that need a new permission
  and tick it. **Administrator (full access)** still covers everything.
- The [[management/web/roles#The Permissions tab in FOG 1.9|Permissions tab of a role]]
  shows the areas in groups, and has buttons that fill the boxes. The **Task
  Types** tab is a table, and **Allow selected** saves at once.
- The web interface no longer creates, renames, deletes, imports or exports
  client modules, because FOG works only with its own. The REST API still
  imports and exports them. A refused request can get the message "A client
  module cannot be created, changed, deleted, imported or exported here."
- A plugin that hooks the module pages: the `MODULE_ADD*` and
  `MODULE_GENERAL_FIELDS` events no longer fire, and `TABDATA_HOOK`,
  `PLUGINS_INJECT_TABDATA` and `EDIT_INFO_DATA` no longer fire for a module.
- A plugin that hides objects from a user now also limits these API routes:
  the log files of a storage node, a plugin install, an enrollment token or
  decision, a snapin upload and one webhook. The webhook lists leave out what
  the plugin hides, and the Log Viewer page skips a hidden storage node. A
  server with no such plugin sees no change. See
  [[development/plugin-development|Plugin development]].
- [[installation/server/command-line-options#Unattended updates|An unattended update]]
  installs nothing when nothing is new. Before, it ran the installer every night
  and restarted the FOG services. The first run after this change still installs.
- When you move a server to another channel with `--channel`, its automatic
  updates move with it. Before, the next automatic update took the server back
  to the old channel. See
  [[installation/server/command-line-options#Unattended updates|Unattended updates]].
- `updatefog.sh -y` also installs nothing when nothing is new. Before, it always
  installed again. To repair a server, or to apply a change in `.fogsettings`,
  run `updatefog.sh -y --force`. See
  [[installation/server/install-fog-server#Update from a script or cron|Update from a script or cron]].
- `updatefog.sh` that you run by hand says how many imaging tasks are active
  before it asks to continue. The update can interrupt them.
- Only root can read `fog_update_error.log`, the full output of `updatefog.sh`.
  See [[management/web/config#Automatic updates|the update log]].
- [[kb/troubleshooting/capture-refused-deleted-image-folder#A snapin upload is refused (FOG 1.9)|A snapin upload is refused]]
  when it would replace a file that a snapin in Recently Deleted needs.
- With FOS Latest, a capture stops when FOS cannot save the partition
  information of the disk. The message is "Could not save ... to <file>".
  Before, the capture went on and left an image with a missing or wrong file.
  Check the free space and the permissions of the image folder on the storage
  node, then capture again.
- A permanent delete of an image or snapin keeps its files when another image or
  snapin on **any** storage node can use the same path. While the other entry is in
  Recently Deleted, the files stay and the delete waits. When your storage nodes
  have separate disks, some files stay that FOG deleted before. The log of
  FOGFileDeleter names them. See
  [[kb/troubleshooting/capture-refused-image-folder-holds-another-image#The file deleter keeps a folder|The file deleter keeps a folder]].
- An imaging engine change is also refused when an image on another storage node
  has a path around the image folder, or when such an entry is in Recently Deleted.
- FOG gives each image store a unique ID, in the file `.fog-store-id` in the image
  folder. With it, FOG sees that two storage nodes use one folder of a NAS, also when
  they mount it at different depths. See
  [[management/web/storage-node#Image stores and their IDs|Image stores and their IDs]].
  - A save of a storage node, a move to another storage group, and a new storage pool
    are refused when a node of another storage group uses the same folder. Storage
    groups that share a folder already keep working, with a warning.
  - The files of a deleted image stay for now while a storage node or its share hangs, or
    when an image store does not show the ID that it had. See
    [[kb/troubleshooting/image-delete-waits-store-id|A Deleted Image Waits — The Image Store Does Not Show Its ID]].
- When you upload a snapin file again, FOG cancels a waiting delete of the same file
  name in every storage group.
- A deploy or a multicast is refused when no storage node can send the image,
  because its [[installation/server/native-storage-pools#Deploy from a pool|storage pool]]
  is turned off or the disk of the pool is not mounted. Before, FOG made the
  task, and the computer refused it at its boot. The message names the pool and
  the storage node. Turn on the pool or mount the disk, then deploy again. An
  image outside an extra storage pool deploys as before.
- When you remove a storage pool, FOG deletes the parts of HTTPS captures that
  were cut off in it. It does not delete a whole upload of a failed capture. It
  refuses the removal and names the folder. Copy what you need, delete the
  folder, and remove the pool again.
- [[kb/integrations/api-write-safety#After a failed request (FOG 1.9)|An API request that fails after its change]]
  does not run again with the same `Idempotency-Key`. A repeat gets the stored
  answer, or a 409. Before, a repeat could make the change twice. A refused task
  create is now stored for 24 hours too, so send a new key after you fix the cause.
- A new image is refused when a plugin hides its storage group, or the master
  node of that group, from the user. This applies to the web pages and to
  every version of the API. Before, FOG saved the image. Give the
  user access to the storage group and its master node, or choose another group.
  A server with no such plugin sees no change.
- The same limit now holds for later changes of an image, and for snapins.
  Before, FOG checked only a new image. When a plugin hides a storage group, or
  the master node of that group, from the user, FOG refuses these changes on
  the web pages and in every version of the API:
    - Add an image or a snapin to that storage group, or import one into it.
    - Remove an image or a snapin from its last storage group, when the default
      storage group is hidden from the user.
    - Restore from **Recently Deleted**, when the item would go to a hidden
      default storage group. An item can always go back to its own groups.
    - Delete a storage group, when its images or snapins would go to a hidden
      default storage group.

  For a hidden storage group, the answer is the same as for a group that does
  not exist. Ask an administrator who can see the storage group to make the
  change, or give the user access to it. A server with no such plugin sees no
  change.
- The **Remote FOG Servers** pages follow the same limit. A storage group or node
  that a plugin hides from the user is not shown, cannot be changed and gets no
  image or snapin there. A pull by another FOG server can stop too, when a plugin
  hides the storage from the owner of the token. Give that user access to the
  storage node and its group. See
  [[management/web/remote-fog-servers#Permissions on the source token|Permissions on the source token]].
- The image pages show no folder before the path when the primary storage group
  has no master node that is turned on, or when a plugin hides that node from
  the user. The **General** tab shows the reason. Before, FOG showed the folder
  of any node in the group. Turn on a master node for the group.
- The **API Documentation** page starts with version 2. Choose version 1 or the
  old addresses in the list at the top. The introduction is in the closed
  section **About this API**. See
  [[kb/integrations/api-openapi-reference#Choose the API version|Choose the API version]].
- On the [[management/web/software#Assigning it|Software tab]] of a host, a group
  and a bundle, **Create New Software** is in the menu of the **Link software**
  button.
- [[management/web/images#See the results|The Integrity tab of an image]] is
  a standard table. **Refresh** shows the result of **Verify Image** with no
  page load.
- A list of ids in an API request takes at most 2500 ids, on every version of
  the API. A longer list was accepted before. It now answers 422, or 400 on the
  unversioned routes, and FOG writes nothing. An edit of the hosts or the users
  of an object counts only the ids that it adds. Send a bulk edit
  (`PUT /{class}/join`) of more objects in parts. See
  [[kb/integrations/api-v2#A list of ids has a limit|the limit of a list of ids]].
- The other lists in an API request have a limit too: 2500 MAC addresses of a
  host, 2500 names in `POST /group/join`, 100 events of a webhook, 100 names in
  `fields`, and 100,000 rows of an import. The answer is the same. The Import
  page has no new limit.
- An API upload of snapin files with more files than PHP takes in one request
  (`max_file_uploads`, 20 by default) is refused. Before, FOG stored the first
  files and answered success. Send the files in more than one request.
- An API version 2 request with a body of more than 8 MB (8,388,608 bytes) is
  refused with 413 `request.too_large` and the message
  `A request body can have at most 8388608 bytes.` This also applies to one very
  long value of a setting or a description: send less. File uploads keep the
  limits of `php.ini`. A form over `post_max_size` answers 413 too. Version 1 and
  the unversioned routes get no new limit. See
  [[kb/integrations/api-v2#A request body has a limit|the limit of a request body]].
- On [[management/web/certificates#The certificate chain|**Certificates**]],
  select a certificate and click **Download** below the table. The links in the
  rows are gone.
- Four lists no longer have buttons in their rows. Select one or more rows, then
  click the button below the list:
  [[management/web/temporary-firmware-maintenance#Release a temporary host|**Release Reservation**]]
  in Temporary Firmware Maintenance, the two buttons of the
  [[management/server/fog-share#Turn on and Turn off|**Shares** tab]] of a storage node,
  [[management/web/storage-node#Image stores and their IDs|**Use as a new image store**]]
  on the **Image stores** card, and
  [[management/web/software#Remove a program from Installed Software|**Remove**]]
  on the **Installed Software** tab of a host. A row that a search hides stays
  selected, but the button does not act on it.
- [[management/web/reports#Open the rows behind a graph|A click on the legend of a ring in a report]]
  opens the rows of that slice. It no longer hides the slice.
- A size under 1 KiB now shows the unit `B` instead of `iB`, for example
  `0.00 B` or `512.00 B`. This applies to the web interface and to API answers
  that hold a formatted size, such as `inventory.memory`. A script that compares
  the text `0.00 iB` must change. No key or type changes.
- A network boot no longer changes the usable stored UUID of a host when no serial
  number agrees. So a computer that boots with a shared adapter does not change
  the host that owns the adapter. A computer with no usable serial number keeps
  its old UUID after a mainboard change until its next inventory from FOS. The
  boot also stores no placeholder, such as "To be filled by O.E.M.".
- When the MAC addresses of a computer
  [[kb/reference/host-identity#When the MACs fit two hosts equally|fit two hosts equally]],
  FOG now asks the firmware identity, also in the default mode `log`. If that
  gives no answer, a network boot shows a message and starts the local disk,
  registration is refused, and the FOG Agent waits as **identity-conflict** for
  an administrator. Before, the network boot and the agent got an error, or FOG
  took the computer for an unregistered one.
  In the mode `register`, a computer with no usable serial number and another UUID
  is no longer taken for the host that owns its network adapter. It is not
  registered, and it does not run the task of that host. A repaired computer with
  a new mainboard and no usable serial number is also not registered then. See
  [[kb/reference/host-identity#Many computers on one network adapter|Many computers on one network adapter]].
  A start of FOS from a USB stick follows the same rules in the modes `enforce` and
  `register`. FOS stops, with the reason, when the computer is not the owner of its
  adapter and FOG does not know it.
  In the mode `register`, a new computer on two shared adapters is now refused
  when one of the two hosts has no stored serial. Run an inventory on that host.
- When FOG cannot read its database for a moment, some pages now say so. Before,
  they saved a wrong result or showed a wrong reason:
    - The **Task Types** tab of a role shows a warning and has no save buttons.
      The role keeps its task types. Before, a save could remove them.
    - An OAuth client with full access is not created, and an API token that
      names single task types is not created. Try again.
    - The **Shares** tab of a storage node and the version check of a remote FOG
      server report a database error. Before, they said that you have no
      permission, or that the server does not exist.
    - A capture stops at its end, before the old image is replaced. The computer
      shows the reason and tries again. The old image and the new files stay.
    - A delete stops when FOG cannot save the plugin links of the item. Nothing
      is deleted.
- When you
  [[management/web/ad-rejoin-placement#Clear a failed or unknown operation|clear a directory review]]
  and the stored settings of the host cannot be read, **Allow Computer Account
  Creation** is off afterward. The audit log says so. Turn it on again if FOG may
  create the account. Before, it was on.
- In [[management/web/config#Recently Deleted|Recently Deleted]], a deleted
  user, user group, host or host group whose saved copy cannot be read is shown
  only to a user with no site limit. Only such a user can permanently
  delete it. Before, nobody could permanently delete such a host.
- A task starts from the network only when the host has a MAC address that FOG can
  use. If not, the task stays in the queue and the screen says what to do. FOS and
  WinPE also stop when the FOG server does not confirm that the task is for this
  computer. The disk is not changed. See
  [[task-does-not-start-mac|The Task Does Not Start]].
- WinPE that starts from the network stops when its task was canceled. Before, it
  waited without an end.
- A `mac=` that you add to the kernel arguments no longer changes which host a task
  is for.
- An administrator who is limited to some sites no longer sees a pending agent
  whose MAC addresses fit two hosts when one of the two hosts is in another
  site. The same is true for a pending agent that fits no host at all, when FOG
  does not know its MAC addresses. An administrator with no site limit decides
  these. The number on the Dashboard leaves them out too.
- When an approval or a refusal of a pending agent cannot be stored, FOG now
  says so and the agent stays in the list. Before, the page could report success.
- A storage group can have only one enabled master node. An API request or an
  import that makes a second one is refused. The API answers 409
  `request.conflict`. Clear the master flag of the old master node first. The web
  pages still change the master in one step. See
  [[management/web/storage-node#One master node for each storage group|One master node for each storage group]].
- FOG no longer chooses a master node by itself when you save another setting of a
  storage node or a storage group. A disabled node cannot become the master.
- You can replace or clear the master of a storage group only when you may see the
  present master. If your sites or a plugin hide it from you, FOG refuses the
  change. Ask an administrator who can see all nodes of the group.
- If a storage group already has two master nodes, FOG no longer lets them replace
  each other's files. Until you keep one, a node that has no copy still gets one,
  but a new capture or a new snapin file does not replace older copies. FOG does
  not check a new capture, so **Require Verified** refuses its deploy. The page of
  the storage group shows a warning. See
  [[kb/troubleshooting/storage-group-two-master-nodes|how to keep the right one]].
- A save on the page of a storage node changes the master of its group only when
  that save makes the node an enabled master node. The page then names the old one.
  Before, a save of any field on one of two master nodes made it the only master,
  with no message. A node that is not enabled does not take the master flag from
  another node. It does when you enable it on its page. You cannot choose a
  disabled node as the master of a storage group: enable it first.
  When a plugin hides the present master node from a user, that user cannot replace
  or clear it.
- A hook in `src/Hooks` or an event in `src/Events` of FOG with
  `$active = true` now runs. Before, FOG skipped it with no message. The examples
  that come with FOG stay off. A normal update replaces the web folder, so a file
  that you changed or added only there is gone. A file of your own can start to
  run after the update in two cases: it is also in `packages/web/src` of the FOG
  source folder, or the installer copies the old web folder back (`--oldcopy`).
  Before the update, look for such a file, and remove it if you do not want it.
  See [[kb/troubleshooting/core-hook-does-not-run|A hook that is set to active does not run]].

## Management

- [[management/web/hardware-models#Use the network driver of iPXE|Use the network driver of iPXE]]:
  a hardware model can load `ipxe.efi` from the boot menu, for computers that
  stop after `init.xz`. No DHCP change
- [[management/web/registration-profiles#Shut down after the deployment|Shutdown after deployment]]:
  a registration profile can power off the computer when its deployment is
  complete
- **Active Tasks** shows the elapsed time and the time left, the size that is copied,
  and the speed in columns of their own. Before, they were in the **Progress**
  column. A narrow window folds them into the details of the row.
- **Task Management** has its tabs in a list on the left, as the Overview pages
  do. **Active Tasks** is open at the start.
- **Pause** is a button after **Refresh** in each list of **Task Management**. It
  stops the automatic refresh of all the lists, and then reads **Continue**.
  **Refresh** still works. Before, each tab had its own **Pause Reload**.
- Each block of commands or example text on a page has a **Copy** button
- Group any sortable list by one of its columns; FOG remembers it for you. See
  [[management/web/list-layout#Group a list by a column|Group a list by a column]].
- [[management/web/images#A storage pool that is turned off|A storage pool that is turned off]]:
  the **Integrity** tab and **Background Operations** say when a copy of an
  image waits because its storage pool is turned off
- [[management/web/images#A storage pool that waits for the newest copy|A storage pool that waits for the newest copy]]:
  the **Integrity** tab and a banner say when an extra storage pool of another
  storage node cannot get the newest copy of an image, and why
- [[management/web/images#Where a new image goes|Automatic storage pool]]: a new
  image can go to the pool with the most free space above its minimum
- [[management/web/images#Move an image to another storage pool|Move an image to another storage pool]]:
  the **Move Image** tab moves the files of an image to another pool of the same
  storage node. FOG refuses a delete and some changes of the image until it ends
- [[management/web/images#A copy with problems that FOG may not replace|A copy with problems that FOG may not replace]]:
  the **Integrity** tab now also says why FOG does not replace a copy in which a
  check found problems
- [[management/web/reports#The Performance Report|The Performance Report]]:
  compare the Performance Test results of computers of one model, and find the
  slow ones
- [[management/web/reports#Open the rows behind a number|Open the rows behind a number]]:
  click a number at the top of a report to see its rows
- [[management/web/reports#Open the rows behind a graph|Open the rows behind a graph]]:
  click a part of a report graph to see its rows
- [[management/server/fog-share|Share a Folder with SMB or NFS]]: share a
  folder of a server or storage node, read-only or writable for named SMB
  users, with the `fog-share` command
- [[management/server/fog-share#Turn marked shares on and off in the web interface|Turn marked shares on and off]]:
  from the **Shares** tab of a storage node, with the `nodeshare.switch`
  permission
- [[kb/how-tos/boot-rescuezilla|Boot Rescuezilla from the FOG Boot Menu]]:
  add the Rescuezilla rescue system to the network boot menu
- [[management/web/network#Sites with no network|Sites with no network]]: a site
  that no address chooses. Pin a host to it, or choose it at registration.
- [[management/web/network#Pin a host to a site scope|Site scope on new hosts and in Mass edit]]
- [[management/web/config#Recently Deleted|Recently Deleted]]: restore a
  deleted item of almost every type, or delete its copy permanently. A restored
  user comes back turned off, with its
  [[management/web/config#Sign-in IDs|sign-in IDs]]
- [[management/web/images#Remove dead UEFI boot entries|Remove dead UEFI boot entries]]:
  an image option that removes dead UEFI boot entries after a deploy
- [[management/web/images#Turn off Fast Startup|Turn off Fast Startup]]:
  an image option for both imaging engines that turns off Fast Startup in the
  deployed Windows
- [[management/web/users#Disabling an account|Disabling an account]]: turn
  a user account off without deleting it
- [[management/web/users#Change several users at once (1.9)|Change several users at once]]:
  enable or disable the selected users, or turn their API access on or off
- [[management/web/hosts#Quick tasks on the host list|Quick tasks on the host list]]:
  start a deploy, a capture or a multicast on the selected hosts
- [[management/web/multicast#Creating a session|Multicast from the image pages]]:
  start a named session from the image list, the image edit page or **Active
  Multicast Tasks**
- [[management/web/images#Turn Enabled and Replicate on or off|Enabled and Replicate from the list]]:
  change the two settings of several images or snapins at once, or from the
  Overview page. See also
  [[management/web/snapins#Turn Enabled and Replicate on or off|snapins]]
- [[management/web/images#Deploy an archived generation|Deploy an archived generation]]:
  deploy an older capture of an image and keep the current image
- [[management/fos/using-fog-boot-menu#Deploy an archived generation from the boot menu|Choose an archived image at the boot menu]]:
  off until you turn on `FOG_PXE_ARCHIVE_DEPLOY`
- [[management/web/tasks#Which image a deploy used|Which image a deploy used]]:
  the task log and the audit log name the generation of each deploy
- [[management/web/multicast#Multicast an archived generation|Multicast an archived generation]]:
  send an older capture of an image to many machines at once
- [[management/fos/using-fog-boot-menu#Replace Existing Host|Replace Existing Host]]:
  keep a host when its computer gets new hardware
- [[management/web/config#FOG Version Information|FOG Version Information]]:
  the version overview and the FOS channel selector
- [[management/web/config#Automatic updates|Automatic updates]]: the version
  information page shows the status and the log of unattended updates. See
  [[installation/server/command-line-options#Unattended updates|how to turn them on]]
- [[management/web/config#Capture auto-repair|Capture auto-repair]],
  [[management/web/config#Other Tag labels|Other Tag labels]] and
  [[management/web/config#Organization logo|Organization logo]]: new
  settings
- [[management/web/hosts#Hardware model and asset tag columns|Hardware model and asset tag columns]]:
  find a computer by its asset number on the host and task lists
- [[management/web/storage-node#External storage (no FOG software)|External storage]]:
  a storage node that runs no FOG software, for example a NAS
- [[management/web/storage-sync#Background Operations|Background Operations]]:
  the background work that FOG services do on images
- [[management/web/remote-fog-servers#Apply on a schedule|Scheduled Apply]]: keep
  the hosts and groups of another FOG server up to date by itself
- [[management/web/remote-fog-servers#Host deployment settings|Host deployment settings]]:
  give the hosts of another FOG server the same kernel, exit types and domain
  here. It is off by default
- [[management/web/remote-fog-servers#Hardware reports between servers|Hardware reports between servers]]:
  a host can report its hardware to a second FOG server, and other servers get
  it from there
- [[management/web/remote-fog-servers#Version information|Remote FOG Servers]]:
  the version overview, the **Fix** button, HTTPS by default for new nodes, and
  FOG Agent enrollment approval from another server
- [[management/web/remote-fog-servers#Pull all images|Pull all images]]: add each
  image that another FOG server offers, also the images that it gets later
- [[management/web/remote-fog-servers#Map a printer of a Remote FOG server|Map a source printer]]:
  link a printer of another FOG server to a printer on this server
- [[management/web/remote-fog-servers#Host printer assignments|Host printer assignments]]:
  give a host the printers that it has on another FOG server, by hand or on a
  schedule
- [[management/web/remote-fog-servers#WIM images|Pull a WIM image]]: copy a WIM
  image from another FOG server
- [[management/web/remote-fog-servers#Bind an existing host|Bind an existing host]]:
  let **Apply source export** update a host that is already on this server
- [[management/web/tasks#Firmware on a server with no internet|Firmware on a server with no internet]]:
  copy the firmware cache from another FOG server, and turn on offline mode
- [[management/web/temporary-firmware-maintenance|Temporary Firmware Maintenance]]:
  read or update the firmware of a computer that is not registered in FOG
- [[management/web/hardware-models#Manufacturers and aliases|Manufacturers and aliases]]
  and [[management/web/hardware-models#Bundles|Bundles for a model]]
- [[management/web/winpe-media#The WinPE submenu (FOG 1.9)|The WinPE submenu]]:
  WinPE media show on the boot menu with no manual entry
- [[management/web/wim-imaging|WIM Imaging Through WinPE]]: capture and deploy
  a Windows computer as a WIM file. See also
  [[management/web/winpe-media#Build a media for WIM imaging|Build a media for WIM imaging]]
  and [[management/web/images#Imaging Engine|Imaging Engine]]
- [[management/web/wim-imaging#Import an existing WIM file|Import an existing WIM file]]:
  choose an edition of an `install.wim` and deploy it without a capture
- [[management/web/wim-imaging#Several images from one WIM file|Several images from one WIM file]]:
  one image for each edition of one `install.wim`

## Security

- [[management/web/ldap#A server with more than one address|Kerberos sign-in on other addresses]]:
  let a person sign in with Kerberos when they open FOG under another name
- [[kb/reference/stored-secrets|Stored secrets and stored.key]]: FOG encrypts
  the stored passwords with a key on the server

## API

Start at [[kb/integrations/api|the API page]]. FOG 1.9 (Beta) adds:

- [[kb/integrations/api-v2|API version 2]]: a second version of the REST API, beside version 1
- [[kb/integrations/api-v1-to-v2|Move from API version 1 to version 2]]
- [[management/web/remote-fog-servers#Export hosts and groups to another server|Remote FOG export]]: read the hosts and groups that a server owns
- [[kb/integrations/prometheus-metrics|Prometheus metrics]]
- [[kb/integrations/api-versioning#The unversioned routes are frozen|Deprecation header on unversioned routes]]
- [[kb/integrations/webhooks#Host, image and snapin events|Webhook events]]: nine host, image and snapin events
- [[kb/integrations/webhooks#Data format|Webhook data format]]: version 1 or version 2 field names, for each webhook
- [[kb/integrations/api-openapi-reference#Changes to the API in FOG 1.9|Changes to the API in FOG 1.9]]: tokens stored as hashes and more, in the OpenAPI reference
- [[kb/integrations/api-v1#API settings|API settings]]: `FOG_API_REFUSE_LEGACY_AUTH` turns HTTP Basic and the token pair off
- [[kb/integrations/api-v1#Response headers|Trace ids]]: `traceparent`, `X-Request-Id` and `FOG-Trace-Id`
- [[kb/integrations/api-write-safety#Idempotency-Key|Retries]]: `Idempotency-Key` on more `POST` routes
- [[kb/integrations/api-v1#Creating an image|Storage pool of a new image]]: `automaticStoragePool` on every version, and `storagePoolId` on [[kb/integrations/api-v2#The storage pool of a new image|version 2]]
