# Project copy for round 2 (EN + PT). Read by gen-projects-sql.py.
T = {'Overview': 'Visão geral', 'Context': 'Contexto', 'Challenges': 'Desafios', 'Solutions': 'Soluções',
     'Features': 'Funcionalidades', 'Architecture': 'Arquitetura', 'Beyond the Brief': 'Além do pedido'}

P = {}

P['nalupa'] = dict(
  short_en="Angola had no shared place to report digital fraud or check a suspicious message before falling for it. NaLUPA analyses messages, links, phone numbers and profiles, takes reports with evidence and turns them into cases that can go to the authorities.",
  short_pt="Em Angola não havia um sítio comum para denunciar fraudes digitais nem para verificar uma mensagem suspeita antes de cair nela. A NaLUPA analisa mensagens, links, números e perfis, recebe denúncias com provas e transforma-as em casos que podem seguir para as autoridades.",
  highlight_pt="Plataforma contra fraudes digitais em Angola",
  body_en="NaLUPA is collective intelligence against phishing, smishing, vishing and scams. Anyone can paste a message, a link, a number or a profile and get a risk assessment. Reports come in through a guided wizard with evidence, and analysts turn them into cases and PDF dossiers for the authorities. Behind it: Postgres with row-level security on every table, seven Edge Functions and a layered frontend where the screen never calls the database directly.",
  body_pt="A NaLUPA é inteligência colectiva contra phishing, smishing, vishing e burlas. Qualquer pessoa cola uma mensagem, um link, um número ou um perfil e recebe uma avaliação de risco. As denúncias entram por um assistente guiado, com provas, e os analistas transformam-nas em casos e dossiês em PDF para as autoridades. Por trás: Postgres com RLS em todas as tabelas, sete Edge Functions e um frontend em camadas em que o ecrã nunca fala directamente com a base de dados.",
  sections=[
    dict(type='TEXT', title='Overview',
      en="The product covers the whole life of a fraud: anonymous analysis of what looks suspicious, real-time alerts about active campaigns, reports with evidence (timeline, attachments, integrity hash), cases and dossiers for the authorities, a moderated community, a secure vault and gamification with XP and reputation. Three roles (user, analyst, admin) with protected routes and a full admin panel.",
      pt="O produto cobre a vida inteira de uma fraude: análise anónima do que parece suspeito, alertas em tempo real sobre campanhas activas, denúncias com provas (linha temporal, anexos, hash de integridade), casos e dossiês para as autoridades, uma comunidade com moderação, um cofre seguro e gamificação com XP e reputação. Três papéis (utilizador, analista, admin), rotas protegidas e um painel de administração completo."),
    dict(type='TEXT', title='Context',
      en="Most people in Angola find out it was fraud after the money is gone. There was no common place to check a message first, and no structured way to report it so that the next person is warned. NaLUPA started as a frontend prototype with mock data and grew into a real backend with authentication, identity checks and an analysis engine.",
      pt="Em Angola, a maior parte das pessoas só percebe que era fraude depois de o dinheiro desaparecer. Não havia um sítio comum para verificar a mensagem antes, nem uma forma estruturada de denunciar para que a próxima pessoa fosse avisada. A NaLUPA começou como um protótipo de frontend com dados simulados e cresceu até ter backend real, autenticação, verificação de identidade e um motor de análise."),
    dict(type='TEXT', title='Architecture',
      en="Layers all the way: UI, viewModel, use case, repository interface, Supabase DAO. 25 use cases and 25 DAOs, so the screen never touches Supabase. Postgres with row-level security on every table, private storage buckets and seven Deno Edge Functions for analysis, enrichment and identity checks. The codebase is covered by 807 tests across 91 files.",
      pt="Camadas do princípio ao fim: UI, viewModel, caso de uso, interface de repositório, DAO do Supabase. São 25 casos de uso e 25 DAOs, por isso o ecrã nunca toca no Supabase. Postgres com RLS em todas as tabelas, buckets privados e sete Edge Functions em Deno para análise, enriquecimento e verificação de identidade. O código tem 807 testes em 91 ficheiros."),
    dict(type='FEATURES', title='Features', items_en=[
      "Risk analysis for messages, URLs, phone numbers and profiles: institutional rules, a threat catalogue, look-alike domains, domain age, page inspection and profile signals",
      "A context round: follow-up questions chosen on the server from what is already known, with an honest \"I don't know\" that counts as neutral",
      "A language model whose weight comes from a risk verdict, not from its own confidence",
      "Guided fraud reports with evidence, timeline, attachments and an integrity hash",
      "Cases and PDF dossiers for the authorities",
      "Registry of official profiles, with proof of ownership by code and a daily quota per plan",
      "Identity verification with ID card OCR and face matching",
      "Vault with PIN and access log, moderated community, XP and badges",
      "Admin panel with its own dark theme for analysts and the team",
      "Postgres with row-level security on every table and private storage buckets"],
     items_pt=[
      "Análise de risco de mensagens, URLs, números de telefone e perfis: regras institucionais, catálogo de ameaças, domínios parecidos, idade do domínio, inspecção da página e sinais do perfil",
      "Ronda de contexto: perguntas escolhidas no servidor a partir do que já se sabe, com um \"não sei\" honesto que conta como neutro",
      "Um modelo de linguagem cujo peso vem de um veredicto de risco e não da confiança dele próprio",
      "Denúncias guiadas com provas, linha temporal, anexos e hash de integridade",
      "Casos e dossiês em PDF para as autoridades",
      "Registo de perfis oficiais, com prova de posse por código e quota diária por plano",
      "Verificação de identidade com OCR do BI e comparação de rostos",
      "Cofre com PIN e registo de acessos, comunidade com moderação, XP e distintivos",
      "Painel de administração com tema escuro próprio para analistas e equipa",
      "Postgres com RLS em todas as tabelas e buckets de armazenamento privados"],
     replace_en=True),
    dict(type='CHALLENGES', title='Challenges', items_en=[
      "Telling people a message is dangerous is serious. A wrong \"safe\" costs money, a wrong \"fraud\" costs trust. The score had to be explainable, not a black box.",
      "Very different domains in one product: analysis, reports, cases, community, vault and gamification, each with its own rules and permissions.",
      "Evidence that may end up with the authorities has to be stored so that nobody can quietly change it later."],
     items_pt=[
      "Dizer a alguém que uma mensagem é perigosa é sério. Um \"seguro\" errado custa dinheiro, uma \"fraude\" errada custa confiança. A pontuação tinha de ser explicável, não uma caixa negra.",
      "Domínios muito diferentes no mesmo produto: análise, denúncias, casos, comunidade, cofre e gamificação, cada um com as suas regras e permissões.",
      "Provas que podem acabar nas mãos das autoridades têm de ficar guardadas de forma que ninguém as altere sem se notar."],
     replace_en=True),
    dict(type='SOLUTIONS', title='Solutions', items_en=[
      "An analysis engine built from named signals (rules, threat catalogue, domain checks, page inspection), with the language model as one weighted input and follow-up questions when the signals are not enough.",
      "A strict layered architecture with one use case and one DAO per responsibility, and row-level security in the database for every table, so each domain keeps its own walls.",
      "Evidence goes to private buckets with an integrity hash recorded at upload, and dossiers are generated from that record."],
     items_pt=[
      "Um motor de análise feito de sinais com nome (regras, catálogo de ameaças, verificação de domínios, inspecção da página), em que o modelo de linguagem é só mais uma entrada com peso, e perguntas de seguimento quando os sinais não chegam.",
      "Uma arquitectura em camadas rigorosa, com um caso de uso e um DAO por responsabilidade, e RLS na base de dados em todas as tabelas, para cada domínio ter as suas próprias paredes.",
      "As provas vão para buckets privados com um hash de integridade registado no upload, e os dossiês são gerados a partir desse registo."],
     replace_en=True),
  ])

