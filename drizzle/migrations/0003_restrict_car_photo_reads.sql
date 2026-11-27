DROP POLICY IF EXISTS "Anyone can view car photos" ON storage.objects;
CREATE POLICY "Admins can view car photos" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'car-photos' AND public.has_role(auth.uid(), 'admin'::public.app_role));