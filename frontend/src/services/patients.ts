import type { Patient, PatientInput } from '../types/records'
import { createRecordService } from './records'

export const patients = createRecordService<Patient, PatientInput>('/pacientes')
