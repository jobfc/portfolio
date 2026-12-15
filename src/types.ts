export const SECTIONS = ['profile','expertise','education','experience','leadership','projects','skills','research','certifications','achievements','social'] as const
export type Section = typeof SECTIONS[number]
export type EntryState = 'DRAFT' | 'PUBLISHED'
export interface ContentEntry { id:string; section:Section; title:string; slug:string; data:Record<string, unknown>; visible:boolean; sortOrder:number; state:EntryState; deletedAt?:string|null; createdAt?:string; updatedAt?:string }
export interface Revision { id:string; contentId:string; title:string; slug:string; data:Record<string,unknown>; visible:boolean; sortOrder:number; state:EntryState; createdAt:string }
export interface AdminUser { id:string; username:string }
