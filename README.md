# Sahana's Coffee Notes

A coffee-themed reflection blog for the Digital Platforms guest lecture series at ESSEC Business School. It has an About me page and one tab per guest lecture, each with a reflection and a quiz, plus a "Catch the beans" mini game.

It's a plain static site (HTML, CSS and vanilla JS) with no build step.

```
index.html   page markup
styles.css   styles
app.js       tabs, quiz engine, game, cursor and marquee
content.js   weekly lecture content (edit this)
assets/      cup photos and profile photo
```

## Adding a week's content

Open `content.js` and fill in that week's entry. Any field you leave out keeps its `[bracketed]` placeholder:

```js
1: {
  speaker: 'Jane Doe', title: 'Platforms at scale', date: '12 Sep 2026', role: 'VP Product · Grab',
  takeaways: ['…', '…', '…'],
  reflection: '…',
  connection: '…',
  question: '…',
  quiz: [
    { q: 'Question?', options: ['A', 'B', 'C', 'D'], answer: 0, why: 'Short explanation.' },
    // 5 questions in total
  ],
},
```

Two optional extras show only when present: `bio` (a "Meet the guest speaker" card, with an optional `avatar` portrait or wide `photo`) and `chain` (a numbered step diagram). Week 2 in `content.js` shows both.

While a week's `quiz` is empty, its tab shows "Still brewing…". To preview the quiz engine with sample questions, add `?quizdemo` to the URL.

Each week can be linked directly with `#week-1` to `#week-5`.

## Run locally

Open `index.html` in a browser, or serve the folder with `python3 -m http.server`.

## Publish with GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save. The site goes live at `https://sahanaprasanna20-wq.github.io/Sahana-s-Coffee-Notes/`.
