## weird genes

continued from https://github.com/cmdcolin/oddgenes

bulk downloaded lots of genes

## Layout

- `data/` has one tab-separated gene list per organism
- `app/organisms.ts` describes each organism: data file, columns and link format
- `app/[organism]/page.tsx` renders every organism page from that config
- `scripts/` has the download and cleanup scripts used to make the data
- `app/weirdness.ts` ranks names so the odd ones come first: names made of
  plain English words that rarely appear in other gene names score high, and
  names full of words like protein, domain or kinase score low.
  `data/english_words.txt` holds the dictionary words that appear in the gene
  lists. Rebuild it with `python3 scripts/english_words.py` after updating them.
  Genes known only by an ID or sequence position, like `zgc:92242` or
  `F15D3.4`, are left off the site but stay in the data files

## Develop

```
pnpm install
pnpm dev
pnpm test
```

Pushing to `main` builds the site and deploys it to GitHub Pages
(`.github/workflows/deploy.yml`)
