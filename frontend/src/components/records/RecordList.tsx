import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { searchText } from '../../utils/records'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Select from '../ui/Select'

export interface RecordColumn<T> {
  label: string
  render: (row: T) => ReactNode
}

type Option = { value: string; label: string }

const pageSize = 8

export default function RecordList<T>({ rows, columns, base, getId, getName, search, searchHint, filter, sorting }: {
  rows: T[]
  columns: RecordColumn<T>[]
  base: string
  getId: (row: T) => number
  getName: (row: T) => string
  search: (row: T) => string
  searchHint: string
  filter?: { label: string; options: Option[]; matches: (row: T, value: string) => boolean }
  sorting?: { options: Option[]; compare: (left: T, right: T, value: string) => number }
}) {
  const [term, setTerm] = useState('')
  const [choice, setChoice] = useState('')
  const [order, setOrder] = useState(sorting?.options[0]?.value ?? '')
  const [page, setPage] = useState(1)

  const filtered = rows.filter((row) =>
    searchText(search(row)).includes(searchText(term)) && (!choice || !filter || filter.matches(row, choice)),
  )
  if (sorting) filtered.sort((left, right) => sorting.compare(left, right, order))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const offset = (current - 1) * pageSize
  const visible = filtered.slice(offset, offset + pageSize)

  return (
    <Card className="record-directory">
      <div className="record-toolbar">
        <div className="search-control">
          <Input label="Buscar" type="search" placeholder={searchHint} value={term} onChange={(event) => {
            setTerm(event.target.value)
            setPage(1)
          }} />
          <Search size={18} aria-hidden="true" />
        </div>
        {filter && <Select label={filter.label} value={choice} onChange={(event) => {
          setChoice(event.target.value)
          setPage(1)
        }}>
          <option value="">Todos</option>
          {filter.options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </Select>}
        {sorting && <Select label="Ordenar por" value={order} onChange={(event) => {
          setOrder(event.target.value)
          setPage(1)
        }}>
          {sorting.options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </Select>}
      </div>
      {visible.length ? (
        <table className="record-table" role="table">
          <caption className="sr-only">Resultados del listado</caption>
          <thead><tr role="row">
            {columns.map(({ label }) => <th key={label} scope="col" role="columnheader">{label}</th>)}
            <th scope="col" role="columnheader">Detalle</th>
          </tr></thead>
          <tbody>
            {visible.map((record) => (
              <tr key={getId(record)} role="row">
                {columns.map(({ label, render }) => (
                  <td key={label} role="cell"><span className="mobile-cell-label" aria-hidden="true">{label}</span>{render(record)}</td>
                ))}
                <td role="cell" className="record-table__actions">
                  <Link to={base + '/' + getId(record)} aria-label={'Ver detalle de ' + getName(record)}>
                    Ver detalle <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="record-empty">
          <h2>{rows.length ? 'Sin coincidencias' : 'Aún no hay registros'}</h2>
          <p>{rows.length ? 'Prueba con otros términos o cambia el filtro.' : 'Los registros aparecerán aquí cuando estén disponibles.'}</p>
        </div>
      )}
      <div className="record-pagination">
        <p role="status">{filtered.length ? (offset + 1) + '–' + (offset + visible.length) + ' de ' + filtered.length + ' registros' : '0 registros'}</p>
        {pageCount > 1 && <nav aria-label="Paginación del listado">
          <Button variant="secondary" disabled={current === 1} onClick={() => setPage(current - 1)}>
            <ArrowLeft size={15} aria-hidden="true" /> Anterior
          </Button>
          <span>Página {current} de {pageCount}</span>
          <Button variant="secondary" disabled={current === pageCount} onClick={() => setPage(current + 1)}>
            Siguiente <ArrowRight size={15} aria-hidden="true" />
          </Button>
        </nav>}
      </div>
    </Card>
  )
}
