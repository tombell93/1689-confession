# The 1689 Confession

A website for reading the Second London Baptist Confession of 1689, with its proof texts, the Baptist Catechism and weekly questions for families.

The Confession has no authority of its own. It is useful only as far as it is supported by the teaching of Holy Scripture.

## How it is organised

- `site/` is the website: plain HTML, CSS, JavaScript and JSON, with no build step. Everything in it is public once deployed.
- `site/print.js` and `site/print.css` make the printable chapters, catechism cards and family sheets (`#print`), and set how every page prints.
- `site/digits.woff2` holds the numerals used in headings: 0 to 9 from EB Garamond, under the SIL Open Font License. The heading font’s own 11 looks like II.
- `tools/guides.py` holds the words of the chapter guides for groups, one to one and families. Edit them there, then run `python3 tools/guides.py` to check the quotations and rewrite `site/data/guides.json`.
- `tools/` holds the scripts that first produced the files in `site/data/`. They are kept as a record of how the texts were prepared. They expect the source repositories under `/tmp/src` and are not needed to run or change the site.
- `vercel.json` tells Vercel to serve `site/`.

## Run it on your computer

```sh
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000. Opening `index.html` directly will not work, because the page loads its texts over HTTP.

## Making changes

Open a pull request against `main`. Once the repository is connected to Vercel, each pull request gets a preview link, and merging updates the live site.

## Texts and sources

- [Baptist Symbolics, 1689 Confession](https://github.com/BaptistSymbolics/1689Confession) (CC0)
- [Lars Walen, LBCF texts](https://github.com/lwalen/lbcf) (CC0)
- [Baptist Symbolics, Baptist Shorter Catechism](https://github.com/BaptistSymbolics/BaptistShorterCatechism) (CC0)
- [Berean Standard Bible](https://berean.bible/licensing.htm) (public domain)

Only add texts that agree with the 1689 and are free to use. The site's About page explains how the text was prepared.
