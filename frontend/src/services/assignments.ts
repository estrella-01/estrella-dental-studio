import type { Assignment, AssignmentInput } from '../types/records'
import { createRecordService } from './records'

export const assignments = createRecordService<Assignment, AssignmentInput>('/asignaciones')