P['verisafe'] = dict(
  short_en="A safety app designed to work when your screen is off. SOS via a physical button combination, location tracking that survives Android battery optimisation, and fast alert delivery to trusted contacts.",
  short_pt="Uma app de segurança pensada para funcionar com o ecrã desligado. SOS com uma combinação de botões físicos, localização que sobrevive à otimização de bateria do Android e alertas rápidos para os contactos de confiança.",
  highlight_pt="Segurança que funciona com o ecrã desligado",
  body_pt="A maior parte das apps de segurança pára quando o ecrã se desliga, que é precisamente quando fazem falta. A Verisafe foi desenhada a partir dessa exigência: tem de funcionar quando não consegues mexer no telemóvel.",
  sections=[
    dict(type='TEXT', title='Overview',
      en="Most safety apps stop when the screen turns off, which defeats the purpose. Verisafe was designed around the requirement that it has to work when you cannot touch your phone. Background services stay alive through Doze mode. SOS activates via a physical button sequence without unlocking anything. Location goes out through Firebase Realtime Database to everyone monitoring, in parallel. Currently in active development.",
      pt="A maior parte das apps de segurança pára quando o ecrã se desliga, e isso estraga a ideia toda. A Verisafe foi desenhada a partir de uma exigência: tem de funcionar quando não consegues tocar no telemóvel. Os serviços em segundo plano sobrevivem ao modo Doze. O SOS dispara com uma sequência de botões físicos, sem desbloquear nada. A localização segue pelo Firebase Realtime Database para todos os que estão a acompanhar, em paralelo. Está em desenvolvimento.",
      replace_en=True),
    dict(type='TEXT', title='Context',
      pt="As apps de segurança têm uma falha que mata o conceito: param quando o ecrã se desliga. É exactamente nesse momento que fazem falta. A Verisafe parte do princípio de que a pessoa pode não conseguir interagir com o telemóvel. O serviço em segundo plano não é opcional. O SOS não precisa de ecrã desbloqueado. O caminho do alerta foi pensado para ser rápido."),
    dict(type='FEATURES', title='Features', items_en=[
      "SOS button that immediately broadcasts to all trusted contacts with location and timestamp",
      "Physical button trigger: a volume key sequence activates SOS without unlocking the screen",
      "Real-time location via Firebase, broadcast to all monitoring sessions in parallel",
      "Trusted contact management with configurable access: location-only or full monitoring dashboard",
      "Remote monitoring dashboard with a live map, location history, and alert log",
      "Background location tracking via an Android foreground service. Stays active through Doze mode and battery optimisation.",
      "Push alerts via Firebase Cloud Messaging for SOS receipt, session events, and arrival confirmations",
      "Suspicious behaviour detection module for ambient threat awareness",
      "Safety community features for shared local threat intelligence",
      "Incident log with timestamped history, location snapshots, and response records"],
     items_pt=[
      "Botão SOS que avisa de imediato todos os contactos de confiança, com localização e hora",
      "Disparo por botões físicos: uma sequência nas teclas de volume ativa o SOS sem desbloquear o ecrã",
      "Localização em tempo real via Firebase, enviada em paralelo para todas as sessões de acompanhamento",
      "Gestão de contactos de confiança com acesso configurável: só localização ou painel completo",
      "Painel de acompanhamento remoto com mapa ao vivo, histórico de localização e registo de alertas",
      "Localização em segundo plano com um foreground service do Android, ativo mesmo com modo Doze e otimização de bateria",
      "Alertas push via Firebase Cloud Messaging para SOS recebido, eventos de sessão e confirmações de chegada",
      "Módulo de deteção de comportamento suspeito",
      "Funcionalidades de comunidade para partilhar ameaças na zona",
      "Registo de incidentes com histórico datado, instantâneos de localização e respostas"],
     replace_en=True),
    dict(type='CHALLENGES', title='Challenges', items_en=[
      "Android kills background processes aggressively through battery optimisation, Doze mode, and manufacturer-specific memory management. A safety app that stops when the screen turns off is not a safety app.",
      "Triggering SOS via physical buttons without the screen unlocked requires native Android broadcast receivers that are poorly documented, device-specific, and vary across Android versions and OEM overlays",
      "Emergency alerts need to reach several people at once, as fast as possible. A few seconds of delay has real consequences."],
     items_pt=[
      "O Android mata processos em segundo plano sem piedade: otimização de bateria, modo Doze e a gestão de memória de cada fabricante. Uma app de segurança que pára quando o ecrã se desliga não é uma app de segurança.",
      "Disparar o SOS com botões físicos sem desbloquear o ecrã exige broadcast receivers nativos mal documentados, que mudam de aparelho para aparelho, de versão para versão e de fabricante para fabricante.",
      "Um alerta de emergência tem de chegar a várias pessoas ao mesmo tempo e o mais depressa possível. Uns segundos de atraso têm consequências reais."],
     replace_en=True),
    dict(type='SOLUTIONS', title='Solutions', items_pt=[
      "Um foreground service do Android com notificação permanente: o único mecanismo que garante que o processo sobrevive, seja qual for a política de bateria. O serviço é obrigatório e não pode ser dispensado.",
      "Um broadcast receiver que ouve as teclas de volume, deteta a sequência dentro de uma janela de tempo configurável e vai direto ao SOS, sem depender do ciclo de vida da interface.",
      "Firebase Realtime Database para a localização, porque o modelo pub-sub entrega a todos os subscritores em paralelo, e Firebase Cloud Messaging para os alertas. Ambos escolhidos pela latência."]),
  ])

