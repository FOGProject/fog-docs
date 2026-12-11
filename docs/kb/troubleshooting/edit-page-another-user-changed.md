---
title: Save Refused — Another User Changed It Since You Opened This Page
aliases:
    - Another user changed
    - Reload to see the change
description: Why an edit page refuses a save with "Another user changed ... since you opened this page", and what to do
context_id: edit-page-another-user-changed
tags:
    - troubleshooting
    - roles
    - web-ui
---

# Save Refused — Another User Changed It Since You Opened This Page

## Symptom

You save an edit page, such as a role or a storage node. The save fails with
one of these messages:

```
Another user changed name since you opened this page. Reload to see the change.
Another user changed the task type permissions since you opened this page. Reload to see the change.
```

Nothing is saved.

## Cause

Another administrator saved the same item after you opened the page. The page
remembers what it showed you. A save writes only what you changed.

- When you change a field that the other administrator also changed, FOG
  refuses the save. It does not overwrite their change with yours.
- On a role's **Permissions** and **Task Types** tabs, FOG saves only the
  boxes you ticked or unticked. A permission the other administrator removed
  stays removed, and one they added stays added.
- The task type message appears when the other administrator granted every
  task type and you unticked one type. FOG cannot store "every type except
  this one".

Before this change, the last save won and silently undid the other
administrator's change.

## What to do

Reload the page. Check the other administrator's change. Then make your change
again and save.

## Fixed in

This behavior is on `dev-branch` now. It reaches `stable` with the next
release after 1.7.0.
