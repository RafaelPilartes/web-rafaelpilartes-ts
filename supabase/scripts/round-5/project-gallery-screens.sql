-- Round 5: gallery = real screens (public/images/projects/screens), used by the
-- home folders (behind the cover) and the project detail carousel.
-- Apply only after the deploy that ships the files.
update projects p set images = to_jsonb(array['/images/projects/screens/' || s.key || '-1.webp', '/images/projects/screens/' || s.key || '-2.webp'])
from (values ('Kandengue Atrevido','kandengue'), ('Portal dos Intérpretes','portal'), ('Dossier de Carreira','dossier'),
             ('Academia Grace Mind','academia'), ('Na Lupa','nalupa'), ('GraceUp','graceup'), ('Soers Corporation','soers')) s(title, key)
where p.title = s.title;