P['veltora'] = dict(
  short_pt="Uma plataforma SaaS para empresas formais em Angola. RH, conformidade legal, auditoria, saúde, recrutamento e formação, cada módulo isolado e ativável por cliente.",
  highlight_pt="SaaS de gestão feito para a lei angolana",
  body_pt="A maior parte do software de gestão em Angola ou vem de mercados com outras leis ou é uma folha de cálculo que alguém fez há anos e tem medo de mexer. A Veltora foi construída para este mercado desde o primeiro dia.",
  sections=[
    dict(type='TEXT', title='Overview', pt="A maior parte do software de gestão em Angola ou vem de mercados com outras leis, ou é uma folha de cálculo que alguém fez há anos e tem medo de mexer. A Veltora cobre o ciclo operacional inteiro: conformidade legal, RH, auditoria, serviços jurídicos, saúde, recrutamento e formação. Cada módulo é um domínio isolado, ativável por cliente, construído sobre a regulação angolana real."),
    dict(type='TEXT', title='Context', pt="Antes de escrever qualquer schema, li a Lei Geral do Trabalho e as tabelas de contribuição do INSS. O módulo de RH reflete como o emprego funciona de facto em Angola: férias, períodos experimentais, descontos no salário. Nada disso veio de um template. Um software de RH estrangeiro configurado para Angola é uma luta constante com a ferramenta."),
    dict(type='TEXT', title='Architecture', pt="Cada módulo é um domínio separado no monorepo, com o seu schema, as suas rotas e os seus componentes. A camada partilhada só tem autenticação e tipos. Os módulos ativam-se por cliente, o que conta quando cada empresa precisa de coisas diferentes. React com TypeScript à frente, Fastify com TypeScript atrás, modo estrito desde o início. A RLS do Supabase põe as paredes entre clientes na base de dados, não só na aplicação."),
    dict(type='FEATURES', title='Features', items_pt=[
      "Conformidade legal: prazos regulatórios, gestão documental, calendário de obrigações e lembretes alinhados com a lei angolana",
      "RH: fichas de colaboradores, contratos, férias e licenças (anuais, doença, maternidade) e salários com cálculo de INSS e IRT",
      "Auditoria: trilho de auditoria, checklists de controlo interno, achados por gravidade e acompanhamento das correções",
      "Jurídico: apoio à redação de contratos, acompanhamento de processos, contrapartes e versões de documentos com aprovação",
      "Saúde: registos de saúde dos colaboradores e conformidade com a saúde ocupacional",
      "Recrutamento: vagas, pipeline de candidatos, entrevistas, feedback e registo da decisão",
      "Formação: programas com presenças, conclusões e mapa de competências",
      "Acessos por papel com permissões por módulo: colaborador, chefia, admin de departamento, admin da empresa e auditor",
      "API tipada: todos os endpoints Fastify com schemas de pedido e resposta validados",
      "Isolamento entre clientes com RLS do Supabase: a fronteira vive na base de dados, não só no código"]),
    dict(type='CHALLENGES', title='Challenges', items_pt=[
      "Vários domínios de produto, cada um com os seus dados, regras e ecrãs. Controlar o âmbito é o maior desafio num SaaS desta largura feito por uma pessoa só.",
      "As regras angolanas não se abstraem num software internacional genérico. Férias da Lei Geral do Trabalho, escalões do INSS e períodos experimentais tiveram de ser estudados e postos no modelo de dados.",
      "Manter o TypeScript realmente seguro na frente e atrás ao longo do tempo. Com prazos apertados, o risco de ir relaxando os tipos é real."]),
    dict(type='SOLUTIONS', title='Solutions', items_pt=[
      "Cada módulo é um domínio separado no monorepo, com schemas, rotas e componentes próprios. Só a autenticação e os tipos são partilhados. Os módulos são construídos e ativados por fases desde o início.",
      "Estudei a Lei Geral do Trabalho e as tabelas do INSS antes de escrever o schema de RH. Férias, períodos experimentais e descontos estão no modelo de dados como regras de negócio.",
      "TypeScript estrito desde o primeiro commit: sem any, sem retornos implícitos, sem integrações sem tipos. Os erros aparecem na compilação, não em produção."]),
  ])

