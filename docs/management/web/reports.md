---
title: Report Management
aliases:
    - Report Management
    - Reports
    - 1.6/management/web/reports
    - reports-versions
description: What the FOG reports answer, how the date window works, how to export a full result set, and how to add reports of your own
context_id: reports
tags:
    - 1_7-changes
    - 1_9-changes
    - reports
    - management
    - web-management
    - web-ui
---

# Report Management

## Overview

A report answers a question about your FOG server that no single record
page can. Host Management can tell you about *one* host; the Fleet Report
tells you how many of your hosts have never been imaged. Task Management
shows you the tasks; the Imaging Report shows you how much imaging
actually happened last month and which images did it.

Reports live under **Reports** ![[reports-ico.png]] in the main menu, and
each one is a page of its own in the left-hand list.

![[reports-16-menu.png]]

>[!info] FOG 1.6
>This page describes FOG 1.6. FOG 1.5 has no Reports/Lists split, no date
>window, and no CSV (All) — a single flat, alphabetical menu instead. See
>the [1.5 version](https://docs.fogproject.org/en/1.5/management/web/reports/) of this page.

FOG 1.6 splits that list into two groups, because there are genuinely two
different kinds of screen behind it:

| Group | What you get | Why it exists |
|---|---|---|
| **Reports** | A date range, headline numbers, charts, and a table underneath | To measure something over a period — "how much", "how many", "is this getting better" |
| **Lists** | A table | To pull a set of records out of FOG, usually to hand to something else |

Both kinds export to CSV. Only the **Reports** group has a date window,
because only that group is answering a question about a period of time.

>[!note]
>Which reports you see depends on your permissions, and on which plugins
>are installed. See **Who can see which report** below.

## The reports

These aggregate — they count, group, and chart. Each opens on a sensible
default range so it shows you something useful before you touch anything.

| Report | Answers | Opens on |
|---|---|---|
| **Fleet Report** | How current the fleet is, and which machines have fallen behind | Last 90 days |
| **Imaging Report** | How much imaging happened, of what, and to how many machines | Last 30 days |
| **Snapin Report** | Which snapins ran, where, and whether they worked | Last 30 days |
| **Hardware Report** | What hardware the fleet is actually made of | Last 90 days |
| **Storage Report** | How much the image estate weighs, and where it is meant to live | Last 365 days |
| **Run History** | What ran, and when it started and finished | Last 24 hours |
| **Audit Report** | Who changed what, who was refused, and when | Last 30 days |
| **Performance Report** (FOG 1.9 and later) | Which computers are slower than others of the same model | Last 365 days |

### The Performance Report

>[!info] Applies to FOG 1.9 and later

The **Performance Report** compares computers of one model. It uses the results of the [[management/web/tasks#Performance Test|Performance Test]] task. It starts no test itself.

For each host, the report takes the newest result in the date window. It compares each rate with the median of the model. The median is the middle value, so one broken disk does not move it.

A host is **slow** when a rate is below 75 % of the median of its model. FOG shows a median only when at least three hosts of the model have a result.

The model comes from the [[management/web/hardware-models|hardware model]] of the host. A host without one uses the manufacturer and the product name of its inventory.

The **By model** tab has one row for each model:

| Column | What it shows |
|---|---|
| **Model** | The model. **Unknown model** holds the hosts that have no model and no inventory. FOG does not compare those hosts. |
| **Computers** | The number of hosts with a result. |
| **Median disk** | The median read rate of the disk. |
| **Median network (on the wire)** | The median network rate. FOG divides the rate of the task by the compression ratio of the test image. So hosts that tested with different images are comparable. |
| **Median decompression** | The median rate, with the format and the test image. Different images give different rates, so FOG compares only hosts that used the same image. The name of the image needs the `image.view` permission. |
| **Slow computers** | The number of slow hosts. |

The **Computers** tab has one row for each host. The slow hosts are first. A rate shows its percentage of the median, for example `480 (23 %)`. **Slow stages** names the stages that are slow. **Deploy limited by** is the slowest stage of the host itself, as the task reports it.

All rates are in MB/s. Use **Model** at the top to show one model. The **Performance** tab of a host has the link **Compare with this model**, which opens the report for its model.

>[!note]
>Slow means slower than the others. It does not mean that the hardware is faulty. Check the network path, the storage node and the type of the disk first. See [[slow-imaging-performance|Slow Imaging — How to Measure Where the Time Goes]].

## The lists

These are row dumps. No window, no charts — a table you can sort, filter
and export.

| List | Contains |
|---|---|
| **Full History** | Every history entry FOG has recorded |
| **User Logins** | Hosts and the users who have logged into them |
| **Snapin List** | Every snapin, its file and its arguments |
| **Host Product Keys** | Each host's stored Windows product key |
| **Pending MAC Addresses** | MAC addresses awaiting approval |
| **Files Deleted List** | What the File Deleter service has removed |
| **Directory Membership** | Each agent host's desired and observed domain and OU, the drift between them, and the last placement and join results |
| **Disk Health** | The hosts whose latest disk health report has a failing or hot disk |
| **Image Integrity** | The verification state of each storage node copy of each image |

### The Disk Health list

>[!info] Applies to FOG 1.7.0 and later

The **Disk Health** list has one row for each host whose latest disk health report has a failing or hot disk. A host with no issue is not listed. A host leaves the list when its next report is clean.

| Column | What it shows |
|---|---|
| **Host** | The host name. Click it to open the host. |
| **Worst result** | The worst result of the latest report: **Failing** or **Passed (hot)**. |
| **Disks with an issue** | Each disk that has an issue: the path, the model, and the serial number. |
| **Reported** | The date of the latest report. |

Failing hosts show first. The list shows only the hosts in your sites. **CSV (All)** exports the whole list. The list needs the `host.view` permission. For how FOG records the reports, see [[disk-health-check|Disk Health Check Before Deploy]].

### The Image Integrity list

>[!info]
>Applies to FOG 1.7.0 and later.

The **Image Integrity** list has one row for each storage node of each image.
It shows the same rows as the **Integrity** tab of each image, for all the
images at once. Use it to find the copies that are not **Verified** without
opening each image.

| Column | What it shows |
|---|---|
| **Image** | The image name. Click it to open the image. |
| **Storage Group** | The storage group of the node. |
| **Storage Node** | The node name. The master node and a disabled node are marked. |
| **State** | Verified, Failed, Pending, Stale, Expired, Unavailable or Not Verified. |
| **Copy generation** | The capture that the copy on the node was last verified against. |
| **Image generation** | The current capture of the image. |
| **Last verified** | When the copy last verified. |
| **Files read** | When the files were last read in full. |
| **Problems** | The number of problems on a Failed copy, or the message of the verification service. |
| **Repair attempts** | The repair attempts at the current capture (`IMAGEVERIFYREPAIR`). |

**CSV (All)** exports the whole list. The list needs the `image.view`
permission, the same as the **Integrity** tab. For the states and the
verification service, see [[management/web/images#Integrity verification|Image Management]].

### The Directory Membership Join column

The **Join** column shows what the FOG Agent last did about joining the host
to its domain. A host joins in two ways, and the cell says which way answered:

| Join cell | Meaning |
|---|---|
| *(blank)* | No join was needed or attempted. The host is already joined, or it has not reported. |
| `ok` | The agent's own join succeeded. |
| an error text | The agent's own join failed. The text is the reason. |
| `ok (rejoin)` | A join after a Deploy succeeded, through the [[management/web/ad-rejoin-placement\|AD rejoin]] protocol. |
| `rejoin awaiting reboot` | The rejoin is done and waits for the machine to reboot. |
| `rejoin failed` | The rejoin failed. The host's **Active Directory** tab shows the reason. |
| `rejoin result unknown` | The agent could not tell whether the rejoin worked. |

When both kinds of result exist, the cell shows the newer one.

>[!note]
>Before FOG 1.6.1 (fogproject#2125), the Join
>cell was blank for a host that joined through the rejoin protocol. A blank
>cell there did not mean "never joined".

## The date window

Every report in the **Reports** group carries the same control: a **From**
date, a **To** date, and a **Show** button.

![[reports-16-window.png]]

The range lives in the page's own URL, which has two practical
consequences worth knowing:

-   **A report you have set up is a bookmarkable link.** Set the dates,
    press **Show**, then bookmark or paste the address. Anyone who opens
    it sees the same range.
-   **The CSV export follows the window.** Exporting after narrowing the
    dates exports the narrowed set, not everything.

A few details that stop the window surprising you:

-   Dates are read on **the FOG server's configured timezone**
    (`FOG_TZ`), not your browser's and not PHP's. A task created seconds
    ago appears in a window ending "now" even if the two clocks differ.
-   **Typing the dates the wrong way round is fine** — FOG swaps them.
-   **An unreadable date is ignored**, and the report falls back to its
    default range. A mistyped URL shows you the default, not an empty
    table.

>[!important]
>**The Fleet Report reads the window differently, and says so on the
>page.** Everywhere else the window selects *events* — things that
>happened between two dates. Staleness is not an event: a machine that
>did nothing at all in the window is exactly the machine the Fleet Report
>is about. So there, the **To** date is an *as-of* date and the **From**
>date is what counts as current. A host imaged inside the range is up to
>date; everything else is measured back from the end date.

## Reading a report

A report page is three things stacked, and they are meant to be read in
that order.

![[reports-16-fleet.png]]

1.  **The tiles** are the headline numbers for the range. The Fleet
    Report's are *Hosts*, *Imaged in range*, *Never imaged* and *No
    inventory*; the Imaging Report's are *Imaging runs*, *Machines
    imaged*, *Images used* and *Runs per day*. A tile shown in a warning
    color is one you are probably meant to act on.
2.  **The charts** show the shape over time, or the breakdown. They are
    grouped into tabs when a report has more than one thing worth
    charting — the Fleet Report has *Currency*, the Hardware Report has
    *Make and model*, *Capability* and *Freshness*.
3.  **The table** is the underlying rows, sorted so the rows you have to
    act on are at the top. The Fleet Report's host list is ordered
    stalest first, with never-imaged machines leading.

>[!tip]
>"Never" is its own answer, not a very large age. A host that has never
>been imaged and one imaged three years ago are different problems, and
>the Fleet Report counts them separately rather than bucketing them
>together.

### Open the rows behind a number

>[!info] Applies to FOG 1.9 and later

Each number at the top of a report is a link. Click it to open the tab that holds its rows, with the same dates.

- **A number for a part of the rows** opens only those rows. For example, **Slow computers** opens the slow hosts, **Never imaged** opens the hosts that were never imaged, and **Failed** opens the failed runs. A line above the table names the filter. Click **Show all** to remove it.
- **CSV (All)** exports the same rows that the table shows, so the filter applies to it too.
- **A number of 0** for a part of the rows is not a link.
- **Storage nodes** in the Storage Report opens the list of storage nodes. It is a link only when you can view storage nodes.

In the Performance Report, **Computers tested** and **Slow computers** count only the model that you choose in the form.

### Open the rows behind a graph

>[!info] Applies to FOG 1.9 and later

The parts of the graphs are links too. Click a slice of a ring, its legend entry, a bar or a point on a line. FOG opens the tab with the table, with the same dates, and shows only the rows that the part counts.

- A line above the table names the filter. Click **Show all** to remove it.
- **CSV (All)** has the same filter.
- **Other** opens the rows of the rest, which have no slice of their own.
- A part that counts 0 is not a link.
- When you set new dates, FOG keeps the filter. A filter for one day is the exception: new dates remove it.
- In a graph with two lines, a click on the legend still hides or shows a line. It does not open rows.
- The **Largest images** graph is now a bar graph.

With the keyboard, press Tab to reach the same links. Each graph has a list of its links, which shows while one of them has the focus.

### Times in reports

These reports show their times in your time zone and your date format:

- Audit Report
- Client Authentication
- Directory Membership
- Disk Health
- Fleet Report
- Imaging Report
- Printer Deployment
- Run History
- Snapin Report
- Software Report
- Storage Report
- User Sessions

See [[display-timezone|Display Timezone]] and [[date-time-format|Date and Time Format]].

The CSV exports of these reports, **CSV (All)** included, also hold the times in your time zone. Older CSV files can hold UTC or an old time zone of the server, so do not compare their times directly with those in a new file.

### Unregistered machines in the Imaging Report

>[!info] Applies to FOG 1.6.1 and later
>Earlier releases log no deploy to an unregistered machine.

You can deploy an image to a machine that is not registered. Select
**Deploy Image** or **Join Multicast Session** in the FOG boot menu, then
sign in. FOG creates a real task for the run. The Imaging Report records
it like the run of a registered host.

-   **Host** shows the MAC address that the machine booted with, followed
    by *(unregistered)*. A machine that is registered but still pending
    is treated the same way.
-   **By** shows the FOG user who signed in at the boot menu.
-   **State** shows the progress of the run and ends at *Complete* or
    *Failed*. **Finished** shows the time the run ended.

*Machines imaged* counts each MAC address as one machine.

A machine that runs an older FOS than the 1.6.1 release cannot report back.
The run still shows in the report. After 24 hours the state changes to
*No Report*. This state means that FOS sent no report within 24 hours. The
imaging can have worked. Update FOS to get the full record. See
[[management/web/tasks#Deploys to unregistered machines|Deploys to unregistered machines]].

## Exporting

Every report table carries the same toolbar.

![[reports-16-export.png]]

| Button | Exports |
|---|---|
| **Copy** | The rows currently on screen, to the clipboard |
| **CSV** | The rows currently on screen |
| **CSV (All)** | **Every row the report returns for this range** |
| **Excel** | The rows currently on screen |
| **Print** | The rows currently on screen |
| **Column Visibility** | (not an export — hides and shows columns) |
| **Refresh** | (not an export — re-runs the query) |

The distinction between **CSV** and **CSV (All)** is the one that matters
and it is not cosmetic. Report tables are paged on the server: your
browser only ever holds the page you are looking at. **Copy**, **CSV**,
**Excel** and **Print** can only see what the browser holds, so on a
25-row page they give you 25 rows — even if the report matched 4,000.
**CSV (All)**, which sits directly beside **CSV** for exactly that reason,
asks the server for the whole result set instead.

**CSV (All)** carries your current view with it:

-   the **search box** — search first and the file contains only matches;
-   the **sort** — the file arrives in the order you are looking at;
-   the **columns you have visible**, in the order you have them, with
    the on-screen headings as the CSV headings.

>[!note] Applies to FOG 1.7.0 and later
>In every CSV export (**CSV**, **CSV (All)** and **Copy**), a cell that starts
>with `=`, `+`, `-`, or `@`, or with a tab or a carriage return, gets a leading
>apostrophe. A spreadsheet then shows the text and does not run it as a
>formula. A plain negative number, such as `-5`, is unchanged. See
>[[export-cell-starts-with-apostrophe|An exported cell starts with an apostrophe]].

>[!note]
>**Host Product Keys has no CSV (All) button**, deliberately. The report
>masks the keys on screen; a bulk export of the unmasked values is the
>one thing it exists to avoid handing out.

## When a report is bigger than the cap

Every report is capped, so that one query cannot take the server down:

| Group | Cap |
|---|---|
| **Reports** | 5,000 rows |
| **Lists** | 10,000 rows |

Past that, a report in the **Reports** group shows a banner above the
numbers saying so and telling you to narrow the dates.

That banner is not only about the table. Every tile and every chart on
these pages is computed from the same rows, so a silent cap would make
the headline numbers quietly wrong on exactly the busy fleets that most
need them right.

Two things follow from it:

-   **Narrow the range to get exact figures.** Two halves of a year, run
    separately, will each come in under the cap where the whole year did
    not.
-   **A capped export says so in its own filename.** The download comes
    back named something like `imaging-report-2026-08-29-first-5000.csv`,
    or `full-history-2026-08-29-first-10000-of-41328.csv` where FOG knows
    the true total — so a truncated file cannot be mistaken for a
    complete one later.

>[!note]
>The Fleet Report's *Hosts* tile is a true count of your whole fleet even
>when the table below it is capped — it is asked of the database directly,
>so a site with 12,000 hosts is not told it has exactly 10,000.

## Who can see which report

A report is gated on the permission for the data it reads, not on a
blanket "reports" permission. Someone who cannot see tasks in Task
Management cannot read them through the Imaging Report either.

| Report | Requires |
|---|---|
| Fleet Report, Hardware Report, Performance Report, Disk Health | `host.view` |
| Imaging Report, Run History | `task.view` |
| Snapin Report | `snapin.view` |
| Storage Report | `storagenode.view` |
| Image Integrity | `image.view` |
| Audit Report | `audit.view` |
| User Logins | `usertracking.view` |
| Host Product Keys | `host.edit` |
| Export Windows Keys (windowskey plugin) | `windowskey.edit` |
| Everything else | `report.view` |

The Audit Report's separation is the one to be deliberate about: an audit
row necessarily discloses attempted usernames, so it has a permission of
its own rather than riding on `report.view`.

Host Product Keys needs `host.edit`, not a view permission. The screen
masks each key, but the data behind the grid carries the full key. A user
with `host.edit` can already set a host's key. A view-only role, such as
Legacy Restricted, cannot open the report. Export Windows Keys shows
every key unmasked on FOG 1.8, so it needs `windowskey.edit` for the same
reason.

>[!info] Applies to FOG 1.9 and later
>With fog-plugins v1.6.47 or later, Export Windows Keys shows the masked key with
>its last five characters, as the edit page does. It still needs
>`windowskey.edit`.

## Reports that come from plugins

Several bundled plugins add a report of their own to the **Lists** group —
Export OUs, Export LDAP Servers, Export Locations, Export Windows Keys,
Export WOL Broadcasts, Export Subnet Groups, Export Task States and Export
Task Types. They appear only when the plugin is installed, and they behave
like any other list.

If you are writing a plugin, see the `REPORT_TITLE_DATA` event in
`docs/plugin-development.md` in the `fogproject` repository — it is how a
plugin names its report in the menu instead of having FOG guess a label
from the file name.

## Installing a report someone else wrote

There is no **Import Reports** page. Earlier FOG showed one, but nothing
was ever wired behind its button — it answered without an error and
imported nothing — so 1.6 removes it rather than completing it.

>[!danger]
>**A FOG report is PHP that runs on your server.** It has the same access
>to your system and your database that FOG itself does — it can read
>anything, change anything, and delete anything. This is why there is no
>one-click importer for a loose `.php` file, and why the route below has
>two switches an administrator has to throw deliberately.

A report from someone else arrives as a **plugin**, which is FOG's one
supported way to add code to a running server:

1.  The report ships inside the plugin at `<plugin>/src/Reports/`, exactly
    as described under [Writing a report](#writing-a-report) below.
2.  Install the plugin — either by unpacking it into the plugin directory
    on the server, or through **Plugin Management → Upload plugin**.

The upload route is off by default and takes both
`FOG_PLUGIN_UI_INSTALL_ENABLED` and a root-run
`bin/fog-plugin-uploads.sh enable` to turn on. It stages the archive
somewhere FOG does not execute it and shows you the manifest, the file
list and a SHA-256 before anything is installed.
See [[management/web/plugins#Installing a plugin from an archive|Installing a plugin from an archive]]
for the whole sequence.

The report appears in the left-hand menu as soon as the plugin is
installed.

## Writing a report

A report is one PHP file in `packages/web/src/Reports/`, named exactly
after the class it declares. `Fleet_Report.php` declares `Fleet_Report`;
the menu entry, the class name and the file name all have to agree,
because FOG resolves the class from the file's path.

**Keep the underscores.** The menu label, the base64 `f` parameter in the
report's URL and the permission node are all derived from the file name
with underscores turned into spaces and the whole thing lowercased — so
`Fleet_Report` is "fleet report" in all three. Renaming it `FleetReport`
moves the report to a different URL under a different permission node.

A report needs two methods:

-   **`file()`** draws the page — the heading, any window control, tiles
    or charts, and the table's shell.
-   **`reportRows()`** returns the rows. The on-screen grid and the
    **CSV (All)** export both call it, which is what stops the two
    disagreeing.

A minimal list report:

``` php
<?php

namespace FOG\Reports;

use FOG\Router\Route;

class Example_Report extends \FOG\Pages\ReportManagement
{
    public function file()
    {
        $this->title = self::reportTitle();

        $this->headerData = [
            _('Host Name'),
            _('Description')
        ];
        $this->attributes = [[], []];

        echo '<div class="card">';
        echo '<div class="card-header">';
        echo '<h4 class="card-title">' . $this->title . '</h4>';
        echo '</div>';
        echo '<div class="card-body">';
        echo $this->render(12, 'examplereport-table');
        echo '</div>';
        echo '</div>';
    }

    protected function reportRows()
    {
        Route::listem('host');

        return (array) json_decode(Route::getData(), true);
    }
}
```

A report is found by its **path**, not by its filename, so where it sits
and what it declares are the same fact written twice. A core report at
`packages/web/src/Reports/Example_Report.php` declares `namespace
FOG\Reports;`.

A report shipped **inside a plugin** is the same shape with a different
root: `<plugin>/src/Reports/Example_Report.php` declares `namespace
FOG\Plugins\<Segment>\Reports;`. Nothing else about it changes, and it
needs no `class_alias()` — see the plugin development guide.

The table is wired up in JavaScript, which for a plugin lives in the
plugin's own `js/` directory and for a standalone report can be echoed
inline from `file()`:

``` javascript
$('#examplereport-table').registerReportTable(
  [
    {data: 'name'},
    {data: 'description'}
  ],
  {fullExport: true}
);
```

`fullExport: true` is what adds the **CSV (All)** button. It is opt-in
because the button posts to a different endpoint — a report that has not
been written against `reportRows()` would answer it with an empty file
rather than an error.

>[!note]
>Reports in FOG 0.32 and 1.2 were written against a `ReportMaker` class
>and raw `mysql_*` calls, and could emit PDF. None of that exists in 1.6.
>If you are carrying an old custom report forward, it needs rewriting to
>the shape above rather than porting.
