---
title: Edit Conflicts
aliases:
    - Edit Conflicts
    - Edit conflict
    - Changed by another user
description: what happens when you save an edit page after another user changed the same fields, and how to keep your value or take theirs for each field
context_id: edit-conflicts
tags:
    - management
    - web-management
    - web-ui
---

# Edit Conflicts

>[!info] FOG 1.7.2 and later
>Before 1.7.2, a conflicting save showed an error, and you had to reload the
>page and make your changes again.

Two people can open the same edit page, such as one host, at the same time.
When both change the same field, the second save does not overwrite the first
in silence. FOG stops the save and asks what to keep.

## When it happens

FOG remembers each field's value when the page loads. When you save, it
compares three values for each field:

| Value | Meaning |
|---|---|
| The loaded value | What the field held when you opened the page |
| Your value | What you typed or chose |
| Their value | What is saved now, after another user's save |

A conflict needs two things: you changed the field, and the saved value is no
longer the loaded value. A field that only one of you changed is not a
conflict. FOG saves your change to it, or keeps theirs, without a question.

When there is a conflict, FOG writes nothing. No field of that save is
stored, not even the fields that did not conflict.

## The Edit conflict dialog

The dialog lists each field in conflict, with your value and their value side
by side. If you can view the audit trail (the `audit.view` permission), each
row also shows who made the other change, and when. Without that permission,
the dialog does not name the other user.

For each row, choose one:

| Choice | What it does |
|---|---|
| **Keep mine** | Saves your value over theirs. |
| **Take theirs** | Keeps the saved value. The field on the page changes to their value. |

**Take all theirs** chooses Take theirs on every row. **Save** stays off until
each row has a choice. Click **Save** to save again with your choices.

**Cancel** closes the dialog and saves nothing. Your typed values stay on the
page, and FOG marks the conflicting fields in red. To start over, reload the
page.

### Hidden values

A password or key field never shows its value in the dialog. The row shows
**Hidden** in place of each value. The choices read **Keep mine (overwrite)** and **Take
theirs (discard my change)**.

### A field the page cannot change

Sometimes FOG cannot find the field to set on the page. Take theirs still
keeps their saved value, and FOG does not save your old value later. The
dialog shows a note under the row when this applies. Reload the page to see
their value.

## A third save while you decide

Another user can save again while the dialog is open. Your save then meets a
new conflict, and the dialog opens again with the newest values. Nothing is
written until a save meets no conflict.

## Related

- [[roles|Roles]] covers how to grant a permission.