P['kandengue-atrevido'] = dict(
  short_pt="Uma plataforma de transporte por app para Angola. O cliente pediu uma landing page. Entreguei a app do passageiro, a do motorista, o painel de operações, o site e o backend.",
  highlight_pt="Transporte por app feito em Angola, para Angola",
  body_pt="O Kandengue Atrevido é uma plataforma de transporte por app para Angola, onde a Yango e a inDrive operam mas não havia alternativa local. O cliente chegou a pedir uma landing page. Expliquei porque é que isso sozinho ia falhar e mostrei o que o produto precisava de verdade.",
  sections=[
    dict(type='TEXT', title='Overview', pt="O Kandengue Atrevido é uma plataforma de transporte por app para Angola, onde a Yango e a inDrive operam mas não havia alternativa local. O cliente chegou com o pedido de uma landing page. Expliquei porque é que isso sozinho ia falhar e mostrei o que o produto precisava. O que entreguei foi o ecossistema completo: app do passageiro, app do motorista, painel de operações, site e backend em Node.js, num só monorepo."),
    dict(type='TEXT', title='Context', pt="Luanda tem um problema sério de transporte. Os autocarros públicos mal cobrem a cidade. A maioria das pessoas depende dos candongueiros e de táxis informais, sem regulação e cada vez mais pressionados por plataformas de fora. O Kandengue entra nesse espaço como produto angolano, feito por quem conhece o contexto, e isso vê-se em decisões que uma equipa estrangeira não tomaria."),
    dict(type='TEXT', title='Architecture', pt="O Firebase trata da camada de tempo real por causa do modelo pub-sub: quando uma viagem muda de estado, a mudança chega ao mesmo tempo à app do passageiro, à do motorista e ao painel. Sem polling. A aceitação usa transações atómicas: um motorista só fica com a viagem se ela ainda estiver em REQUESTED, por isso duas aceitações em simultâneo são impossíveis ao nível dos dados. O monorepo tem quatro workspaces (apps, painel, site, backend) e uma pasta partilhada só com tipos e constantes."),
    dict(type='FEATURES', title='Features', items_pt=[
      "App do passageiro: pedir viagem, motorista no mapa ao vivo, estimativa de preço, histórico e avaliação",
      "App do motorista: notificações de pedidos, aceitar ou recusar, modo navegação, ganhos e estado online/offline",
      "Atribuição de viagens em tempo real. Dois motoristas não conseguem aceitar a mesma viagem.",
      "Painel de operações: verificação de motoristas, estado da frota, viagens ao vivo, relatórios de ganhos e disputas",
      "Firebase Realtime Database para manter as três superfícies sincronizadas",
      "Firebase Cloud Messaging para pedidos, confirmações, chegada e cancelamentos",
      "Site com o posicionamento da marca, zonas servidas e links para descarregar as apps",
      "Backend em Node.js com preços, atribuição, máquina de estados da viagem e autenticação",
      "Monorepo com quatro workspaces que só partilham tipos e constantes"]),
    dict(type='CHALLENGES', title='Challenges', items_pt=[
      "Consistência em tempo real em três superfícies ao mesmo tempo. Uma viagem aceite por dois motoristas é uma falha crítica e tinha de ser impossível nos dados, não só no código.",
      "Um monorepo com código partilhado entre apps React Native, um painel e um backend Node.js, sem criar dependências cruzadas emaranhadas.",
      "O pedido era uma landing page. Convencer o cliente a investir no ecossistema exigiu explicar com clareza porque é que uma parte só ia falhar no primeiro dia de uso real."]),
    dict(type='SOLUTIONS', title='Solutions', items_pt=[
      "Transações atómicas do Firebase na aceitação: o motorista só fica com a viagem se ainda estiver em REQUESTED. Se já foi tomada, a transação volta atrás.",
      "Fronteiras explícitas entre workspaces e uma pasta partilhada só para tipos e constantes. Nenhuma lógica de negócio partilhada.",
      "Plano de entrega por fases: primeiro os fluxos essenciais, depois o painel, depois o site. O cliente via valor a funcionar em cada fase."]),
  ])

