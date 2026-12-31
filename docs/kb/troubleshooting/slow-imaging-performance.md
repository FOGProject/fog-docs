---
title: Slow Imaging — How to Measure Where the Time Goes
aliases:
    - Slow Imaging — How to Measure Where the Time Goes
    - Performance testing slow FOG imaging
    - Slow imaging performance
    - Slow deploy speed
description: How to find which part of imaging is slow, with the Performance Test task in FOG 1.6 and with manual tests in FOS debug mode, and the causes that forum threads found
context_id: slow-imaging-performance
tags:
    - troubleshooting
    - performance
    - imaging
    - fos
---

# Slow Imaging — How to Measure Where the Time Goes

An imaging task is slower than it was, or slower than on other hardware. This page shows how to find
the part that is slow. You test one part at a time, so each test isolates one component.

The tests in this page come from five forum threads and one GitHub issue. See [[#Sources|Sources]].
Each command is the command that a thread gave. The thread
that gave a command is named next to it.

## What the partclone rate tells you

The partclone screen shows a rate while a task runs. It is the first number to check. See
[Imaging Speed Shows a Number With No Unit](https://docs.fogproject.org/en/latest/kb/troubleshooting/imaging-speed-shows-no-unit/) for the unit.

The rate is one combined score. It includes these parts:

- The FOG server reads the image and sends it.
- The network carries the data.
- The client decompresses the image in memory.
- The client writes the data to its disk.

A slow part makes the score low. The score alone does not say which part is slow. The score can be
higher than the speed of the network, because the network carries compressed data. In one forum case,
partclone showed 8.2 GB/min on a 1 GbE network.

These units describe the same speed on a 1 GbE network:

| Unit | Value |
|---|---|
| Gigabits per second | 1 Gb/s |
| Megabytes per second | 125 MB/s |
| Gigabytes per minute | 7.5 GB/min |

These rates are examples from the threads. They are not limits.

| Setup | partclone rate | Source |
|---|---|---|
| Good 1 GbE network, modern client | 5.5 to 6.5 GB/min (6.1 is typical) | topic 15945, topic 16640 |
| 10 GbE core network | about 13 GB/min | topic 15945 |
| FOG server on a Raspberry Pi 3, 1 GbE | about 5 GB/min | topic 15945 |

A rate near 668 MB/min is suspicious. It equals 11.13 MB/s. A 100 Mb/s link carries at most 12.5 MB/s.
Look for a 100 Mb/s hub, switch port, cable or adapter in the path.

## FOG 1.6: run the Performance Test task first

>[!info]
>Applies to FOG 1.6 and later.

FOG 1.6 has an advanced task, **Performance Test**. The task times the disk, the network and the decompression for you. It
names the slowest one.

To run it:

1. Register the host. The server refuses the report of an unknown host.
2. Open the **Advanced** tasks of the host, or of a group. See [[management/web/tasks#Performance Test|Performance Test]].
3. Start **Performance Test**. The task needs no image.
4. Boot the client. The task runs and shows the result on the client screen.

The task changes nothing on the disk, and it writes nothing to the storage node. It makes these three tests:

| Stage | What FOS does |
|---|---|
| Disk | Reads 2048 MiB from the disk with a direct read. The read is sequential. |
| Network | Mounts the storage node read-only. Reads 1024 MiB of the largest stored image. |
| Decompress | Decompresses a 256 MiB sample of that image with `zstdmt -dc` or `pigz -dc`, the tool that a deploy uses. |

If the storage node has no captured image, FOS skips the network and decompress stages.

The task reports all rates as uncompressed MB/s and GB/min. These are the units of partclone. FOS scales the network rate by the
compression ratio of the sample, so the three rates are comparable.

The task shows the line `A deploy to this machine is limited by:` with one of these names.

| Name | What it means | Where to go next |
|---|---|---|
| `disk` | The disk of the client is the slowest stage. | [[#Stage 1: Client disk write speed\|Stage 1]], then [[#Known causes\|Known causes]] |
| `network` | The path to the storage node is the slowest stage. | [[#Stage 2: Network speed\|Stage 2]] and [[#Stage 3: Server disk and NFS speed\|Stage 3]] |
| `cpu` | The decompression is the slowest stage. | [[#Stage 4: Compression and partclone\|Stage 4]] |

The name is the slowest of the stages that FOS measured. A stage that FOS did not measure is left out.

The result also shows on the **Performance** tab of the host, under **History**. The newest run is
first. See [Performance tab](https://docs.fogproject.org/en/latest/management/web/hosts/#performance-tab). The column **Limited by** holds the name.

>[!info] Applies to FOG 1.9 and later
>To compare computers of one model, run the task on at least three of them. Then open
>**Reports** → **Performance Report**. It names each computer that is slower than the others. See
>[The Performance Report](https://docs.fogproject.org/en/latest/management/web/reports/#the-performance-report).

>[!warning] The disk stage reads
>The task measures the disk read speed. A deploy writes to the disk. A disk can read fast and write slowly.
>When the task does not show `disk`, still run [[#Stage 1: Client disk write speed|Stage 1]] before you rule the disk out.

The next sections are the manual tests. Use them when the task points at a stage, when you run FOG 1.5, or when you
need a number that the task does not give.

## Before you start the manual tests

1. Register the client with the FOG server. A debug task needs a registered host.
2. Assign an image to the host.
3. Schedule a Debug task. Tick the **Debug** checkbox before you click **Schedule Task**. See [[management/web/tasks#Debug|Debug]].
4. PXE boot the client. Press **Enter** to clear the text screens. The FOS command prompt shows.

>[!warning] Some tests erase data
>The tests marked as destructive erase the disk or a partition of the client. Test only a machine with
>no data that you need.

Keep every part the same, except the one part that you test. Run each test more than once. One thread
found speeds that changed from day to day on the same machine. Compare the numbers of the same method only.

## Stage 1: Client disk write speed

This test finds out if the disk of the client is the slow part. The test writes to the disk. It is destructive.

Find the name of the disk:

```
lsblk
```

A SATA disk has a name like `sda`. An NVMe disk has a name like `nvme0n1`.

### Method A: write to the raw disk

Sebastian Roth gave this command in topic 16640 and in issue 526, in December 2022. It erases the whole disk.

```
dd if=/dev/zero of=/dev/sda bs=4G count=1 oflag=direct status=progress
```

Use `nvme0n1` instead of `sda` for an NVMe disk. Run the command three times in a row. The thread also
asked for `hdparm -I /dev/sda | grep Number`, to get the model of the disk. The command did not work on an NVMe disk.
The model was not needed.

### Method B: write a file on a new partition

george1421 wrote this method in topic 15945, in December 2021. It makes a 1 GB file on a new ext4 partition. The thread
used an NVMe disk. These steps use its names.

1. Run `fdisk /dev/nvme0n1`. The `d` command removes each partition. The `n` command, then `p`, then `1`,
   makes one new partition. Accept the defaults. The `w` command writes the table. The `q` command quits.
2. Run `sync` twice.
3. Format the partition:

```
mkfs -t ext4 /dev/nvme0n1p1
```

4. Make a mount point and mount the partition:

```
mkdir /ntfs
mount -t ext4 /dev/nvme0n1p1 /ntfs
```

5. Check the mount with `df -h`. The line for `/dev/nvme0n1p1` must show `/ntfs`.
6. Write the test file:

```
dd if=/dev/zero of=/ntfs/test1.img bs=1G count=1 oflag=direct
```

The thread gave these results as reasonable:

| Disk | Write speed |
|---|---|
| SATA HDD (spinning disk) | 40 to 90 MB/s |
| SATA SSD | 350 to 520 MB/s |
| NVMe | 950 to 3500 MB/s |

A result in the range means the disk is not the cause.

A thread of 2017 also wrote a test file in `/tmp` on a server with `bs=1G count=1 oflag=direct`.
It found 77 MB/s on one HDD and 478 MB/s on one SATA SSD.

## Stage 2: Network speed

This test measures the network between the client and the FOG server. The data goes from memory to
memory. No disk is in the path.

FOS has `iperf3`. The FOG server does not. On Debian or Ubuntu, install it on the server:

```
sudo apt-get install iperf3
```

>[!note]
>A thread of 2017 copied a static `iperf3` to the client. A thread of 2021 says that FOS has `iperf3`
>already. The newer thread is correct for FOS Latest.

1. On the FOG server, start the listener:

```
iperf3 -s
```

2. On the client, at the FOS prompt:

```
iperf3 -c <fog_server_ip>
```

3. Press **Ctrl-C** on the server when you finish.

Read two columns:

- **Bitrate** is the speed. A 1 GbE network gives about 935 Mbits/sec at best.
- **Retr** is the number of retransmitted packets. A good network gives 0.

The thread of 2021 shows a congested network. Its bitrate fell to 415 to 600 Mbits/sec, and the Retr column showed
200 to 300 per second. To run a longer test on another port, add the flags that this thread used:

```
iperf3 -c 192.168.1.205 -p 5202 -i 1 -t 30
```

The test shows the whole path. It does not show where in the path the problem is.

In the thread of 2017, two or three clients ran `iperf3` at the same time. The server NIC then
saturated. The clients shared one 1 GbE link, and each client received less than the full speed.

In the issue 526 thread, the user also compared the network driver on FOS and on a Linux live system. Sebastian Roth
asked for these commands on both:

```
lspci -vnn | grep -e "^[0-9a-f]" -e "Kernel module" | grep -i net -A1
ls -al /sys/class/net/*/device/driver
```

FOS did not expand the `*` in that thread. The user named the adapter, `enp0s25`, in the `ls` command.

## Stage 3: Server disk and NFS speed

FOS reads the image from the storage node with NFS. Test the server disk, then test NFS.

### The server disk

Run these commands on the FOG server. Make the file on the disk that holds `/images`. The thread of 2017 used `/tmp`.

```
dd if=/dev/zero of=/tmp/test1.img bs=1G count=1 oflag=direct
echo 3 | tee /proc/sys/vm/drop_caches && time dd if=/tmp/test1.img of=/dev/null bs=8k
```

The `echo` command clears the read cache, so the read shows the true disk speed. The thread of 2017 found
390 MB/s read for 3 HDDs in a software RAID 0, and 800 MB/s for 3 SSDs.

### NFS from the client

Run these commands at the FOS prompt of the client. The mount command is from the thread of 2021.

```
mkdir /images
mount -o nolock,proto=tcp,rsize=32768,wsize=32768,intr,noatime "<fog_server_ip>:/images/dev" /images
mkdir /images/test
dd if=/dev/zero of=/images/test/test1.img bs=1G count=1 oflag=direct
echo 3 | tee /proc/sys/vm/drop_caches
time dd if=/images/test/test1.img of=/dev/null bs=8k
```

The thread of 2021 found 140 MB/s for the write and 235 MB/s for the read on two virtual machines. The
thread of 2017 found 111 MB/s on a 1 GbE network, the same as the network limit.

The 2017 thread also ran the write on two clients and on three clients at the same time. Each client got
about 61 MB/s and about 40 MB/s. The speed per client fell in a straight line.

Next, copy a file from the share to the local disk. You made `/ntfs` in [[#Method B: write a file on a new partition|Method B]].

```
echo 3 | tee /proc/sys/vm/drop_caches
time cp /images/test/test1.img /ntfs
```

>[!note]
>The thread of 2021 prints `/images/teset/test1.img` in this command. The directory that its `mkdir` made is
>`/images/test`. This page uses `/images/test`.

In the thread of 2021, the copy took 7.4 seconds. The local write of the same file took 5.4 seconds. The
author concluded that reading the file from the FOG server was the slow part.

Remove the test files from the share when you finish.

## Stage 4: Compression and partclone

A deploy reads the compressed image, decompresses it on the client, and writes it with partclone. The
client does the decompression. A slow CPU can limit the rate.

### The compression settings

An image is stored as `Partclone zstd` or `Partclone gzip`. Sebastian Roth asked for this value in
topic 13620 and topic 16640. See [[management/web/images|Image Management]] for the setting of an image.

What the threads say:

- zstd is the better format. Wayne Workman said so in 2017. He also said that the rate depends on how many
  clients run at once and on the compression rate. This is his opinion, not a measurement.
- Compression is done on the client. A slow CPU can limit the rate.
- The threads give no command to change the compression level, so this page gives none.

The Performance Test task measures decompression for your image. The task names `cpu` when this stage is the slowest.

### Run partclone by hand (issue 526)

This test repeats a deploy step by step. Schedule a Debug deploy. At the prompt, type `fog`. Go through the first
steps until the image share mounts. Then press **Ctrl-C** to return to the prompt. Run this
command. It erases the partition `/dev/sda2`. Use the partition of your own client.

```
mkfifo /tmp/pigz1
cat /images/d1p2.img >/tmp/pigz1 &
pigz -dc </tmp/pigz1 | partclone.restore -n "Test deploy" --ignore_crc -O /dev/sda2 -N -f 1
```

The image in that thread was gzip. The thread gives no command for a zstd image. Press **Ctrl-C** to stop the test early.

Then copy the image file to the partition with no decompression and no partclone. This also erases the partition.

```
dd if=/images/d1p2.img of=/dev/sda2 status=progress
```

Sebastian Roth said that the two numbers cannot be compared directly. He wrote that a plain `dd` should not be slower than
the extract with partclone.

### Test the disk with partclone only

Sebastian Roth gave these commands to a user in topic 13620, in 2019. Run them from a live Linux system, for example
the GParted live CD or the Clonezilla live CD. They copy the disk into RAM and write it back.

```
mkdir -p /mnt/ramdisk
mount -t tmpfs -o size=2048m tmpfs /mnt/ramdisk
partclone.dd -d3 -C -s /dev/nvme0n1 -O /mnt/ramdisk/test.img
partclone.dd -d3 -C -s /mnt/ramdisk/test.img -O /dev/sda
```

The thread used `/dev/nvme0n1` for the read and `/dev/sda` for the write. Use the names of your own disks.
The write erases the disk that `-O` names. The first command stops with an error when the RAM disk is
full. The thread says that `test.img` is still usable. Run the test on a client with the problem and on one
without it, and compare.

## Known causes

These are the causes that the threads reached. Check for them when a test points at the client or the network.

| Cause | Sign | What to do | Source |
|---|---|---|---|
| NVMe power saving (APST) | One model of laptop or PC images at MB per minute. Other models are fast. The disk is NVMe. | See [[#NVMe power saving (APST)\|NVMe power saving]]. | topic 13620 |
| Intel VMD in the BIOS | HP ProBook 640 G8: 5 to 6 MB/min. | See [[#Intel VMD\|Intel VMD]]. | topic 15132, topic 16640 |
| New kernel (bzImage) | A new kernel is slow on old hardware. The old kernel was fast. | See [[#The kernel (bzImage)\|The kernel]]. | topic 16640 |
| A 100 Mb/s link | The rate is near 668 MB/min. | Find the hub, switch port, cable or adapter that runs at 100 Mb/s. | topic 16640 |
| Network driver or congestion | `iperf3` shows a low bitrate or many Retr. | Compare the NIC driver and the `iperf3` result on FOS and on another Linux system. | issue 526, topic 15945 |
| Server disk | NFS read is slow. The network test is fast. | Test the server disk. See [[#Stage 3: Server disk and NFS speed\|Stage 3]]. | topic 15945 |
| Too many clients at once | The speed per client falls in a straight line as you add clients. | Reduce the number of unicast deploys at one time. | topic 10459 |
| Slow PXE load of `bzImage` | The first screens after iPXE take minutes. | A thread found that `snponly.efi` helped. | topic 13620 |

### NVMe power saving (APST)

Topic 13620 found that some NVMe disks image very slowly when the kernel lets them use a low power state. The
laptop in the thread was an HP EliteBook 840 G6. It ran at about 6 MB/min. The same laptop ran at about 6.5 GB/min
after the fix.

The thread found three things:

- APST came with kernel 4.10 or 4.11. The 4.9.51 kernel was fast on that laptop.
- This kernel argument fixed it on the default kernel: `nvme_core.default_ps_max_latency_us=0`. The value
  `5500` did not fix it. FOS prints a warning, `not a valid identifier`. george1421 said that the warning is
  spurious.
- On some machines, the argument was not enough. Two further commands disable APST in the FOS debug shell.

FOG 1.6 passes the kernel argument by default. The thread says that Sebastian Roth added it to the FOG 1.5 boot
menu in December 2019, before FOG 1.5.8. Add it by hand only on an older server. Use **Host Kernel
Arguments** on a host, or the global kernel arguments in **FOG Settings**.

To check APST at the FOS prompt, then disable it, use these commands from topic 13620:

```
nvme get-feature -f 0x0c -H /dev/nvme0
nvme set-feature -f 0x0c -v=0 /dev/nvme0
```

The thread shows `sudo` before each command. The FOS debug shell runs as root. To run the second command on every
task, add it to a post-init script. See [[post-init-scripts|Post-init Scripts]]. One reporter, with a Dell 7090 Ultra,
used the command and still got a slow rate in May 2021. The thread gives no solution for that model.

### Intel VMD

Topic 15132 found that the HP ProBook 640 G8 images slowly when the BIOS setting **Storage Controller for VMD**
is off. It images at the normal speed when the setting is on. Two reporters confirmed this. A USB 3 memory stick in the
client also made the speed normal with VMD off. A USB 2 stick did not.

One reporter wrote that, with VMD on, the deployed Windows stopped with `INACCESSIBLE_BOOT_DEVICE` after the
deploy. The reporter chose between slow speed and that error. Check a deployed machine before you change VMD on a fleet.

Tom Elliott wrote in topic 16640 that VMD is most likely the cause of a kernel-related slowdown, and that an older kernel avoids it.
For a related case, see [[no-disk-intel-raid-mode|FOS Finds No Disk on an Intel Machine in RAID Mode]].

### The kernel (bzImage)

In topic 16640, a user moved to a newer FOS kernel for new hardware. The old hardware then imaged at about
500 MB/min instead of 4 GB/min. The old machines were Advantech panel PCs with mSATA disks. The old
kernel was 4.19.145. The speed came back with that kernel. The thread does not name the cause.

To compare kernels, use the test that george1421 gave:

1. Download kernels from <https://fogproject.org/kernels/> and <https://fogproject.org/kernels/old/>. Take the
   newest 4.19, 5.6 and 5.10 kernels, and the 5.15 kernel.
2. Put the files in `/var/www/html/fog/service/ipxe`. Give each file a different name, for example `bzImage4.19.x`.
3. Set **Host Kernel** on one host to the first file. Deploy. Read the partclone rate after about 1.5 minutes.
4. Repeat for each kernel. Use the same client and the same network port.

To see the kernel in use on the server, run `file /var/www/{,html/}fog/service/ipxe/bzImage*`.

FOG sets a kernel for a host or for all hosts. It cannot set a kernel for an image. To use two kernels, keep the
old kernel as the global default. Set the new kernel in the settings of each new host. Sebastian Roth
gave this advice in topic 16640.

## Not tested

The issue for this page asks about `dd` to a plain disk compared with `dd` to a file. No source reports a
result for that test. Method A writes to the raw disk. Method B writes to a file. Do not compare a number from
one method with a number from the other.

The thread of 2017 asked if one large image file is slower than several small files. It gives no result.

## Sources

- Forum topic 10459, "Can you make FOG imaging go fast?" (2017). The first thread. It gives the disk, `iperf3` and NFS tests.
- Forum topic 15945, "Performace testing slow FOG Imaging" (2021). It repeats the tests and gives the expected numbers.
  Its last post is unfinished. The thread has no summary.
- Forum topic 16640, "Slow Image Deployment Speeds after Updating BZImage Files" (2022). It gives the kernel
  comparison and the `dd` command to the raw disk.
- Forum topic 13620, "Very slow cloning speed on specific model" (2019 to 2023). It gives the APST cause and the `partclone.dd` test.
- Forum topic 15132, "HP ProBook 640 G8 imaging extremely slowly" (2021). It gives the VMD cause.
- GitHub issue FOGProject/fogproject#526, "Download an image not using all bandwidth". It gives the manual
  `partclone.restore` test and the network driver commands.

Wayne Workman gave an example script in topic 10459 that collects metrics from FOS without a debug session:
<https://github.com/FOGProject/fog-community-scripts/blob/master/fogAutomatedTesting/postinit.sh>.

Where two sources differ, this page uses the newer one. Wayne Workman wrote in 2017 that the partclone rate is only
the disk write speed. george1421 wrote in 2021 that it is a combined score. The page follows the newer
statement.
