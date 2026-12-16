CREATE TYPE public.diplome_type AS ENUM ('licence', 'master', 'doctorat', 'autre');

CREATE FUNCTION public.mettre_a_jour_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.annees_academiques (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  libelle text NOT NULL UNIQUE,
  date_debut date NOT NULL,
  date_fin date NOT NULL,
  active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT annees_academiques_dates_valides CHECK (date_fin > date_debut)
);
CREATE UNIQUE INDEX annees_academiques_une_seule_active_idx
  ON public.annees_academiques (active) WHERE active;
CREATE TRIGGER annees_academiques_updated_at
  BEFORE UPDATE ON public.annees_academiques
  FOR EACH ROW EXECUTE FUNCTION public.mettre_a_jour_updated_at();
GRANT SELECT, INSERT, UPDATE, DELETE ON public.annees_academiques TO authenticated;
GRANT ALL ON public.annees_academiques TO service_role;
ALTER TABLE public.annees_academiques ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateurs connectés peuvent lire les années académiques"
  ON public.annees_academiques FOR SELECT TO authenticated USING (true);
CREATE POLICY "Administrateur et scolarité peuvent créer les années académiques"
  ON public.annees_academiques FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent modifier les années académiques"
  ON public.annees_academiques FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent supprimer les années académiques"
  ON public.annees_academiques FOR DELETE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );

CREATE TABLE public.facultes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  nom text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER facultes_updated_at
  BEFORE UPDATE ON public.facultes
  FOR EACH ROW EXECUTE FUNCTION public.mettre_a_jour_updated_at();
GRANT SELECT, INSERT, UPDATE, DELETE ON public.facultes TO authenticated;
GRANT ALL ON public.facultes TO service_role;
ALTER TABLE public.facultes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateurs connectés peuvent lire les facultés"
  ON public.facultes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Administrateur et scolarité peuvent créer les facultés"
  ON public.facultes FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent modifier les facultés"
  ON public.facultes FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent supprimer les facultés"
  ON public.facultes FOR DELETE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );

CREATE TABLE public.departements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  nom text NOT NULL,
  faculte_id uuid NOT NULL REFERENCES public.facultes(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX departements_faculte_id_idx ON public.departements (faculte_id);
CREATE TRIGGER departements_updated_at
  BEFORE UPDATE ON public.departements
  FOR EACH ROW EXECUTE FUNCTION public.mettre_a_jour_updated_at();
GRANT SELECT, INSERT, UPDATE, DELETE ON public.departements TO authenticated;
GRANT ALL ON public.departements TO service_role;
ALTER TABLE public.departements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateurs connectés peuvent lire les départements"
  ON public.departements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Administrateur et scolarité peuvent créer les départements"
  ON public.departements FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent modifier les départements"
  ON public.departements FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent supprimer les départements"
  ON public.departements FOR DELETE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );

CREATE TABLE public.formations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  intitule text NOT NULL,
  diplome public.diplome_type NOT NULL,
  departement_id uuid NOT NULL REFERENCES public.departements(id) ON DELETE RESTRICT,
  duree_annees integer NOT NULL,
  description text,
  responsable_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX formations_departement_id_idx ON public.formations (departement_id);
CREATE INDEX formations_responsable_id_idx ON public.formations (responsable_id);
CREATE TRIGGER formations_updated_at
  BEFORE UPDATE ON public.formations
  FOR EACH ROW EXECUTE FUNCTION public.mettre_a_jour_updated_at();
GRANT SELECT, INSERT, UPDATE, DELETE ON public.formations TO authenticated;
GRANT ALL ON public.formations TO service_role;
ALTER TABLE public.formations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateurs connectés peuvent lire les formations"
  ON public.formations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Administrateur et scolarité peuvent créer les formations"
  ON public.formations FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent modifier les formations"
  ON public.formations FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent supprimer les formations"
  ON public.formations FOR DELETE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );

CREATE TABLE public.niveaux (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  libelle text NOT NULL,
  formation_id uuid NOT NULL REFERENCES public.formations(id) ON DELETE RESTRICT,
  ordre integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT niveaux_formation_code_unique UNIQUE (formation_id, code)
);
CREATE TRIGGER niveaux_updated_at
  BEFORE UPDATE ON public.niveaux
  FOR EACH ROW EXECUTE FUNCTION public.mettre_a_jour_updated_at();
GRANT SELECT, INSERT, UPDATE, DELETE ON public.niveaux TO authenticated;
GRANT ALL ON public.niveaux TO service_role;
ALTER TABLE public.niveaux ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateurs connectés peuvent lire les niveaux"
  ON public.niveaux FOR SELECT TO authenticated USING (true);
CREATE POLICY "Administrateur et scolarité peuvent créer les niveaux"
  ON public.niveaux FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent modifier les niveaux"
  ON public.niveaux FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent supprimer les niveaux"
  ON public.niveaux FOR DELETE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );

CREATE TABLE public.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text NOT NULL,
  niveau_id uuid NOT NULL REFERENCES public.niveaux(id) ON DELETE RESTRICT,
  annee_academique_id uuid NOT NULL REFERENCES public.annees_academiques(id) ON DELETE RESTRICT,
  capacite integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT classes_niveau_annee_nom_unique UNIQUE (niveau_id, annee_academique_id, nom)
);
CREATE INDEX classes_annee_academique_id_idx ON public.classes (annee_academique_id);
CREATE TRIGGER classes_updated_at
  BEFORE UPDATE ON public.classes
  FOR EACH ROW EXECUTE FUNCTION public.mettre_a_jour_updated_at();
