# 4. Posting chapters (for now, just you)

Each story is a folder in `content/stories/`. Each chapter is a plain text file.

## Add a chapter

1. Make a new file in `content/stories/<story>/chapters/`, numbered after the last one: `003.md`, `004.md` and so on.
2. Start it like this, then write the chapter:

```
---
title: The Name of the Chapter
---
Your first paragraph. Leave an empty line between paragraphs.

*Italics* with single stars, **bold** with double stars.

---

Three dashes on their own line make a scene break.

> **LEDGER: ORRIN HALE**
> Lines that start with > become a system window,
> like the Ledger panels in the sample.
```

3. Commit and push. The site rebuilds in about a minute, and the chapter shows up on the home page, the story page, the RSS feed and the sitemap.

## Start a new story

Copy the `the-hollow-ledger` folder, rename it (lower case, words joined with dashes), and edit `story.json`: title, blurb, genres, status, and the three cover colours. Set `"placeholder": false` once the chapters are your own, which removes the "sample story" notice.

## Replace the sample

The Hollow Ledger is placeholder text written to show off the reader. Either rewrite it into your own story, or delete the folder and add yours.
