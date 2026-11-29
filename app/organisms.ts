import fs from 'fs'
import path from 'path'
import { isUnnamed, stableShuffleKey, weirdnessScorer } from './weirdness'

interface ParsedRow {
  href: string
  cells: string[]
}

export interface GeneRow extends ParsedRow {
  weirdness: number
}

export interface Organism {
  slug: string
  species: string
  source: string
  title: string
  note: string
  file: string
  columns: string[]
  toRow: (fields: string[]) => ParsedRow
}

function symbolAndName(link: (id: string) => string) {
  return ([id = '', symbol = '', name = '']: string[]) => ({
    href: link(id),
    cells: [symbol, name],
  })
}

export const organisms: Organism[] = [
  {
    slug: 'tair',
    species: 'A. thaliana',
    source: 'TAIR',
    title: 'TAIR - Registered Arabidopsis gene name symbols',
    note: 'Downloaded Dec 16, 2023 from the TAIR list of all registered symbols',
    file: 'tair_genes.csv',
    columns: ['Symbol', 'Full name', 'Type', 'Contact', 'Date'],
    toRow: ([
      id = '',
      symbol = '',
      name = '',
      type = '',
      ,
      ,
      ,
      contact = '',
      date = '',
    ]) => ({
      href: `https://www.arabidopsis.org/servlets/TairObject?type=gene_class_symbol&id=${id}`,
      cells: [symbol, name, type, contact, date],
    }),
  },
  {
    slug: 'flybase',
    species: 'D. melanogaster',
    source: 'FlyBase',
    title: 'FlyBase',
    note: 'Probably has the most weird gene names',
    file: 'flybase_genes.csv',
    columns: ['Short name', 'Full name'],
    toRow: symbolAndName(
      id => `https://flybase.org/reports/${id.replace('FB:', '')}`,
    ),
  },
  {
    slug: 'wormbase',
    species: 'C. elegans',
    source: 'WormBase',
    title: 'WormBase - gene classes from WormBase',
    note: '',
    file: 'wormbase_genes.csv',
    columns: ['Gene symbol', 'Gene name'],
    toRow: symbolAndName(
      id =>
        `https://wormbase.org/species/c_elegans/gene/${id.replace('WB:', '')}`,
    ),
  },
  {
    slug: 'mgi',
    species: 'M. musculus',
    source: 'MouseMine/MGI',
    title: 'Mouse genes',
    note: 'Downloaded Dec 16, 2023 from AllianceMine',
    file: 'mouse_genes.csv',
    columns: ['Gene symbol', 'Gene description'],
    toRow: symbolAndName(id => `https://www.informatics.jax.org/marker/${id}`),
  },
  {
    slug: 'zfin',
    species: 'D. rerio',
    source: 'ZFIN/AllianceMine',
    title: 'ZFIN - gene names extracted from AllianceMine',
    note: 'Downloaded Dec 17, 2023',
    file: 'zfin_genes.csv',
    columns: ['Short name', 'Full name'],
    toRow: symbolAndName(id => `https://zfin.org/${id.replace('ZFIN:', '')}`),
  },
  {
    slug: 'yeast',
    species: 'S. cerevisiae',
    source: 'SGD/AllianceMine',
    title: 'Yeast genes',
    note: '',
    file: 'yeast_genes.csv',
    columns: ['Gene symbol', 'Gene name'],
    toRow: symbolAndName(
      id => `https://www.yeastgenome.org/locus/${id.replace('SGD:', '')}`,
    ),
  },
]

export function findOrganism(slug: string) {
  return organisms.find(organism => organism.slug === slug)
}

function parseRows(organism: Organism) {
  return fs
    .readFileSync(path.join(process.cwd(), 'data', organism.file), 'utf8')
    .split('\n')
    .filter(line => line.trim() && !line.startsWith('#'))
    .map(line =>
      organism.toRow(
        line.split('\t').map(field => (field === '""' ? '' : field)),
      ),
    )
}

function readEnglishWords() {
  return new Set(
    fs
      .readFileSync(
        path.join(process.cwd(), 'data', 'english_words.txt'),
        'utf8',
      )
      .split('\n'),
  )
}

let scoreWeirdness: ((symbol: string, name: string) => number) | undefined

export function readGenes(organism: Organism) {
  scoreWeirdness ??= weirdnessScorer(
    organisms.flatMap(other => parseRows(other).map(row => row.cells[1] ?? '')),
    readEnglishWords(),
  )
  const score = scoreWeirdness
  const parsed = parseRows(organism)
  const rows: GeneRow[] = parsed
    .filter(row => !isUnnamed(row.cells[0] ?? '', row.cells[1] ?? ''))
    .map(row => ({
      ...row,
      weirdness:
        Math.round(score(row.cells[0] ?? '', row.cells[1] ?? '') * 100) / 100,
    }))
    .sort(
      (a, b) =>
        b.weirdness - a.weirdness ||
        stableShuffleKey(a.href) - stableShuffleKey(b.href),
    )
  return { rows, unnamedCount: parsed.length - rows.length }
}
