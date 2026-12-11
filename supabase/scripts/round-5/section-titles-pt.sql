-- Round 5: every project section heading has both parts in PT.
update project_sections set title_pt = case title
  when 'Architecture' then 'Arquitetura'
  when 'Beyond the Brief' then 'Além do pedido'
  when 'Challenges' then 'Desafios'
  when 'Context' then 'Contexto'
  when 'Features' then 'Funcionalidades'
  when 'Overview' then 'Visão geral'
  when 'Solutions' then 'Soluções'
  else title_pt end
where coalesce(title_pt, '') = '';

update project_sections set subtitle_pt = case subtitle
  when 'how it is built:' then 'como está construído:'
  when 'why it went further:' then 'porque foi mais longe:'
  when 'what we tackled:' then 'o que enfrentámos:'
  when 'the design challenge:' then 'o desafio de design:'
  when 'the design constraint:' then 'a restrição de design:'
  when 'the environment it runs in:' then 'o ambiente onde corre:'
  when 'the problem it solves:' then 'o problema que resolve:'
  when 'what makes it different:' then 'o que o torna diferente:'
  when 'why it matters:' then 'porque importa:'
  when 'what it delivers:' then 'o que entrega:'
  when 'the project:' then 'o projeto:'
  when 'how we solved it:' then 'como resolvemos:'
  else subtitle_pt end
where subtitle is not null and coalesce(subtitle_pt, '') = '';

update projects set highlight_pt = 'Plataforma de compras para a saúde em Angola' where title = 'Soers Corporation' and highlight_pt is null;
