---
title: Oregon Trail Part Three - Riders on the Trail Ahead
description: >-
  Part three of a series on convering an old 1974 BASIC program into Functional
  C#
date: '2022-02-27'
series: Functional Programming in C#
subtitle: 'Oregon Trail Part Three: Riders on the Trail Ahead'
draft: true
---
<img src="Oregon3.png" alt="Three cartoon horses with weapons" style="width:50%">

In [Part One](/blog/20211219/oregontrail_1) of this article series, I talked about the background to Oregon Trail, where and whom it came from, and I coded the basic feedback loop necessary to get the game working. In [Part Two](/blog/20220128/oregontrail_2) I implemented the hunting mini-game, and a few other minor features. In this article I'm beginning my look at the lengthy, complicated end-of-turn sequence.

My apologies for being late with this article. Things have been hectic over the last few weeks. I've got a super-secret project on the go, which I hope to be able to make an announcement about soon, as well as being accepted for 3 NDC Conferences! I'll be appearing at Porto, Copenhagen and Melbourne. Exciting stuff, but as you can imagine, I've been busy!

The first problem with this block of code was where to end it. The end-of-turn sequence roughly consists of these steps:

-   Determine whether There are Riders - done via a complex equation, designed to make it more or less likely there are riders at different points of the journey
-   Randomly determine whether the riders look Friendly or Unfriendly - random decision
-   Give the player the choice to run or fight
-   Choose a random event. There are a great many of these that can occur.
-   Begin a new Day

The problem is just how many possible events there are that can follow the resolution of the Riders ahead event, that any there may not be Riders at all a lot of the time, and all of these scenarios have to be tested. The best idea I could come up with was to have a separate external dependency to handle all of the random events. That way I don't need to worry about testing each and every possible next event value.

.
