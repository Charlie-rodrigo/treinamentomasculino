CREATE OR REPLACE FUNCTION public.create_member_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles(id,name,email,whatsapp,status) VALUES(NEW.id,coalesce(NEW.raw_user_meta_data->>'name',''),coalesce(NEW.email,''),coalesce(NEW.raw_user_meta_data->>'whatsapp',''),'pending');
  INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'student');
  RETURN NEW;
END; $$;
CREATE OR REPLACE FUNCTION public.is_active_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT auth.uid() = 'adbd8ddc-df6b-42c6-9ca1-88d2f36be994'::uuid AND public.has_role(auth.uid(),'admin') AND EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND status='active');
$$;
ALTER TABLE public.profiles DROP CONSTRAINT profiles_status_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_status_check CHECK (status IN ('pending','active','suspended','blocked','rejected'));
ALTER TABLE public.profiles ALTER COLUMN status SET DEFAULT 'pending';
ALTER TABLE public.trainings ADD COLUMN category text NOT NULL DEFAULT 'course';
UPDATE public.trainings SET category='training' WHERE id='desenvolvimento';
ALTER TABLE public.modules ADD COLUMN drive_folder_id text;
CREATE UNIQUE INDEX modules_drive_folder_unique ON public.modules(drive_folder_id) WHERE drive_folder_id IS NOT NULL;
COMMENT ON COLUMN public.modules.drive_folder_id IS 'Original Drive folder; imports are additive and must not overwrite existing content.';