import { useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { FileUp, LoaderCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { interpretPlanPdf } from './pdf-plan.functions';
import { extractPdfText, localWeekFromText, mergeImportedWeek, PDF_MAX_PAGES, type PdfApplyMode } from './pdf-plan';
import { WEEK_DAYS, type PlanKind, type WeekPlan } from './week';
import { usePN } from './store';

interface Props {
 kind: PlanKind;
 currentWeek: WeekPlan;
 disabled?: boolean;
 onApply: (week: WeekPlan) => void;
}

export function PdfPlanImport({ kind, currentWeek, disabled = false, onApply }: Props) {
 const p = usePN();
 const interpret = useServerFn(interpretPlanPdf);
 const input = useRef<HTMLInputElement>(null);
 const [busy, setBusy] = useState(false);
 const [stage, setStage] = useState('');
 const [fileName, setFileName] = useState('');
 const [imported, setImported] = useState<WeekPlan | null>(null);
 const [mode, setMode] = useState<PdfApplyMode>('replace');

 const readFile = async (file: File) => {
  setBusy(true);
  setFileName(file.name);
  try {
   setStage('Lendo PDF…');
   const text = await extractPdfText(file, (page, total) => setStage(`Lendo página ${page} de ${total}…`));
   setStage('Organizando a semana…');
   const result = p.demo ? { week: localWeekFromText(text, kind) } : await interpret({ data: { kind, text } });
   setImported(result.week);
   setMode('replace');
  } catch (error) {
   toast.error(error instanceof Error ? error.message : 'Não foi possível ler o PDF.');
  } finally {
   setBusy(false);
   setStage('');
  }
 };

 const apply = () => {
  if (!imported) return;
  onApply(mergeImportedWeek(currentWeek, imported, mode));
  setImported(null);
  toast.success('PDF aplicado à semana. Revise e clique em “Salvar semana”.');
 };

 return <>
  <input
   ref={input}
   type="file"
   accept="application/pdf,.pdf"
   className="hidden"
   onChange={event => {
    const file = event.target.files?.[0];
    if (file) void readFile(file);
    event.target.value = '';
   }}
  />
  <Button type="button" variant="outline" disabled={disabled || busy} onClick={() => input.current?.click()}>
   {busy ? <LoaderCircle className="animate-spin"/> : <FileUp/>}
   {busy ? stage : 'Importar PDF'}
  </Button>
  <Dialog open={!!imported} onOpenChange={open => { if (!open) setImported(null); }}>
   <DialogContent className="max-w-3xl max-h-[88dvh] overflow-y-auto rounded-3xl">
    <DialogTitle className="flex items-center gap-2"><Sparkles className="text-violet-bright"/>Revisar {kind === 'workout' ? 'treino' : 'dieta'} do PDF</DialogTitle>
    <DialogDescription>{fileName} · Confira o conteúdo antes de aplicar. Nada foi salvo ainda.</DialogDescription>
    <div className="grid md:grid-cols-2 gap-3">
     {imported && WEEK_DAYS.map(({ key, label }) => {
      const day = imported[key];
      return <article key={key} className="border rounded-2xl p-4 min-w-0">
       <h3 className="font-bold text-sm">{label}</h3>
       <p className="text-xs text-violet-bright mt-1">{day.rest ? 'Descanso' : day.title || 'Sem título'}</p>
       {day.text ? <pre className="whitespace-pre-wrap font-sans text-xs text-muted-foreground mt-3 max-h-44 overflow-y-auto">{day.text}</pre> : <p className="text-xs text-muted-foreground mt-3">Dia sem conteúdo no PDF.</p>}
      </article>;
     })}
    </div>
    <fieldset className="grid gap-3 border-t pt-4">
     <legend className="font-bold text-sm mb-2">Como aplicar à semana atual?</legend>
     <label className="!flex flex-row items-start gap-3 text-sm">
      <input type="radio" name="pdf-apply-mode" value="replace" checked={mode === 'replace'} onChange={() => setMode('replace')} className="accent-primary mt-1"/>
      <span><strong>Substituir a semana</strong><span className="block text-xs text-muted-foreground mt-1">Usa os sete dias lidos no PDF, inclusive os dias vazios.</span></span>
     </label>
     <label className="!flex flex-row items-start gap-3 text-sm">
      <input type="radio" name="pdf-apply-mode" value="empty" checked={mode === 'empty'} onChange={() => setMode('empty')} className="accent-primary mt-1"/>
      <span><strong>Preencher apenas os dias vazios</strong><span className="block text-xs text-muted-foreground mt-1">Mantém todos os dias que já estão preenchidos.</span></span>
     </label>
    </fieldset>
    <div className="flex flex-wrap justify-end gap-2 sticky bottom-0 bg-background pt-3 border-t">
     <Button type="button" variant="ghost" onClick={() => setImported(null)}>Cancelar</Button>
     <Button type="button" onClick={apply}>Aplicar à semana</Button>
    </div>
    <p className="text-[11px] text-muted-foreground">PDFs com texto selecionável, até 10 MB e {PDF_MAX_PAGES} páginas. Depois de aplicar, você ainda pode editar cada dia antes de salvar.</p>
   </DialogContent>
  </Dialog>
 </>;
}
