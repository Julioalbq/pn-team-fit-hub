CREATE TABLE public.student_metrics (
  student_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  birth_date date NOT NULL,
  height_cm numeric(5,1) NOT NULL CHECK (height_cm BETWEEN 100 AND 250),
  weight_kg numeric(5,1) NOT NULL CHECK (weight_kg BETWEEN 25 AND 350),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.student_metrics TO authenticated;
GRANT ALL ON public.student_metrics TO service_role;
ALTER TABLE public.student_metrics ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.validate_student_metrics()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.birth_date > (current_date - interval '10 years')::date OR NEW.birth_date < date '1900-01-01' THEN
    RAISE EXCEPTION 'Data de nascimento inválida';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER student_metrics_validate BEFORE INSERT OR UPDATE ON public.student_metrics
FOR EACH ROW EXECUTE FUNCTION public.validate_student_metrics();

CREATE POLICY metrics_read ON public.student_metrics FOR SELECT TO authenticated USING (public.in_team(student_id));
CREATE POLICY metrics_insert ON public.student_metrics FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid() AND public.has_role(auth.uid(), 'student'));
CREATE POLICY metrics_update ON public.student_metrics FOR UPDATE TO authenticated
  USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid() AND public.has_role(auth.uid(), 'student'));