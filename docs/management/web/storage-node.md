---
title: Storage Node Management
description: Storage groups, storage nodes and the master node, including the referential-integrity checks that run when you delete one
aliases:
    - Storage Node Management
    - 1.6/management/web/storage-node
    - storage-node-versions
context_id: storage-node
tags:
    - 1_7-changes
    - 1_9-changes
    - 1_10-changes
    - storage
    - storage-node
    - management
    - web-management
    - web-ui
    - scalability
    - networking
    - locations
---

# Storage Node Management

- The Storage Manager introduces the concept of **Storage Groups.** Basically, a storage group is a group of NFS servers that share images and share the load of computers being imaged. Any member of a storage group is referred to as a **Storage Node.** You may have as many storage groups as you wish and as many storage nodes within those groups as you wish. In each storage group, there is one storage node which is designated as the **Master** of that group. Basically, this **Master** node is the node where all image captures go, this node handles multicasting tasks for the group, and is the image replicator the for the group. This means that whatever images are stored on this node are what gets distributed to the entire group.
- What this new system of storage management gives us is a distributed model for FOG which allows for more unicast transfers at a single time. We also gain data redundancy. We also take stress off of the main FOG server.
- Below is a brief overview of Storage Groups ![[Nfsgroup.jpg]]
- This image shows a single Storage Group and the flow of data within the group. The queue size of the system is the sum of the queue size of all the storage nodes within the system. So if you have 4 nodes each with a queue size of 10, then the queue size of the system is 40, which means 40 clients can be imaged (unicast) at one time. ![[StorageGroups.jpg]]
- This image shows that it is possible to have multiple storage groups on your network, which are isolated from each other. This image also demonstrates, that captures always go to the master node and multicast session always send data from the master node. Images are pushed out from the master node of the group to all other members of the group. 
- **Key Benefits** 
    1. Increased throughput 
    2. Redundant Storage 
    3. Scalability 
- Also see the [[kb/index|Knowledge Base]] for tutorials.
 
## Storage Sync (1.6)

>[!info] Applies to FOG 1.7 and later
>This section applies to FOG 1.7 and later.

The FOGSyncReplicator service copies the folders of the Storage Sync items,
the snapins and the images between storage groups and to the storage nodes.
The **Storage Sync** menu controls which groups take part. See
[[management/web/storage-sync|Storage Sync]].

The post-download and post-init scripts are not copied. They live in the
script store on the FOG server, and FOS fetches them over HTTPS. A storage
node holds no copy. An older FOS ignores `fosscripts=` and keeps reading the
share. A script that runs a file from a share reopens the hole. See
[[management/web/post-download-scripts-editor|Post-download Scripts Editor]].

## Adding a Storage Node

