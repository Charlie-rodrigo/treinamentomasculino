CREATE OR REPLACE FUNCTION public.set_member_access(_user_id uuid, _status text, _trainings text[]) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_active_admin() THEN RAISE EXCEPTION 'Acesso reservado ao proprietário.'; END IF;
  IF _status NOT IN ('pending','active','suspended','blocked','rejected') THEN RAISE EXCEPTION 'Estado inválido.'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=_user_id) THEN RAISE EXCEPTION 'Membro não encontrado.'; END IF;
  IF _user_id = auth.uid() AND _status <> 'active' THEN RAISE EXCEPTION 'A conta do proprietário deve permanecer activa.'; END IF;
  IF EXISTS(SELECT 1 FROM unnest(_trainings) t WHERE NOT EXISTS(SELECT 1 FROM public.trainings WHERE id=t)) THEN RAISE EXCEPTION 'Produto inválido.'; END IF;
  UPDATE public.profiles SET status=_status WHERE id=_user_id;
  DELETE FROM public.enrollments WHERE user_id=_user_id;
  INSERT INTO public.enrollments(user_id,training_id) SELECT _user_id,t FROM (SELECT DISTINCT unnest(_trainings) t) products;
END; $$;
REVOKE ALL ON FUNCTION public.set_member_access(uuid,text,text[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_member_access(uuid,text,text[]) TO authenticated;
COMMENT ON FUNCTION public.set_member_access(uuid,text,text[]) IS 'Atomic owner-only access changes; no member may self-authorize.';