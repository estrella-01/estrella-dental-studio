import type { Treatment, TreatmentInput } from '../types/records'
import { createRecordService } from './records'

export const treatments = createRecordService<Treatment, TreatmentInput>('/tratamientos')
