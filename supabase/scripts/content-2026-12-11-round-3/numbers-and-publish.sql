-- Round 3 (2026-12-11): Rafael confirmed the figures removed in round 2.
-- Applied once to production; kept here as the record of what changed.
-- Not restored (still unconfirmed): NaLUPA "46 tables", "six layers", n8n/OpenAI; Verisafe "3 s".

-- NaLUPA: Context section
update project_sections s set
 description = jsonb_set(s.description,'{text}', to_jsonb(replace(s.description->>'text','Most people in Angola find out it was fraud after the money is gone.','SIC handles around 2,000 cybercrime cases a year, and Angolans lose more than a billion kwanzas to fraud every year. Most people find out it was fraud after the money is gone.'))),
 description_pt = jsonb_set(s.description_pt,'{text}', to_jsonb(replace(s.description_pt->>'text','Em Angola, a maior parte das pessoas só percebe que era fraude depois de o dinheiro desaparecer.','O SIC trata cerca de 2.000 casos de cibercrime por ano e em Angola perdem-se mais de mil milhões de Kz em fraudes todos os anos. A maior parte das pessoas só percebe que era fraude depois de o dinheiro desaparecer.')))
from projects p where p.id=s.project_id and p.slug='nalupa' and s.title='Context';

-- Verisafe: under 200 ms (body, short descriptions, challenge and solution items)
update projects set
 description = jsonb_set(description,'{text}', to_jsonb(replace(description->>'text','to everyone monitoring, in parallel.','to everyone monitoring, in parallel, in under 200 ms.'))),
 short_description = replace(short_description,'and fast alert delivery to trusted contacts.','and alerts that reach trusted contacts in under 200 ms.'),
 short_description_pt = replace(short_description_pt,'e alertas rápidos para os contactos de confiança.','e alertas que chegam aos contactos de confiança em menos de 200 ms.')
where slug='verisafe';
update project_sections s set
 items = (select jsonb_agg(replace(v,'Emergency alerts need to reach several people at once, as fast as possible.','Emergency alerts need to reach several people at once, in under 200 ms.')) from jsonb_array_elements_text(s.items) v),
 items_pt = (select jsonb_agg(replace(v,'ao mesmo tempo e o mais depressa possível.','ao mesmo tempo, em menos de 200 ms.')) from jsonb_array_elements_text(s.items_pt) v)
from projects p where p.id=s.project_id and p.slug='verisafe' and s.type='CHALLENGES';
update project_sections s set
 items = (select jsonb_agg(replace(v,'Both chosen specifically for latency.','Both chosen specifically for latency: alerts reach every contact in under 200 ms.')) from jsonb_array_elements_text(s.items) v),
 items_pt = (select jsonb_agg(replace(v,'Ambos escolhidos pela latência.','Ambos escolhidos pela latência: os alertas chegam a todos os contactos em menos de 200 ms.')) from jsonb_array_elements_text(s.items_pt) v)
from projects p where p.id=s.project_id and p.slug='verisafe' and s.type='SOLUTIONS';

-- Soers: 312 projects, 1,890+ clients (EN + PT)
update projects set
 short_description='Website for Soers Obi Corporation, a healthcare procurement company in Luanda with 312 completed projects and more than 1,890 clients. The site needed to carry that weight.',
 short_description_pt='Site da Soers Obi Corporation, uma empresa de fornecimento hospitalar em Luanda com 312 projetos concluídos e mais de 1.890 clientes. O site tinha de estar à altura disso.'
where slug='soers-corporation';

-- Dossier de Carreira goes live; Portal dos Intérpretes stays published.
update projects set is_published=true where slug='dossier-de-carreira';
