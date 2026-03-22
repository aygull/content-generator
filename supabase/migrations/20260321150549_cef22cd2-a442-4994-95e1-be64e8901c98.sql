
-- Create a public bucket for project assets (audio + images)
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-assets', 'project-assets', true);

-- Allow anyone to upload files (we're not using auth yet)
CREATE POLICY "Anyone can upload project assets"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'project-assets');

-- Allow anyone to read project assets (public bucket)
CREATE POLICY "Anyone can read project assets"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'project-assets');
