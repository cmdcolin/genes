'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import type { GeneRow } from './organisms'

const PAGE_SIZE = 1000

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
  const search = useDeferredValue(query.trim().toLowerCase())
  const haystacks = useMemo(
    () => rows.map(row => row.cells.join('\t').toLowerCase()),
    [rows],
  )
  const matches = useMemo(
    () =>
      search ? rows.filter((_, idx) => haystacks[idx].includes(search)) : rows,
    [rows, haystacks, search],
  )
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
          }}
        />
        <button
          type="button"
          disabled={matches.length === 0}
          onClick={() =>
            setPick(matches[Math.floor(Math.random() * matches.length)])
          }
        >
          Random gene
        </button>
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