- Definition: Storage Nodes provide extra [NFS/FTP storage space](http://www.fogproject.org/wiki/index.php?title=InstallationModes) which increases available throughput and redundancy within a network. They do not provide PXE, TFTP, or DHCP services at secondary sites. To enable additional PXE and TFTP services at secondary sites see this section: [Including multiple PXE / TFTP servers](#including-multiple-pxe--tftp-servers) 
- Video Tutorial: <http://www.youtube.com/watch?v=X72WthDGwsw&fmt=18> (old video but still valid infomation)
- To add an additional storage node to the network, the computer should be prepared in the same way the main FOG server would be prepared (disable firewall, SELinux, etc). You can also safely mix operating systems for the nodes of you storage group, some nodes can be running fedora, and some can be running Ubuntu. It is important to update your storage nodes when you upgrade to a new version of FOG. Installation of a storage node is done with the same installer for a normal FOG server. Installation can be started by running the installer script, the steps are detailed below. 
- Surprisingly enough some users have actually gotten a Windows Storage node to work properly. See [Windows_Storage_Node](https://wiki.fogproject.org/wiki/index.php?title=Windows_Storage_Node) for more information on this. 
## Installing the Node
- To Install a node: 
    1. Run the installation script, ./installfog.sh 
    2. Select your operating system. 
    3. When prompted for Server Installation Mode, select **S**, for storage node. 
    4. Enter the IP address of the storage node. 
    5. Confirm you interface 
    6. Then you will need to enter the IP address or host name of the node running the FOG database 
    7. Then you will be prompted for a username (typically fogstorage) 
    8. and a password that is located on the FOG server, that will allow the storage node to access the main FOG server's database. This information is located in the FOG management portal for convenience (on the main for server). It can be accessed via **Other Information** -> **FOG settings** -> section **FOG Storage Nodes**. 
    9. You will then be prompted to confirm your installation settings, if they are correct press **Y** end hit **Enter**. 
    10. When installation completes, the install will produce a username and password that will be needed to add the storage node to the FOG management portal. Username is "fog", password is in /opt/fog/.fogsettings (see also [[management/server/install-fogsettings|.fogsettings]] )

>[!info] The installer registers the node
>The storage node installer adds the node to the main server for you. When the node is new to the main server and the server has more than one storage group, the installer asks which group the node joins. The default answer is the group with the lowest ID. On a new server, that is the **default** group. With one group, the installer asks nothing. A node that the main server already has keeps its group, and the installer does not ask.
>
>The `STORAGE_group_id` key in `.fogsettings` answers the question for `-y`. If it is unset under `-y`, the node joins the lowest group. If the id is unknown, the installer prints a warning and the node joins the lowest group. To move the node later, edit it in **Storage Management**. The node then receives the images of its new group.
>
>If the main server cannot register the node, the installer prints **Failed** and the reason the server gives. See [[kb/troubleshooting/storage-node-not-registered|Storage Node Not in Storage Management After Install]].

## Adding the Node to the Management Portal

- To Add a Node 
    1. Log into the FOG Management Portal 
    2. Navigate to the **Storage Management** section. 
    3. In FOG 1.9 and later, open the storage node list and click **Add**. In earlier versions, click on **Add Storage Nodes**. 
    4. For the **Storage Node Name**, enter any alpha numeric string to represent the storage node. 
    5. Enter any description you wish 
    6. Enter the IP address of the storage node you are adding. This must be the IP address of the node, DO NOT use a hostname here or the node will not function correctly. Each node needs its own address. If another node already uses it, FOG refuses the save with `Storage node <name> already uses this address.` (the API answers 409). The storage node installer adds the node for you, so check the node list before you add it by hand.
    7. Enter the maximum number of unicast clients you would like this node to handle at one time. The value that we recommend is 10. 
    8. Is Master Node is a very dangerous settings, but for right now leave it unchecked, for more details please see: [[management/web/storage-node#Master Node Status|Master Node Status]] 
    9. Next, select the storage group you would like this member to be a part of, in our example we will pick **Default**
    10. Next, specify the image location on the storage node, typically **/images/**, your image location should always end with a **/**. 
    11. Next, you will want to check the box, to enable the node.
    12. The last two fields take the username and password that are generated during the installation of the storage node. username is "fog", password is in /opt/fog/.fogsettings 
    13. Then click **Add** to have the node join the storage group. #### Monitoring The Master Node     
 - On all storage nodes there is a new service (as of version 0.24) called FOGImageReplicator which is a very basic script which, if the node is the master, copies all of its images to all other nodes in the storage group. On FOG 1.7.0 and later, FOGSyncReplicator copies the images and FOGImageReplicator is retired. See [[management/web/storage-sync|Storage Sync]]. The coping is done every ten minutes by default, which means your images are NOT instantly duplicated to all nodes. 
 - If you would like to view the status of the image replication, you can do so on the storage node by switching to tty3, by typing ctl + alt + f3. Output is also logged to a file in the **/opt/fog/log** directory. 
 - On FOG 1.7.0 and later, the image cycle lines are in `fogsyncreplicator.log`. Image transfer logs are in ![[Config.png]] **Fog Configuration** -> **Log Viewer**, as `<image> (<node>) Image Transfer Log`. 

### Who can add a node or change its connection (1.8.1)

>[!info] Applies to FOG 1.8.1 and later
>These actions need full access (`*`):
>
>- adding a storage node;
>- changing its IP address, web root, image path, FTP path, snapin path or SSL
>  path;
>- changing its management user name, password or key;
>- adding, changing or removing an extra address on the **Addresses** tab.
>
>FOG refuses with
>`Only a user with full access can create a storage node or change its paths, address, web root or sign-in fields.`
>and the API answers 403. FOG does not connect to the new address first.
>A user with `storagenode.edit` can still change the other fields, such as the
>name or the number of clients. The storage node installer still adds its own
>node.

The snapin path has one more rule, for every user. It cannot be the FOG web
folder or one of FOG's own folders, a folder in one, or a folder above one. The
default, `/opt/fog/snapins`, is allowed.

## SSH access to storage nodes (1.6)

>[!info] FOG 1.5
>1.5 moves a finished capture with FTP. 1.6 moves it with SSH. The 1.5 page
>does not have this section.

>[!note] FOG 1.6.1 and later
>The SSH key, the SSH port setting, the per-node ports and the installer
>warning in this section are in FOG 1.6.1 and later.

The FOG web tier and the FOG services open an SSH connection from the master
to each storage node. They sign in as the storage user. The storage user is
the **Node Service Account** of the node, normally `fogproject`. FOG uses
SSH for these jobs:

- The move of a finished capture from `/images/dev` to the image folder.
  When this connection fails, the capture ends with the error
  `Unable to connect to ssh during move upload`.
- The node reachability check.
- Snapin uploads and the log file listing.

The storage user must be able to sign in over SSH from the master. This applies
to the master itself, because the master is a storage node of itself.

### The SSH port

FOG connects to the port in the setting `FOG_SSH_PORT`. The default is 22.
Change it in **FOG Configuration → FOG Settings** when your sshd listens on
another port. The setting is global. A node uses it unless the node has its
own port. See [[#Ports for one node]].

When you upgrade from 1.5, the upgrade adds `FOG_SSH_PORT` if the setting is
missing. The value is 22. A 1.5 server can lack this setting, because some 1.5
releases never added it.

FTP replication with `lftp` uses the port in `FOG_FTP_PORT`. If the setting is
empty or not a valid port, `lftp` uses port 21.

### The FOG SSH key

FOG signs in with an SSH key first. When the node refuses the key, FOG signs in
with the storage user password. With the key, you do not need to allow
password logins in sshd for the storage user.

The installer on the master makes the key pair. The files are in
`/etc/fog/ssh`:

| File | Owner and mode | Content |
|---|---|---|
| `/etc/fog/ssh` | `root`, web server group, `0750` | The folder |
| `/etc/fog/ssh/fog_ssh_key` | `root`, web server group, `0640` | The private key (RSA, 4096 bits, PEM format) |
| `/etc/fog/ssh/fog_ssh_key.pub` | `root`, web server group, `0644` | The public key |

The installer applies these modes at each install. The installer never makes a
new key when one exists, because every node that trusts the key would lose
access. Keep `/etc/fog/ssh` in your backups. If the installer cannot make the
key, it prints `Failed`, and FOG uses the password.

The master authorizes its own key for its own storage user. The installer adds
the public key to `~/.ssh/authorized_keys` of that user. It adds the line only
when the line is not there yet.

### How a storage node gets the key

A storage node installer fetches the public key from the master. It does this
after the node is registered, as the last step of the node install.

1. The node sends a random value and a signature to
   `service/nodesshkey.php` on the master. The node makes the signature with
   the storage node database password (the `fogstorage` password).
2. The master checks the signature. It refuses the request when the signature
   is wrong.
3. The master checks that a storage node is registered with the IP address
   of the caller. It refuses the request when no node is registered at that
   address.
4. The master answers with the public key and a signature over the key.
5. The node checks the signature of the answer. Then the node adds the key to
   `~/.ssh/authorized_keys` of its storage user.

The node never trusts a key with a wrong signature. The private key stays on
the master.

The master answers only a registered node. So add the node in **Storage
Management** before you finish the node install, or re-run the installer on the
node after you add it.

### The key that can only read

>[!info] Applies to FOG 1.9 and later

The installer makes a second key pair on the master,
`/etc/fog/ssh/fog_pool_read_key`. With it, the master can read the state of the
storage folders on a node, and do nothing else. A shell, a file copy and a
tunnel are refused. FOG 1.9 uses it for the state of additional storage folders.

On the master and on each node, `~/.ssh/authorized_keys` of the storage user
gets one more line:

    restrict,command="/opt/fog/bin/fog-pool-read" ecdsa-sha2-nistp256 AAAA... fog-pool-read

The line starts one script. The script answers with facts about the folders that
the master names: the real path, the disk, the size, the owner and the NFS export.
Leave the line as it is. The installer writes it again when you change it, and the
uninstaller removes it.

A node takes this key from the same signed answer as the FOG SSH key. The node
also sends its SSH host keys to the master, signed with its node key. The master
signs in only to a machine with one of these host keys.

When the key cannot be used, the installer goes on and prints one warning:
`The main server cannot read the state of the storage folders here:` and the
reason. Everything else on the node works as before.

| Reason in the warning | Cause and fix |
|---|---|
| `it is not ready for that` | The master is older than this change, or has no key yet. Run the installer on the master, then on the node. |
| `sshd has a ForceCommand for <user>` | A `ForceCommand` in `sshd_config` wins over the line, so the key would start that command. Exclude the storage user from it, then run the installer again. |
| `the settings of sshd could not be read` | `sshd -T` fails. Run `sudo sshd -T` to see why, fix it, and run the installer again. |
| `sshd does not allow a sign-in with a key for <user>` | Turn on `PubkeyAuthentication` for the storage user. |
| `AuthorizedKeysFile of sshd does not name ~/.ssh/authorized_keys` | Add `.ssh/authorized_keys` to `AuthorizedKeysFile`. |

### The SSH host key check

>[!info] Applies to FOG 1.9 and later

Each SSH server has a host key that identifies it. FOG checks this key before it
sends the storage password or signs in. So another machine that takes the address
of a node does not get the password.

| Node | Which key FOG accepts |
|---|---|
| A FOG storage node | One of the keys that the installer on the node reported. The node signs this report with its [[#The report key of a node\|report key]]. |
| A server that reports no keys, for example a NAS | The key that FOG saw at the first sign-in. FOG remembers it for this address and port. |

FOG does not check the first sign-in to a server that reports no keys, because it
has nothing to compare. FOG also learns the key of each existing node of this type
at its first sign-in after the upgrade.

The **SSH Host Key** row on the edit page of the node shows the state.

**When the key is a different one,** FOG does not sign in, and a job that needs the
connection fails. The messages are:

- `The SSH host key of <address> has changed. FOG did not sign in.`
- `The SSH host key of <address> is not one that this node reported. FOG did not
  sign in.`

This is normal after you replace the server, install it again or reset it. To
accept the new key, do these steps:

- If it is a FOG storage node that you installed again, run the FOG installer on
  it. Then approve its new report key on the edit page of the node.
- For any other server, open the node in **Storage Management**. The page shows the
  new key and a command.
- Run that command on the server itself. Compare its output with the new key.
- Click **Accept new key** only when the two are the same. If they differ, another
  machine answers at the address of the node.

You need full access (the `*` permission) to accept a key. FOG records it in the
audit log.

**Remove saved key** shows when FOG saved a key beside the keys that the node
reported. After you remove it, only the reported keys count.

### The check when you save a node

When you add or update a node, FOG checks the node over SSH in two steps. FOG
checks the password first, with the key switched off. Then it checks the key
alone. The page saves the node and shows one of these messages as a warning:

| Message | Meaning |
|---|---|
| `The node did not answer on the network: <ip>` | The node does not answer. Check the IP address and the network. |
| `The node refused the SSH login for: <user>@<ip>` | sshd is reachable, but the user name or password is wrong. |
| `Could not open an SSH connection to: <ip>.` followed by `This is a transport failure -- no credentials were sent -- so check sshd on the node.` | The SSH handshake failed. Check that sshd runs, and check the SSH port. |
| `The node accepted the password but not the FOG SSH key: <ip>.` followed by `Re-run the installer on that node to install the key. After that, you can disable password logins.` | The password works. The node does not have the key. |

The key message does not appear when the master has no key pair.

On FOG 1.7.1 and earlier, adding a node tries one SSH login only. Any failure
shows `Unable to connect using ip, user, and/or password provided!`, whatever
the cause. See
[[storage-node-create-unable-to-connect|Storage Node Add Says "Unable to connect using ip, user, and/or password provided!"]].
FOG 1.7.2 and later, and `dev-branch` now, show the messages above on add too.

### The password and key fields (1.7.2)

>[!info] Applies to FOG 1.7.2 and later
>The edit page does not show the stored password or the stored node key. Each
>field is empty. The placeholder `Unchanged - type to replace` tells you that a
>value is stored. Leave a field empty to keep its stored value. Type a value to
>replace it.
>
>To change the address, the user, the SSH port or the FTP port, type the
>password again. Otherwise the page refuses the save with
>`Type the password again to change the node address, user, SSH port or FTP port.`
>This stops the stored password going to a new address.
>
>To clear the node key, click **Remove node key**. The button shows only when a
>key is stored. The server then signs requests to this node with the
>server-wide key.
>
>To make a new random key, click **Regenerate node key**. FOG shows the new key
>once, with a **Copy** button. Copy it before you close the window. FOG never
>shows it again.
>
>A typed key, **Remove node key** and **Regenerate node key** each ask you to
>confirm first. The change takes effect at once:
>
>- A node that shares this server's database follows the change on its own.
>- A standalone FOG server stops working with this server in both directions.
>  On that server, run `php bin/fog-node-key.php --set` with the new key. Its
>  services read the change within 5 minutes.
>
>Each change writes a `storagenode.key` row to the audit log. The row says
>`node key set`, `node key cleared` or `node key regenerated`. It never holds
>the key.
>
>If another administrator changed the key after you opened the page,
>**Regenerate node key** refuses with
>`The node key changed since this page loaded. Reload the page, then regenerate again if you still need to.`
>
>Before 1.7.2, the page showed both values, and an empty field cleared the key.

### Disable password logins for the storage user

Do this only after the save check shows no key warning for every node. Do this
on each node, including the master.

1. In `sshd_config`, add a block for the storage user:

        Match User fogproject
            PasswordAuthentication no

2. Reload sshd.
3. Save the node again in **Storage Management**. The password check then
   reports a refused login. This is expected, because the node does not
   accept a password. Open a capture task to confirm that the move works.

>[!note]
>This setting stops only the SSH password login. FOG still uses the storage
>user password for FTP replication and for the node credentials. Keep the
>password correct.

### Troubleshooting SSH access

**The key is missing on the master.** The node install prints `The master
declined to send its SSH key` and the message `this server has no FOG SSH key;
re-run the installer on it`. Run the installer on the master again. The
installer makes the key pair. Then run the installer on the node.

**The node cannot reach the master during the install.** The install does not
stop. It prints `Skipped` or `Failed` and keeps the password login. The node
installer then prints:

    FOG keeps using the password for this node. Update the master
    and re-run the installer here to switch to the SSH key.

Fix the network path from the node to the master web server. Then re-run the
installer on the node. The installer also skips the key for a node that has no
database host in its settings, and for a node that lacks `curl`, `jq`,
`openssl` or `php`.

**The master says that no storage node is registered at the address.** The
master matches the caller by IP address. Add the node in **Storage
Management** with its IP address. Do not use a host name. Then re-run the
installer on the node.

**The installer warns that sshd does not allow password login.** The
installer checks this at the end of the node or master setup, after the SSH
key step. The warning appears only when sshd refuses password login for the
storage user (`PasswordAuthentication no`). The installer stays silent when
FOG's key is authorized for the storage user and sshd will read it. Password
login is then only the fallback. When the warning appears, it names one reason:

| Reason in the warning | Cause and fix |
|---|---|
| `FOG's SSH key is not authorized for <user>` | The key step printed `Skipped` or `Failed`. The error log has the details. Fix that and run the installer again. A node must reach its master, and the master must have this update. |
| `public key login is off for <user>` | The key is authorized, but sshd has `PubkeyAuthentication no` for the storage user. Turn it on in `sshd_config`, or allow password login for the user. |
| `AuthorizedKeysFile does not include ~/.ssh/authorized_keys` | The key is authorized, but sshd reads other files. Add `.ssh/authorized_keys` to `AuthorizedKeysFile`, or allow password login for the user. |

In each case, without a working login every capture ends with
`Unable to connect to ssh during move upload`. On FOG 1.9 and later, a capture
to an additional storage pool is refused before it starts. See
[[kb/troubleshooting/capture-refused-storage-node-ssh|Capture Refused — The Storage Node Does Not Answer or Refuses the Sign-in over SSH]].
The installer does not change `sshd_config`. The password fallback is this block, followed by an sshd reload:

    Match User fogproject
        PasswordAuthentication yes

**sshd ignores the key.** sshd refuses an `authorized_keys` file when the
`.ssh` folder or the file is writable by another user. The installer sets
the modes `0700` for the folder and `0600` for the file. It also sets the owner
to the storage user. On a system with SELinux, the installer runs `restorecon`
on the folder.

### Ports for one node

A node can have its own SSH port and FTP port. Use this when the nodes of a
site listen on different ports. The **Add Storage Node** form and the
**General** tab of a node have these fields:

- **SSH Port** (blank uses the global `FOG_SSH_PORT`)
- **FTP Port** (blank uses the global `FOG_FTP_PORT`)

The rules for each field:

- Blank or 0 means "use the global setting". If the global setting is empty
  or not a valid port, FOG uses 22 for SSH and 21 for FTP.
- A port must be a whole number from 1 to 65535. FOG refuses any other value
  with `Port must be a whole number from 1 to 65535`.
- An existing node keeps the value 0. It keeps using the global settings.

Every SSH or FTP connection to that node uses its port:

- the move of a finished capture
- replication: the FTP connection, `lftp`, and the file existence and hash
  checks
- snapin uploads and snapin downloads by the client
- the file deleter
- the log viewer
- the check when you save the node
- the online check of the node
- the dashboard probe of the node

The TFTP host is not a storage node. It keeps the global `FOG_SSH_PORT`.

FTP stays in passive mode. The node setting changes only the FTP control port.
The passive data ports do not change. See
[[firewall|Firewall configuration for a FOG server]].

## Storage Pools

>[!info] Applies to FOG 1.9 and later
>The **Storage Pools** tab of a node lists its
>[[installation/server/native-storage-pools|additional image storage pools]].

The **Storage pools** card holds a table with the columns **Path**, **State**,
**Space**, **Images**, **Minimum free space** and **Default**. You can search and
sort the table. It shows its rows in pages, with a count line, and FOG saves its
layout. **Space**, **Images** and **Minimum free space** sort by number.

The buttons are below the table:

| Button | What it does | Who sees it |
|---|---|---|
| **Edit selected** | Opens the **Edit storage pool** dialog. Select exactly one row first. | A user with `storagenode.edit` |
| **Remove selected** | Removes the selected pools. See [[management/web/storage-node#Remove a pool\|Remove a pool]]. | A user with full access (`*`) |
| **Add storage pool** | Opens the **Add storage pool** dialog. | A user with full access (`*`) |

Click anywhere on a row to select it. The row for the node's own folder cannot be
selected while the folder has no pool record: change that folder on the
**General** tab.

The card **Commands to run on the node** is below the pools. Run its commands on
the node, as root. FOG never runs them from this page.

### How FOG chooses a pool for a new image

A person who creates an image can choose
[[management/web/images#Where a new image goes|**Automatic (most free space)**]].
FOG then reads the pools of the master node and takes the one with the most free
space above its minimum. The state of the pools is at most one minute old.

For example, `/images` has 300 GB free and a minimum of 250 GB. `/images2` has
200 GB free and a minimum of 20 GB. FOG chooses `/images2`, because it has 180 GB
above its minimum, and `/images` has 50 GB.

- FOG never chooses a pool that is turned off, not mounted, not ready or below its
  minimum. It also leaves out a pool with unknown free space, and one whose folder
  overlaps another folder of FOG.
- When two pools have the same space above their minimum, the default pool wins.
  Without the default pool, the oldest one wins.
- On a storage node with one storage pool, FOG uses that pool and does not look at
  its free space. An external storage node uses its own folder.
- When no pool can take the image, FOG refuses the new image. It does not use the
  default pool instead.

### Image stores and their IDs

An image store is a folder that holds images: the image folder of a storage node, and
each of its storage pools. FOG gives each one a unique ID, so it can tell when two
storage nodes use one folder of a NAS. FOGFileDeleter writes the ID, so a new store has
none for a short time. In FOG 1.10 and later, the
[[management/web/image-stores|Image Stores]] page lists the stores that your
storage nodes lead to, with their names.

| File in the image folder | What it is |
|---|---|
| `.mntcheck` | Shows that the disk is mounted. FOG gives a store without it no ID. |
| `.fog-store-id` | The ID. The file belongs to FOG. FOG replaces a change. |
| `.fog-store-id.copy` | A second copy of the ID. It belongs to FOG too. |

The **Image stores** card of the **Storage Pools** tab lists the stores of the node, for a
NAS too. A user with `storagenode.edit` sees the state:

| State | What it means | What to do |
|---|---|---|
| **OK** | The folder shows its ID. | Nothing |
| **Shared by two groups** | A storage node of another storage group uses the same folder. A delete in one group removes the images of the other. | See [[management/web/storage-node#One image store in two storage groups\|One image store in two storage groups]]. |
| **New** | FOG gives the store an ID, or records it, in the next pass. | Nothing. A pass runs every 4 hours by default (`FILEDELETEQUEUESLEEPTIME`), and when the FOGFileDeleter service starts. When the state stays after a pass, read the log of FOGFileDeleter. |
| **No .mntcheck file** | The disk is possibly not mounted. | Mount the disk. For a new disk, run the FOG installer on the node, or make an empty `.mntcheck` file in the folder. |
| **ID lost** or **Another ID** | The share is possibly not mounted, or the disk is new. | Mount the share. For a new disk, select the folder and click **Use as a new image store**. |
| **Copy** | The folder looks like a copy of another image store. | When it is a store of its own, select the folder and click **Use as a new image store**. |
| **No second copy** or **No ID** | FOG cannot read or write its files in the folder. | Correct the rights of the storage account in the folder. |
| **Not checked** | The node or the folder does not answer. | Read the text beside the state. |

**Use as a new image store** tells FOG that the disk of a folder is new. It needs full
access (`*`). Select one or more folders and click the button below the list. The dialog
lists the folders with their states. It lists a selected folder that cannot become a new
image store apart, and FOG does not change it. After you confirm, FOG changes the folders
one after the other. One message names each folder that FOG refused. **Cancel** stops the
changes that FOG has not sent yet. A user without full access cannot select a folder and
does not get the button.

>[!warning]
>Click **Use as a new image store** only when the right disk of each selected folder is
>mounted. When a share is
>only off, FOG would take the empty local folder for the image store. A later delete could
>then remove images that another storage node needs.

FOG writes a lost ID again by itself when each other node with that store is on and sees the
folder. When one of these nodes is off, switch it on. When it is gone, delete it in FOG.

#### One image store in two storage groups

A delete of an image in one storage group would remove the image of the other. So FOG refuses
a new node, a change of a node, a move to another storage group, or a new pool that makes two
groups use one folder. The message starts with `This folder is the image store of the storage node`.

- Put both nodes in one storage group, or use another folder.
- To move both nodes to another group, open the page of that storage group and add both at one time.
- When the other node is gone, delete it first.

FOG refuses only when it can prove it. When a node does not answer, FOG saves the change.
Storage groups that share a folder since before FOG 1.9 keep working, and the card shows a warning.

#### Move images to a NAS

When you copy a local image folder to a NAS and mount the NAS on the same path, empty the
old local folder first. Below a share that is off, the old folder looks like the image store.

### Not mounted

When the disk of a pool is not mounted, the pool shows **Not mounted** with this
text:

> The disk of this pool is not mounted. FOG does not write here. Mount it. If a computer still cannot open it then, restart the NFS server of the node.

Mount the disk. Restart the NFS server of the node only if a computer still
cannot open the pool after that.

### Waiting for the newest copy

An extra storage pool of another storage node keeps the older copy of an image
until that node confirms every file of the image that it has. Computers can
still get the older copy from that node. FOG shows this on the **Integrity** tab
of the image, and in a banner after 4 hours. See
[[management/web/images#A storage pool that waits for the newest copy|A storage pool that waits for the newest copy]].

### Remove a pool

When you remove a pool, older generations of images can stay on its disk, in the
`.chunks/fog-<ID>` folder of the pool. `<ID>` is the ID of this FOG server. FOG
does not delete this folder. See
[[management/web/image-archive#Images on an additional pool|Images on an additional pool]].

When the folder is there, the message of the removal names it, where `<pool>` is
the folder of the pool:

```
The folder <pool>/.chunks/fog-<ID> stays on the disk. It can hold older generations of images. FOG does not delete it.
```

When FOG cannot look in the pool, the message is:

```
FOG could not look for older generations of images in this storage pool. They are in the folder <pool>/.chunks/fog-<ID>, if there are any. FOG does not delete them.
```

A [[management/web/images#Move an image to another storage pool|move of an image]]
can also leave a folder in the pool. The message then has one of these texts:

```
The folder <pool>/.chunks/fog-<ID>/move/<token>-old has the old files of an image that FOG moved. It can be incomplete. Check that the image deploys, then delete this folder by hand.
The folder <pool>/.chunks/fog-<ID>/move/<token>-new is a copy that FOG does not use. Delete it by hand.
```

FOG refuses to remove a pool that a move uses, also when that move stopped:

```
An image move uses this storage pool. Wait until the move ends, or cancel it on the page of the image.
```

>[!warning]
>Do not delete the `.chunks` folder itself. Other FOG servers can use it. The
>message names only the folder of this server.

## A node that is its own FOG server (1.6)

>[!info] FOG 1.5
>1.5.10.2482 and later have the same key and the same steps. See
>[the 1.5 page](https://docs.fogproject.org/en/1.5/management/web/storage-node/#a-node-that-is-its-own-fog-server).

FOG servers sign the requests they send to each other with a shared key,
`FOG_NODE_API_KEY`. A true storage node, installed with mode **S**, reads the
master's database. It already has the same key, so it needs no setup. Leave
**Node API Signing Key** empty for it.

A node that is a full FOG server has its own database. It makes its own key,
and that key does not match the master's. So it rejects every request the
master signs. On the master you see these symptoms:

- The dashboard shows **Access Denied** or **Unauthorized** for the node's
  disk usage and server information.
- The node's image, snapin, and log file listings fail.

To fix this, give the master and the node the same key:

1. Make a random key of 32 characters or more, for example with
   `openssl rand -hex 32`.
2. On the master, go to **Storage Management**, and open the node's entry.
3. Put the key in **Node API Signing Key**, and click **Update**.
4. On the node, open a shell in the FOG source directory that you installed
   from.
5. Run `sudo php bin/fog-node-key.php --set <key>` with the same key. If the
   web root is not `/var/www/html/fog`, add `--web <web root>`.
6. Run `sudo php bin/fog-node-key.php --show` to check the key on the node.

FOG services cache settings for up to five minutes. A running service on the
node can reject requests for that time after the change.

>[!note]
>Nothing copies this key between the two servers. It is the same as the
>**Node Service Account** and **Node Service Account Password** fields: if
>you change the key on one server, change it on the other.
>
>On FOG 1.7.2 and later, the master's edit page does not show the stored key.
>To read it, run `sudo php bin/fog-node-key.php --show` on the node. Or set a
>new key on both servers.

>[!note]
>In 1.6.0-RC-14 and earlier, the dashboard disk usage and server information
>check only the IP address of the caller, not the key. A node that is its own
>FOG server shows **Access Denied** there even with the key set. The image,
>snapin, and log file listings use the key in those releases.

## External storage (no FOG software)

>[!info] Applies to FOG 1.9 and later

A storage node can be a NAS or other storage that runs no FOG software, for
example a Synology with NFS and SFTP. Check **External storage** on the node.
The FOG server then does the work that FOG software on the node does:

| Work | How FOG does it for an external node |
|---|---|
| The image size on the server | The FOG server measures it over SFTP. |
| The image and snapin file lists | The FOG server reads them over SFTP. |
| The log file list | Empty. A NAS keeps no FOG logs. |
| Dashboard disk usage | Shows **External storage**. Free space is not available. |
| Dashboard bandwidth graph | Leaves the node out. |

The node needs these services:

- **NFS**, exported at the node's **Storage Node Image Path**, for FOS to deploy and capture.
- **SFTP** for the node's **Node Service Account**, with the images at the
  node's **Storage Node FTP Path**. Capture finalization already uses this login and this
  path. On a Synology, turn on SFTP in **File Services**. The user needs no
  other SSH access.

The node also needs these items in the image folder. The FOG installer makes
them on a FOG server, but it does not run on a NAS:

- A folder with the name `dev`, for captures. The Node Service Account must be
  able to write in it.
- An empty file with the name `.mntcheck` in the image folder, and one in `dev`.
  A computer stops with `Could not verify mount point, check if .mntcheck exists`
  when the file is missing.

Give the NFS share the smallest rights that work. The FOG installer sets the
same rights on a FOG server, apart from the networks:

| Setting on the NAS | Value | Why |
|---|---|---|
| Rights of the image folder | Read-only | A computer that deploys only reads. |
| Rights of the `dev` folder | Read and write | A capture writes here. FOG moves the finished image out of it over SFTP. |
| User mapping (squash) | All users to the Node Service Account | FOG can then move and delete what a capture wrote. No computer gets root rights on the NAS. |
| Allowed clients | Only the networks that you image from | NFS asks for no password. Each computer that the rule allows can read every image. |

>[!warning]
>Some NAS systems have one rule for the whole share, not one for `dev`. Captures
>then need read and write rights on all of it. Each computer that the rule allows
>can then change or delete every image. Allow only the networks that you image
>from, and keep a backup of the images.

A NAS recycle bin keeps what FOG deletes. On a Synology with the Recycle Bin
on for the images share, a deleted image goes to `#recycle` in the share, and
no disk space comes back. Turn the Recycle Bin off for that share: **Control
Panel → Shared Folder → Edit → Enable Recycle Bin**. Or empty it on a schedule:
**Task Scheduler → Create → Scheduled Task → Recycle Bin**.

Some work still needs FOG software on the group's master node, so it does not
run for a group whose master is an external node:

- Multicast.
- Replication from the master to the other nodes of the group.

### One NAS on several networks

A NAS often has one address on each client network. One storage node can serve
image deploys and captures over NFS from each of these addresses:

1. Make one storage group, and add the NAS as one external node, with one of its
   addresses in **IP Address**.
2. Add the other addresses on the **Addresses** tab of the node.
3. Add each client network as a scope. See
   [[management/web/network#Storage nodes for a scope|Storage nodes for a scope]].

The NAS has no certificate pin, so the scope chooses it by an extra address with
**Serve images over HTTPS** on. You usually do not need to change the box.

A client then uses the address on its own network, and each image is in one
group. **Max Clients** counts for the whole NAS. For the rules, see
[[management/web/storage-node#Image deploys and captures from an extra address|Image deploys and captures from an extra address]].

Give the NAS one address in each network. The image data then does not go
through a router or a firewall.

A setup with several storage nodes for one NAS, one for each address, keeps
working. Put these nodes in one storage group: FOG refuses a new node when a node of
another group uses the same folder. See
[[management/web/storage-node#One image store in two storage groups|One image store in two storage groups]]. Never give the NAS two addresses in the same network there. **Max
Clients** then counts for each node, so for each address. Set it on each node to
the number of clients that one network may image at once.

### Image size on a remote master

The FOG server measures the image size for every storage group whose master
node is another machine: an external node, or a separate FOG storage node. It
reads the size over SFTP, at the master's **Storage Node FTP Path**, once each image size
pass.

If the login or a read fails, FOG writes nothing, and the image keeps its last
known size. So a NAS that is asleep does not show its images as empty.

### Snapin hash on a remote master

The FOG server also keeps the snapin hash for a group whose master is another
machine. Each snapin hash pass reads the size and the modified time of each
snapin file over SFTP. It reads the whole file again only when one of these
changed, when the group's master or its **Storage Node Snapin Path** changed, or when the
snapin has no hash yet. A file replaced by hand on the NAS gets a new hash on
the next pass.

If the login or the read fails, or the file changes while FOG reads it, FOG
writes nothing, and the snapin keeps its last hash. The next pass tries again.

FOG does not see a replacement file that has the same size and the same
modified time as the old one. This happens only when a copy keeps an old
timestamp, for example a restore from a backup. After such a copy, upload the
snapin again in the web UI, or run `touch` on the file.

## Addresses (1.6)

>[!info] Applies to FOG 1.7 and later
>This section applies to FOG 1.7 and later.

A storage node can have more than one IP address. A dual-stack node has an
IPv4 address and an IPv6 address, for example. The **Addresses** tab of the
node lists the extra addresses in a table. Each row shows the **Address**, the
**Family** (`IPv4` or `IPv6`) and an optional **Interface**. The buttons **Remove
selected** and **Add address** are below the table. Only a user with full access
(`*`) sees these buttons. Other users see the list, but cannot select rows.

The **IP Address** field on the **General** tab stays the primary address.
The extra addresses do not replace it. FOG uses an extra address when a
multicast task asks for an IP family that the primary address does not have.
See [[management/web/multicast#Multicast IP family|Multicast IP family]].
On FOG 1.9 and later, image deploys and captures over NFS can use an extra
address too. See
[[management/web/storage-node#Image deploys and captures from an extra address|Image deploys and captures from an extra address]].

To add an address:

1. Open the storage node and select the **Addresses** tab.
2. Click **Add address**. A dialog opens.
3. Enter the address in **Address**, for example `2001:db8::10`.
4. Enter the **Interface** if you want to record it. It is optional.
5. Click **Add**.

The table shows the new address without a page reload.

To remove addresses:

1. Select their rows and click **Remove selected**.
2. FOG asks **Remove the selected addresses from this node?** To confirm, click
   **Remove {0} selected**, where `{0}` is the number of selected rows.

From FOG 1.8.1, adding and removing need full access (`*`). Before 1.8.1 they
needed the `storagenode.edit` permission.

FOG refuses these addresses. Each refusal shows a message. The dialog stays open
with the text that you typed.

| Refused | Message |
| --- | --- |
| A host name | The address must be an IPv4 or IPv6 address, not a hostname |
| A loopback address | A loopback address cannot be a storage node address |
| An unspecified address | An unspecified address cannot be a storage node address |
| A multicast address | A multicast address cannot be a storage node address |
| A link-local address | A link-local address cannot be a storage node address |
| An IPv4-mapped IPv6 address | Enter an IPv4-mapped address as plain IPv4 |
| An address the node already has | This storage node already has that address |

An empty address shows **An address is required**.

An extra address is trusted like the primary address. A node that calls
another node for a status request from one of its extra addresses is trusted
the same way as from its primary address. See
[Trusted Node CIDRs](#trusted-node-cidrs-16). A server that has the address
on one of its own interfaces also finds its own node and group by that
address.

### Image deploys and captures from an extra address

>[!info] Applies to FOG 1.9 and later

One storage node can serve image deploys and captures over NFS from each of its
addresses. So a NAS with an address on each client network needs one storage
node, and **Max Clients** counts for the whole NAS.

To have a client network use an extra address:

1. Add the address on the **Addresses** tab of the storage node.
2. Add the client network as a scope on **Network → DHCP Scopes**. If FOG does
   not manage DHCP there, add a
   [[management/web/network#Site-only scopes|site-only scope]].

For the scope to choose the node by its addresses, leave **Site storage nodes**
and **Site nodes from storage group** of the scope empty. See
[[management/web/network#Storage nodes for a scope|Storage nodes for a scope]].

The network of a client is the scope that holds the client's address. The scope
that a host is pinned to with **Site scope** does not count here. FOG then picks
the address of the node:

| Case | Address that FOG uses |
|---|---|
| The **IP Address** on the **General** tab is in the client's scope. | That address. |
| Only extra addresses are in the client's scope. | The one that was added first. |
| The client is in no scope, or the node has no address in the scope. | The **IP Address** on the **General** tab. |

A node that is chosen another way, for example from the **Site storage nodes**
list of a scope, uses its extra address for NFS too.

A scope does not choose a node by an extra address in these cases:

- **Serve images over HTTPS** is on for the node, and FOG has a certificate pin
  for the node.
- **Serve images over HTTPS** is on for the node, and the node is the FOG server
  itself.
- A storage node renders the boot menu, and the node has
  **Serve images over HTTPS** on.
- The image is a WIM image.

A NAS has no pin. So the box does not stop the scope from choosing a NAS, except
when a storage node renders the boot menu.

On a FOG server with nginx and IPv6, a NAS with an IPv6 primary address may need
**Serve images over HTTPS** off. For this choice, FOG can take that NAS for the
FOG server itself. The same is true for a NAS whose name also resolves to an
IPv6 address.

HTTPS and WIM imaging still use the **IP Address** on the **General** tab.
Multicast does not change.

>[!warning]
>A node that already has an extra address, also one that you added only for
>multicast, now serves images from that address to the clients in the scope of
>that address. Make sure that those clients can reach the images over NFS there.

## Trusted Node CIDRs (1.6)

A storage node answers two status requests without a sign-in: its disk usage
(`status/freespace.php`) and its server information (`status/hw.php`). The
master and the dashboard use them. A node answers a caller in these cases:

- The caller's address is the IP Address of a storage node in **Storage
  Management**, on any group. An extra address from the **Addresses** tab
  counts the same way.
- The caller is the node itself (`127.0.0.1` or `::1`).
- The caller's address is in **Trusted Node CIDRs** on the node's own storage
  group.

**Trusted Node CIDRs** is a field on the storage group. Put one address or
CIDR range per line, or separate them with commas, for example
`192.168.0.10` or `fd71:6a85:f038:1::/64`.

You need an entry only when a FOG server that is not in **Storage
Management** must read a node's status. An example is a server whose node
entry holds a different address from the one its requests come from. A single
FOG server needs no entry.

>[!warning]
>Do not put your client networks here. Every address in a range can read the
>node's disk usage and server information.

A node finds its own storage group by its addresses. In FOG versions
before 1.7.0, only its IPv4 addresses counted. So a node with an
IPv6 address in its IP Address field ignored its group's **Trusted Node
CIDRs**. FOG 1.7.0 and later match its IPv6 addresses too, in any written form, for
example `[fd71:6a85:f038:1::1]`.
 
## Imaging Bandwidth Budget (1.6)

>[!info] Applies to FOG 1.7.0 and later.

The **Imaging Bandwidth Budget (Mbit/s)** field sits after **Replication
Bandwidth** on the node create and edit pages. It sets how much bandwidth
multicast sessions may use on this node. FOG uses it only when
`FOG_MULTICAST_BUDGET_ADMISSION` is on. It also holds unicast deploys when
`FOG_UNICAST_BUDGET_ADMISSION` is on. See
[[management/web/multicast#Bandwidth budget per node|Bandwidth budget per node]]
and [[management/web/multicast#Unicast deploys|Unicast deploys]].

- 0, the default, uses the link speed the node reports.
- Set a lower value to leave room for other traffic, such as replication or
  unicast deploys.
- A value below 0 is refused with `Imaging bandwidth budget must be 0 or more`.

A node on an older FOG does not report its link speed. For that node, set a
value here, or its sessions start with no budget check.

The field does not change **Replication Bandwidth**, which still limits image
replication only.

## Serve images over HTTPS (1.6)

>[!note] FOG 1.7.0 and later
>This section applies to FOG 1.7.0 and later.

The **Serve images over HTTPS** checkbox is on the node create and edit pages.
When it is checked, the node may serve images for a deploy over HTTPS, with a
read token for each deploy task, instead of NFS. In FOG 1.9 the box is on for a
new node, and it was off in earlier versions. An upgrade keeps the box of a node
as it is.

### When FOG offers HTTPS

The server offers HTTPS for a deploy only when all of these are true:

- The box is checked on the node that serves the deploy.
- The node has a TLS pin. The node gets its pin when it requests its web
  certificate from the main server, as it does at install.
- The current version of the image is verified on that node. See the
  **Integrity** tab in
  [[management/web/images#Integrity verification|Integrity verification]].

If one of these is not true, the deploy uses NFS, as before. FOG shows no
error.

### Which FOS versions use it

FOS 20261207-184727 and later ask for HTTPS. That release is on Latest. Update
the server's FOS kernel and init to Latest to use it.

An older FOS never asks for HTTPS. It deploys over NFS with no error.

[[https-deploy|HTTPS Image Deploy]] explains how a deploy fails closed, the
way back to NFS and the limits.

On FOG 1.8.0 and later, a node with this box checked can also serve firmware
files to the hosts of its site. See
[[management/web/tasks#Firmware files from storage nodes|Firmware files from storage nodes]].

On FOG 1.8 and later, a site node can also serve the FOS kernel and init to iPXE
clients. See
[[management/web/network#Boot files from site nodes|Boot files from site nodes]].

### The TLS pin

The TLS pin is the fingerprint of the node's web certificate key. FOS checks the
node against it. The node's edit page shows the pin in the read-only **TLS
Pin** field; the field is empty until the node has a pin. Only the server
writes the pin. The REST API refuses to set the pin. The CSV export leaves it
out. See [[#The TLS pin of a node]] for how a node gets its pin.

### The TLS pin of a node

>[!info] Applies to FOG 1.8.0 and later

A storage-node install records the pin by itself. The node requests its web
certificate from the FOG server, and the server records the pin. You do
nothing.

A full FOG server that you add as a storage node does not request a
certificate this way. It has no pin until you give it one. To give it a pin, do
these steps:

- Open the node in **Storage Management**.
- Click **Read the current pin**. FOG reads the key that the node serves now
  and shows its pin. FOG saves nothing.
- Compare the pin with the pin that the node shows on its own **Certificates**
  page. See
  [[management/web/certificates#Web server certificate|Web server certificate]]
  for the line **TLS pin for remote FOG servers**. This is the same check as
  in [[management/web/remote-fog-servers#Confirm the pin|Confirm the pin]].
- If the pins are the same, click **Confirm pin**.

When you click **Confirm pin**, FOG reads the live key again. FOG saves the
pin only if it equals the pin that you confirmed. FOG records the save in the
audit log. You need the `storagenode.edit` permission.

A node with no pin gets no HTTPS offers from FOG, and FOG shows no error. These
things stay off for that node:

- Snapin downloads by the agent. See
  [[management/web/fog-agent#Download a snapin from a storage node|Download a snapin from a storage node]].
- Firmware files for FOS. See
  [[management/web/tasks#Firmware files from storage nodes|Firmware files from storage nodes]].
- Image deploys over HTTPS. The deploy uses NFS.

>[!note] A node with an IPv6 address, from FOG 1.8.1 on
>On a FOG server with nginx and IPv6, FOG took such a node for the server
>itself. So the node could use HTTPS with no saved pin. Now it needs its pin,
>like a node with an IPv4 address. If the **TLS Pin** field of the node is empty,
>do the steps above.

These messages can appear:

| Message | Cause |
|---|---|
| The TLS key of the node could not be read. Check the address and that the node answers on HTTPS. | The node has no address, does not answer on HTTPS, or serves no key. |
| This node is this server. The server does not pin itself this way. | The node address is the address of this FOG server. |
| The pin does not match the key the node presents. Nothing was saved. | The pin changed between the read and the confirm, or the pin is not a valid pin. |

While the node has no pin, the **TLS Pin** field shows this text: "None yet. A storage node install records the pin when it requests its web certificate. For any other node, use Read the current pin."

### The report key of a node

>[!info] Applies to FOG 1.8 and later

A storage node sends the results of its image archive and restore work to the
FOG server. It does not write them to the database itself. The node signs each
result with its own report key. The FOG server checks the signature. Then it
makes the change, but only for archives and restores that belong to that node.

The storage-node install makes the key and enrolls it with the FOG server. You
do nothing. The key file is `node/identity.key` under the PKI folder of the
node (`/etc/fog/pki` by default). Only root can read it.

The node's edit page shows the key state in the **Report Key** row:

| State | What it means |
|---|---|
| Enrolled | The FOG server accepts results signed with this key. |
| A different key is waiting for approval | The node sent a key that is not the enrolled key. The FOG server refuses its results until you approve the new key. |
| Not enrolled | The node has no key on the FOG server. The FOG server refuses its results. Run the installer on the node again. |

The FOG server trusts the first key that a node enrolls. A later, different
key is new, for example after you rebuild the node. To approve it, do these
steps:

- Make sure that you rebuilt or reinstalled the node. A new key that you did
  not expect can come from a different machine at the node's address.
- Open the node in **Storage Management**.
- Click **Approve pending key** in the **Report Key** row.

FOG approves only the key that the page showed, and it records the approval in
the audit log. You need the `storagenode.edit` permission. In FOG 1.9 and later,
you need full access (the `*` permission) when the node has reported its SSH host
keys, because the approval also decides which server gets the storage password.
Approve the key on each node record that has the node's address.

If you add a second node record for a machine that already is a storage node,
run the installer on that machine again. The new record has no key until then,
and the FOG server refuses the check results for it.

While the FOG server refuses the results, nothing is lost. The node keeps
them and sends them again on its next pass.

The node sends its results only over HTTPS, and only after it checks the key
of the FOG server against the server's TLS pin. It never falls back to HTTP.
A default install meets every condition. These conditions must all be true:

| Condition | Default |
|---|---|
| The FOG server serves HTTPS. The install mode is not `http-only`. | Yes. The `standard` install mode serves HTTPS. |
| The **FOG_WEB_HOST** setting is an IP address of the FOG server, not a host name. | Yes. The installer writes the server's IP address. |
| An enabled storage node record on the FOG server has that address. The server writes its own TLS pin to that record. | Yes. The install makes the record, and the FOGSyncReplicator service writes the pin at the start of each cycle. |
| The node enrolled its report key. | Yes. The storage-node install enrolls it. |

If one condition is false, the node archives nothing and shows no error on
the page. The node log shows "The archive results are not sent: no pin for
the main server" once an hour.

See
[[kb/troubleshooting/archive-results-not-sent-report-key|Storage Node Log Shows "The archive results are not sent"]].

### The read token

FOG makes one read token for each deploy task. These rules apply to it:

- The token works only while the task is queued or running.
- FOS receives the token only in its host information reply. The token is never
  on the kernel line.
- A new request for the host information of the task replaces the earlier
  token. The earlier token stops working.

## Accept captures over HTTPS

>[!info] Applies to FOG 1.8.1 and later

The **Accept captures over HTTPS** checkbox is on the node create and edit
pages. It is beside **Serve images over HTTPS**. When it is checked, a capture
task on that node can write its image to the node over HTTPS, with a token for
each task, instead of the NFS `dev/` share. The box is off by default. An
upgrade changes nothing for a node until you check the box.

The node checks the size and the SHA-256 of each file that it receives. The
files go to a staging folder, `dev-https/<MAC>/`, that NFS clients cannot
write. At the end of the capture, FOG moves the files into place, as it does
for an NFS capture.

### When FOG offers an HTTPS capture

The capture uses HTTPS only when all of these are true:

- The box is checked on the node that receives the capture.
- **Serve images over HTTPS** is on for the node, and the node has a TLS pin.
  See [[#The TLS pin]].
- The FTP path and the image path of the node are the same folder.
- The host boots with HTTPS (`web=https`) and the server pin.
- The FOS is a FOS release with HTTPS capture. An older FOS ignores the
  setting and captures over NFS.
- The task is a unicast capture. It is not a USB boot and not a hostless task.

If one of these is not true, the capture uses NFS. FOG shows no error. The NFS
`dev/` share stays, and FOG does not remove it.

### Limits

- A dropped upload fails the task. The upload has no resume.
- Multicast capture does not use this setting.

## WIM imaging needs HTTPS

>[!info] Applies to FOG 1.9 and later

A WIM task runs in WinPE, and WinPE reaches the storage node only over HTTPS.
The node that serves the task needs these settings:

- **Serve images over HTTPS** is on. A WIM deploy and a WIM capture both need it.
- **Accept captures over HTTPS** is on. A WIM capture needs it.
- For a capture, the FTP path of the node is the same folder as its image path.
- The node has a TLS pin. See [[#The TLS pin]].
- The node has an IP address.
- For a deploy, the node holds a verified copy of the image.

The FOG server needs an https web address with a TLS pin.

If one setting is missing, the boot menu shows the matching message and the
host does not start. See [[wim-imaging#Fix a refused task|Fix a refused task]].

To see what is missing before a task, and to turn on the two HTTPS settings,
see [[management/web/wim-imaging#Check that WIM imaging is ready|Check that WIM imaging is ready]].

## Pull images over HTTPS (1.6)

>[!note] FOG 1.7.0 and later
>This section applies to FOG 1.7.0 and later.

The **Pull images over HTTPS** checkbox is on the node create and edit pages.
When it is checked, the node pulls the images of its storage group from the
group's master over HTTPS. The master does not push those images to the node
with FTP. The box is off by default. An upgrade changes nothing for a node
until you check the box.

### When a node pulls over HTTPS

A node pulls an image over HTTPS only when all of these are true:

- The node is enabled, is not the master, and has the box checked.
- The node is registered by IP address, not by host name.
- The master of the node's group is enabled, has **Serve images over HTTPS**
  checked, and has a TLS pin.
- The image is enabled, has replication on, and is in the node's group.
- The current version of the image is verified on the master. See the
  **Integrity** tab in
  [[management/web/images#Integrity verification|Integrity verification]].

If one of these is not true, the master pushes the image to the node with FTP,
as before.

### The master's TLS pin

The master writes the TLS pin of its own web certificate to its storage node
record. It does this at the start of each replication cycle. That pin is the
trust anchor for the master's nodes. A node checks the master's certificate
against it. The node trusts the pin because it already trusts the FOG
database. The node reads that database with its storage account.

### Register both nodes by IP address

The master and the node must both be registered by IP address.

- A master registered by host name stores no pin, so its nodes stay on FTP.
- A node registered by host name does not pull, even with the box on. The
  master keeps pushing images to it with FTP, as before.
- The master accepts a pull only from the node's registered IP address. A node
  behind NAT cannot pull, because the master sees the NAT address. FOG cannot
  detect NAT. In FOG 1.10 and later, the master also accepts the node's
  [[#Replication address|replication address]].

Leave **Pull images over HTTPS** off on a node behind NAT. With the box on,
its pulls fail, and the master does not push the image with FTP.

### No FTP fallback

Once an image qualifies, the master does not push it with FTP, even when the
pull fails. A failed pull shows as **Failed** for that node on the image's
**Integrity** tab, with the reason. The node tries again at the next
replication cycle. To go back to FTP, uncheck **Pull images over HTTPS** on the
node.

### A pull stages its files and needs free space

A node pull no longer writes into the live image folder while it downloads. This
holds for the pull from a master, and for the pull from another FOG server. See
[[remote-fog-servers|Remote FOG Servers]].

- The node downloads each missing or changed file into
  `.fog-pull/<image id>` on its storage root, and checks it there.
- The node leaves the live image folder alone until every file is checked.
- Then the node moves the staged files into place, and removes the files that
  the manifest does not name.

A pull that stops before the move leaves the old copy of the image whole. The
next cycle resumes from the staged files that are still right.

The node needs free space on its storage root for the changed files of the new
generation, plus 256 MiB. A recapture changes almost every file, so plan for
free space about the size of the largest image. This is the same headroom the
master needs to capture that image. With less space, the pull fails and changes
nothing. The node keeps serving the old copy, whole, until the pull succeeds.
The **Integrity** tab shows this message:

    Not enough free space on /images for the pull: it needs 5.3 GiB and 2 GiB is free

Free space or remove other files, then wait for the next cycle.

A node pull that used to run in place needs this free space now. This applies
to FOG 1.7.2 and later, and to `dev-branch` now.

### How the master knows the node

The node signs each request with the storage node database password and the
time. The master also checks that the request comes from the node's registered
address. So the node sends each request from its registered address, also when
it has more than one network address. In FOG 1.10 and later, the master also
accepts the node's replication address, as described at the end of this section.

The registered address must be an address of the node itself. If it is not,
curl cannot bind to it, and the pull fails. The **Integrity** tab then shows
this message, with the registered address in it:

    cannot send from 10.0.0.7, the registered address of this node, because it is not an address of this machine

[[kb/reference/https-deploy#Replication over HTTPS|HTTPS Image Deploy]] has the
details.

In FOG 1.10 and later, a node sends a pull from its replication address instead
when it and its master both have one. See
[[#Replication address|Replication address]].

### Replication address

>[!info] Applies to FOG 1.10 and later

A storage node can have a second address, on a separate network for image
copies. When a node and the master of its storage group both have one, and both
are IPv4 or both are IPv6, the pull over HTTPS goes between those two
addresses. Only the pull over HTTPS uses them. With no replication address set,
nothing changes.

The master accepts a signed pull from the registered address of the node and
from its replication address.

The two settings are on the **General** tab of the node's edit page, under
**Pull images over HTTPS**:

| Setting | What it does | Default |
|---|---|---|
| **Replication Address** | One IPv4 or IPv6 address of this node on the separate network. Set it on the node and on the master. Leave it empty to use the normal network. Not shown for external storage. | Empty |
| **Use the normal network when the replication network fails** | Lets the pull of this node use the normal network when no connection can be made on the replication network. Shown on a node that is not the master or external storage, when **Pull images over HTTPS** is checked and **Replication Address** is not empty. | Off |

The node must still meet every condition in
[[#When a node pulls over HTTPS|When a node pulls over HTTPS]]. The node sends
its requests from its replication address, so that address must be an address of
the node itself. If it is not, curl cannot bind to it. With the fallback off,
the pull fails, and the **Integrity** tab shows this message:

    cannot send from <address>, the replication address of this node, because it is not an address of this machine (<error>)

With the fallback on, the request goes over the normal network instead. See
[[#When the replication network fails|When the replication network fails]].

#### Set up a replication network

Set the address of the master first. A node that has an address while its master
has none stops its pulls, and a master that has one alone changes nothing. So in
this order, the image copies never stop:

1. Give each server its address on the separate network, in the operating system.
   Use IPv4 on all of them, or IPv6 on all of them.
2. From each storage node, check that the web server of the master answers on
   that address. Use the port of its web server, usually 443.
3. In FOG, open the storage node that is the master of the group. Enter its
   **Replication Address** and select **Update**.
4. Open one other storage node of the group. Enter its **Replication Address** and
   select **Update**.
5. Wait for the next replication of that node, and check its **Integrity** tab and
   its log.
6. Do the same for each other node of the group.

Leave **Use the normal network when the replication network fails** off when the
copies must never use the normal network. Turn it on when a late copy is worse
than a copy over the normal network.

To stop the use of the separate network, empty the field on the nodes first, and
on the master last. Before you make another node the master, check that it has a
replication address.

#### Addresses that FOG refuses

FOG checks a replication address when you change it, on the edit page, through
the API and on an import. It refuses:

- A host name. The message is
  `The replication address must be an IPv4 or IPv6 address, not a hostname`.
- An address that no storage node can use, such as a loopback or link-local
  address.
- The **IP Address** of this node. The message is
  `The replication address must not be the address that this storage node is registered with.`
- An address that a node with another **IP Address** already uses. The message
  is `Another storage node already uses this address.` It does not name that
  node.

An empty field is accepted. In the unversioned API the fields are `replicationIP` and
`replicationFallback`. In the v2 API they are named `replicationIp` and
`replicationFallback`. The export and the import have them too.

#### When only one of them has an address

If only the master has a replication address, the pull uses the normal network, as
before.

If only the node has one, or if one address is IPv4 and the other IPv6, the
fallback setting of the node decides.

With the fallback off, the pull stops and copies nothing. The **Integrity** tab
and the node log show one of these messages:

    Storage node <node> has a replication address, but the master of its storage group has none. The fallback to the normal network is off, so nothing was copied.
    The replication addresses of storage node <node> and of the master of its storage group are not both IPv4 or both IPv6. The fallback to the normal network is off, so nothing was copied.

Set the address of the master, or correct the one that has the other IP version.
The next replication then copies the images.

With the fallback on, the pull uses the normal network. The node log shows the
same reason once a day.

If the replication settings cannot be read from the database, the pull copies
nothing, also with the fallback on. The next request reads them again.

#### When the replication network fails

With the fallback off, a pull that cannot connect on the replication network
fails.

With the fallback on, the node sends the request once more on the normal network
when no connection was made: the connection failed or timed out, or the node
could not send from its replication address. The rest of that image then uses
the normal network. The next image tries the replication network again. The node
log shows this line:

    Storage node <node>: no connection to the master at <address> on the replication network (<error>). The rest of this image uses the normal network.

An answer from the master, a wrong certificate and a transfer that is cut off do
not fall back.

### Chunk replication

>[!note] FOG 1.7.0 and later
>This section applies to FOG 1.7.0 and later.

A node that pulls over HTTPS can build a changed image file from chunks it
already holds. It downloads only the chunks it does not have. A chunk can come
from any image on the node, not only from the earlier version of the same
image. So a new image that shares most of its content with an image on the
node replicates as a fraction of its size. The finished file is checked
against the master's manifest, as for a whole download.

Chunk replication has no setting of its own. It runs only when all of these
are true. On a new install, the first three are off.

| What must be on | Where | Default |
|---|---|---|
| **Build the chunk index** (`IMAGECHUNKINDEX` = 1) | **FOG Configuration → FOG Settings**, category **Image Verification** | Off |
| **Pull images over HTTPS**, on the node | The node edit page | Off |
| **Serve images over HTTPS** and a TLS pin, on the master of the node's group | The master's node edit page | Off. FOG fills the pin only for a master registered by IP address |
| A send path on the master's web server | Set by the installer | Apache without `mod_xsendfile` has none (for example Arch or Alpine) |
| The image is verified on the master, and its index is built | The image verification service | The index is built in the background after the image is verified |
| The node holds at least one indexed file that shares chunks | The node's own verification and index | The first image a node receives has nothing to reuse |

If one of these is not true, the node downloads the whole file, as before.
The node log then names the reason in one of these lines:

    Image <name>: <file> downloaded whole: this node has no usable local chunk index for it
    Image <name>: <file> downloaded whole: the master has no usable chunk index for it
    Image <name>: <file> downloaded whole: the chunk index of the master was refused
    Image <name>: <file> downloaded whole: a Range answer could not be used
    Image <name>: <file> downloaded whole: the copy built from chunks did not match

A file built from chunks logs how much came from the node and how much was
downloaded:

    Image <name>: <file> built from chunks: <n> taken locally, <m> downloaded, <bytes> of <size> bytes downloaded

**Memory.** The node holds a list of the chunks a file needs while it builds
the file: about 200 bytes for each chunk, or about 2.5 MB for each GB of image
file. When the list does not fit under the PHP `memory_limit`, the node raises
the limit for that pull, but only into half of the memory the system reports
as free (`MemAvailable` in `/proc/meminfo`). If the list does not fit there
either, the file downloads whole. `/proc/meminfo` does not show a container
memory limit, so on a node in a container, keep the container limit well above
what the largest image file needs.

**How much it saves.** The saving depends on how much two files share, and on
the FOS that captured them. The node log shows what each pull downloaded.

- FOS `20261211-214152` and later write each zstd image (formats 5 and 6) as one
  zstd frame per chunk. A change in a partition then changes only its own
  frames. In a lab test, a node downloaded 1.28 GB of a changed 28 GB
  Windows 11 partition.
- An older FOS compresses each image with `zstd --rsyncable`. A change also
  changes compressed bytes after it. In the same test, the node downloaded
  6.68 GB.

Deploy and multicast do not change. The frames form one zstd stream, so an
older FOS deploys an image from a newer one.

The saving applies only to images captured with the newer FOS. Updating FOS
does not rewrite the images you already have. The first capture with the newer
FOS shares almost no chunks with an older capture, so its first replication
downloads most of the file. From the next capture of that image, a node
downloads only the changed chunks.

A frame-per-chunk image is about 2% larger, and its capture uses about 24%
more CPU time. In the lab, capture did not take longer on 12 CPUs.

## Master Node Status 
 
 - The **Master Node** (could be the server or a particular node) in a storage group is the node that distributes images files to all other nodes in the storage group. 
 - If you have all your images distributed across 3 nodes in a storage group, **if you add a new storage node that has no images stored on it, making that node master will cause it to take over and push it's image store of nothing to all other nodes, wiping out all of your images**. So it is important to be very careful and backup your images when you change a node's master status. 
   
>[!note]
>You **can** have many storage nodes in a storage group. You **can** have one master storage node in a storage group. You **can not** have more than one master storage node in a storage group. You **must have** one master storage node for replication to take place to other nodes in the group. **If** a master storage node is set, all captures **first** go to the master storage node of the storage group the image is assigned to; and are **then** replicated to other storage nodes.

>[!note]
>Master node status also decides which node transmits a multicast session, so a site whose node is not a master cannot serve multicast locally even with the image replicated to it. If you multicast to more than one site, see [[management/web/multicast#Multicast across multiple sites|Multicast across multiple sites]].

### One master node for each storage group

A storage group can have only one enabled master node.

| Where | What happens |
|---|---|
| The page of a storage node | When you turn on **Storage Node Master** and save, the old master node becomes a normal node. The page names it. A save that changes only other fields does not change the master. |
| The page of the storage group | When you choose another master node, the old one becomes a normal node. A disabled node is refused: enable it first. |
| Moving nodes into a group | The moved nodes arrive as normal nodes when the group already has a node, or when you move two or more nodes together. The page names each one that was a master node. Only one node that moves alone into an empty group stays a master node. (Before FOG 1.9: when the group already has a master node.) |
| The API | A request that makes a second enabled master node is refused with 409 `request.conflict`. It names the other node, if you may see it. Clear the master flag of that node first, then send the request again. |
| An import | The row that makes a second master node is refused with the same message. The other rows are imported. |

A master node that is not enabled does not count.

A server that already has two master nodes in a group keeps them. The page of the
storage group then shows a warning. FOG copies an image or a snapin only to a node
that has none, and replaces nothing, until you keep one master node. See
[[kb/troubleshooting/storage-group-two-master-nodes|A Storage Group Has More Than One Master Node]].

### Change the master of a storage group

>[!info] Applies to FOG 1.9 and later

On the **Storage Nodes** tab of the storage group, the **Master** column of the
table marks the master of this group.

>[!warning] The new master can delete files on the other nodes
>FOG copies the images and snapins of the new master to the other nodes of the
>group. Files that differ there are replaced, and files that the new master does
>not have can be deleted there. Captures also go to the new master. Make sure
>that it has all images and snapins of this group before you confirm.

To choose another master:

1. Tick one node of this group that is not the master.
2. Click **Make master**.
3. Read the question, which names the node, then confirm it.

If your sites or a plugin hide the present master from you, FOG refuses the
change. An administrator who can see all nodes of the group must do it.

If another user moved the node out of the group while the page was open, FOG
refuses with
`This storage node is not in this storage group. Nothing was changed.` Load the
page again. If a database error stops the change, FOG shows
`Storage Group Update Failed`.

## Moving and deleting nodes (1.6)

>[!info] FOG 1.6
>1.5 has none of this referential-integrity checking — deleting a group or a
>node there is unconditional and silently orphans anything pointing at it.
>See the [1.5 version](https://docs.fogproject.org/en/1.5/management/web/storage-node/) of this page.

A storage node **must** belong to a storage group. A group with no nodes is
fine; a node in no group is not — it is invisible to replication and to
multicast, and nothing will ever assign it work.

- **To move a node, assign it to the group you want it in.** That moves it in
  one step. There is no separate "remove from group" operation, because a
  node with no group is not a state FOG has.
- **Deleting a storage group is refused while nodes still belong to it**, and
  likewise while a location (FOG 1.8 and earlier) names it or file deletions are
  queued against it.
  Move the nodes out first. Before 1.6 this delete was allowed and silently
  left those nodes belonging to nothing.
- **Deleting a storage node is not refused.** Anything referring to it loses
  the reference and carries on — a running multicast session drops its sender
  node, and a location (FOG 1.8 and earlier) that named that specific node falls
  back to choosing the best node in its group.

For the full set of rules and what a refused delete looks like, see [[kb/reference/referential-integrity|Referential Integrity]].

### Moving a master node

>[!info] Applies to FOG 1.9 and later

A node that you move on the **Storage Nodes** tab of a group arrives as a normal
member, also when it was the master of the group that it leaves. There is one
exception: a master that you move alone into a group with no nodes stays a
master.

>[!warning] Choose a new master for the group that the node leaves
>If the node was the master there, replication in that group stops until you
>choose a new master. See
>[[management/web/storage-node#Change the master of a storage group|Change the master of a storage group]].

## Information tab

>[!info] Applies to FOG 1.9 and later

The **Information** tab of a storage node shows what the node reports about
itself, in two cards.

The **Server Information** card has these facts. On a narrow screen, such as a
phone, the two columns are one above the other.

| Column | What it shows |
|---|---|
| Left | **Storage Node**, **FOG Version**, **Hostname**, **IP**, **Kernel**, **Uptime**. **Load** too, when the node reports it |
| Right | **Processor** (one line), **Memory** and **Disk** |

**Memory** and **Disk** show the used, total and free sizes. A bar shows the
used part. Update the node if you see no bars. The disk bar changes color at
75 percent and again at 90 percent. The memory bar does not change color,
because high use of memory is normal. Linux keeps files in memory as cache. The
free memory size does not include that cache, so used and free do not add up to
the total.

The **Network Interfaces** card is one table, with one row for each interface:
**Interface**, **MAC Address**, **Received**, **Sent**, **Errors** and
**Dropped**. Click a column heading to sort. **Received** and **Sent** sort by
bytes, and **Errors** and **Dropped** sort by number.

If the node gives no information, the tab shows one card with a message:

| Message | When |
|---|---|
| "Server appears to be offline or unavailable!" | The node is offline, or its answer is empty. |
| "Invalid Server Information!" | The node answers with something that FOG cannot read, such as the error page of a web server. |

## Storage Overview pages (1.6)

>[!info]
>Applies to FOG 1.7.0 and later.

**Storage Groups** → **Overview** and **Storage Nodes** → **Overview** are
summary pages for one storage group or one storage node at a time.

-   The left list shows the groups or the nodes. Type in the search box to
    filter the list by name. The list shows up to 200 items at a time.
-   Click an item to show its summary on the right. The summary refreshes
    every 10 seconds.

Each page needs the same permission as its list page: **List All Storage
Groups** or **List All Storage Nodes**.

### Storage Groups Overview

The badge in the list is the number of nodes in the group. The summary shows:

| Item | What it shows |
|---|---|
| Nodes (Enabled / Total) | The enabled nodes and all nodes in the group. |
| Images | The images assigned to the group. |
| Snapins | The snapins assigned to the group. |
| Imaging Runs, Last 30 Days | The imaging runs served by any node in the group on each day, by kind: Deploy, Capture, Multicast and Other. Hover over a bar to see the date and the counts. |
| Nodes | Each node: its role (Master or Member), whether it is enabled, its load, and its free disk space. Load is the used slots plus the queued slots, out of **Max Clients**. Click a node name to open the node's edit page. |
| Integrity (in the Nodes table) | The count of the group's images for each integrity state on that node, for example "12 Verified · 1 Failed". A state with a count of zero is left out. |

The **Nodes**, **Images** and **Snapins** tiles are buttons. Click one to open
a small, read-only dialog that lists what the tile counts, sorted by name. The
**Nodes** tile lists the enabled nodes. Each name links to its edit page. The
dialog scrolls. Close it to stay on the page. A count of 0 is not a button.
A tile is a button only when you hold the view permission of the kind it lists:
storage nodes, `image.view` or `snapin.view`. When site scoping is on, the list
shows only what your sites reach.

### Storage Nodes Overview

The list shows each node with its storage group in brackets. The badge is the
node's used slots, the same number as **Active Now**. The summary shows:

| Item | What it shows |
|---|---|
| Header | The node's storage group, its role, whether it is enabled, and its IP address. |
| Active Now | The used slots: the imaging tasks in progress on this node. |
| Queued | The tasks queued for this node. |
| Max Clients | The node's **Max Clients** setting. |
| Imaging Runs, Last 30 Days | The imaging runs this node served on each day, by kind. |
| Disk Use | The free and total space of the node's image store. |
| FOG Version | The FOG version the node reports. |
| Images in the Storage Group | The images assigned to the node's group, with their size on the server. The table has an **Integrity** column. It shows one badge for each image, for this node. Click the badge to open the **Integrity** tab of the image. A disabled image shows "—". |

The **Active Now** and **Queued** tiles are buttons. Click one to open a small,
read-only dialog with one row for each slot. A row shows a host and its task
type. A multicast session is one row. Each host name links to its edit page.
The dialog scrolls. Close it to stay on the page. A count of 0 is not a
button. A tile is a button only when you hold the view permission for hosts
(`host.view`). When site scoping is on, a task of a host outside your sites
shows as "A host outside your sites", so the list still matches the count. This
is FOG 1.8.x and later.

The page reads **Disk Use** and **FOG Version** from the node itself, once each
time you select the node. **FOG Version** can show two other values:

-   `Not reported`: the node did not report a version. The dashboard reads
    versions only from nodes that are enabled and have **Graph Enabled** set.
    Turn on **Graph Enabled** for the node to see its version here.
-   `Unavailable`: the request to the node failed. Check that the node is up
    and that the FOG server can reach it.

### Integrity on the overview pages

A user with view access to storage nodes or storage groups sees the integrity
states and counts. The user does not see the failure details. Those are on the
**Integrity** tab of the image. See
[[management/web/images#Integrity verification|Integrity verification]].

### Archive status on the overview pages

A node that has archived generations shows this line:
"Archive: N kept, SIZE; N waiting".

- **N kept** is the number of Archived generations on the node.
- **SIZE** is the total size of those generations.
- **N waiting** is the number of generations that wait to be chunked at full
  size.

On **Storage Groups** → **Overview**, the line is under the integrity
summary in the **Nodes** table. On **Storage Nodes** → **Overview**, the line
is in the header of the **Images in the Storage Group** card. A node with no
archive rows shows no line. See
[[management/web/images#Generations tab|Generations tab]] for the states.

### Imaging runs before the upgrade

FOG 1.7.0 starts to record the storage group and the storage node on each
imaging run. The upgrade copies them for older runs only when the task row
still exists. So the activity chart can show fewer runs than the
**Images** → **Overview** chart for the days before your upgrade. The page says
so under the chart.

## Storage node database access (1.8)

>[!info] Applies to FOG 1.8 and later

From FOG 1.8, a storage node does not write to the database of the FOG server.
It also does not read the main database. This section describes the change
and the order in which to update.

### Upgrade order

Update the FOG server first. Then update every storage node.

- A node that updates first falls back to the main database. It logs this
  once. The fallback works only while the node's grant on the main database
  lasts.
- After the FOG server updates, a node on an older release cannot start a
  multicast session until the node updates.
- After the FOG server revokes the node's grant on the main database, an older
  node reads nothing. Its services and `content.php` fail. Site-node imaging
  stops until the node updates.
- A node on this release that talks to an older FOG server writes directly to
  the database for one release. That write fails after the installer revokes
  the write grants.

### What changed for a node

- **Writes.** The node writes nothing to the database. Every write is a named
  operation. The node signs it with its own key. The FOG server makes the
  change, and only for the node's own work.
- **Registration.** The FOG server writes the node's record in
  `nfsGroupMembers` for the node. The node does not write it.
- **Reads.** The node reads the `<db>_node` database. It holds one view for
  each table that the node reads. A view has the same name and columns as the
  table. Every secret column reads as an empty string. The storage account
  (`fogstorage`) has no `SELECT` on the main database. Users, API tokens,
  roles, LDAP and plugin tables have no view.
- **Secrets.** The node gets its own key, its snapin content key, and the FTP
  login of its push targets from the FOG server. It caches them in `creds.json`
  in its PKI folder.
- **Sign-in menu items.** On a node, a menu item that needs a sign-in goes to
  the `boot.php` of the FOG server. The node does not see the password of the
  user.
- **Master-only services.** Webhooks, the plugin runner, retention, network
  services, the file deleter, image size, snapin hash, ping hosts and remote
  image pull stay idle on a storage node.

### Preconditions

A default install meets all of them.

| Condition | Default |
|---|---|
| The FOG server serves HTTPS. The install mode is not `http-only`. | Yes. The `standard` install mode serves HTTPS. |
| The **FOG_WEB_HOST** setting is an IP address, not a host name. | Yes. The installer writes the server's IP address. |
| The FOG server holds its own TLS pin in its node record. | Yes. The first replicator pass writes it. |
| The node reaches the FOG server from its own address, with no NAT. | Depends on your network. |
| The node enrolled its report key, and you approved it if it is pending. | Yes for a new node. See [[management/web/storage-node#The report key of a node\|The report key of a node]]. |
| The web server of the node can read the node key. | Yes. The installer sets `/etc/fog/pki/node/identity.key` to 0640 and its folder to 0750. The group is the group of the web user. |
| Clients at a site can reach the web server of the FOG server. | Yes. FOS already needs this, because its `web=` names the FOG server. |
| The installer manages the database. | Yes, unless you use `DB_external`. |

### External database

With `DB_external`, the installer does not change any grant. It prints the
statements for your database administrator. Run them. They are these:

- The `REVOKE` lines for each write right that `fogstorage` holds.
- The `GRANT SELECT` line for the database.
- The `CREATE DATABASE` and `GRANT` lines for `<db>_node`.

If the account of the FOG server cannot create `<db>_node`, the schema deploy
logs a notice and still finishes. The nodes keep reading the main database until
you run the grants.

On a first install, the views do not exist when the grants run. The installer
leaves `SELECT` on the main database and prints the next step. After the first
schema deploy, run the installer again to revoke it.

For a node, the installer revokes every write grant on the 19 tables that it
tracks. It also revokes any `INSERT`, `UPDATE` or `ALL PRIVILEGES` on the whole
database.

See
[[kb/troubleshooting/node-database-not-found|Storage Node Log Shows "The node database was not found"]].

## Including multiple PXE / TFTP servers

-   A traditional Master Storage Node, [[#Adding a Storage Node|as described above]] only provides File Storage redundancy. While this can help increase multicast throughput on a single network, all the machines under FOG management must be within the same subnet/VLAN so that DHCP broadcast requests can be directed to the Main server. (see note below)

>[!note]
>depending on the network, it may be possible to configure [http://en.wikipedia.org/wiki/UDP_Helper_Address iphelper] to forward packets to the Main FOG server

-   The following instructions are intended to help configure additional Storage Nodes to operate independently on separate networks, while still syncing with and taking commands from a single Main FOG server.

-   Click here for instructions on setting up [multiple PXE / TFTP servers](https://wiki.fogproject.org/wiki/index.php?title=Multiple_TFTP_servers "Multiple TFTP servers")