P['grace-mind-academy'] = dict(
  short_pt="Uma academia de formação profissional em Angola onde a acessibilidade entrou desde o primeiro dia, não foi acrescentada depois. Cursos de tecnologia, gestão, design e desenvolvimento profissional.",
  highlight_pt="Formação inclusiva em Angola",
  body_en="Grace Mind Academy is a professional training academy in Angola that puts inclusion first. The website presents the courses, the programmes and the academy itself, and it had to be usable by people who depend on assistive technology, not just pass a checklist.",
  body_pt="A Academia Grace Mind é uma academia de formação profissional em Angola que põe a inclusão em primeiro lugar. O site apresenta os cursos, os programas e a própria academia, e tinha de ser usável por quem depende de tecnologias de apoio, não só passar numa checklist.",
  sections=[
    dict(type='TEXT', title='Overview',
      en="The academy's public site: course catalogue by category, programme pages with curriculum and certification, enrolment, and institutional partnerships. Built with React, TypeScript, Tailwind and accessible primitives (Radix), so keyboard navigation, focus and semantics come from the base components.",
      pt="O site público da academia: catálogo de cursos por categoria, páginas de programa com currículo e certificação, inscrições e parcerias institucionais. Feito com React, TypeScript, Tailwind e componentes acessíveis de base (Radix), por isso a navegação por teclado, o foco e a semântica vêm dos componentes de raiz."),
    dict(type='TEXT', title='Context',
      en="Grace Mind works on inclusion, including Angolan Sign Language, so an inaccessible website would contradict the academy itself. Accessibility was a requirement from the first screen, not a pass at the end. The same team later needed a learning platform (GraceUp) and an interpreters' portal, and this site is the front door to both.",
      pt="A Grace Mind trabalha a inclusão, incluindo a Língua Gestual Angolana, por isso um site inacessível contradizia a própria academia. A acessibilidade foi requisito desde o primeiro ecrã, não uma revisão no fim. A mesma equipa precisou depois de uma plataforma de formação (GraceUp) e de um portal de intérpretes, e este site é a porta de entrada para os dois."),
    dict(type='FEATURES', title='Features', items_pt=[
      "Catálogo de cursos por categorias: tecnologia, gestão, design e competências profissionais",
      "Páginas de programa com currículo, formadores e percurso de certificação",
      "Inscrição e conta do formando com Supabase Auth",
      "Interface acessível de raiz: papéis ARIA, HTML semântico, navegação por teclado e alto contraste nos componentes base",
      "Gestão de conteúdos para a equipa da academia publicar e atualizar programas sem programador",
      "Design responsivo pensado para ligações mais lentas",
      "Inscrições institucionais para empresas parceiras e organizações de ensino",
      "Conteúdo sincronizado em tempo real com subscrições do Supabase"]),
    dict(type='CHALLENGES', title='Challenges', items_pt=[
      "Acessibilidade a sério num mercado onde o uso de tecnologias de apoio quase não é medido. Construir para casos reais, não teóricos.",
      "Uma gestão de conteúdos flexível o suficiente para a equipa trabalhar sozinha, com cursos de estruturas, formadores e certificações diferentes.",
      "Entregar sozinho uma plataforma acessível pronta para produção, num prazo curto, sem baixar a qualidade da arquitetura, do design ou do deploy."]),
    dict(type='SOLUTIONS', title='Solutions', items_pt=[
      "A acessibilidade está na biblioteca de componentes: ARIA, HTML semântico, gestão de foco e teclado fazem parte da base, não são acrescentados por cima.",
      "Supabase como espinha da gestão de conteúdos: base de dados, autenticação e armazenamento numa só camada, com acesso direto da equipa ao que publica.",
      "O ciclo inteiro feito por mim: wireframes, arquitetura de componentes, schema, integração e deploy na Vercel."]),
  ])

