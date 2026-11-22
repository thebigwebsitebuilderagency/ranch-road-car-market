ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS follow_up_at timestamptz;
ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'website';
UPDATE public.enquiries SET status = 'lost' WHERE status = 'closed';
CREATE INDEX IF NOT EXISTS enquiries_status_idx ON public.enquiries (status);

DROP POLICY IF EXISTS "Anyone can send an enquiry" ON public.enquiries;
CREATE POLICY "Anyone can send an enquiry" ON public.enquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'new' AND source = 'website' AND follow_up_at IS NULL);
CREATE POLICY "Admins can add leads" ON public.enquiries
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.lead_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  body text NOT NULL,
  author_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lead_notes TO authenticated;
GRANT ALL ON public.lead_notes TO service_role;
ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;
CREATE INDEX lead_notes_enquiry_idx ON public.lead_notes (enquiry_id, created_at DESC);
CREATE POLICY "Admins can read lead notes" ON public.lead_notes FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can add lead notes" ON public.lead_notes FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can edit lead notes" ON public.lead_notes FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete lead notes" ON public.lead_notes FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));