GRANT SELECT, INSERT, UPDATE, DELETE ON public.classes TO authenticated;
GRANT ALL ON public.classes TO service_role;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateurs connectés peuvent lire les classes"
  ON public.classes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Administrateur et scolarité peuvent créer les classes"
  ON public.classes FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent modifier les classes"
  ON public.classes FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent supprimer les classes"
  ON public.classes FOR DELETE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );

CREATE TABLE public.matieres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_ue text NOT NULL UNIQUE,
  intitule text NOT NULL,
  credits integer NOT NULL,
  coefficient numeric NOT NULL,
  semestre integer NOT NULL,
  volume_horaire integer NOT NULL,
  niveau_id uuid NOT NULL REFERENCES public.niveaux(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT matieres_credits_positifs CHECK (credits > 0),
  CONSTRAINT matieres_coefficient_positif CHECK (coefficient > 0),
  CONSTRAINT matieres_semestre_valide CHECK (semestre IN (1, 2)),
  CONSTRAINT matieres_volume_horaire_positif CHECK (volume_horaire >= 0)
);
CREATE INDEX matieres_niveau_id_idx ON public.matieres (niveau_id);
CREATE TRIGGER matieres_updated_at
  BEFORE UPDATE ON public.matieres
  FOR EACH ROW EXECUTE FUNCTION public.mettre_a_jour_updated_at();
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matieres TO authenticated;
GRANT ALL ON public.matieres TO service_role;
ALTER TABLE public.matieres ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateurs connectés peuvent lire les matières"
  ON public.matieres FOR SELECT TO authenticated USING (true);
CREATE POLICY "Administrateur et scolarité peuvent créer les matières"
  ON public.matieres FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent modifier les matières"
  ON public.matieres FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );
CREATE POLICY "Administrateur et scolarité peuvent supprimer les matières"
  ON public.matieres FOR DELETE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'administrateur'))
    OR (SELECT public.has_role((SELECT auth.uid()), 'scolarite'))
  );

INSERT INTO public.annees_academiques (libelle, date_debut, date_fin, active)
VALUES ('2026-2027', '2026-09-01', '2027-08-31', true);

INSERT INTO public.facultes (code, nom, description)
VALUES
  ('SCIENCES', 'Faculté des Sciences', NULL),
  ('GESTION', 'Faculté de Gestion', NULL);

INSERT INTO public.departements (code, nom, faculte_id)
SELECT source.code, source.nom, facultes.id
FROM (VALUES
  ('INFORMATIQUE', 'Informatique', 'SCIENCES'),
  ('MATHEMATIQUES', 'Mathématiques', 'SCIENCES'),
  ('PHYSIQUE', 'Physique', 'SCIENCES'),
  ('MANAGEMENT', 'Management', 'GESTION'),
  ('FINANCE', 'Finance', 'GESTION')
) AS source(code, nom, faculte_code)
JOIN public.facultes ON facultes.code = source.faculte_code;

INSERT INTO public.formations (code, intitule, diplome, departement_id, duree_annees, description)
SELECT source.code, source.intitule, source.diplome::public.diplome_type, departements.id, source.duree_annees, NULL
FROM (VALUES
  ('LIC-INF', 'Licence Informatique', 'licence', 3),
  ('MAS-INF', 'Master Informatique', 'master', 2)
) AS source(code, intitule, diplome, duree_annees)
JOIN public.departements ON departements.code = 'INFORMATIQUE';

INSERT INTO public.niveaux (code, libelle, formation_id, ordre)
SELECT source.code, source.libelle, formations.id, source.ordre
FROM (VALUES
  ('LIC-INF', 'L1', 'Licence 1', 1),
  ('LIC-INF', 'L2', 'Licence 2', 2),
  ('LIC-INF', 'L3', 'Licence 3', 3),
  ('MAS-INF', 'M1', 'Master 1', 1),
  ('MAS-INF', 'M2', 'Master 2', 2)
) AS source(formation_code, code, libelle, ordre)
JOIN public.formations ON formations.code = source.formation_code;

INSERT INTO public.classes (nom, niveau_id, annee_academique_id, capacite)
SELECT source.nom, niveaux.id, annees_academiques.id, NULL
FROM (VALUES ('Classe A'), ('Classe B')) AS source(nom)
JOIN public.niveaux ON niveaux.code = 'L1'
JOIN public.formations ON formations.id = niveaux.formation_id AND formations.code = 'LIC-INF'
CROSS JOIN public.annees_academiques
WHERE annees_academiques.libelle = '2026-2027';

INSERT INTO public.matieres (code_ue, intitule, credits, coefficient, semestre, volume_horaire, niveau_id)
SELECT source.code_ue, source.intitule, source.credits, source.coefficient, 1, 0, niveaux.id
FROM (VALUES
  ('INF101', 'Algorithmique', 5, 2),
  ('INF102', 'Programmation', 6, 3),
  ('INF103', 'Base de données', 5, 2)
) AS source(code_ue, intitule, credits, coefficient)
JOIN public.niveaux ON niveaux.code = 'L1'
JOIN public.formations ON formations.id = niveaux.formation_id AND formations.code = 'LIC-INF';