P['graceup'] = dict(
  short_pt="A plataforma por trás da Academia Grace Mind. O cliente pediu uma página com a lista de cursos e recebeu um ecossistema de aprendizagem com acesso institucional, eventos e painéis de formando.",
  highlight_pt="Plataforma de formação, muito além do pedido",
  body_en="GraceUp is the e-learning side of Grace Mind: courses, institutional training, class management and certificates, with a player, learner dashboards and an admin area. What started as a course listing became the place where the academy actually runs its training.",
  body_pt="A GraceUp é o lado de e-learning da Grace Mind: cursos, formações institucionais, gestão de turmas e certificados, com leitor de aulas, painéis de formando e área de administração. O que começou como uma lista de cursos passou a ser o sítio onde a academia gere de facto as formações.",
  sections=[
    dict(type='TEXT', title='Overview',
      en="A full learning platform: public catalogue, authentication, learner dashboard with progress and certificates, a lesson player, training sessions with capacity and instructors, events, and institutional accounts that manage their own learners. React, TypeScript, Tailwind and shadcn/ui on the front, React Query for server state, Supabase for data and auth.",
      pt="Uma plataforma de formação completa: catálogo público, autenticação, painel do formando com progresso e certificados, leitor de aulas, sessões de formação com vagas e formadores, eventos e contas institucionais que gerem os seus formandos. React, TypeScript, Tailwind e shadcn/ui na frente, React Query para o estado do servidor, Supabase para dados e autenticação."),
    dict(type='TEXT', title='Beyond the Brief',
      en="The brief was a page listing courses. Mapping who would actually use it (learners, partner institutions and the academy team) showed that a list would not let anyone enrol, follow a course or get a certificate. I explained the gap before writing code, and the scope changed to the platform the academy needed.",
      pt="O pedido era uma página com a lista de cursos. Ao mapear quem ia usar aquilo (formandos, instituições parceiras e a equipa da academia), ficou claro que uma lista não deixava ninguém inscrever-se, acompanhar um curso ou receber um certificado. Expliquei a diferença antes de escrever código e o âmbito passou a ser a plataforma de que a academia precisava."),
    dict(type='FEATURES', title='Features', items_pt=[
      "Catálogo ligado à biblioteca de programas da academia, com filtros por categoria e pesquisa",
      "Painel do formando com histórico de inscrições, progresso e certificados",
      "Gestão de formações com sessões, vagas e atribuição de formadores",
      "Eventos com inscrição e controlo de presenças",
      "Acesso institucional: organizações parceiras gerem os seus formandos com contas próprias",
      "Autenticação por papéis com Supabase: formando, admin institucional e equipa da academia",
      "Camada de regras de negócio em Node.js para inscrições, permissões e ciclo de vida dos conteúdos",
      "Área de administração para a equipa publicar, atualizar e retirar conteúdos"]),
    dict(type='CHALLENGES', title='Challenges', items_pt=[
      "O pedido era uma lista de cursos. O produto real era um ecossistema com vários papéis. Ver essa diferença exigiu pensar no produto antes de qualquer decisão técnica.",
      "Coordenar três camadas (React, Node.js, Supabase) sem complicar demais algo que tinha de sair num prazo real.",
      "Um modelo de conteúdo que servisse cursos, sessões de formação e eventos pontuais sem um schema separado para cada um."]),
    dict(type='SOLUTIONS', title='Solutions', items_pt=[
      "Mapeei as jornadas dos três papéis antes de escrever código. A diferença entre o pedido e a necessidade ficou à vista e foi explicada ao cliente, o que mudou o âmbito.",
      "Node.js só como camada fina de regras: inscrições, permissões e ciclo de vida. O Supabase trata dos dados e da autenticação. Cada camada faz uma coisa.",
      "Um modelo de conteúdo único, diferenciado por tipo e metadados. Sem schemas a multiplicar e com a mesma área de administração para tudo."]),
  ])

P['portal-dos-interpretes'] = dict(
  short_en="A platform that connects people and institutions who need an interpreter with the professionals who can do it, starting with Angolan Sign Language. Separate apps for requesters, interpreters and the platform team, on one API.",
  short_pt="Uma plataforma que liga pessoas e instituições que precisam de um intérprete a quem o pode fazer, a começar pela Língua Gestual Angolana. Apps separadas para quem pede, para os intérpretes e para a equipa, sobre uma só API.",
  highlight_en="Interpreters' Platform, Angolan Sign Language First",
  highlight_pt="Plataforma de intérpretes, Língua Gestual Angolana primeiro",
  body_en="Portal dos Intérpretes is built with Grace Mind Academy to organise and give visibility to interpretation in Angola. It brings qualified interpreters into a professional directory and lets schools, courts, hospitals and individuals request them in a structured way. It is not live yet: the platform is complete and the production rollout is the next step.",
  body_pt="O Portal dos Intérpretes nasce com a Academia Grace Mind para organizar e dar visibilidade à interpretação em Angola. Junta intérpretes qualificados num diretório profissional e deixa escolas, tribunais, hospitais e particulares pedirem-nos de forma estruturada. Ainda não está em produção: a plataforma está feita e o lançamento é o passo seguinte.",
  sections=[
    dict(type='TEXT', title='Overview',
      en="A pnpm and Turborepo monorepo with four web apps (public site, requesters, interpreters and the platform team) and a Fastify API, on Supabase. Screens read through row-level security and write through the API, with the business rules in SQL functions. One account works across the four apps, and the team has four staff levels.",
      pt="Um monorepo com pnpm e Turborepo, quatro apps web (site público, solicitantes, intérpretes e equipa da plataforma) e uma API em Fastify, sobre Supabase. Os ecrãs leem através da RLS e escrevem através da API, com as regras de negócio em funções SQL. Uma só conta funciona nas quatro apps, e a equipa tem quatro níveis de acesso."),
    dict(type='TEXT', title='Context',
      en="In Angola, finding a sign language interpreter usually depends on knowing someone. There is no shared directory, no clear way to check qualifications and no standard way to book. The portal gives the profession a public face and gives requesters a predictable path, in education, legal, medical and social settings.",
      pt="Em Angola, encontrar um intérprete de língua gestual depende quase sempre de conhecer alguém. Não há um diretório comum, nem forma clara de confirmar qualificações, nem um processo normal para marcar. O portal dá uma cara pública à profissão e um caminho previsível a quem precisa, em contextos de educação, justiça, saúde e sociais."),
    dict(type='FEATURES', title='Features', items_en=[
      "Public directory of interpreters with languages, specialisations and credentials, Angolan Sign Language first",
      "Requester app to ask for an interpreter with language, format, date, place and context",
      "Interpreter app with profile, availability and the requests assigned to them",
      "Team app with four staff levels to verify interpreters and follow requests",
      "One account across the four apps, with the session shared between them",
      "Reads through row-level security, writes through the Fastify API, rules in SQL functions",
      "Route guards in every app, and every request checked again by the database and the API",
      "Migrations kept in the repo and applied by script, never by hand"],
     items_pt=[
      "Diretório público de intérpretes com línguas, especializações e credenciais, com a Língua Gestual Angolana primeiro",
      "App do solicitante para pedir um intérprete com língua, formato, data, local e contexto",
      "App do intérprete com perfil, disponibilidade e os pedidos atribuídos",
      "App da equipa com quatro níveis de acesso para verificar intérpretes e acompanhar pedidos",
      "Uma só conta nas quatro apps, com a sessão partilhada entre elas",
      "Leituras pela RLS, escritas pela API em Fastify, regras em funções SQL",
      "Guardas de rota em todas as apps, e cada pedido verificado outra vez pela base de dados e pela API",
      "Migrações guardadas no repositório e aplicadas por script, nunca à mão"],
     replace_en=True),
    dict(type='CHALLENGES', title='Challenges', items_en=[
      "Several audiences with very different jobs: people asking for help, interpreters, and a team that verifies and coordinates. None of them could feel like an afterthought.",
      "Trust: requesters need to know an interpreter is qualified, and interpreters need their data protected.",
      "Starting from an old single-page app with mock data and turning it into a real system without losing what already worked."],
     items_pt=[
      "Públicos com trabalhos muito diferentes: quem pede ajuda, os intérpretes e uma equipa que verifica e coordena. Nenhum podia parecer secundário.",
      "Confiança: quem pede tem de saber que o intérprete é qualificado, e os intérpretes precisam de ver os seus dados protegidos.",
      "Partir de uma SPA antiga com dados simulados e chegar a um sistema real sem perder o que já funcionava."],
     replace_en=True),
    dict(type='SOLUTIONS', title='Solutions', items_en=[
      "One app per audience, each with its own navigation and screens, sharing only the API, the database and the design components.",
      "Verification by the team before an interpreter is listed, row-level security on every read and all writes through the API with the rules in the database.",
      "An inventory of the old app first, then a planned migration step by step, with decisions and rules written down before each change."],
     items_pt=[
      "Uma app por público, cada uma com a sua navegação e ecrãs, a partilhar só a API, a base de dados e os componentes de design.",
      "Verificação pela equipa antes de um intérprete aparecer, RLS em todas as leituras e todas as escritas pela API, com as regras na base de dados.",
      "Primeiro um inventário da app antiga, depois uma migração planeada passo a passo, com as decisões e as regras escritas antes de cada mudança."],
     replace_en=True),
  ])

