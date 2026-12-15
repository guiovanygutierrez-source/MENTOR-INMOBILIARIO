// Keep training progress account-scoped and local. Stored values are scenario IDs only.
export const VISIT_IDS = ['area', 'luz', 'piso'];
export const DOCUMENT_IDS = ['identidad', 'metraje', 'parqueadero'];
export function olivoKey(kind){
  const user = window.MentorAuth?.user?.id;
  const base = kind === 'visit' ? 'mentor-visita-olivo-v1:' : 'mentor-documentos-olivo-v1:';
  return base + (typeof user === 'string' && user ? user : 'local');
}
export function readOlivoProgress(key,allowed){
  try {
    const values=JSON.parse(localStorage.getItem(key)||'[]');
    return Array.isArray(values)?allowed.filter(id=>values.includes(id)):[];
  } catch { return []; }
}
