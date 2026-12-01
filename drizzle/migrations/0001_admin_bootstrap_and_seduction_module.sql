CREATE OR REPLACE FUNCTION public.create_member_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE is_owner boolean := lower(coalesce(NEW.email,'')) = 'tradersemlimites777@gmail.com';
BEGIN
  INSERT INTO public.profiles(id,name,email,whatsapp,status) VALUES(NEW.id,coalesce(NEW.raw_user_meta_data->>'name',''),coalesce(NEW.email,''),coalesce(NEW.raw_user_meta_data->>'whatsapp',''), CASE WHEN is_owner THEN 'active' ELSE 'blocked' END);
  INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id, CASE WHEN is_owner THEN 'admin'::public.app_role ELSE 'student'::public.app_role END);
  RETURN NEW;
END; $$;
UPDATE public.profiles SET status='active' WHERE lower(email)='tradersemlimites777@gmail.com';
INSERT INTO public.user_roles(user_id,role) SELECT id,'admin' FROM public.profiles WHERE lower(email)='tradersemlimites777@gmail.com' ON CONFLICT DO NOTHING;
INSERT INTO public.modules(id,training_id,title,position) VALUES ('00000000-0000-4000-8000-000000000003','seducao','AULAS',1);