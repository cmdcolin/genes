## weird genes

continued from https://github.com/cmdcolin/oddgenes

bulk downloaded lots of genes

## Layout

- `data/` has one tab-separated gene list per organism
- `app/organisms.ts` describes each organism: data file, columns and link format
- `app/[organism]/page.tsx` renders every organism page from that config
- `scripts/` has the download and cleanup scripts used to make the data

## Develop

```
yarn
yarn dev
yarn deploy
```
