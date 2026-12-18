CREATE FUNCTION public.definir_annee_active(_annee_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF NOT (public.has_role((select auth.uid()), 'administrateur') OR public.has_role((select auth.uid()), 'scolarite')) THEN
    RAISE EXCEPTION 'Vous ne pouvez pas modifier l’année active.' USING ERRCODE = '42501';
  END IF;
  LOCK TABLE public.annees_academiques IN SHARE ROW EXCLUSIVE MODE;
  IF NOT EXISTS (SELECT 1 FROM public.annees_academiques WHERE id = _annee_id) THEN
    RAISE EXCEPTION 'Année académique introuvable.' USING ERRCODE = 'P0002';
  END IF;
  UPDATE public.annees_academiques SET active = false WHERE active AND id <> _annee_id;
  UPDATE public.annees_academiques SET active = true WHERE id = _annee_id;
END;
$$;
REVOKE ALL ON FUNCTION public.definir_annee_active(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.definir_annee_active(uuid) TO authenticated;