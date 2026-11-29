import { notFound } from 'next/navigation'
import GeneTable from '../GeneTable'
import { findOrganism, organisms, readGenes } from '../organisms'

export const dynamicParams = false

export function generateStaticParams() {
  return organisms.map(({ slug }) => ({ organism: slug }))
}

export function generateMetadata({ params }: { params: { organism: string } }) {
  const organism = findOrganism(params.organism)
  return {
    title: organism
      ? `${organism.species} genes (${organism.source})`
      : 'Not found',
  }
}

export default function OrganismPage({
  params,
}: {
  params: { organism: string }
}) {
  const organism = findOrganism(params.organism)
  const genes = organism ? readGenes(organism) : undefined
  return organism && genes ? (
    <>
      <h1>{organism.title}</h1>
      {organism.note ? <p>{organism.note}</p> : null}
      {genes.unnamedCount > 0 ? (
        <p className="count">
          {genes.unnamedCount.toLocaleString()} genes known only by an ID or
          sequence position, like zgc:92242 or F15D3.4, are left out
        </p>
      ) : null}
      <GeneTable columns={organism.columns} rows={genes.rows} />
    </>
  ) : (
    notFound()
  )
}
