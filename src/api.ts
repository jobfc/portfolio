import type { AdminUser, ContentEntry, Revision } from './types'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api').replace(/\/$/, '')

async function request<T>(path:string, options:RequestInit = {}):Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials:'include',
    headers:{ ...(options.body ? {'Content-Type':'application/json'} : {}), ...(options.headers || {}) },
  })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try { const body = await response.json(); message = body.message || body.error || message } catch { /* response may be empty */ }
    throw new Error(Array.isArray(message) ? message.join(', ') : message)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  publicContent: () => request<ContentEntry[]>('/content/public'),
  login: (username:string,password:string) => request<AdminUser>('/auth/login',{method:'POST',body:JSON.stringify({username,password})}),
  me: () => request<AdminUser>('/auth/me'),
  logout: () => request<void>('/auth/logout',{method:'POST'}),
  changePassword: (currentPassword:string,newPassword:string) => request('/auth/change-password',{method:'POST',body:JSON.stringify({currentPassword,newPassword})}),
  adminContent: () => request<ContentEntry[]>('/content/admin'),
  archived: () => request<ContentEntry[]>('/content/admin/archived'),
  create: (payload:Pick<ContentEntry,'section'|'title'|'slug'|'data'> & Partial<Pick<ContentEntry,'visible'|'sortOrder'>>) => request<ContentEntry>('/content/admin',{method:'POST',body:JSON.stringify(payload)}),
  update: (id:string,payload:Partial<Pick<ContentEntry,'section'|'title'|'slug'|'data'|'visible'|'sortOrder'>>) => request<ContentEntry>(`/content/admin/${id}`,{method:'PATCH',body:JSON.stringify(payload)}),
  publish: (id:string) => request<ContentEntry>(`/content/admin/${id}/publish`,{method:'POST'}),
  unpublish: (id:string) => request<ContentEntry>(`/content/admin/${id}/unpublish`,{method:'POST'}),
  archive: (id:string) => request<void>(`/content/admin/${id}`,{method:'DELETE'}),
  restoreArchive: (id:string) => request<ContentEntry>(`/content/admin/${id}/restore`,{method:'POST'}),
  revisions: (id:string) => request<Revision[]>(`/content/admin/${id}/revisions`),
  restoreRevision: (id:string,revisionId:string) => request<ContentEntry>(`/content/admin/${id}/revisions/${revisionId}/restore`,{method:'POST'}),
}
export { API_BASE }
