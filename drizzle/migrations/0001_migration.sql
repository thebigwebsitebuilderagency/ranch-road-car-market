-- Car photos are shown on the public website, so anyone may read them; only admins manage them.
create policy "Anyone can view car photos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'car-photos');

create policy "Admins can upload car photos"
on storage.objects for insert to authenticated
with check (bucket_id = 'car-photos' and public.has_role(auth.uid(), 'admin'));

create policy "Admins can update car photos"
on storage.objects for update to authenticated
using (bucket_id = 'car-photos' and public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete car photos"
on storage.objects for delete to authenticated
using (bucket_id = 'car-photos' and public.has_role(auth.uid(), 'admin'));