import { useCallback } from 'react'
import RecordPage from '../../components/records/RecordPage'
import RecordQuery from '../../components/records/RecordQuery'
import RecordList, { type RecordColumn } from '../../components/records/RecordList'
import RecordCreate from '../../components/records/RecordCreate'
import RecordActions from '../../components/records/RecordActions'
import RecordEditor from '../../components/records/RecordEditor'
import { DetailFields, RecordId } from '../../components/records/RecordFields'
import { TreatmentFields } from '../../components/records/RecordForms'
import Badge from '../../components/ui/Badge'
import { treatments } from '../../services/treatments'
import type { Treatment, TreatmentFormValues } from '../../types/records'
import { displayMoney } from '../../utils/records'
import { validateTreatment } from '../../utils/recordValidation'

const columns: RecordColumn<Treatment>[] = [
  { label: 'Tratamiento', render: (row) => <strong>{row.nombre}</strong> },
  { label: 'Precio de catálogo', render: (row) => displayMoney(row.precio) },
  { label: 'Duración', render: (row) => row.duracion_minutos + ' min' },
  { label: 'Estado', render: (row) => <Badge tone={row.activo ? 'blue' : 'pink'}>{row.activo ? 'Activo' : 'Inactivo'}</Badge> },
]

export function TreatmentsPage({ base }: { base: string }) {
  return <RecordPage title="Tratamientos" description="Catálogo odontológico, precios y duración de cada servicio."
    action={<RecordCreate base={base} label="Nuevo tratamiento" />}>
    <RecordQuery load={treatments.list}>{(rows) => (
      <RecordList rows={rows} base={base} columns={columns} getId={(row) => row.id_tratamiento} getName={(row) => row.nombre}
        search={(row) => row.nombre} searchHint="Nombre del tratamiento" filter={{ label: 'Estado', options: [
          { value: '1', label: 'Activos' }, { value: '0', label: 'Inactivos' },
        ], matches: (row, value) => String(row.activo) === value }} />
    )}</RecordQuery>
  </RecordPage>
}

function TreatmentDetail({ id, base }: { id: number; base: string }) {
  const load = useCallback((token: string, signal: AbortSignal) => treatments.detail(id, token, signal), [id])
  return <RecordQuery load={load}>{(record) => (
    <RecordPage title={record.nombre} back={base} action={<RecordActions id={id} label={record.nombre} base={base}
      remove={treatments.remove} conflict="Este tratamiento tiene historial asociado y no se puede eliminar." />}>
      <DetailFields label="Información del tratamiento" fields={[
        { name: 'Precio de catálogo', value: displayMoney(record.precio) },
        { name: 'Duración', value: record.duracion_minutos + ' minutos' },
        { name: 'Estado', value: <Badge tone={record.activo ? 'blue' : 'pink'}>{record.activo ? 'Activo' : 'Inactivo'}</Badge> },
        { name: 'Descripción', value: record.descripcion },
      ]} />
    </RecordPage>
  )}</RecordQuery>
}

export function TreatmentDetailRoute({ base }: { base: string }) {
  return <RecordId base={base}>{(id) => <TreatmentDetail key={id} id={id} base={base} />}</RecordId>
}

const blank: TreatmentFormValues = { nombre: '', descripcion: '', precio: '', duracion_minutos: '', activo: '1' }

function TreatmentEditor({ base, record }: { base: string; record?: Treatment }) {
  const initial: TreatmentFormValues = record ? {
    nombre: record.nombre, descripcion: record.descripcion, precio: record.precio,
    duracion_minutos: String(record.duracion_minutos), activo: record.activo ? '1' : '0',
  } : blank

  return <RecordPage title={record ? 'Editar tratamiento' : 'Registrar tratamiento'} back={base}
    description="Define los datos del catálogo, el precio en bolivianos y la duración en minutos.">
    <RecordEditor initial={initial} edit={!!record} base={base} validate={validateTreatment}
      save={(payload, token) => treatments.save(payload, token, record?.id_tratamiento)}
      getId={(entity) => entity.id_tratamiento}>
      {(fields) => <TreatmentFields {...fields} />}
    </RecordEditor>
  </RecordPage>
}

function LoadTreatmentEditor({ id, base }: { id: number; base: string }) {
  const load = useCallback((token: string, signal: AbortSignal) => treatments.detail(id, token, signal), [id])
  return <RecordQuery load={load}>{(record) => <TreatmentEditor record={record} base={base} />}</RecordQuery>
}

export function TreatmentEditorRoute({ base, edit = false }: { base: string; edit?: boolean }) {
  return edit
    ? <RecordId base={base}>{(id) => <LoadTreatmentEditor key={id} id={id} base={base} />}</RecordId>
    : <TreatmentEditor base={base} />
}
