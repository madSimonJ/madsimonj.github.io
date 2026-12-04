---
title: "Hacking C#: Development for the Truly Lazy"
order: 6
summary: How can we achieve our development goals using as little effort as possible?  How to be productive, but lazy, using Functional progamming, Linq and MetaProgramming
image: images/hacking-csharp.png
heroImage: images/hacking-csharp-large.png
imageAlt: "Hacking C# talk artwork"
presentedAt:
  - { event: DDD East Anglia, url: "https://www.dddeastanglia.com/", location: "Cambridge, UK", when: "September, 2019" }
  - { event: DDD East Midlands, url: "https://www.dddeastmidlands.com/", location: "Nottingham, UK", when: 26th October 2019 }
  - { event: Shropshire Devs, url: "https://shropshiredevs.co.uk/", location: "Telford, UK", when: 16th January 2020 }
  - { event: Birmingham .NET and Xamarin User Group, url: "https://www.meetup.com/Birmingham-DotNet-And-Xamarin-User-Group/events/265178106/", location: "Birmingham, UK", when: 28th January 2020 }
  - { event: DDD North, url: "https://www.dddnorth.co.uk/", location: "Hull, UK", when: 29 February 2020 }
  - { event: DotNet Notts, url: "https://www.meetup.com/dotnetnotts/events/269642073/", when: 30th March 2020 }
  - { event: NDC Copenhagen, url: "https://ndccopenhagen.com/agenda/hacking-c-development-for-the-truly-lazy-0nvb/0eev20me1xy", location: "Copenhagen, Denmark", when: 1st June 2022 }
---
I don't know about you, but I'm a lazy developer. What do I mean by lazy? I don't mean I don't want to do my work - far from it - I mean that I hate to write out a great deal of code to get the job done. I want to accomplish my goals with as little effort as possible.

One of my pet hates is writing enhancements that involve copying and pasting blocks of code, changing a variable name, then leaving everything else the same. I hate having to consider each and every possible null reference exception, and adding in a whole ton of boilerplate to handle it. I hate having to spent ages jumping back and forth in a legacy codebase, trying to understand what it actually does!

What's the alternative? In this talk, I'll demonstrate a way of working that avoids all this unnecessary work, and gives you more time to do something more productive.

We'll look at:

- **Functional Programming** - what benefits does this increasingly popular paradigm bring us to cut down coding effort
- **Linq & Generics** - These have been a part of C# for a long time now, and are some of the most powerful features available in the language, but hardly anyone seems to be using them effectively
- **MetaProgramming** - break open C# and take it to the next level with code that describes how to generate code

Our goal is to write code in as few lines as possible that provides the greatest amount of impact. We also want code that's readable, and easily maintainable. We want to think smart, and think...Lazy.
