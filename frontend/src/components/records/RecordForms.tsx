import { useState } from 'react'
import type { AssignmentFormValues, PatientFormValues, TreatmentFormValues, Patient, Treatment } from '../../types/records'
import { assignmentStates, type AssignmentState } from '../../types/api'
import { patientName, statusLabels, today } from '../../utils/records'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import type { EditorFields } from './RecordEditor'
import { RecordTextarea } from './RecordFields'

export function PatientFields({ values, errors, set }: EditorFields<PatientFormValues>) {
  return <>
    <Input label="Nombres" name="nombres" required maxLength={100} value={values.nombres} error={errors.nombres} onChange={(e) => set('nombres', e.target.value)} />
    <Input label="Apellidos" name="apellidos" required maxLength={100} value={values.apellidos} error={errors.apellidos} onChange={(e) => set('apellidos', e.target.value)} />
    <Input label="CI" name="ci" required maxLength={30} value={values.ci} error={errors.ci} onChange={(e) => set('ci', e.target.value)} />
    <Input label="Fecha de nacimiento" name="fecha_nacimiento" type="date" min="1000-01-01" max={today()} required
      value={values.fecha_nacimiento} error={errors.fecha_nacimiento} onChange={(e) => set('fecha_nacimiento', e.target.value)} />
    <Input label="Teléfono" name="telefono" type="tel" maxLength={30} value={values.telefono} error={errors.telefono} onChange={(e) => set('telefono', e.target.value)} />
    <Input label="Correo electrónico" name="email" type="email" maxLength={254} value={values.email} error={errors.email} onChange={(e) => set('email', e.target.value)} />
    <div className="editor-wide"><Input label="Dirección" name="direccion" maxLength={255} value={values.direccion}
      error={errors.direccion} onChange={(e) => set('direccion', e.target.value)} /></div>
  </>
}

export function TreatmentFields({ values, errors, set }: EditorFields<TreatmentFormValues>) {
  return <>
    <Input label="Nombre" name="nombre" required maxLength={120} value={values.nombre} error={errors.nombre} onChange={(e) => set('nombre', e.target.value)} />
    <Select label="Estado" name="activo" required value={values.activo} error={errors.activo} onChange={(e) => set('activo', e.target.value as '0' | '1')}>
      <option value="1">Activo</option><option value="0">Inactivo</option>
    </Select>
    <Input label="Precio (Bs)" name="precio" inputMode="decimal" required value={values.precio} error={errors.precio} onChange={(e) => set('precio', e.target.value)} />
    <Input label="Duración (minutos)" name="duracion_minutos" inputMode="numeric" required
      value={values.duracion_minutos} error={errors.duracion_minutos} onChange={(e) => set('duracion_minutos', e.target.value)} />
    <div className="editor-wide"><RecordTextarea label="Descripción" name="descripcion" required rows={4}
      value={values.descripcion} error={errors.descripcion} onChange={(e) => set('descripcion', e.target.value)} /></div>
  </>
}

export function AssignmentFields({ values, errors, set, patientOptions, treatmentOptions, edit }:
  EditorFields<AssignmentFormValues> & { patientOptions: Patient[]; treatmentOptions: Treatment[]; edit: boolean }) {
  const [customPrice, setCustomPrice] = useState(edit)
  const treatment = treatmentOptions.find((item) => String(item.id_tratamiento) === values.id_tratamiento)

  return <>
    <Select label="Paciente" name="id_paciente" required value={values.id_paciente} error={errors.id_paciente}
      onChange={(e) => set('id_paciente', e.target.value)}>
      <option value="">Seleccionar paciente</option>
      {patientOptions.map((patient) => <option key={patient.id_paciente} value={patient.id_paciente}>
        {patientName(patient)} · {patient.ci}
      </option>)}
    </Select>
    <Select label="Tratamiento" name="id_tratamiento" required value={values.id_tratamiento} error={errors.id_tratamiento} onChange={(e) => {
      const id = e.target.value
      set('id_tratamiento', id)
      if (!customPrice) set('precio_acordado', treatmentOptions.find((item) => String(item.id_tratamiento) === id)?.precio ?? '')
    }}>
      <option value="">Seleccionar tratamiento</option>
      {treatmentOptions.map((item) => <option key={item.id_tratamiento} value={item.id_tratamiento}>
        {item.nombre}{item.activo ? '' : ' (inactivo)'}
      </option>)}
    </Select>
    <Input label="Fecha de inicio" name="fecha_inicio" type="date" min="1000-01-01" required
      value={values.fecha_inicio} error={errors.fecha_inicio} onChange={(e) => set('fecha_inicio', e.target.value)} />
    <Input label="Fecha de fin" name="fecha_fin" type="date" min={values.fecha_inicio || '1000-01-01'}
      value={values.fecha_fin} error={errors.fecha_fin} onChange={(e) => set('fecha_fin', e.target.value)} />
    <Select label="Estado" name="estado" required value={values.estado} error={errors.estado} onChange={(e) => set('estado', e.target.value as AssignmentState)}>
      {assignmentStates.map((state) => <option key={state} value={state}>{statusLabels[state]}</option>)}
    </Select>
    <div className="editor-price">
      <Input label="Precio acordado (Bs)" name="precio_acordado" inputMode="decimal" required value={values.precio_acordado}
        error={errors.precio_acordado} onChange={(e) => {
          setCustomPrice(true)
          set('precio_acordado', e.target.value)
        }} />
      {treatment && customPrice && <Button variant="quiet" onClick={() => {
        setCustomPrice(false)
        set('precio_acordado', treatment.precio)
      }}>Usar precio de catálogo</Button>}
    </div>
    <div className="editor-wide"><RecordTextarea label="Observaciones" name="observaciones" rows={4}
      value={values.observaciones} error={errors.observaciones} onChange={(e) => set('observaciones', e.target.value)} /></div>
  </>
}
