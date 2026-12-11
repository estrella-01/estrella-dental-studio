import { PatientsPage, PatientDetailRoute, PatientEditorRoute } from '../pages/records/Patients'
import { TreatmentsPage, TreatmentDetailRoute, TreatmentEditorRoute } from '../pages/records/Treatments'
import { AssignmentsPage, AssignmentDetailRoute, AssignmentEditorRoute } from '../pages/records/Assignments'

const modules = {
  pacientes: { List: PatientsPage, Detail: PatientDetailRoute, Editor: PatientEditorRoute },
  tratamientos: { List: TreatmentsPage, Detail: TreatmentDetailRoute, Editor: TreatmentEditorRoute },
  asignaciones: { List: AssignmentsPage, Detail: AssignmentDetailRoute, Editor: AssignmentEditorRoute },
}

export type RecordModule = keyof typeof modules

export default function RecordsRoute({ module, base, view }: {
  module: RecordModule
  base: string
  view: 'list' | 'detail' | 'new' | 'edit'
}) {
  const { List, Detail, Editor } = modules[module]
  if (view === 'list') return <List base={base} />
  if (view === 'detail') return <Detail base={base} />
  return <Editor base={base} edit={view === 'edit'} />
}
