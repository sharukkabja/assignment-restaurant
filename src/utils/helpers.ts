export function addMinutes(date: Date, minutes: number){ return new Date(date.getTime() + minutes*60000); }
export function safeParse<T>(s: string){ try{ return JSON.parse(s) as T; }catch{ return null; } }