P['plan-bee'] = dict(
  short_pt="A Plan Bee gere lanches escolares em Luanda com fichas em papel, transferências e WhatsApp. Estou a construir o sistema que transforma cada dia de serviço num registo: quem come, o quê, onde, quem entregou e se chegou. Primeiro a base de dados e a API. Os ecrãs vêm depois.",
  highlight_pt="Lanches escolares, modelados antes do primeiro ecrã",
  body_pt="Migrar um schema com clientes a pagar e crianças a comer sai caro. Adiar um ecrã não. Por isso o domínio inteiro foi fechado com o cliente antes de qualquer código: 56 regras de negócio e 47 decisões escritas. Depois veio o schema em Postgres (identidade, escolas, menu, finanças, operação, entregas e stock) com RLS, um saldo pré-pago com concorrência testada e uma API em Fastify. O painel, a app dos pais e o site são os próximos.",
  sections=[
    dict(type='TEXT', title='Overview', create=True,
      en="A system for a school snack service in Luanda: parents top up a prepaid balance, schools have menus and service days, and every delivery is recorded from kitchen to classroom. The work so far is the foundation: the domain, the database and the API, in a pnpm monorepo with the schema in its own package.",
      pt="Um sistema para um serviço de lanches escolares em Luanda: os pais carregam um saldo pré-pago, as escolas têm menus e dias de serviço, e cada entrega fica registada da cozinha à sala de aula. O que está feito é a fundação: o domínio, a base de dados e a API, num monorepo pnpm com o schema num pacote próprio."),
    dict(type='TEXT', title='Context', create=True,
      en="Today the business runs on paper forms, bank transfers checked by hand and WhatsApp groups. It works while it is small, but nobody can say for sure who paid, who ate or whether a delivery arrived. The goal is a record everyone trusts, before adding screens on top of it.",
      pt="Hoje o negócio corre em fichas de papel, transferências conferidas à mão e grupos de WhatsApp. Funciona enquanto é pequeno, mas ninguém consegue dizer com certeza quem pagou, quem comeu ou se a entrega chegou. O objetivo é um registo em que todos confiem, antes de pôr ecrãs por cima."),
    dict(type='CHALLENGES', title='Challenges', create=True,
      items_en=[
        "Money and children's meals in the same system: a mistake in the balance or in a delivery is not a small bug.",
        "Rules that lived in people's heads (absences with notice, monthly limits, what happens to the extra) had to become explicit before any code.",
        "Several clients can debit the same balance at the same time, and the balance must never go wrong."],
      items_pt=[
        "Dinheiro e refeições de crianças no mesmo sistema: um erro no saldo ou numa entrega não é um bug pequeno.",
        "Regras que viviam na cabeça das pessoas (faltas avisadas, limites mensais, o que acontece ao excedente) tinham de ficar explícitas antes do código.",
        "Vários pedidos podem debitar o mesmo saldo ao mesmo tempo, e o saldo nunca pode ficar errado."]),
    dict(type='SOLUTIONS', title='Solutions', create=True,
      items_en=[
        "Domain first: entities, state machines, business rules and decisions written and closed with the client before the schema.",
        "A Postgres schema split by area (identity, schools, menu, finance, operations, delivery, stock) with row-level security, kept in the repo as migrations.",
        "A prepaid balance kept as a ledger, with the concurrency cases covered by tests, and a Fastify API with typed queries."],
      items_pt=[
        "Primeiro o domínio: entidades, máquinas de estado, regras de negócio e decisões escritas e fechadas com o cliente antes do schema.",
        "Um schema Postgres dividido por áreas (identidade, escolas, menu, finanças, operação, entregas, stock) com RLS, guardado no repositório como migrações.",
        "Um saldo pré-pago guardado como livro de movimentos, com os casos de concorrência cobertos por testes, e uma API em Fastify com queries tipadas."]),
  ])

