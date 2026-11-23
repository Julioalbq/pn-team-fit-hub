ALTER TABLE public.team_messages ADD COLUMN context jsonb;

CREATE TABLE public.channel_reads (
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK (channel IN ('personal','nutritionist','team')),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, channel, user_id)
);
GRANT SELECT, INSERT, UPDATE ON public.channel_reads TO authenticated;
GRANT ALL ON public.channel_reads TO service_role;
ALTER TABLE public.channel_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY reads_view ON public.channel_reads FOR SELECT TO authenticated USING (public.can_read_channel(student_id, channel));
CREATE POLICY reads_mark ON public.channel_reads FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.can_read_channel(student_id, channel));
CREATE POLICY reads_update ON public.channel_reads FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid() AND public.can_read_channel(student_id, channel));

ALTER TABLE public.care_events ADD COLUMN seen_at timestamptz, ADD COLUMN seen_by uuid, ADD COLUMN resolved_at timestamptz;

CREATE OR REPLACE FUNCTION public.stamp_care_event()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.seen_at := NULL; NEW.seen_by := NULL; NEW.resolved_at := NULL;
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status AND OLD.status = 'pending' THEN
    NEW.resolved_at := now();
    NEW.seen_at := coalesce(OLD.seen_at, now());
    NEW.seen_by := coalesce(OLD.seen_by, auth.uid());
    IF NEW.kind = 'pain' AND NEW.response IS NOT NULL AND position('procure atendimento médico' in lower(NEW.response)) = 0 THEN
      NEW.response := NEW.response || E'\n\n' || 'Se a dor persistir ou piorar, procure atendimento médico. Esta orientação não substitui uma avaliação médica.';
    END IF;
  ELSE
    NEW.resolved_at := OLD.resolved_at;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER care_event_stamp BEFORE INSERT OR UPDATE ON public.care_events FOR EACH ROW EXECUTE FUNCTION public.stamp_care_event();

CREATE OR REPLACE FUNCTION public.mark_event_seen(_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.care_events SET seen_at = now(), seen_by = auth.uid()
  WHERE id = _id AND seen_at IS NULL AND status = 'pending'
    AND ((kind = 'pain' AND public.cares_for(student_id, 'personal')) OR (kind = 'meal' AND public.cares_for(student_id, 'nutritionist')));
$$;
REVOKE EXECUTE ON FUNCTION public.mark_event_seen(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_event_seen(uuid) TO authenticated;

CREATE TABLE public.meal_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  day date NOT NULL,
  meal text NOT NULL CHECK (char_length(meal) BETWEEN 1 AND 120),
  status text NOT NULL DEFAULT 'partial' CHECK (status IN ('eaten','partial','skipped','pending')),
  reason text CHECK (reason IS NULL OR char_length(reason) <= 500),
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, day, meal),
  CHECK (status <> 'skipped' OR char_length(btrim(coalesce(reason, ''))) > 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meal_logs TO authenticated;
GRANT ALL ON public.meal_logs TO service_role;
ALTER TABLE public.meal_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY meal_logs_read ON public.meal_logs FOR SELECT TO authenticated USING (public.in_team(student_id));
CREATE POLICY meal_logs_insert ON public.meal_logs FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid() AND public.has_role(auth.uid(), 'student'));
CREATE POLICY meal_logs_update ON public.meal_logs FOR UPDATE TO authenticated USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid() AND public.has_role(auth.uid(), 'student'));
CREATE POLICY meal_logs_delete ON public.meal_logs FOR DELETE TO authenticated USING (student_id = auth.uid());

CREATE TABLE public.student_health (
  student_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  injuries text NOT NULL DEFAULT '' CHECK (char_length(injuries) <= 2000),
  restrictions text NOT NULL DEFAULT '' CHECK (char_length(restrictions) <= 2000),
  routine text NOT NULL DEFAULT '' CHECK (char_length(routine) <= 2000),
  goals jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.student_health TO authenticated;
GRANT ALL ON public.student_health TO service_role;
ALTER TABLE public.student_health ENABLE ROW LEVEL SECURITY;
CREATE POLICY health_read ON public.student_health FOR SELECT TO authenticated USING (public.in_team(student_id));
CREATE POLICY health_insert ON public.student_health FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid() AND public.has_role(auth.uid(), 'student'));
CREATE POLICY health_update ON public.student_health FOR UPDATE TO authenticated USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid() AND public.has_role(auth.uid(), 'student'));

CREATE TABLE public.body_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  logged_on date NOT NULL DEFAULT current_date,
  weight_kg numeric CHECK (weight_kg IS NULL OR weight_kg BETWEEN 25 AND 350),
  waist_cm numeric CHECK (waist_cm IS NULL OR waist_cm BETWEEN 30 AND 250),
  hip_cm numeric CHECK (hip_cm IS NULL OR hip_cm BETWEEN 30 AND 250),
  chest_cm numeric CHECK (chest_cm IS NULL OR chest_cm BETWEEN 30 AND 250),
  arm_cm numeric CHECK (arm_cm IS NULL OR arm_cm BETWEEN 10 AND 100),
  thigh_cm numeric CHECK (thigh_cm IS NULL OR thigh_cm BETWEEN 20 AND 150),
  photo_path text,
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.body_logs TO authenticated;
GRANT ALL ON public.body_logs TO service_role;
ALTER TABLE public.body_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY body_logs_read ON public.body_logs FOR SELECT TO authenticated USING (public.in_team(student_id));
CREATE POLICY body_logs_insert ON public.body_logs FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid() AND public.has_role(auth.uid(), 'student'));
CREATE POLICY body_logs_update ON public.body_logs FOR UPDATE TO authenticated USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());
CREATE POLICY body_logs_delete ON public.body_logs FOR DELETE TO authenticated USING (student_id = auth.uid());

CREATE TABLE public.privacy_consents (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  version text NOT NULL CHECK (char_length(version) BETWEEN 1 AND 40),
  accepted_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.privacy_consents TO authenticated;
GRANT ALL ON public.privacy_consents TO service_role;
ALTER TABLE public.privacy_consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY consent_read ON public.privacy_consents FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY consent_insert ON public.privacy_consents FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY consent_update ON public.privacy_consents FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());