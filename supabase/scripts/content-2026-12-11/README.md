# Project copy, 2026-12-11 (round 2)

`projects_content.py` holds the EN/PT copy written from each project's repo
(README, docs, package.json, git log) for: NaLUPA, Verisafe, Veltora,
Kandengue Atrevido, Grace Mind Academy, GraceUp, Portal dos Intérpretes,
Plan Bee and Dossier de Carreira. Soers only had an unsourced number removed.

`gen_projects_ops.py projects_content.py ops.json` turns it into update/insert
operations (projects + project_sections, `_pt` columns included). They were
applied once from the signed-in admin session; this folder is the record of
what was written, not something the app runs.
