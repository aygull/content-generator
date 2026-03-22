
CREATE TABLE public.projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'Untitled',
  status TEXT NOT NULL DEFAULT 'draft',
  image_url TEXT,
  audio_url TEXT,
  result_video_url TEXT,
  result_raw JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Allow public read/write for now (no auth)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON public.projects FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public insert" ON public.projects FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow public update" ON public.projects FOR UPDATE TO anon USING (true) WITH CHECK (true);
