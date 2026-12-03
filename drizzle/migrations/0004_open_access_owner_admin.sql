CREATE OR REPLACE FUNCTION public.is_active_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT auth.uid() = 'b44db9c7-b7d7-4612-a9fc-2f22bb812614'::uuid AND public.has_role(auth.uid(),'admin') AND EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND status='active');
$$;
CREATE OR REPLACE FUNCTION public.can_access_training(_training_id text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT public.is_active_admin() OR EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND status='active');
$$;
ALTER TABLE public.profiles ALTER COLUMN status SET DEFAULT 'active';
CREATE OR REPLACE FUNCTION public.create_member_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  INSERT INTO public.profiles(id,name,email,whatsapp,status) VALUES(NEW.id,coalesce(NEW.raw_user_meta_data->>'name',''),coalesce(NEW.email,''),coalesce(NEW.raw_user_meta_data->>'whatsapp',''),'active');
  INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'student');
  RETURN NEW;
END; $$;
UPDATE public.profiles SET status='active' WHERE status='pending';
INSERT INTO public.user_roles(user_id,role) SELECT 'b44db9c7-b7d7-4612-a9fc-2f22bb812614','admin' WHERE NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id='b44db9c7-b7d7-4612-a9fc-2f22bb812614' AND role='admin');