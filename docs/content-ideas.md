# Content ideas

Suggestions for the site's content, based on what other developer conference speakers do on their own sites
(Dylan Beattie, Troy Hunt, Scott Hanselman, Kevlin Henney) and on what conference organisers usually ask speakers for.

## For conference organisers

1. **A "For organisers" or speaker kit page.** Organisers ask for the same things every time: a short bio (40–60 words),
   a longer bio (100–150 words), a high-resolution headshot or two, and social handles to tag. Dylan Beattie's site links
   bios and photos "to use for your event website". This is the single most useful addition for a speaker.
2. **Video and slides on each talk page.** Several talks already have YouTube recordings in their "Presented at" lists.
   Pulling the best recording up to the top of each talk page (and adding slide and code links) lets organisers judge a
   talk in two minutes. Troy Hunt and Scott Hanselman both lead with recordings.
3. **Session formats and lengths per talk.** E.g. 60 min / 45 min / lightning version / half-day workshop, plus the
   intended audience level. This answers the first question an organiser asks.
4. **Workshops.** If you run (or would run) workshops on functional C#, give them their own page. Dylan Beattie and Troy
   Hunt both offer them next to talks.
5. **A clear booking call to action.** "Want me to speak at your event?" on the Talks and Upcoming pages, pointing to
   the contact details.

## Credibility

6. **Highlights strip on the home page.** E.g. "NDC Oslo · NDC London · NDC Porto · NDC Melbourne · NDC Copenhagen ·
   DDD · .NET Rocks!", which can be generated from data already on the site.
7. **Testimonials or audience feedback.** One or two quotes from organisers or attendees. Troy Hunt publishes
   evaluation scores.
8. **Profile badges.** If you hold MVP or similar recognition, show it.

## Keeping readers

9. **Newsletter or "follow along" signup** next to the RSS link (Dylan Beattie and Scott Hanselman both have one).
10. **Bluesky / Mastodon links.** Much of the .NET community has moved there; `site.yaml` already supports both icons.
11. **Series pages on the blog.** Computer Films, Hacking C#, Saving Christmas and Oregon Trail are natural series;
    a page per series with all its parts in order would help readers binge them.
12. **Finish or remove Oregon Trail Part Three.** It's unfinished on the old site and is kept as a draft here.

## Housekeeping

- **Upcoming appearances** are all from 2022–23. Adding current bookings (or a line inviting bookings) keeps the site
  looking active. Older ones now show automatically under "Past appearances".
- **Social handles and URLs** still use the old name (madSimonJ, simon_j_painter, simon-painter-…). Update `site.yaml`
  if those accounts are renamed.
- **Domain:** the site still lives at www.thecodepainter.co.uk and the email address uses that domain. If a
  mollycode domain is planned, change `url` in `site.yaml`, `public/CNAME`, and the custom domain in GitHub Pages settings.
