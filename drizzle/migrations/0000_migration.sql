-- Roles
create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users can read their own roles"
on public.user_roles for select to authenticated
using (user_id = auth.uid());

-- The very first account created becomes the showroom admin.
create or replace function public.assign_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created_assign_admin
after insert on auth.users
for each row execute function public.assign_first_admin();

-- Cars
create table public.cars (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  make text not null,
  model text not null,
  variant text not null default '',
  year int not null,
  price int not null check (price >= 0),
  km int not null default 0 check (km >= 0),
  fuel text not null check (fuel in ('Petrol','Diesel','CNG','Electric')),
  transmission text not null check (transmission in ('Manual','Automatic')),
  body text not null check (body in ('Hatchback','Sedan','SUV','MPV')),
  owners int not null default 1 check (owners >= 1),
  color text not null default '',
  registration text not null default '',
  insurance text not null default '',
  image_url text not null default '',
  highlights text[] not null default '{}',
  featured boolean not null default false,
  status text not null default 'available' check (status in ('available','booked','sold')),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.cars to anon;
grant select, insert, update, delete on public.cars to authenticated;
grant all on public.cars to service_role;
alter table public.cars enable row level security;

create policy "Anyone can view published cars"
on public.cars for select to anon, authenticated
using (is_published = true);

create policy "Admins can view all cars"
on public.cars for select to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can add cars"
on public.cars for insert to authenticated
with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can update cars"
on public.cars for update to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete cars"
on public.cars for delete to authenticated
using (public.has_role(auth.uid(), 'admin'));

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger cars_touch_updated_at
before update on public.cars
for each row execute function public.touch_updated_at();

-- Customer enquiries
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('test_drive','car_enquiry','sell_car','loan','contact')),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 6 and 20),
  message text not null default '' check (char_length(message) <= 2000),
  car_id uuid references public.cars(id) on delete set null,
  car_label text not null default '' check (char_length(car_label) <= 200),
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);
grant insert on public.enquiries to anon;
grant select, insert, update, delete on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
alter table public.enquiries enable row level security;

create policy "Anyone can send an enquiry"
on public.enquiries for insert to anon, authenticated
with check (status = 'new');

create policy "Admins can view enquiries"
on public.enquiries for select to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can update enquiries"
on public.enquiries for update to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete enquiries"
on public.enquiries for delete to authenticated
using (public.has_role(auth.uid(), 'admin'));

-- Sample stock
insert into public.cars (slug, make, model, variant, year, price, km, fuel, transmission, body, owners, color, registration, insurance, image_url, featured, highlights) values
('maruti-swift-vxi-2019','Maruti Suzuki','Swift','VXI',2019,525000,42000,'Petrol','Manual','Hatchback',1,'Solid Fire Red','JH-01','Comprehensive till Aug 2027','/cars/swift.jpg',true,array['Single owner','Full service history at authorised workshop','New tyres fitted','Touchscreen music system']),
('hyundai-creta-sx-2020','Hyundai','Creta','SX 1.5 Diesel',2020,1240000,58000,'Diesel','Manual','SUV',1,'Polar White','JH-01','Comprehensive till Jan 2027','/cars/creta.jpg',true,array['Sunroof','Rear camera with sensors','Alloy wheels','Company-maintained']),
('mahindra-scorpio-s11-2021','Mahindra','Scorpio','S11 7-Seater',2021,1475000,47000,'Diesel','Manual','SUV',1,'Napoli Black','JH-02','Zero-dep till Mar 2027','/cars/scorpio.jpg',true,array['Top model','7 seats','Cruise control','Accident free']),
('tata-nexon-xzplus-2021','Tata','Nexon','XZ+ Petrol',2021,860000,31000,'Petrol','Manual','SUV',1,'Foliage Blue','JH-01','Comprehensive till Oct 2027','/cars/nexon.jpg',false,array['5-star safety rating','Harman audio','Connected car features','Low running']),
('honda-city-v-cvt-2018','Honda','City','V CVT',2018,895000,54000,'Petrol','Automatic','Sedan',2,'Lunar Silver','JH-01','Comprehensive till Jun 2027','/cars/city.jpg',true,array['Smooth CVT automatic','Push-button start','Spacious boot','Honda service records']),
('toyota-innova-crysta-vx-2019','Toyota','Innova Crysta','2.4 VX 7-Seater',2019,1750000,89000,'Diesel','Manual','MPV',1,'Grey Metallic','JH-05','Comprehensive till Feb 2027','/cars/innova.jpg',false,array['Captain seats','Family use only','Toyota service history','Excellent for highway trips']),
('kia-seltos-htx-ivt-2021','Kia','Seltos','HTX IVT',2021,1320000,36000,'Petrol','Automatic','SUV',1,'Intense Orange','JH-01','Zero-dep till Sep 2027','/cars/seltos.jpg',false,array['Automatic gearbox','LED headlamps','Wireless charging','Under extended warranty']),
('maruti-baleno-zeta-2023','Maruti Suzuki','Baleno','Zeta',2023,745000,14000,'Petrol','Manual','Hatchback',1,'Nexa Blue','JH-01','Comprehensive till Dec 2027','/cars/baleno.jpg',false,array['Almost new','Under company warranty','Rear AC vents','360° camera']);