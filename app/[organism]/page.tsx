import { notFound } from 'next/navigation'
import GeneTable from '../GeneTable'
import { findOrganism, organisms, readRows } from '../organisms'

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
  return organism ? (
    <>
      <h1>{organism.title}</h1>
      {organism.note ? <p>{organism.note}</p> : null}
      <GeneTable columns={organism.columns} rows={readRows(organism)} />
    </>
  ) : (
    notFound()
  )
}
