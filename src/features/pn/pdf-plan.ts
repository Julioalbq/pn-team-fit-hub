import { WEEK_DAYS, emptyWeek, isDayFilled, type DayKey, type PlanKind, type WeekPlan } from './week';

export const PDF_MAX_BYTES = 10 * 1024 * 1024;
export const PDF_MAX_PAGES = 30;
export const PDF_MAX_TEXT_CHARS = 60_000;
export type PdfApplyMode = 'replace' | 'empty';

/** Extract selectable text in the browser; the PDF itself is never uploaded or stored. */
export async function extractPdfText(file: File, onProgress?: (page: number, total: number) => void): Promise<string> {
 if ((!file.type || file.type !== 'application/pdf') && !file.name.toLowerCase().endsWith('.pdf')) throw new Error('Escolha um arquivo PDF.');
 if (!file.size) throw new Error('Este PDF está vazio.');
 if (file.size > PDF_MAX_BYTES) throw new Error('O PDF deve ter no máximo 10 MB.');
 const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
 const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
 GlobalWorkerOptions.workerSrc = worker.default;
 const loadingTask = getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
 const pdf = await loadingTask.promise;
 try {
  if (pdf.numPages > PDF_MAX_PAGES) throw new Error(`O PDF deve ter no máximo ${PDF_MAX_PAGES} páginas.`);
  const pages: string[] = [];
  for (let number = 1; number <= pdf.numPages; number++) {
   onProgress?.(number, pdf.numPages);
   const page = await pdf.getPage(number);
   const content = await page.getTextContent();
   let text = '';
   for (const item of content.items) {
    if ('str' in item) {
     text += item.str;
     if (item.hasEOL) text += '\n';
     else text += ' ';
    }
   }
   pages.push(text.trim());
  }
  const text = pages.join('\n\n').replace(/[\t\u00a0]+/g, ' ').replace(/ +\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length < 20) throw new Error('Não encontrei texto selecionável. Exporte o PDF com texto, em vez de uma digitalização.');
  if (text.length > PDF_MAX_TEXT_CHARS) throw new Error('O texto do PDF é muito extenso. Envie apenas a semana que deseja importar.');
  return text;
 } finally {
  await loadingTask.destroy();
 }
}

const aliases: Record<DayKey, string> = {
 mon: 'segunda(?:-feira)?',
 tue: 'ter(?:ç|c)a(?:-feira)?',
 wed: 'quarta(?:-feira)?',
 thu: 'quinta(?:-feira)?',
 fri: 'sexta(?:-feira)?',
 sat: 's[áa]bado',
 sun: 'domingo',
};
const dayPattern = new RegExp(`(?:^|\\n)\\s*(${Object.values(aliases).join('|')})\\s*(?::|\\-|–|—)?\\s*`, 'gim');
function keyOfAlias(value: string): DayKey {
 const entry = Object.entries(aliases).find(([, pattern]) => new RegExp(`^${pattern}$`, 'i').test(value));
 return (entry?.[0] as DayKey | undefined) ?? 'mon';
}

/** Offline fallback used only by the signed-out, in-memory demonstration. */
export function localWeekFromText(text: string, kind: PlanKind): WeekPlan {
 const week = emptyWeek();
 const matches = Array.from(text.matchAll(dayPattern));
 const sections = matches.length ? matches.map((match, index) => ({
  day: keyOfAlias(match[1] ?? ''),
  body: text.slice((match.index ?? 0) + match[0].length, matches[index + 1]?.index ?? text.length).trim(),
 })) : [{ day: 'mon' as DayKey, body: text.trim() }];
 for (const section of sections) {
  const lines = section.body.split('\n').map(line => line.trim()).filter(Boolean);
  if (!lines.length) continue;
  const rest = lines.some(line => /\bdescanso\b/i.test(line));
  const first = lines[0] ?? '';
  const firstIsContent = kind === 'nutrition'
   ? /\d{1,2}[:h]\d{2}/i.test(first) || first.includes('·')
   : /\d+\s*[x×]\s*\d+/i.test(first) || first.includes('·') || /^descanso\b/i.test(first);
  const hasTitle = lines.length > 1 && !firstIsContent;
  const title = rest ? 'Descanso' : hasTitle ? first : kind === 'nutrition' ? 'Cardápio' : 'Treino';
  const content = lines.slice(hasTitle ? 1 : 0).join('\n');
  week[section.day] = { title, text: rest && /^descanso$/i.test(content) ? '' : content, rest };
 }
 return week;
}

export function mergeImportedWeek(current: WeekPlan, imported: WeekPlan, mode: PdfApplyMode): WeekPlan {
 return Object.fromEntries(WEEK_DAYS.map(({ key }) => [
  key,
  mode === 'replace' || !isDayFilled(current[key]) ? { ...imported[key] } : { ...current[key] },
 ])) as WeekPlan;
}
