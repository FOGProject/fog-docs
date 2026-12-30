---
title: Hardware Models
aliases:
    - Hardware Models
    - Hardware Model
    - Hardware Model Rules
description: Named kinds of machine. Rules over the inventory strings of a host give the host a model, and you can pin a model by hand
context_id: hardware-models
tags:
    - 1_8-changes
    - management
    - web-management
    - inventory
    - 1_9-changes
    - bundles
    - images
    - boot-menu
---

# Hardware Models

>[!info] Applies to FOG 1.8 and later
>Hardware models do not exist in FOG 1.7 and earlier.

A **hardware model** is a name for a kind of machine, for example `ThinkPad
T580`. A host holds one model, or none.

The inventory of a host holds free text from the machine. A vendor spells its
own name in several ways. A model gives all those spellings one name. You can
then see which hosts are the same kind of machine.

FOG gives a host its model with **rules**. A rule has one to five conditions.
Each condition compares one inventory string of the host with a pattern. You can
also choose the model of a host by hand.

## Where to find it

Select **Hardware Models** in the sidebar. It is in the **Inventory** section.
The page has these items:

| Item | What it shows |
| --- | --- |
| List All Hardware Models | The models, with the columns Name, Description, Rules and Hosts. Select one or more rows and use **Delete selected**, which is below the rows on the left. |
| Create New Hardware Model | A form with a name and a description |
| Rule order | All rules of all models, in the order FOG tries them (FOG 1.9). See [[#Rule order\|Rule order]]. |
| Manufacturers and Aliases | The vendor names that rules use. It is a page of its own in FOG 1.9. See [[#Manufacturers and aliases\|Manufacturers and aliases]] |
| Hosts With No Model | The hosts that have an inventory and no model. See [[#Hosts With No Model\|Hosts With No Model]] |

Select a model in the list to edit it. The edit page has three tabs:

| Tab | What it does |
| --- | --- |
| General | Change the name and the description. Delete the model. |
| Rules | Add, edit and remove the rules of the model. Apply the rules. |
| Hosts | List the hosts that hold the model, and who set it. |

The **Model set by** column on the **Hosts** tab shows **Rules** when a rule
gave the host the model. It shows **A person** when a person chose the model.

When you delete a model, FOG deletes its rules. The hosts that held it return to
**Automatic**.

On FOG 1.9 builds with deployment firmware verification, the **Firmware minimums**
table on the **General** tab sets the installed firmware a device must have before deployment.
**Add firmware minimum**, **Edit selected** and **Remove selected** are below the table.
See [[firmware-minimums|Firmware Minimums for Hardware Models]] for requirements,
permissions, and deployment behavior.

## Manufacturers and aliases

A rule belongs to a **manufacturer**. FOG reads the **System Manufacturer**
string of the host. It looks for a manufacturer with that name, or with an alias
of that name. Only the rules of that manufacturer apply to the host. In FOG 1.9
and later, the rules for [[#Rules for any manufacturer|Any manufacturer]] apply
to it too.

The same product string from two vendors is two different machines. The
manufacturer keeps them apart.

An **alias** is another spelling of the manufacturer name. For example, add the
alias `LENOVO INC` to the manufacturer `LENOVO`.

Select **Manufacturers and Aliases** to open the list of manufacturers.

>[!info] Applies to FOG 1.9 and later
>In FOG 1.8 the manufacturers and aliases share one page. FOG 1.9 gives each
>manufacturer its own list and its own edit page. The old address
>`?node=hardwaremodel&sub=manufacturers` still works. It opens the new list.

The list has the columns Name, Aliases, Alias count and Rules. FOG sorts,
searches and pages the list on the server, so it stays fast with many
manufacturers. The search also finds a manufacturer by one of its aliases. The
buttons are below the rows:

| Button | What it does |
| --- | --- |
| Delete selected | Delete the selected manufacturers. It is on the left. |
| Add | Open a form with a name. It is on the right. |

FOG refuses a name that exists. The message says that the name is in use.

Select a manufacturer in the list to edit it. The edit page has three tabs:

| Tab | What it does |
| --- | --- |
| General | Rename the manufacturer, or delete it. FOG deletes its aliases too. |
| Aliases | Add an alias. Select one or more rows and use **Remove selected**, which is below the rows on the left. |
| Rules | A read-only list of the rules that name this manufacturer, with the model of each rule. |

FOG refuses to rename a manufacturer to a name that exists. It also refuses to
delete a manufacturer that a rule still names. The message gives the number of
rules. Remove or move those rules on the page of their model first. The rule
list on the **Rules** tab shows which models to open.

FOG shows an alias in upper case, because it compares names without regard to
case.

## Rules

Open a model and select the **Rules** tab. A rule has a manufacturer and one to
five **conditions**. Each condition has a source, a mode and a pattern:

| Field | What it does |
| --- | --- |
| Manufacturer | The manufacturer that the host must have, or **Any manufacturer**. See [[#Rules for any manufacturer\|Rules for any manufacturer]]. |
| Source | The inventory string to compare. It is **System product**, **System version** or **Board product name**. FOG 1.9 adds **Serial number** and **Asset tag**. |
| Mode | How to compare. It is **Equals**, **Starts with**, **Ends with** or **Contains**. |
| Pattern | The text to look for. |

The tab shows one row for each rule, with its conditions joined by **AND**. Each
condition reads like `Asset tag: Starts with "SALE"`.

To add a rule, select **Add rule**, which is below the rows on the right. FOG
opens a form with these fields and one condition. To remove rules, select one or
more rows and select **Remove selected**, which is below the rows on the left. FOG asks you to
confirm.

In FOG 1.9 and later, the tab also shows the **Position** of each rule in the
[[#Rule order|Rule order]] list, and links to that list. The position counts the
rules of all models. A new rule goes to the end of the list.

FOG refuses a rule that is not valid. The message names the problem.

To edit a rule:

1. On the **Rules** tab, select one row.
2. Select **Edit selected**, which is below the rows on the left. The button is
   on only when exactly one row is selected. FOG opens the **Edit rule** form,
   filled from the row.
3. Change the fields. You can add and remove conditions.
4. Select **Update rule**.

You need the `hardwaremodel.edit` permission to edit a rule. When the model
holds images or bundles, you also need the right to change those. See
[[#Permissions|Permissions]].

A saved edit does not change the model of any host by itself. Hosts keep their
model until the rules run again. To run them from this tab, see
[[#Apply rules now|Apply rules now]].

### Rules with several conditions

A rule matches only when **all** of its conditions match (AND). The rules of a
model are alternatives (OR): any one of them is enough to match the model.

- To add a condition, select **Add condition (AND)** in the rule form. A rule
  has five conditions at most.
- To remove a condition, select **Remove condition** on its line. The last
  condition cannot be removed.
- FOG puts the conditions in its own order when it saves the rule, so the order
  can differ from the one you entered.
- FOG refuses the same condition twice in one rule.
- The same conditions in another order are the same rule. FOG refuses a second
  such rule for the same manufacturer.

The first rule that matches in the [[#Rule order|Rule order]] list wins,
whatever the number of its conditions. Put a rule with more conditions above the
general rule.

If FOG cannot read the stored conditions of a rule, the rule matches no
computer. The list shows **conditions that FOG cannot read, so this rule matches
no computer**. Edit the rule. The form shows an empty condition in place of the
unreadable ones. Fill it in or remove it, and save.

#### Example: three rules for one model

The model `Sales desktop` has three rules. All three name the same manufacturer.

| Rule | Conditions |
| --- | --- |
| 1 | System product equals `OptiPlex 7090` **AND** Asset tag starts with `SALE` |
| 2 | System version contains `GEN 3` **AND** Board product name equals `0ABC12` |
| 3 | System product equals `OptiPlex 7090 Ultra` |

A host gets the model if it matches both conditions of rule 1, **or** both
conditions of rule 2, **or** the condition of rule 3. An `OptiPlex 7090` whose
asset tag does not start with `SALE` does not match rule 1.

If another model has the general rule System product equals `OptiPlex 7090`, put
rule 1 above that rule in the [[#Rule order|Rule order]] list. Otherwise the
general rule matches first.

### How FOG compares

FOG normalizes the pattern, the alias and the inventory string in the same way
before it compares them:

- It decodes HTML entities.
- It removes spaces from both ends.
- It turns each run of spaces into one space.
- It ignores the case of the letters A to Z.

So `ThinkPad  T580` and `THINKPAD T580` are the same text.

FOG compares each condition of a rule in this way. The pattern is plain text.
The characters `%`, `_` and `*` are ordinary characters. They are not wildcards.
The pattern has 250 characters at most.

The modes **Starts with**, **Ends with** and **Contains** need a pattern of at
least 4 characters. A shorter pattern matches too many machines. FOG refuses
it. **Equals** has no minimum.

An empty inventory string never matches a condition.

### Rules for any manufacturer

>[!info] Applies to FOG 1.9 and later

Set the manufacturer of a rule to **Any manufacturer** to match a machine by its
inventory strings only. Such a rule applies to every machine, also one whose
manufacturer is not in the catalog. Its position in the
[[#Rule order|Rule order]] list decides when FOG tries it, the same as for every
other rule.

A computer that reports no manufacturer and no model strings keeps the model that
it has.

>[!warning] A placeholder matches many machines
>Many vendors ship boards with a placeholder such as `To Be Filled By O.E.M.` as
>the serial number or the asset tag. A rule for that text matches every machine
>that reports it, unless another condition of the rule excludes it. The form
>shows a warning under a serial number or asset tag condition with such a text,
>and you can still save the rule.
>Check the images of the model first: [[#Images|Deploy by Hardware Model]]
>offers them with no login.

### Which rule wins

>[!info] Applies to FOG 1.9 and later
>All rules of all models are one list. FOG tries the rules from the top and
>stops at the first match. You set the order. See [[#Rule order|Rule order]].

The first rule that matches gives the host its model. The mode of a rule does
not change this, and neither does a rule for **Any manufacturer**. An **Equals**
rule lower in the list does not beat a **Contains** rule above it.

In FOG 1.8, FOG ranks the rules itself, and the order of the rules never changes
the answer:

- An **Equals** rule beats every other rule. If an **Equals** rule matches the
  host, FOG ignores the other modes.
- If no **Equals** rule matches, FOG uses the matching **Starts with**, **Ends
  with** and **Contains** rules.
- In the winning group, the matching rules must name one model. Two rules for
  the same model are not a conflict.
- If the matching rules name two or more models, the match is **ambiguous**.
  The host gets no model. To fix it, add an **Equals** rule for the right model,
  or remove a rule.

## Rule order

>[!info] Applies to FOG 1.9 and later

Select **Rule order** on the Hardware Models page. The list shows every rule of
every model, with its position, model, manufacturer and conditions. FOG tries
the rules from the top and stops at the first match.

To change the order:

1. Drag a row, or use its buttons in the **Move** column: **To the top**,
   **Up**, **Down** and **To the bottom**. The buttons also work with the
   keyboard.
2. Select **Save order**. Nothing changes before you save.

A new order changes no host by itself. Hosts keep their model until the
inventory is read again, or until you select
[[#Apply rules now|Apply rules now]].

If somebody added or removed a rule since you opened the list, FOG saves
nothing and says: "Somebody added or removed a rule since you opened this list.
Nothing was saved. Reload the page and set the order again." If two users save
an order for the same set of rules, the last save wins.

A new rule goes to the end of the list, and so does a restored rule. When you
delete a rule, the rules below it move up.

To see the list you need `hardwaremodel.view`. To change the order you need
`hardwaremodel.edit`. Without it, you see the list and no control. A new order
can also need more rights. See [[#Permissions|Permissions]].

### Example: lab machines before the general rule

The lab computers are ThinkPad T580 machines, and their asset tags start with
`LAB-`. You want them in their own model. You have two rules:

| Position | Model | Source | Mode | Pattern |
| --- | --- | --- | --- | --- |
| 1 | T580 lab | Asset tag | Starts with | `LAB-` |
| 2 | ThinkPad T580 | System version | Equals | `ThinkPad T580` |

Both rules name the manufacturer `LENOVO`. A lab computer matches both rules.
It gets the model `T580 lab`, because that rule is first. Every other T580
does not match rule 1, so it gets the model `ThinkPad T580` from rule 2.

If you add the lab rule after the general rule, it goes to the end. Move it
above the general rule, and select **Save order**. Otherwise the lab computers
get the general model.

### After an upgrade

The upgrade numbers your rules once, in the order FOG used before, so that order
is kept.

One case changes. Some machines got no model because rules of two models
matched them equally well. Such a machine now gets the model of the first of
those rules, at its next inventory or at **Apply rules now**. Every other machine
keeps its model.

>[!warning] Check the machines that matched two models
>If the model that such a machine now gets holds [[#Images|images]], the machine
>can deploy them from **Deploy by Hardware Model** with no login. The firmware
>update of the boot menu refused such a machine when it was not registered. It
>now uses the [[#Firmware policy|firmware policy]] of that model.

## How a host gets a model

FOG looks for a model each time a host sends its inventory:

- FOS sends the inventory during registration, an inventory task and a deploy.
- The FOG Agent sends it when it reports.

A host that never sends an inventory gets no model from the rules.

On the **Inventory** tab of the host edit page, the **Hardware model** choice
has three kinds of value. You need the `host.edit` permission to see and set it.

| Choice | What it does |
| --- | --- |
| Automatic | The rules choose. The choice shows the model that the rules give now. If the rules give none, it shows the reason. |
| None | The host has no model. The rules never change it. |
| A model name | The host holds this model. The rules never change it. |

The reasons that Automatic shows are:

- A rule matches.
- The manufacturer is not in the catalog.
- No rule matches.
- Rules of more than one model match (FOG 1.8 only).
- The inventory is blank.

Rules never change a host that is set to **None** or to a model. Set the host
back to **Automatic** to let the rules choose again.

The **Create New Host** form has the same **Hardware model** choice, with
**Other Tag #1** and **Other Tag #2**. You need the `host.create` permission to
see them. A model that you choose there is a manual choice, the same as on the
**Inventory** tab. If you leave the choice on **Automatic**, the rules choose
when the host sends its inventory. If you leave the tags empty, FOG saves no
inventory row for the host.

A change to a rule changes no host by itself. The host gets the new rule the
next time it sends its inventory, or when you
[[#Apply rules now|apply the rules]].

## Set the model of many hosts

On the **Hosts** list, select the hosts and select **Set hardware model**, in the
menu of **Edit** below the rows. Choose **Automatic**, **None** or a model. The choice works as the
**Hardware model** choice of the **Inventory** tab, for every selected host:

- A model, or **None**, is a manual choice. The rules never change it.
- **Automatic** hands the hosts back to the rules.

The action needs the `host.edit` permission, and it checks each host against the
sites of the user, as a change to one host does. If one selected host is outside
the sites of the user, or does not exist, FOG refuses the whole request and
changes no host.

## Hosts With No Model

Select **Hosts With No Model**. The table lists the hosts that are set to
**Automatic**, have an inventory, and have no model. The columns are Host,
Manufacturer string, System product, System version, Board product name and Why
no model.

The table shows one page of hosts at a time, so a long list loads fast. The
count under the table is the number of hosts that FOG found. Select a column
heading to sort the whole list by that column. Type in the search box to find
a host by its name or by any of its inventory strings. A user who can see only
some sites sees only the hosts of those sites, in the rows and in the count.
**Why no model** is worked out for the hosts on the page, so you cannot sort or
search by it.

To give a model to hosts by hand, select one or more hosts. Then select
**Assign model to selected**, which is below the rows on the left. Choose a model, or **None**, and
save. FOG sets the choice on every selected host as a manual choice, so the rules
never change it. You need the `host.edit` permission to see the button.

Select one host in the table. Then select **Create rule from selected**, which
is below the rows on the right. The button stays disabled until one host is
selected. FOG opens a rule form with one condition on the system product of that
host. A condition that you add, or whose source you change, gets the string that
the host has for that source. Choose the model and the mode, and save the rule.
Then select **Apply rules now** to give the model to the hosts that match. In
FOG 1.9 and later, the new rule is at the end of the list, so a rule above it
can match first. See [[#Rule order|Rule order]].

## Apply rules now

**Apply rules now** runs the rules over the hosts that are set to
**Automatic**. It is on the model list, on **Hosts With No Model** and on the
**Rules** tab of a model. It is the amber button below the rows on the left. FOG
asks you to confirm.

The form that adds or edits a rule on the **Rules** tab also has the box
**Apply the rules to existing hosts now**. The box is off each time the form
opens. Check it, and FOG runs the rules after it saves the rule. FOG does not ask
you to confirm.

The button and the box both run all rules, not only the rules of this model or
the one rule that you saved. You need both the `hardwaremodel.edit` and the
`host.edit` permission to see them. If the rule is saved but the rules cannot
run, the rule stays saved, and FOG says: "The rule is saved, but applying the
rules failed. Hosts can keep an old model until the rules run again."

FOG skips every host that is set to **None** or to a model, so a model that a
person chose stays. It writes one audit entry for each host whose model changes.

When the run finishes, FOG shows the counts in one message:

| Count | Meaning |
| --- | --- |
| changed | The host got a different model, or lost its model. |
| unchanged | The host already held the model that the rules give. |
| with no match | No rule matched, or the manufacturer is not in the catalog. |
| ambiguous | Rules of more than one model matched. FOG 1.9 has no such count. |

## Firmware policy

A model can make the firmware rule stricter for its hosts. Set it with the
**Firmware policy** choice on the **General** tab of the model.

| Choice | What a host of the model installs |
| --- | --- |
| Use the global setting | What `FOG_FIRMWARE_APPROVAL` allows. This is the default. |
| Flash any offered release | Every offered release that is not excluded. |
| Flash approved releases only | Only a release that an administrator approved. |
| No firmware updates (inventory only) | Nothing. The task still reports the installed and offered versions. |

**A model policy only makes the rule stricter.** A host gets the stricter of
`FOG_FIRMWARE_APPROVAL` and the policy of its model. For example, the setting
is `required` and a model is set to **Flash any offered release**. A host of
that model still installs approved releases only. The page shows the result
under the choice, as **Effective**.

An excluded release is never installed, whatever the policy.

Why only stricter: a host sends its own inventory strings, and the rules turn
them into a model. A machine that sent the strings of another model could
otherwise pick a looser policy for itself. With this rule, the worst it can do
is fall back to `FOG_FIRMWARE_APPROVAL`.

>[!warning] A model policy is not a lock
>A machine that reports different inventory strings, or matches no rule,
>loses its model. It then gets `FOG_FIRMWARE_APPROVAL`, even when its old model
>was stricter. For example, the setting is `off` and the T590 model is set to
>**No firmware updates**. A T590 that reports other strings can still install
>offered releases. To be sure a machine never installs a release, set
>`FOG_FIRMWARE_APPROVAL` to `required`, or exclude the release.

More details:

- The policy applies to a host that a rule gave the model, and to a host
  whose model you chose by hand.
- A host with no model, or a model set to **Use the global setting**, follows
  `FOG_FIRMWARE_APPROVAL`.
- FOG reads the policy when the host starts the firmware step. A change
  applies to the next Firmware Update task, and to the next deploy with
  **Update firmware first**.
- When you lower `FOG_FIRMWARE_APPROVAL`, every host that a stricter model does
  not hold gets the lower rule. When you raise it, every host gets the higher
  rule at once.
- The policy does not apply to the Secure Boot dbx Update task.
- Update each storage node with the FOG server. A storage node on an older
  version checks firmware files against `FOG_FIRMWARE_APPROVAL` only.

Where you see the policy:

- The model list has a **Firmware policy** column. When the global setting is
  stricter than the policy of a model, the column says so.
- The **Host devices** table on the **Firmware** page has a **Firmware policy**
  column. It shows the rule that applies to each host.
- The **Firmware** tab of a host shows the same rule. It says
  **from model** when the model made the rule stricter, and **global setting**
  when it did not.

## Bundles

>[!info] Applies to FOG 1.9 and later

A model can grant [[management/web/bundles|bundles]]. Every host of the model
then gets the items of each bundle. A new host gets them when a rule or a
person gives it the model. The host needs no other change.

1. Open the model.
2. Open the **Bundles** tab.
3. Click **Grant bundle**, which is below the rows on the right.
4. In the form, select a **Bundle**.
5. Optional: select an **Image OS**. The grant then applies only to a host
   whose image has that OS. Leave it empty for every host of the model. The
   list shows such a grant with the OS **Any**.
6. Click **Grant bundle** in the form.

To stop grants, select one or more rows and click **Remove selected**, which is
below the rows on the left. FOG asks you to confirm.

Example. The model `Latitude 5440` grants the bundle `Dock drivers` with no OS,
and the bundle `Office` with the OS Windows. A Latitude 5440 host with a
Windows image gets both bundles. A Latitude 5440 host with a Linux image gets
only `Dock drivers`. A host with no image gets only `Dock drivers`.

A model grants a bundle once. A second grant of the same bundle is refused.
To change the OS of a grant, remove it and add it again.

The **Bundles** tab of a host shows the bundles that its model grants it, in
the card **Bundles from the hardware model**. The card is read only. See
[[management/web/bundles#What a host gets|What a host gets]] for the order.

When you delete a model, FOG removes its grants. When you delete a bundle, FOG
removes every grant of the bundle.

## Images

>[!info] Applies to FOG 1.9 and later

A model can hold images. The FOG boot menu then shows **Deploy by Hardware
Model** in the **Imaging** submenu, and deploys those images by kind of
machine. The machine does not need to be registered.

>[!warning] This deploy asks for no login
>Any machine that can PXE boot from FOG and reports the strings of the model can
>get the image. A machine can fake those strings. Do not add an image that must
>stay private. To narrow who can use the entry, set a menu password or a
>network limit on it. See
>[[kb/customization/ipxe#Menu passwords|Menu passwords]] and
>[[kb/customization/ipxe#Menu items for one network|Menu items for one network]].

To add an image to a model:

1. Open the model.
2. Open the **Images** tab.
3. Click **Add image**, which is below the rows on the right.
4. In the form, select an **Image**.
5. Click **Add image** in the form.

To take images away, select one or more rows and click **Remove selected**,
which is below the rows on the left. FOG asks you to confirm.

The model needs at least one rule. FOG uses the same rules as for a host. See
[[#Rules|Rules]].

### Shut down after the deploy

The machine restarts after the deploy. To turn it off instead, open the
**General** tab of the model, check **Shut down after deploy**, and click
**Update**. The box is also on the form that creates a model.

It applies to **Deploy by Hardware Model** only. A task of a registered host has
its own shutdown option.

### What the machine does

| The model of the machine has | What happens |
| --- | --- |
| One enabled image | The deploy starts at once. |
| Two or more enabled images | The menu shows a list. Choose one. |
| No enabled image | The menu says so and deploys nothing. |

The menu also says so when no rule matches the machine.

The deploy creates no host. After it, the machine is still not registered.

### Which machines see the entry

- A machine that is not registered, or whose host is pending, sees the entry.
- A registered machine does not see it. FOG checks every network address that
  the machine sends. It also checks the hardware IDs when
  `FOG_HOST_IDENTIFY_SMBIOS` is not `off`.
- No machine sees it until some model holds an enabled image.
- A storage node menu shows it too. The main FOG server starts the deploy.

**A shared USB network adapter can hide the entry.** When the address of the
adapter belongs to a registered host, FOG treats each machine that uses the
adapter as that host. Select **Ignore Imaging** for that address on that host. FOG
then compares the serial numbers, and shows the entry on a machine with another
serial number. This needs `FOG_HOST_IDENTIFY_SMBIOS` set to a value other than
`off`.

The Audit Log records each deploy that starts, and why FOG refused one.

## Use the network driver of iPXE

>[!info] FOG 1.9 and later

Some UEFI computers stop after `init.xz` at a network boot, because the network
driver in their firmware hangs. See
[[black-screen-after-init-xz|Black Screen After init.xz at a Network Boot]].

For such a model, open the **General** tab, check **Use the network driver of
iPXE**, and click **Update**. The box is also on the form that creates a model.
It needs the same permission as the other fields of the model.

At the next network boot, FOG finds the model of the computer and loads
`ipxe.efi` before the menu or the task. You do not change DHCP.

- It works for registered computers. A registered computer with no model, and a
  computer that is not registered, get the model that the
  [[#Rules|rules]] find at the boot.
- It works with Secure Boot on.
- It has no effect on a legacy BIOS computer, and none when DHCP gives an
  `ipxe` boot file already.
- When `ipxe.efi` does not load, or has no driver for the network adapter, the
  boot goes on with the driver of the firmware, as before.
- It works for a menu from a storage node too, when the server and the node both
  have FOG 1.9.

Leave the box off for a model that starts FOS without a problem.

## The Hardware model column

The **Host devices** table on the **Firmware** page has a **Hardware model**
column. It shows the model of each host. See
[[management/web/tasks#Find hosts with outdated firmware|Find hosts with outdated firmware]].

## Permissions

The page uses the `hardwaremodel` permission. Set it on a role. See
[[roles|Roles & Permissions]].

| Permission | What it allows |
| --- | --- |
| `hardwaremodel.view` | See the models, the rules and the manufacturers |
| `hardwaremodel.create` | Create models, rules, manufacturers and aliases |
| `hardwaremodel.edit` | Change a model, a rule or a manufacturer, and use **Apply rules now** |
| `hardwaremodel.delete` | Delete models, rules, manufacturers and aliases |

More rules apply:

- No role has `hardwaremodel` after an upgrade. Only a role with full access
  has it until an administrator grants it.
- **Apply rules now**, and the box **Apply the rules to existing hosts now**,
  need `hardwaremodel.edit` and `host.edit`.
- A change to the **Firmware policy** of a model needs `firmware.approve` as
  well as `hardwaremodel.edit` (or `hardwaremodel.create` for a new model).
  Without it, the choice is read-only. Only a user who can approve firmware can
  change what a model's hosts install. The REST API applies the same rule and
  answers `403`.
- The **Hosts** tab of a model and **Hosts With No Model** need `host.view`.
  Without it, FOG hides the tab and the menu item. If the user opens the
  page anyway, FOG sends the user to the home page with a message.
- The host lists, the host counts and **Apply rules now** include only the hosts
  in the sites of the user. See [[management/web/site-scoping|Site Scoping]].
  The catalog itself (models, rules and manufacturers) has no site.
- The **Bundles** tab of a model needs `bundle.view`. To add or remove a
  grant, the user needs `bundle.edit` and `hardwaremodel.edit`. A model grant
  reaches hosts in every site, so a site-limited admin cannot add or remove
  one. A site-limited admin also cannot change or delete a bundle that a model
  grants, or delete a model that grants a bundle. FOG answers `403`.
- The **Images** tab of a model needs `image.view`. To add or remove an image,
  the user needs `image.edit` and `hardwaremodel.edit`. A site-limited admin
  cannot add or remove one.
- From FOG 1.9, some changes also change which machines get an image or a
  bundle. They are a new or changed rule, a new or changed alias, and a new name
  for a manufacturer. When the model holds images, the user needs `image.edit`
  and `hardwaremodel.edit`. When it holds bundles, the user needs `bundle.edit`
  and `hardwaremodel.edit`. A site-limited admin cannot make these changes. FOG
  answers `403`. A model with no images and no bundles has no extra rule.
- A new [[#Rule order|rule order]] is such a change too (FOG 1.9). FOG checks
  these rights for each model with a rule that moves above a rule of another
  model.
- The **Hardware model** choice on the host **Inventory** tab saves through
  `host.edit`, like the other inventory fields.
- A user with `host.view` sees the model name on the **Host devices** table and
  in the host export. A user with `host.edit` sees it on the **Inventory** tab.
  Neither needs `hardwaremodel.view`.

The REST API uses the same permission. The route classes are `hardwaremodel`,
`hardwaremodelrule`, `hardwaremanufacturer`, `hardwaremanufactureralias`,
`hardwaremodelbundleassociation` (the bundle grants) and
`hardwaremodelimageassociation` (the images).

In FOG 1.9 and later, a rule has the field `order`, its place in the one list of
all rules. You can read and write it. A write puts the rule at that place, and
the rules from there on move down. A number past the end is the end. A create
without `order` adds the rule at the end. A create with an `order` before the
end needs `hardwaremodel.edit` too.

In the REST API, the fields `source`, `mode` and `pattern` of a rule are its
**first condition only**. The field `conditions` has the other conditions, and it
is `null` when there are none. A client that reads only the first three fields
takes the rule to be wider than it is.

- `conditions` is a list. Each entry has `source`, `mode` and `pattern`, and
  nothing else.
- FOG sorts all the conditions, so the first one can differ from the one that you
  sent first.
- An edit without `conditions` keeps them. `[]` removes them. `null` removes
  them on v2, and keeps them on v1 and the unversioned routes.
- On v2, a `PUT` must name `conditions`. Without it, FOG answers `422`.
- A rule whose stored conditions cannot be read also answers `null`. FOG refuses
  an edit of it with `400` until the edit sends a new list or `[]`.

## Before you start

A default install gives no host a model. Do these steps first:

1. Add a manufacturer, and an alias for each other spelling.
2. Create a model.
3. Add a rule to the model.
4. Select **Apply rules now**, or wait for the hosts to send an inventory.

With no rules, **Apply rules now** changes nothing. A host also needs an
inventory. Run **Quick Registration and Inventory**, or an inventory task, or
install the FOG Agent. See [[management/web/fog-agent|The FOG Agent]].

>[!note] FOG_HOST_IDENTIFY_SMBIOS
>When the setting `FOG_HOST_IDENTIFY_SMBIOS` is `register`, FOG can match an
>inventory to a different host than the one that sent it. The model goes to the
>host that FOG saved the inventory for.
