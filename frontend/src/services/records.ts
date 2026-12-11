import { requestData } from './api'

export function createRecordService<Entity, Payload>(route: string) {
  return {
    list: (token: string, signal?: AbortSignal) =>
      requestData<Entity[]>({ url: route, signal }, token),
    detail: (id: number, token: string, signal?: AbortSignal) =>
      requestData<Entity>({ url: route + '/' + id, signal }, token),
    save: (payload: Payload, token: string, id?: number) =>
      requestData<Entity>({
        url: id === undefined ? route : route + '/' + id,
        method: id === undefined ? 'POST' : 'PUT',
        data: payload,
      }, token),
    remove: (id: number, token: string) =>
      requestData<Record<string, number>>({ url: route + '/' + id, method: 'DELETE' }, token),
  }
}
