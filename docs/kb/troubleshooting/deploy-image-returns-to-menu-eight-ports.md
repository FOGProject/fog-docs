---
title: Deploy Image Returns to the Menu — Eight or More Network Ports
aliases:
    - Deploy Image Returns to the Menu — Eight or More Network Ports
description: 'On a computer with eight or more network ports, picking an image under Deploy Image shows the boot menu again and nothing deploys'
context_id: deploy-image-returns-to-menu-eight-ports
tags:
    - 1_8-changes
    - troubleshooting
    - pxe
    - imaging
---

# Deploy Image Returns to the Menu — Eight or More Network Ports

>[!info] Fixed on `dev-branch` (1.8.1.828), and in stable with the next release.

## Symptom

You choose **Deploy Image** in the FOG boot menu, sign in and pick an image. No error shows. The boot menu comes back, and nothing deploys.

This happens with every image, and only on a computer where iPXE finds eight or more network ports, for example a server with two four-port cards.

## Cause

FOG leaves the script of the picked image at the first network port that is missing. A computer with eight ports has no missing port. It ran on through the rest of the list to **Return to menu**, and no image was sent to the server.

## Fix

Update the FOG server to `dev-branch`, or to the next stable release.

Until you update, do one of these:

- Turn off the ports you do not use in the firmware setup of the computer, so that seven or fewer are left.
- Register the computer and start the deploy from the web interface.
