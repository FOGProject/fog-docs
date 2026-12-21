---
title: Troubleshooting
aliases:
    - Troubleshooting
description: index page for Troubleshooting articles
context_id: troubleshooting-home
tags:
    - troubleshooting
    - kb
---

# Troubleshooting

This section contains articles related to Troubleshooting various fog
issues. If you have an issue not listed here use forums.fogproject.org
or github issues to report the problem and get help.

- [[troubleshoot-tftp|Troubleshooting TFTP]]
- [[fog-agent-troubleshooting|Troubleshooting the FOG Agent]] — FOG 1.6 and later
- [[fog-agent-host-shows-offline|FOG Agent Host Shows Offline While the Agent Checks In]] — fixed in FOG 1.7.0
- [[troubleshoot-ftp|Troubleshooting FTP]]
- [[sector-size-mismatch|Deploy Refused — Sector Size Mismatch]]
- [[hybrid-mbr-capture-errors|Capture stops - GPT-HYBRID or a failed partition table check]]
- [[fogstorage-grants-incomplete|Installer Shows fogstorage Grants Incomplete]]
- [[db-root-access-denied-after-update|Access Denied for root@localhost After a FOG Update]]
- [[archive-step-failed-imagerestore-denied|Storage Node Log Shows Archive Step Failed, imageRestore Denied]]
- [[storage-node-certificate-name-refused|Storage Node Certificate Refused — Name Outside the Web CA]]
- [[ipxe-https-chain-permission-denied-wrong-clock|iPXE HTTPS Chain Fails with "Permission denied (0216eb8f)"]] — a wrong clock; fixed on dev-branch
- [[ipxe-menu-needs-https-boot|iPXE Menu Says "This menu item needs HTTPS boot"]] — FOG 1.6 and later
- [[fos-refuses-scripts-storage-node-boot|FOS Refuses Its Scripts When a Host Boots From a Storage Node]] — fixed on dev-branch
- [[storage-node-https-unable-to-verify-first-certificate|Storage Node HTTPS Fails — Unable to Verify the First Certificate]] — fixed on dev-branch
- [[storage-node-certificate-answer-not-signed|Storage Node Certificate — The Master's Answer Is Not Signed]] — dev-branch and later
- [[storage-node-certificate-managed-outside-fog|Storage Node Re-Install Says Its Web Certificate Is Managed Outside FOG]] — fixed on dev-branch
- [[ipxe-password-with-plus|iPXE Menu Refuses a Password That Contains "+"]]
- [[replication-refused|Replication Refused — Not Syncing Snapin or Image]]
- [[replication-files-not-confirmed|Replication Log Says Files Are Not Yet Confirmed]] — FOG 1.6 and later
- [[snapin-recopied-every-pass|Snapin Is Deleted and Copied Again on Every Replication Pass]] — fixed in FOG 1.7.0
- [[deploy-refused-no-verified-copy|Deploy Refused — No Verified Copy]] — FOG 1.7.0 and later
- [[edit-page-another-user-changed|Save Refused — Another User Changed It Since You Opened This Page]] — FOG 1.7.1 and later
- [[uefi-hang-after-nbp-download-pentium-celeron|UEFI Client Hangs After "Succeed to download NBP file" (Pentium and Celeron)]] — fixed in FOG 1.7.1
- [[group-scheduled-tasks-gone-after-host-delete|Group Scheduled Tasks Disappear After a Host Is Deleted]] — fixed on dev-branch
- [[fos-scripts-fetch-failed|FOS Stops With "The postinit scripts from the FOG server failed"]] — FOS 1.7.0 and FOG 1.7.0
- [[fos-scripts-no-tls-pin|FOS Refuses to Fetch the Scripts — Cannot Verify the TLS Certificate]] — FOS 1.7.0 and FOG 1.7.0
- [[storage-node-cert-refused-name-not-permitted|Storage Node Web Certificate Refused — The FOG Web CA Does Not Permit the Name]] — FOG 1.6.0 and later
- [[replication-cannot-run-as-storage-account|Replication Cannot Run as the Storage Account]]
- [[macos-web-certificate-not-standards-compliant|Safari Rejects the FOG Web Certificate — Not Standards Compliant]] — fixed in FOG 1.7.0
- [[log-viewer-no-transfer-logs|Log Viewer Lists No Transfer Log]] — fixed in FOG 1.7.0
- [[no-disk-intel-raid-mode|FOS Finds No Disk on an Intel Machine in RAID Mode]] — fixed in FOS kernels built after 2026-12-01
- [[wake-up-completes-queued-snapin-task|A Wake-up Task Completes the Host's Queued Snapin Task]] — fixed in FOG 1.7.2
- [[check-tasks-use-only-one-disk|Disk Surface Test, Test Disk or File Recovery Uses Only One Disk]] — fixed in FOS Latest 20261203-135316
- [[sfdisk-unsupported-command-resizable-capture|Resizable Capture Fails — sfdisk Failed to Apply the Partition Table]] — fixed in FOS Latest
- [[set-e-script-stops-at-funcs-sh|A set -e Script Stops When It Sources funcs.sh]] — fixed in the next FOS release, promoted to Latest
- [[dhcp-engine-switch-keeps-old-engine|Switching the DHCP Engine Leaves the Old Engine Running]] — fixed in FOG 1.7.0
- [[bios-ipxe-gets-default-ipxe-params-not-found|Legacy BIOS iPXE Client Fails with "params: command not found"]] — fixed in FOG 1.7.0
- [[snapin-queued-capture-refused|Capture Refused — Host Has Queued Snapins]] — FOG 1.6 and later
- [[database-schema-update|Database Schema Updates]] — differs between FOG 1.5 and 1.6
- [[schema-update-shows-completed-after-an-error|Schema Update Page Shows Completed After an Error]] — fixed in FOG 1.8.0
- [[primary-mac-address-issues|Primary Mac Address Issues]] — differs between FOG 1.5 and 1.6
- [[concurrent-edits-lost|Concurrent Edits Silently Lost]]
- [[import-storage-group-not-found|Imported Snapin Is Not Replicated — Storage Group Not Found]]
- [[software-installs-and-uninstalls-repeatedly|Software Installs and Uninstalls on Every Check]] — FOG 1.6 and later
- [[winget-cached-install-fails-0x8a150004|Cached WinGet Install Fails with 0x8A150004]] — fixed in FOG 1.7.0
- [[winget-cache-empties-after-database-read-error|WinGet Cache Empties After a Database Read Error]] — fixed in FOG 1.8.0
- [[failed-install-leaves-no-status-row|A Failed Install Leaves No Status Row]] — fixed in FOG 1.7.0
- [[cron-schedule-runs-at-the-wrong-time|Cron Schedule Runs at the Wrong Time]] — FOG 1.6 and later
- [[secure-boot-dhcp-ipv6-router-advertisement|Secure Boot Client Stops on the Wrong NIC or Waits for DHCP]] — FOG 1.6 and later
- [[ipv4-storage-network-unreachable|Client That Booted Over IPv6 Cannot Mount IPv4 Storage — Network is unreachable]] — fixed in FOS Latest from 2026-12-14
- [[ipv6-storage-by-name-network-unreachable|IPv6 Client Cannot Mount Storage by Name — Network is unreachable]] — FOG 1.6 and later
- [[ipv6-ipxe-cannot-reach-boot-php|IPv6-Only Client Stops After default.ipxe — Network unreachable]] — FOG 1.6 and later
- [[ipv6-pxe-menu-loads-over-ipv4|UEFI IPv6 PXE boot loads the FOG menu over IPv4]] — fixed in FOG 1.7.0
- [[service-could-not-open-input-file|Service Fails with "Could not open input file"]] — FOG 1.6 and later
- [[certificate-helper-not-installed|FOG Installed Under a Restrictive umask]] — FOG 1.6 and later
- [[hostgetkey-refused-invalid-tasking|Host Key Refused — Could not get this host's key]] — FOG 1.6 and later
- [[oidc-issuer-trailing-slash|OIDC Sign-in Fails — Configuration for a Different Issuer]] — FOG 1.6 and later
- [[quick-registration-duplicate-host-names|Two hosts get the same name with Quick Registration]] — fixed in FOG 1.7.0
- [[quick-registration-mac-conflict-and-missing-macs|Quick Registration Reports a MAC Conflict, or Leaves Out the Secondary MACs]] — fixed in FOG 1.7.0
- [[memtest-kernel-not-recognized|FOG_MEMTEST_KERNEL Shows "This name is not a recognized file in the boot directory"]] — FOG 1.6 and later
- [[storage-node-not-registered|Storage Node Not in Storage Management After Install]] — fixed in FOG 1.7.0
- [[storage-node-wol-class-fogcore-not-found|Wake-on-LAN Fails Through a Storage Node — Class "FOGCore" not found]] — fixed in FOG 1.7.0
- [[mariadb-upgrade-collation-mix|Upgrading MariaDB — Illegal mix of collations]] — FOG 1.6 and later
- [[installer-checking-package-php-pecl-zip-failed|Installer Stops at "Checking package: php-pecl-zip ... Failed!"]] — FOG 1.6 and later
- [[alpine-install-fails-token-get-all|Alpine Install Fails With "Call to undefined function FOG\Items\token_get_all()"]] — fixed in FOG 1.7.0
- [[ipxe-rebuild-missing-build-tools|iPXE Rebuild Fails: "could not find isolinux.bin" or "aarch64-linux-gnu-gcc: command not found"]] — fixed in FOG 1.7.0
- [[installer-remi-gpg-key-import-read-failed|Installer Stops at "Adjusting repository ... Failed!" — RPM-GPG-KEY-remi: import read failed]] — fixed in FOG 1.7.0
- [[installer-genrsa-cannot-open-webleaf-key|Installer Stops at "genrsa: Can't open .webLeaf.key for writing, No such file or directory"]] — fixed in FOG 1.7.0
- [[import-does-nothing-for-a-non-csv-file|Import Does Nothing for a File That Is Not CSV or JSON]] — fixed in FOG 1.7.0
- [[export-import-missing-in-non-english-ui|Export and Import Menu Entries Missing When the UI Language Is Not English]] — fixed in FOG 1.7.0
- [[network-pages-dhcp-engine-unknown|Network Pages Show "FOG does not know the DHCP engine of this server."]] — fixed in FOG 1.7.0
- [[sudo-requiretty-blocks-web-helpers|Kernel Signing Fails — sudo: sorry, you must have a tty to run sudo]] — fixed in FOG 1.7.0
- [[schema-step-applied-from-different-code|Installer Shows "WARNING: schema step N in this database was applied from different code"]] — FOG 1.7.0 and later
- [[slow-imaging-performance|Slow Imaging — How to Measure Where the Time Goes]] — the Performance Test task is FOG 1.6 and later
- [[imaging-speed-shows-no-unit|Imaging Speed Shows a Number With No Unit, Such as "13.11/min"]] — fixed in FOG 1.7.0
- [[export-cell-starts-with-apostrophe|An Exported Cell Starts With an Apostrophe]] — FOG 1.7.0 and later
- [[export-software-page-shows-no-table|Export Software Page Shows No Table and No Export Buttons]] — fixed on `dev-branch`, FOG 1.8
- [[save-succeeds-but-change-does-not-stick|A Save Reports Success, but the Change Does Not Stick]] — fault log line in FOG 1.7.0 and later
- [[task-history-shows-in-progress-after-failure|Task History Shows In-Progress for a Task That Failed]] — fixed in FOG 1.7.0
- [[nginx-install-fails|Install With nginx Fails or Shows PHP Source]] — fixed in FOG 1.7.0
- [[nginx-install-fails-web-check-debian-hosts|nginx Install Fails "Checking web server serves FOG…Failed!" on Debian]] — fixed in FOG 1.7.0
- [[shallow-clone-install-downloads-release-fos|Install From a Shallow Clone Downloads the Release-Tag FOS, Not Latest]] — fixed in FOG 1.7.0
- [[nginx-install-also-installs-apache|nginx Install Also Installs Apache]] — fixed in FOG 1.7.0
- [[primary-storage-group-cannot-be-removed|Primary Storage Group Cannot Be Removed — The Removed Storage Group Comes Back]] — fixed in FOG 1.7.0
- [[host-edit-saves-then-host-is-not-valid|A Host Change Saves, Then Shows "Host is not valid!"]] — fixed in FOG 1.7.0
- [[secure-boot-dbx-update-refused|Secure Boot dbx Update Refused]] — FOG 1.7 and later
- [[firmware-update-capsule-skipped-or-not-applied|Firmware Update Skips a Capsule or the Capsule Is Not Applied]] — FOG 1.7 and later
- [[group-task-no-image|Group Task Fails With "No hosts are assigned an image"]] — fixed in FOG 1.7.2
- [[ad-tab-save-blanks-product-key|Saving a Host's Active Directory Tab Blanks Its Windows Product Key]] — fixed in FOG 1.7.2
- [[secure-boot-enroll-already-trusted-setup-mode|Secure Boot Enrollment Says "Already Trusted" and the Machine Stays in Setup Mode]] — fixed in FOS Latest (fos#278)
- [[ad-tab-save-clears-or-changes-ou|Saving a Host's Active Directory Tab Clears or Changes Its OU]] — fixed in FOG 1.7.2
- [[ad-tab-update-freezes-with-directory-groups|Host Active Directory Tab Freezes on Update With the Directory Groups Plugin]] — fixed in FOG 1.8.0
- [[printer-second-save-reverts-field|A Printer's Second Save Reverts the Port, IP or Driver File]] — fixed in FOG 1.7.2
- [[site-catch-all-box-does-not-stay-ticked|The Catch-All Site Box Does Not Stay Ticked]] — fixed in FOG 1.7.2
- [[wrong-final-block-length-error|A Page or Client Request Shows "wrong final block length"]] — fixed in FOG 1.7.2
- [[stored-ad-password-or-key-sent-wrong|The Legacy FOG Client or FOS Gets the Wrong AD Password or Product Key]] — fixed in FOG 1.7.2
- [[storage-node-create-unable-to-connect|Storage Node Add Says "Unable to connect using ip, user, and/or password provided!"]] — fixed in FOG 1.7.2
- [[import-hidden-from-site-limited-user|Imported Host or Group Is Not Visible to a Site-Limited User]] — fixed in FOG 1.7.2
- [[pull-group-adds-existing-local-host|Pull Group Adds an Existing Local Host to the Pulled Group]] — fixed after FOG 1.8.1.30
- [[import-logs-database-save-failed-insertid-0|Host Import Logs "Database save failed ... insertId=0"]] — fixed in FOG 1.7.2
- [[import-authfailcount-set-by-server-warning|Host Import Warns "authFailCount is set by the server" on Every Row]] — fixed after FOG 1.8.1.199
- [[winpe-media-delete-refused|WinPE Media Delete Is Refused — "This WinPE media is used by the iPXE menu entry"]] — FOG 1.8 and later
- [[winpe-entry-not-in-boot-menu|The WinPE Entry Does Not Show in the Boot Menu]] — FOG 1.8 and later
