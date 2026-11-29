'use client'

import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import type { GeneRow } from './organisms'

const PAGE_SIZE = 1000
const WEIRD_ENOUGH = 6

const collator = new Intl.Collator('en', {
  numeric: true,
  sensitivity: 'base',
})

function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  return {
    query: params.get('q') ?? '',
    weirdFirst: params.get('sort') !== 'az',
  }
}

function writeUrlState(query: string, weirdFirst: boolean) {
  const params = new URLSearchParams()
  if (query) {
    params.set('q', query)
  }
  if (!weirdFirst) {
    params.set('sort', 'az')
  }
  const search = params.toString()
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${search ? `?${search}` : ''}`,
  )
}

export default function GeneTable({
  columns,
  rows,
}: {
  columns: string[]
  rows: GeneRow[]
}) {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [pick, setPick] = useState<GeneRow>()
  const [weirdFirst, setWeirdFirst] = useState(true)
  const search = useDeferredValue(query.trim().toLowerCase())

  useEffect(() => {
    const initial = readUrlState()
    setQuery(initial.query)
    setWeirdFirst(initial.weirdFirst)
  }, [])

  const indexed = useMemo(
    () =>
      rows.map(row => ({ row, haystack: row.cells.join('\t').toLowerCase() })),
    [rows],
  )
  const ordered = useMemo(
    () =>
      weirdFirst
        ? indexed
        : [...indexed].sort((a, b) =>
            collator.compare(a.row.cells[0] ?? '', b.row.cells[0] ?? ''),
          ),
    [indexed, weirdFirst],
  )
  const matches = useMemo(
    () =>
      (search
        ? ordered.filter(({ haystack }) => haystack.includes(search))
        : ordered
      ).map(({ row }) => row),
    [ordered, search],
  )
  const weirdest = matches.filter(row => row.weirdness >= WEIRD_ENOUGH)
  const candidates = weirdest.length > 0 ? weirdest : matches
  const shown = matches.slice(0, limit)

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Filter by symbol or name…"
          aria-label="Filter genes"
          value={query}
          autoFocus
          onChange={event => {
            setQuery(event.target.value)
            setLimit(PAGE_SIZE)
            writeUrlState(event.target.value, weirdFirst)
          }}
        />
        <button
          type="button"
          disabled={matches.length === 0}
          onClick={() =>
            setPick(candidates[Math.floor(Math.random() * candidates.length)])
          }
        >
          Random gene
        </button>
        <select
          aria-label="Sort order"
          value={weirdFirst ? 'weird' : 'alpha'}
          onChange={event => {
            const nextWeirdFirst = event.target.value === 'weird'
            setWeirdFirst(nextWeirdFirst)
            setLimit(PAGE_SIZE)
            writeUrlState(query, nextWeirdFirst)
          }}
        >
          <option value="weird">Weirdest first</option>
          <option value="alpha">A–Z</option>
        </select>
        <span className="count">
          {matches.length === rows.length
            ? `${rows.length.toLocaleString()} genes`
            : `${matches.length.toLocaleString()} of ${rows.length.toLocaleString()} genes`}
        </span>
      </div>

      {pick ? (
        <p className="pick">
          <a href={pick.href} target="_blank" rel="noreferrer">
            {pick.cells[0]}
          </a>{' '}
          {pick.cells[1]}
        </p>
      ) : null}

      <table>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, idx) => (
            <tr key={`${row.href}-${idx}`}>
              {row.cells.map((cell, cellIdx) => (
                <td key={cellIdx}>
                  {cellIdx === 0 ? (
                    <a href={row.href} target="_blank" rel="noreferrer">
                      {cell}
                    </a>
                  ) : (
                    cell
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {matches.length > shown.length ? (
        <div className="more">
          <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)}>
            Show more
          </button>
          <button type="button" onClick={() => setLimit(matches.length)}>
            Show all {matches.length.toLocaleString()}
          </button>
        </div>
      ) : null}
    </>
  )
}
