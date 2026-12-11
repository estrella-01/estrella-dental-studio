import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import RecordPage from '../../components/records/RecordPage'
import RecordQuery from '../../components/records/RecordQuery'
import RecordList, { type RecordColumn } from '../../components/records/RecordList'
import RecordCreate from '../../components/records/RecordCreate'
import RecordActions from '../../components/records/RecordActions'
import RecordEditor from '../../components/records/RecordEditor'
import { DetailFields, RecordId } from '../../components/records/RecordFields'
import { AssignmentFields } from '../../components/records/RecordForms'
import Badge from '../../components/ui/Badge'
import { patients } from '../../services/patients'
import { treatments } from '../../services/treatments'
import { assignments } from '../../services/assignments'
import { assignmentStates } from '../../types/api'
import type { Assignment, AssignmentFormValues } from '../../types/records'
import { collator, displayDate, displayMoney, patientName, statusLabels } from '../../utils/records'
import { validateAssignment } from '../../utils/recordValidation'

type AssignmentRow = Assignment & { patient: string; treatment: string }

const columns: RecordColumn<AssignmentRow>[] = [
  { label: 'Paciente', render: (row) => <strong>{row.patient}</strong> },
  { label: 'Tratamiento', render: (row) => row.treatment },
  { label: 'Inicio', render: (row) => displayDate(row.fecha_inicio) },
  { label: 'Precio acordado', render: (row) => displayMoney(row.precio_acordado) },
  { label: 'Estado', render: (row) => <Badge tone={row.estado === 'cancelado' ? 'pink' : 'blue'}>{statusLabels[row.estado]}</Badge> },
]

async function loadRows(token: string, signal: AbortSignal): Promise<AssignmentRow[]> {
  const [rows, directory, catalog] = await Promise.all([
    assignments.list(token, signal), patients.list(token, signal), treatments.list(token, signal),
  ])
  const people = new Map(directory.map((item) => [item.id_paciente, patientName(item)]))
  const services = new Map(catalog.map((item) => [item.id_tratamiento, item.nombre]))
  return rows.map((row) => ({
    ...row, patient: people.get(row.id_paciente) ?? 'Paciente #' + row.id_paciente,
    treatment: services.get(row.id_tratamiento) ?? 'Tratamiento #' + row.id_tratamiento,
  }))
}

export function AssignmentsPage({ base }: { base: string }) {
  return <RecordPage title="Asignaciones" description="Seguimiento de los tratamientos asociados a cada paciente."
    action={<RecordCreate base={base} label="Nueva asignación" />}>
    <RecordQuery load={loadRows}>{(rows) => (
      <RecordList rows={rows} base={base} columns={columns} getId={(row) => row.id}
        getName={(row) => row.patient + ', ' + row.treatment + ', registro ' + row.id}
        search={(row) => row.patient + ' ' + row.treatment} searchHint="Paciente o tratamiento"
        filter={{ label: 'Estado', options: assignmentStates.map((state) => ({ value: state, label: statusLabels[state] })),
          matches: (row, value) => row.estado === value }} />
    )}</RecordQuery>
  </RecordPage>
}

function AssignmentDetail({ id, base }: { id: number; base: string }) {
  const load = useCallback(async (token: string, signal: AbortSignal) => {
    const record = await assignments.detail(id, token, signal)
    const [patient, treatment] = await Promise.all([
      patients.detail(record.id_paciente, token, signal), treatments.detail(record.id_tratamiento, token, signal),
    ])
    return { record, patient, treatment }
  }, [id])
  const home = base.replace(/\/asignaciones$/, '')
  return <RecordQuery load={load}>{({ record, patient, treatment }) => (
    <RecordPage title="Detalle de asignación" description={patientName(patient) + ' · ' + treatment.nombre} back={base}
      action={<RecordActions id={id} label={patientName(patient) + ' · ' + treatment.nombre} base={base} remove={assignments.remove} />}>
      <DetailFields label="Información de la asignación" fields={[
        { name: 'Paciente', value: <Link to={home + '/pacientes/' + record.id_paciente}>{patientName(patient)}</Link> },
        { name: 'Tratamiento', value: <Link to={home + '/tratamientos/' + record.id_tratamiento}>{treatment.nombre}</Link> },
        { name: 'Fecha de inicio', value: displayDate(record.fecha_inicio) },
        { name: 'Fecha de fin', value: displayDate(record.fecha_fin) },
        { name: 'Estado', value: <Badge tone={record.estado === 'cancelado' ? 'pink' : 'blue'}>{statusLabels[record.estado]}</Badge> },
        { name: 'Precio acordado', value: displayMoney(record.precio_acordado) },
        { name: 'Observaciones', value: record.observaciones },
      ]} />
    </RecordPage>
  )}</RecordQuery>
}

export function AssignmentDetailRoute({ base }: { base: string }) {
  return <RecordId base={base}>{(id) => <AssignmentDetail key={id} id={id} base={base} />}</RecordId>
}

const blank: AssignmentFormValues = {
  id_paciente: '', id_tratamiento: '', fecha_inicio: '', fecha_fin: '', estado: 'pendiente',
  observaciones: '', precio_acordado: '',
}

function AssignmentEditor({ base, id }: { base: string; id?: number }) {
  const load = useCallback(async (token: string, signal: AbortSignal) => {
    const [directory, catalog, record] = await Promise.all([
      patients.list(token, signal), treatments.list(token, signal),
      id === undefined ? undefined : assignments.detail(id, token, signal),
    ])
    return { directory: directory.sort((a, b) => collator.compare(patientName(a), patientName(b))),
      catalog: catalog.sort((a, b) => collator.compare(a.nombre, b.nombre)), record }
  }, [id])

  return <RecordPage title={id === undefined ? 'Registrar asignación' : 'Editar asignación'} back={base}
    description="Vincula un paciente con un tratamiento y registra su seguimiento.">
    <RecordQuery load={load}>{({ directory, catalog, record }) => {
      const initial: AssignmentFormValues = record ? {
        id_paciente: String(record.id_paciente), id_tratamiento: String(record.id_tratamiento),
        fecha_inicio: record.fecha_inicio, fecha_fin: record.fecha_fin ?? '',
        estado: record.estado, observaciones: record.observaciones ?? '', precio_acordado: record.precio_acordado,
      } : blank
      return <RecordEditor initial={initial} edit={!!record} base={base} validate={validateAssignment}
        save={(payload, token) => assignments.save(payload, token, id)} getId={(entity) => entity.id}
        conflict="El paciente o tratamiento seleccionado ya no está disponible. Vuelve a consultar el catálogo.">
        {(fields) => <AssignmentFields {...fields} patientOptions={directory} treatmentOptions={catalog} edit={!!record} />}
      </RecordEditor>
    }}</RecordQuery>
  </RecordPage>
}

export function AssignmentEditorRoute({ base, edit = false }: { base: string; edit?: boolean }) {
  return edit
    ? <RecordId base={base}>{(id) => <AssignmentEditor key={id} id={id} base={base} />}</RecordId>
    : <AssignmentEditor base={base} />
}
