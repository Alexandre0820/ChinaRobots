# China Robot Pulse

A bilingual field guide to robots already at work in China — not concept videos, but deployments with named companies, places, dates and numbers.

**English:** `en/index.html` · **中文:** `index.html`

Each scenario card carries the company, the site, the date, a maturity level, two hard numbers, a photo, and one or more field videos. Every card links back to its source.

## What's inside

| | |
|---|---|
| Scenarios | 47 |
| Video sources | 84 (Bilibili, YouTube, X, Instagram) |
| Tracks | 6 — humanoids & embodied AI · home · commercial service · urban logistics & low-altitude · extreme & professional · going global |
| Maturity model | L1 proof of concept · L2 field pilots · L3 at scale · L4 everyday infrastructure |

The point of the L1–L4 scale is to keep the two ends apart: a robot dancing on a stage and a robot sweeping a port at night are both real, but they are not the same kind of fact.

## Structure

```
index.html              Chinese edition
en/index.html           English edition
assets/css/style.css
assets/js/data.js       Chinese content (window.CRP)
assets/js/data-en.js    English content (same schema)
assets/js/site.js       Renderer: cards, filters, video modal
assets/img/             Card images
```

No build step, no dependencies, no framework. Plain HTML, CSS and JavaScript — open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8791
# http://127.0.0.1:8791/index.html
# http://127.0.0.1:8791/en/index.html
```

All paths are relative, so the site also works from a subdirectory such as GitHub Pages at `/ChinaRobots/`.

## Adding a scenario

Append one object to `scenarios` in both `data.js` and `data-en.js`:

```js
{
  id: "unique_id", cat: "embodied",        // embodied | home | service | logistics | extreme | global
  title: "…", company: "…", place: "…", date: "YYYY-MM",
  level: 2, levelNote: "…",
  desc: "…",
  stats: [["value", "label"], ["value", "label"]],
  img: "unique_id.jpg",                     // place the file in assets/img/
  video: "BV…", videoTitle: "…",            // optional Bilibili
  yt: "…", ytNote: "…",                     // optional YouTube
  tw: "…", ig: "…",                         // optional X / Instagram
  videoEn: "one-line English caption",
  source: "https://…",
  weight: 90                                // ordering
}
```

Rules the data follows: every number traces to a report that was actually read; company claims are attributed as company claims; a scenario needs a real deployment, not a funding round or a lab demo; and the Chinese and English files stay in sync.

Bump the `?v=YYYYMMDD` query on `data*.js` and `site.js` in both `index.html` files after editing, otherwise browsers keep serving the old data.

## Sources and attribution

Scenario facts come from public reporting and company materials — CCTV, Xinhua, 科技日报, 澎湃新闻, Reuters, SCMP, Global Times and company newsrooms among others. Each card's `source` link points to the original publication.

Images are frames or thumbnails from those reports and from the linked videos; videos are embedded from their original platforms. They remain the property of their original owners and appear here for commentary and reference, with attribution on every card. This is a non-commercial educational project. Rights holders who want an item removed can open an issue and it will be taken down.