P['dossier-de-carreira'] = dict(
  short_pt="Uma plataforma de recrutamento para o mercado angolano. Os CVs ficam organizados por profissão, os candidatos têm uma pontuação de mérito e as empresas pagam em pontos para desbloquear um contacto, com o preço visível antes de decidirem. E ainda um espaço de formação com cursos, turmas e certificados.",
  highlight_pt="Recrutamento assente em dados protegidos",
  body_pt="A maior parte dos sites de emprego em Angola são paredes abertas de CVs. O Dossier vai no sentido contrário: os dados estão protegidos e estruturados, e as empresas pagam para chegar a quem encaixa. Construí-o sozinho, num monorepo com sete apps web (site público, candidatos, empresas, formadores, espaço de formação, consola interna da equipa e uma ferramenta de economia unitária) sobre uma só API em Fastify e uma base Supabase. O schema só muda por migrações numeradas no repositório. Preços e pesos do mérito estão versionados na base de dados, por isso nada é cobrado com um número que ninguém decidiu.",
  sections=[
    dict(type='TEXT', title='Overview', create=True,
      en="Candidates fill a structured dossier and get organised by profession automatically. Companies search, see a merit score and pay in points to unlock a contact, publish jobs or ask for tailored recruitment. A satellite training space runs courses, classes and certificates. Seven web apps share one Fastify API and one Supabase database.",
      pt="Os candidatos preenchem um dossiê estruturado e ficam organizados por profissão automaticamente. As empresas pesquisam, veem uma pontuação de mérito e pagam em pontos para desbloquear um contacto, publicam vagas ou pedem recrutamento à medida. Um espaço de formação satélite gere cursos, turmas e certificados. Sete apps web partilham uma API em Fastify e uma base Supabase."),
    dict(type='TEXT', title='Context', create=True,
      en="Job boards in Angola usually expose every CV to anyone, which is bad for candidates and noisy for companies. Dossier protects the data by default and makes access a deliberate, priced decision, so candidates are not spammed and companies reach people who fit.",
      pt="Os sites de emprego em Angola costumam expor todos os CVs a qualquer pessoa, o que é mau para os candidatos e barulhento para as empresas. O Dossier protege os dados por defeito e faz do acesso uma decisão consciente e com preço, para os candidatos não serem inundados e as empresas chegarem a quem encaixa."),
    dict(type='CHALLENGES', title='Challenges', create=True,
      items_en=[
        "Charging for access to people's data means prices and rules have to be exact, visible before payment and traceable afterwards.",
        "Seven apps for different audiences on one backend, built by one person, without the codebase turning into a knot.",
        "A database that many apps depend on cannot be changed casually: one wrong edit breaks everything at once."],
      items_pt=[
        "Cobrar pelo acesso a dados de pessoas obriga a que preços e regras sejam exatos, visíveis antes do pagamento e rastreáveis depois.",
        "Sete apps para públicos diferentes sobre um só backend, feitas por uma pessoa, sem o código virar um novelo.",
        "Uma base de dados de que muitas apps dependem não se muda de ânimo leve: uma alteração errada parte tudo de uma vez."]),
    dict(type='SOLUTIONS', title='Solutions', create=True,
      items_en=[
        "Prices and merit weights versioned in the database, the price shown before every unlock, and each charge tied to the version that produced it.",
        "A pnpm and Turborepo monorepo with shared packages for the database, types and UI, and one API as the only way to write.",
        "Schema changes only through numbered migrations in the repo, immutable once applied, and a scripted rebuild of the dev database from scratch."],
      items_pt=[
        "Preços e pesos do mérito versionados na base de dados, o preço mostrado antes de cada desbloqueio e cada cobrança ligada à versão que a gerou.",
        "Um monorepo pnpm e Turborepo com pacotes partilhados para base de dados, tipos e UI, e uma só API como único caminho de escrita.",
        "O schema só muda por migrações numeradas no repositório, imutáveis depois de aplicadas, e a base de desenvolvimento reconstrói-se de raiz por script."]),
  ])

# Projects without a repo: only remove unsourced numbers.
NUMBER_FIXES = {
  'soers-corporation': dict(short_en="Website for Soers Obi Corporation, a healthcare procurement company in Luanda with a long track record of projects and clients. The site needed to carry that weight."),
}
