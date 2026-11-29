import Link from 'next/link'
import { organisms, readGenes } from './organisms'

export default function Page() {
  return (
    <>
      <h1>Interesting gene names</h1>
      <p>
        In order to create these pages, I downloaded gene lists using different
        methods from model organism databases and then filtered out sort of
        uninteresting terms, removed duplicates, etc to try to mostly filter out
        the uniquely interesting gene symbols and names.
      </p>
      <ul className="organisms">
        {organisms.map(organism => {
          const { rows } = readGenes(organism)
          return (
            <li key={organism.slug}>
              <Link href={`/${organism.slug}`}>
                <i>{organism.species}</i> genes ({organism.source})
              </Link>{' '}
              <span className="count">
                {rows.length.toLocaleString()} genes
                {organism.note ? ` · ${organism.note}` : ''}
              </span>
              <div className="examples">
                e.g.{' '}
                {rows
                  .slice(0, 5)
                  .map(row => row.cells[1])
                  .join(', ')}
              </div>
            </li>
          )
        })}
      </ul>
      <p>
        <a href="https://github.com/cmdcolin/genes">GitHub</a> · continued from{' '}
        <a href="https://github.com/cmdcolin/oddgenes">oddgenes</a>
      </p>
    </>
  )
}
