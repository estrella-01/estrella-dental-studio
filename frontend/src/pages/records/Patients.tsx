import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { History, UserRound } from 'lucide-react'
import RecordPage from '../../components/records/RecordPage'
import RecordQuery from '../../components/records/RecordQuery'
import RecordList, { type RecordColumn } from '../../components/records/RecordList'
import RecordCreate from '../../components/records/RecordCreate'
import RecordActions from '../../components/records/RecordActions'
import RecordEditor from '../../components/records/RecordEditor'
import { DetailFields, RecordId } from '../../components/records/RecordFields'
import { PatientFields } from '../../components/records/RecordForms'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import { patients } from '../../services/patients'
import { treatments } from '../../services/treatments'
import { assignments } from '../../services/assignments'
import type { Patient, PatientFormValues } from '../../types/records'
import { collator, displayDate, displayMoney, patientName, statusLabels } from '../../utils/records'
import { validatePatient } from '../../utils/recordValidation'

const patientColumns: RecordColumn<Patient>[] = [
  { label: 'Paciente', render: (row) => (
    <div className="record-person">
      <span className="record-avatar" aria-hidden="true">{[...row.nombres][0]}{[...row.apellidos][0]}</span>
      <strong>{patientName(row)}</strong>
    </div>
  ) },
  { label: 'CI', render: (row) => row.ci },
  { label: 'Contacto', render: (row) => <div className="table-stack"><span>{row.email || '—'}</span>{row.telefono && <small>{row.telefono}</small>}</div> },
  { label: 'Nacimiento', render: (row) => displayDate(row.fecha_nacimiento) },
]

export function PatientsPage({ base }: { base: string }) {
  return <RecordPage title="Pacientes" description="Directorio de pacientes y su historial odontológico."
    action={<RecordCreate base={base} label="Nuevo paciente" />}>
    <RecordQuery load={patients.list}>{(rows) => (
      <RecordList rows={rows} base={base} columns={patientColumns} getId={(row) => row.id_paciente} getName={patientName}
        search={(row) => [patientName(row), row.ci, row.email].join(' ')} searchHint="Nombre, apellido, CI o correo"
        sorting={{ options: [
          { value: 'name', label: 'Nombre (A–Z)' },
          { value: 'surname', label: 'Apellido (A–Z)' },
          { value: 'newest', label: 'Registro más reciente' },
        ], compare: (a, b, order) => {
          if (order === 'newest') return b.created_at.localeCompare(a.created_at) || b.id_paciente - a.id_paciente
          if (order === 'surname') return collator.compare(a.apellidos, b.apellidos) || collator.compare(a.nombres, b.nombres)
          return collator.compare(patientName(a), patientName(b))
        } }} />
    )}</RecordQuery>
  </RecordPage>
}

function PatientDetail({ id, base }: { id: number; base: string }) {
  const load = useCallback(async (token: string, signal: AbortSignal) => {
    const [patient, links, catalog] = await Promise.all([
      patients.detail(id, token, signal), assignments.list(token, signal), treatments.list(token, signal),
    ])
    const names = new Map(catalog.map((item) => [item.id_tratamiento, item.nombre]))
    return { patient, history: links.filter((item) => item.id_paciente === id)
      .sort((a, b) => b.fecha_inicio.localeCompare(a.fecha_inicio) || b.id - a.id),
    names }
  }, [id])
  const assignmentBase = base.replace(/\/pacientes$/, '/asignaciones')

  return <RecordQuery load={load}>{({ patient, history, names }) => (
    <RecordPage title={patientName(patient)} back={base} description={'CI ' + patient.ci}
      action={<RecordActions id={id} label={patientName(patient)} base={base} remove={patients.remove}
        conflict="Este paciente tiene historial de tratamientos y no se puede eliminar." />}>
      <DetailFields label="Información personal" fields={[
        { name: 'Nombres', value: patient.nombres }, { name: 'Apellidos', value: patient.apellidos },
        { name: 'CI', value: patient.ci }, { name: 'Fecha de nacimiento', value: displayDate(patient.fecha_nacimiento) },
        { name: 'Teléfono', value: patient.telefono }, { name: 'Correo electrónico', value: patient.email },
        { name: 'Dirección', value: patient.direccion },
      ]} />
      <Card className="record-history">
        <h2 className="record-subtitle"><History size={21} aria-hidden="true" /> Historial de tratamientos</h2>
        {history.length ? <ul>{history.map((item) => <li key={item.id}>
          <Link to={assignmentBase + '/' + item.id}><strong>{names.get(item.id_tratamiento) ?? 'Tratamiento #' + item.id_tratamiento}</strong></Link>
          <span>{displayDate(item.fecha_inicio)}</span>
          <Badge tone={item.estado === 'cancelado' ? 'pink' : 'blue'}>{statusLabels[item.estado]}</Badge>
          <strong>{displayMoney(item.precio_acordado)}</strong>
        </li>)}</ul> : <p><UserRound size={18} aria-hidden="true" /> Este paciente aún no tiene tratamientos asignados.</p>}
      </Card>
    </RecordPage>
  )}</RecordQuery>
}

export function PatientDetailRoute({ base }: { base: string }) {
  return <RecordId base={base}>{(id) => <PatientDetail key={id} id={id} base={base} />}</RecordId>
}

const blank: PatientFormValues = {
  nombres: '', apellidos: '', ci: '', fecha_nacimiento: '', telefono: '', email: '', direccion: '',
}

function PatientEditor({ base, patient }: { base: string; patient?: Patient }) {
  const initial = patient ? {
    nombres: patient.nombres, apellidos: patient.apellidos, ci: patient.ci,
    fecha_nacimiento: patient.fecha_nacimiento, telefono: patient.telefono ?? '',
    email: patient.email ?? '', direccion: patient.direccion ?? '',
  } : blank

  return <RecordPage title={patient ? 'Editar paciente' : 'Registrar paciente'} back={base}
    description="Los campos de nombre, apellido, CI y fecha de nacimiento son obligatorios.">
    <RecordEditor initial={initial} edit={!!patient} base={base} validate={validatePatient}
      save={(payload, token) => patients.save(payload, token, patient?.id_paciente)} getId={(entity) => entity.id_paciente}
      conflict="Ya existe un paciente registrado con ese CI. Revisa el dato antes de guardar.">
      {(fields) => <PatientFields {...fields} />}
    </RecordEditor>
  </RecordPage>
}

function LoadPatientEditor({ id, base }: { id: number; base: string }) {
  const load = useCallback((token: string, signal: AbortSignal) => patients.detail(id, token, signal), [id])
  return <RecordQuery load={load}>{(patient) => <PatientEditor patient={patient} base={base} />}</RecordQuery>
}

export function PatientEditorRoute({ base, edit = false }: { base: string; edit?: boolean }) {
  return edit
    ? <RecordId base={base}>{(id) => <LoadPatientEditor key={id} id={id} base={base} />}</RecordId>
    : <PatientEditor base={base} />
}
