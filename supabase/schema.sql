-- Enable pgvector extension for similarity search (for later RAG)
create extension if not exists vector;

-- PATIENTS TABLE
create table patients (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  full_name text not null,
  date_of_birth date,
  gender text,
  medical_history text, -- JSON or text summary
  user_id uuid references auth.users(id) -- link to the doctor who owns this patient
);

-- ENCOUNTERS TABLE
create table encounters (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  patient_id uuid references patients(id) on delete cascade not null,
  doctor_id uuid references auth.users(id) not null,
  enc_date timestamp with time zone default timezone('utc'::text, now()),
  status text default 'draft', -- draft, review, completed
  audio_url text, -- path in storage bucket
  transcript text,
  soap_note jsonb, -- { subjective, objective, assessment, plan }
  final_note_text text -- flattened text for EHR
);

-- ENCOUNTER IMAGES TABLE
create table encounter_images (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  encounter_id uuid references encounters(id) on delete cascade not null,
  image_url text not null, -- path in storage bucket
  body_site text,
  analysis_json jsonb -- { lesion_type, morphology, abcde, differential_diagnosis }
);

-- MEDICAL CODES TABLE (Suggested or Finalized)
create table medical_codes (
  id uuid primary key default gen_random_uuid(),
  encounter_id uuid references encounters(id) on delete cascade not null,
  code_type text not null, -- ICD-10, CPT
  code_value text not null,
  description text,
  confidence_score float,
  status text default 'suggested' -- suggested, accepted, rejected
);

-- ROW LEVEL SECURITY (RLS) POLICIES
alter table patients enable row level security;
alter table encounters enable row level security;
alter table encounter_images enable row level security;
alter table medical_codes enable row level security;

-- Simple policy: Doctors can only see their own data
create policy "Doctors can view own patients" on patients
  for select using (auth.uid() = user_id);

create policy "Doctors can insert own patients" on patients
  for insert with check (auth.uid() = user_id);

create policy "Doctors can update own patients" on patients
  for update using (auth.uid() = user_id);

-- Encounters policies
create policy "Doctors can view own encounters" on encounters
  for all using (auth.uid() = doctor_id);

-- Images policies linked via encounter
create policy "Doctors can view own encounter images" on encounter_images
  for all using (
    exists (
      select 1 from encounters
      where encounters.id = encounter_images.encounter_id
      and encounters.doctor_id = auth.uid()
    )
  );

-- Codes policies linked via encounter
create policy "Doctors can view own medical codes" on medical_codes
  for all using (
    exists (
      select 1 from encounters
      where encounters.id = medical_codes.encounter_id
      and encounters.doctor_id = auth.uid()
    )
  );

-- STORAGE BUCKETS (Script to run in SQL Editor)
-- insert into storage.buckets (id, name) values ('audio', 'audio');
-- insert into storage.buckets (id, name) values ('images', 'images');
-- Policy for storage would be needed separately
