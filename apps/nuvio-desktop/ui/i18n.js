'use strict';

(() => {
  const STORAGE_KEY = 'nuvio_app_language';
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'SVG', 'PATH', 'TEXTAREA', 'CODE', 'PRE', 'INPUT']);
  const SKIP_AUTO_CONTAINERS = new Set([
    'home-hero-container',
    'home-cw-container',
    'home-collections-container',
    'home-catalogs-container',
    'catalog-full-grid',
    'search-results-container',
    'discover-grid',
    'library-grid',
    'library-cloud-list',
    'library-following-grid',
    'streams-groups-list',
    'detail-cast-list',
    'live-list',
    'live-guide-timeline',
  ]);

  const STRINGS = {
    pt: {
      'lang.pt': 'Português',
      'lang.en': 'English',
      'settings.appearance.language_section': 'Idioma',
      'settings.appearance.app_language': 'Idioma do aplicativo',
      'settings.appearance.app_language_desc': 'Alterne o idioma de toda a interface entre Português e Inglês.',
      'settings.layout.show_live_tv': 'Mostrar Live TV',
      'settings.layout.show_live_tv_desc': 'Desative para ocultar a aba Live TV do menu de navegação.',

      // Live TV (ported from NuvioMobile-Enhanced strings)
      'live.title': 'Live TV',
      'live.settings': 'Configurações do Live TV',
      'live.provider_settings_title': 'Configurações do provedor de Live TV',
      'live.guide_action': 'Guia de TV dos favoritos',
      'live.refresh': 'Atualizar playlist',
      'live.edit_source': 'Editar fonte',
      'live.source_m3u': 'M3U',
      'live.source_stalker': 'Stalker Portal',
      'live.source_xtream': 'Xtream',

      'live.m3u_title': 'Playlist M3U',
      'live.m3u_desc': 'Informe uma URL M3U para trazer seus canais ao vivo para o Nuvio.',
      'live.m3u_hint': 'https://example.com/playlist.m3u',
      'live.guide_hint': 'URL do guia XMLTV (opcional)',
      'live.load': 'Carregar canais',
      'live.loading': 'Carregando canais…',
      'live.load_file': 'Escolher arquivo M3U',
      'live.disconnect': 'Remover playlist',

      'live.stalker_desc': 'Conecte provedores que usam middleware Stalker. URL do portal e endereço MAC são obrigatórios.',
      'live.stalker_portal_hint': 'URL do portal, ex: http://example.com/stalker_portal',
      'live.stalker_mac_hint': 'Endereço MAC, ex: 00:1A:79:12:34:56',
      'live.stalker_user_hint': 'Usuário (opcional)',
      'live.stalker_pass_hint': 'Senha (opcional)',

      'live.xtream_desc': 'Use URL do servidor, usuário e senha quando seu provedor IPTV não oferecer M3U.',
      'live.xtream_server_hint': 'URL do servidor (ex: http://servidor.com)',
      'live.xtream_user_hint': 'Usuário',
      'live.xtream_pass_hint': 'Senha',

      'live.recent_title': 'Último canal assistido',
      'live.recent_cta': 'Continuar',
      'live.search_placeholder': 'Buscar canais',
      'live.filter_all': 'Todos os canais',
      'live.filter_favorites': 'Favoritos',
      'live.filter_recent': 'Recentes',
      'live.all_categories': 'Todas as categorias',
      'live.channels_heading': 'Canais',
      'live.channel_count': '{count} canais',
      'live.channel_count_one': '1 canal',
      'live.show_more': 'Mostrar mais',
      'live.favorite_aria': 'Favoritar: {name}',
      'live.play_aria': 'Assistir: {name}',
      'live.empty_title': 'Adicione sua lista de canais',
      'live.empty_desc': 'Informe uma URL M3U, arquivo local, Stalker Portal ou Xtream para assistir canais ao vivo no Nuvio.',
      'live.open_settings': 'Configurar provedor',
      'live.no_channels_found': 'Nenhum canal encontrado.',
      'live.no_favorites': 'Os canais favoritados aparecerão aqui.',

      'live.guide_title': 'Guia de TV dos favoritos',
      'live.guide_next_24h': 'Agora · próximas 24 horas',
      'live.guide_hour_range': '+{start} a +{end} horas',
      'live.guide_fav_count': '{count} canais favoritos',
      'live.guide_fav_count_one': '1 canal favorito',
      'live.guide_earlier': 'Guia anterior',
      'live.guide_now': 'Agora',
      'live.guide_later': 'Guia posterior',
      'live.guide_loading': 'Carregando guia XMLTV…',
      'live.guide_no_fav_title': 'Ainda não há canais favoritos',
      'live.guide_no_fav_body': 'Marque canais como favoritos na Live TV e a programação deles aparecerá aqui.',
      'live.guide_no_programmes': 'Sem programação disponível para esta janela.',
      'live.guide_live_now': 'AO VIVO AGORA',
      'live.guide_upcoming': 'EM BREVE',
      'live.guide_watch_live': 'Assistir ao vivo',

      'live.err_invalid_url': 'Informe uma URL HTTP ou HTTPS válida.',
      'live.err_select_file': 'Selecione um arquivo M3U ou M3U8.',
      'live.err_xtream_fields': 'Informe URL do servidor, usuário e senha.',
      'live.err_stalker_fields': 'URL do portal e endereço MAC são obrigatórios.',
      'live.err_stalker_token': 'Não foi possível obter o token do Stalker Portal.',
      'live.err_no_channels': 'Nenhum canal reproduzível encontrado.',
      'live.err_invalid_response': 'Resposta inválida do provedor.',
      'live.err_save': 'Falha ao salvar o catálogo.',
      'live.err_open_db': 'Falha ao abrir o catálogo local.',
      'live.err_parse': 'Falha ao ler a playlist.',
      'live.err_guide_unavailable': 'Guia XMLTV indisponível',
      'live.status_loaded': '{count} canais carregados',
      'live.status_disconnected': 'Playlist removida.',
    },
    en: {
      'lang.pt': 'Português',
      'lang.en': 'English',
      'settings.appearance.language_section': 'Language',
      'settings.appearance.app_language': 'App language',
      'settings.appearance.app_language_desc': 'Switch the entire interface language between Portuguese and English.',
      'settings.layout.show_live_tv': 'Show Live TV',
      'settings.layout.show_live_tv_desc': 'Turn off to hide the Live TV tab from the navigation menu.',

      // Live TV (matching NuvioMobile-Enhanced English strings)
      'live.title': 'Live TV',
      'live.settings': 'Live TV settings',
      'live.provider_settings_title': 'Live TV provider settings',
      'live.guide_action': 'Favorites TV Guide',
      'live.refresh': 'Refresh playlist',
      'live.edit_source': 'Edit source',
      'live.source_m3u': 'M3U',
      'live.source_stalker': 'Stalker Portal',
      'live.source_xtream': 'Xtream',

      'live.m3u_title': 'M3U playlist',
      'live.m3u_desc': 'Enter an M3U URL to bring your live channels into Nuvio.',
      'live.m3u_hint': 'https://example.com/playlist.m3u',
      'live.guide_hint': 'XMLTV guide URL (optional)',
      'live.load': 'Load channels',
      'live.loading': 'Loading channels…',
      'live.load_file': 'Choose M3U file',
      'live.disconnect': 'Remove playlist',

      'live.stalker_desc': 'Connect providers that use Stalker middleware. Portal URL and MAC address are required.',
      'live.stalker_portal_hint': 'Portal URL, e.g. http://example.com/stalker_portal',
      'live.stalker_mac_hint': 'MAC address, e.g. 00:1A:79:12:34:56',
      'live.stalker_user_hint': 'Username (optional)',
      'live.stalker_pass_hint': 'Password (optional)',

      'live.xtream_desc': 'Use server URL, username, and password when your IPTV provider does not offer M3U.',
      'live.xtream_server_hint': 'Server URL (e.g. http://server.com)',
      'live.xtream_user_hint': 'Username',
      'live.xtream_pass_hint': 'Password',

      'live.recent_title': 'Last watched channel',
      'live.recent_cta': 'Continue',
      'live.search_placeholder': 'Search channels',
      'live.filter_all': 'All channels',
      'live.filter_favorites': 'Favorites',
      'live.filter_recent': 'Recent',
      'live.all_categories': 'All categories',
      'live.channels_heading': 'Channels',
      'live.channel_count': '{count} channels',
      'live.channel_count_one': '1 channel',
      'live.show_more': 'Show more',
      'live.favorite_aria': 'Favorite: {name}',
      'live.play_aria': 'Watch: {name}',
      'live.empty_title': 'Add your channel list',
      'live.empty_desc': 'Enter an M3U URL, local file, Stalker Portal, or Xtream account to bring your live channels into Nuvio.',
      'live.open_settings': 'Provider settings',
      'live.no_channels_found': 'No channels found.',
      'live.no_favorites': 'Favorite channels will appear here.',

      'live.guide_title': 'Favorites TV Guide',
      'live.guide_next_24h': 'Now · next 24 hours',
      'live.guide_hour_range': '+{start} to +{end} hours',
      'live.guide_fav_count': '{count} favorite channels',
      'live.guide_fav_count_one': '1 favorite channel',
      'live.guide_earlier': 'Earlier guide',
      'live.guide_now': 'Now',
      'live.guide_later': 'Later guide',
      'live.guide_loading': 'Loading XMLTV guide…',
      'live.guide_no_fav_title': 'No favorite channels yet',
      'live.guide_no_fav_body': 'Mark channels as favorites in Live TV and their schedule will appear here automatically.',
      'live.guide_no_programmes': 'No schedule available for this time window.',
      'live.guide_live_now': 'LIVE NOW',
      'live.guide_upcoming': 'UPCOMING',
      'live.guide_watch_live': 'Watch live',

      'live.err_invalid_url': 'Enter a valid HTTP or HTTPS URL.',
      'live.err_select_file': 'Select an M3U or M3U8 file.',
      'live.err_xtream_fields': 'Server URL, username, and password are required.',
      'live.err_stalker_fields': 'Portal URL and MAC address are required.',
      'live.err_stalker_token': 'Could not obtain Stalker Portal token.',
      'live.err_no_channels': 'No playable channels were found.',
      'live.err_invalid_response': 'Invalid provider response.',
      'live.err_save': 'Failed to save catalog.',
      'live.err_open_db': 'Failed to open local catalog.',
      'live.err_parse': 'Failed to parse playlist.',
      'live.err_guide_unavailable': 'XMLTV guide unavailable',
      'live.status_loaded': '{count} channels loaded',
      'live.status_disconnected': 'Playlist removed.',
    },
  };

  // Exact PT -> EN phrase map covering index.html, settings, auth, nav, library, player, modals
  const PT_TO_EN = {
    'Assista sua biblioteca em qualquer lugar': 'Watch your library anywhere',
    'Entre para sincronizar perfis, addons e progresso entre dispositivos': 'Sign in to sync profiles, addons, and progress across devices',
    'Opções de servidor': 'Server options',
    'Usar servidor oficial (api.nuvio.tv)': 'Use official server (api.nuvio.tv)',
    'Conectar a servidor customizado…': 'Connect to custom server…',
    'Bem-vindo de volta': 'Welcome back',
    'Entre para acessar sua biblioteca e seu histórico': 'Sign in to access your library and watch history',
    'E-mail': 'Email',
    'Senha': 'Password',
    'Mostrar/ocultar senha': 'Show/hide password',
    'Entrar': 'Sign in',
    'Não tem uma conta?': "Don't have an account?",
    'Criar conta': 'Create account',
    'ou': 'or',
    'Entrar com Código (Link)': 'Sign in with Code (Link)',
    'Acesse': 'Visit',
    'e digite este código.': 'and enter this code.',
    'Aguardando aprovação…': 'Waiting for approval…',
    'Cancelar': 'Cancel',
    'Continuar sem conta': 'Continue without account',
    'Seus dados ficarão salvos apenas neste dispositivo': 'Your data will only be stored locally',
    'Digite o PIN': 'Enter PIN',
    'PIN incorreto': 'Incorrect PIN',
    'Quem está assistindo?': "Who's watching?",
    'Sair da conta': 'Sign out',
    'Início': 'Home',
    'Buscar': 'Search',
    'Busca': 'Search',
    'Biblioteca': 'Library',
    'Ajustes': 'Settings',
    'Trocar perfil': 'Switch profile',
    'Alternar perfil': 'Switch profile',
    'Perfil': 'Profile',
    'Voltar': 'Back',
    'Catálogo': 'Catalog',
    'Carregar mais': 'Load more',
    'Salvar na Biblioteca': 'Save to Library',
    'Áudio separado': 'Separate audio',
    'Áudio de outra fonte': 'Audio from another source',
    'Voltar ao áudio da própria stream': 'Back to stream audio',
    'Limpar áudio separado': 'Clear separate audio',
    'Alternar tela cheia': 'Toggle fullscreen',
    'Buscando nos addons…': 'Searching addons…',
    'Buscar filmes, séries': 'Search movies, shows',
    'Buscar filmes, séries...': 'Search movies, shows...',
    'Limpar busca': 'Clear search',
    'Descobrir': 'Discover',
    'Tipo': 'Type',
    'Gênero': 'Genre',
    'Calendário de estreias': 'Release calendar',
    'Alternar Fileiras / Grade': 'Toggle Rows / Grid',
    'Sincronizar biblioteca': 'Sync library',
    'Seções da biblioteca': 'Library sections',
    'Salvo': 'Saved',
    'Nuvem': 'Cloud',
    'Seguindo': 'Following',
    'Todos os tipos': 'All types',
    'Filtrar por tipo': 'Filter by type',
    'Filmes': 'Movies',
    'Séries': 'Series',
    'Filtrar por assistidos': 'Filter by watched',
    'Assistidos: Todos': 'Watched: All',
    'Assistidos': 'Watched',
    'Não assistidos': 'Unwatched',
    'Ordenar biblioteca': 'Sort library',
    'Adicionados recentemente': 'Recently added',
    'Adicionados mais antigos': 'Oldest added',
    'Título A–Z': 'Title A–Z',
    'Título Z–A': 'Title Z–A',
    'Ano de lançamento': 'Release year',
    'Lista do MDBList': 'MDBList list',
    'Atualizar nuvem': 'Refresh cloud',
    'Buscar arquivos na nuvem…': 'Search cloud files…',
    'Nome (A–Z)': 'Name (A–Z)',
    'Função: Todas': 'Role: All',
    'Atuação': 'Acting',
    'Direção & Equipe': 'Directing & Crew',
    'Elenco': 'Cast',
    'Configurações': 'Settings',
    'Buscar configurações': 'Search settings',
    'Buscar configurações...': 'Search settings...',
    'Você': 'You',
    'Conta': 'Account',
    'Conta e status de sincronização': 'Account and sync status',
    'Mude para um perfil diferente.': 'Switch to a different profile.',
    'Sessão em grupo': 'Group session',
    'Junte-se a amigos com um código da sessão': 'Join friends with a session code',
    'Visual': 'Visual',
    'Aparência': 'Appearance',
    'Temas, cores e modo AMOLED': 'Themes, colors, and AMOLED mode',
    'Temas, cores, idioma e modo AMOLED': 'Themes, colors, language, and AMOLED mode',
    'Idioma': 'Language',
    'Idioma do aplicativo': 'App language',
    'Alterne o idioma de toda a interface entre Português e Inglês.': 'Switch the entire interface language between Portuguese and English.',
    'Layout': 'Layout',
    'Início, cartões, detalhes, streams e navegação': 'Home, cards, details, streams, and navigation',
    'Mídia': 'Media',
    'Addons e conteúdo': 'Addons & content',
    'Gerenciar addons e fontes de descoberta': 'Manage addons and discovery sources',
    'Plugins': 'Plugins',
    'Repositórios e scrapers JavaScript': 'JavaScript repositories and scrapers',
    'Reprodução': 'Playback',
    'Player, legendas e reprodução automática': 'Player, subtitles, and auto-play',
    'Serviços': 'Services',
    'Integrações': 'Integrations',
    'Manage available integrations': 'Manage available integrations',
    'Gerenciar integrações disponíveis': 'Manage available integrations',
    'Rastreamento': 'Tracking',
    'Trakt, Simkl, MDBList e biblioteca': 'Trakt, Simkl, MDBList, and library',
    'Sistema': 'System',
    'Rede & Sistema': 'Network & System',
    'DNS, diagnóstico e atualizações': 'DNS, diagnostics, and updates',
    'Conta & perfis': 'Account & profiles',
    'Conta Nuvio': 'Nuvio Account',
    'Status': 'Status',
    'Perfil ativo': 'Active profile',
    'Biblioteca & gosto': 'Library & taste',
    'Insights do perfil': 'Profile insights',
    'Veja a biblioteca ativa, histórico e análise de gosto do perfil selecionado.': 'View the active library, watch history, and taste insights for the selected profile.',
    'Ver insights': 'View insights',
    'Aparência & tema': 'Appearance & theme',
    'Tela': 'Display',
    'AMOLED Black (preto puro)': 'AMOLED Black (pure black)',
    'Fundo preto absoluto (#000000) em telas OLED.': 'Use pure black background (#000000) for OLED displays.',
    'Paleta de tema': 'Theme palette',
    'Escolha uma paleta predefinida ou personalize as cores.': 'Choose a preset palette or customize colors.',
    'Destaque': 'Accent',
    'Secundária': 'Secondary',
    'Sutil': 'Subtle',
    'Aplicar tema': 'Apply theme',
    'Layout & navegação': 'Layout & navigation',
    'Barra de navegação': 'Navigation bar',
    'Prévia da navegação': 'Navigation preview',
    'Toque na barra para testar.': 'Tap the bar to test.',
    'Brilho de vidro': 'Glass glow',
    'Adiciona uma luz suave ao redor da barra flutuante.': 'Adds a subtle glow around the floating bar.',
    'Concluído': 'Done',
    'Navegação desktop': 'Desktop navigation',
    'Estilo do menu principal': 'Main menu style',
    'Barra lateral ou barra superior flutuante.': 'Sidebar or floating top bar.',
    'Barra Lateral (Sidebar)': 'Sidebar',
    'Barra Superior Flutuante': 'Floating Top Bar',
    'Comportamento da barra lateral': 'Sidebar behavior',
    'Adaptativa, sempre expandida ou sempre compacta.': 'Adaptive, always expanded, or always compact.',
    'Adaptativa (hover)': 'Adaptive (hover)',
    'Sempre expandida': 'Always expanded',
    'Sempre compacta': 'Always compact',
    'Modo da biblioteca': 'Library mode',
    'Escolha entre a biblioteca Clássico (original) ou o modo Simkl.': 'Choose between Classic (original) or Simkl library mode.',
    'Clássico': 'Classic',
    'Ajuste o layout da Home, a visibilidade do conteúdo e o comportamento dos pôsteres.': 'Adjust Home layout, content visibility, and poster behavior.',
    'Coleções': 'Collections',
    'Crie agrupamentos personalizados de catálogos com pastas exibidos na Home.': 'Create custom catalog folders displayed on Home.',
    'Continuar Assistindo': 'Continue Watching',
    'Configurações da seção Continuar Assistindo.': 'Continue Watching section settings.',
    'Ajuste a largura dos cards e o raio dos cantos.': 'Adjust poster card width and corner radius.',
    'Configure os cards de prévia dos pôsteres.': 'Configure poster hover preview cards.',
    'Detalhes & streams': 'Details & streams',
    'Mostrar ícone do addon nos cards de stream': 'Show addon icon on stream cards',
    'Mostrar badges de qualidade/tamanho nos streams': 'Show quality/size badges on streams',
    'Fundo da tela de Detalhes': 'Details screen background',
    'Cinematográfico': 'Cinematic',
    'Cor Dominante': 'Dominant Color',
    'Fundo da tela de Streams': 'Streams screen background',
    'Capa do filme/série': 'Movie/show artwork',
    'Fundo padrão escuro': 'Default dark background',
    'Tela de detalhes': 'Details screen',
    'Cards de episódio': 'Episode cards',
    'Escolha como os episódios aparecem na tela de detalhes.': 'Choose how episodes appear on the details screen.',
    'Cards horizontais com arte de fundo': 'Horizontal cards with backdrop art',
    'Lista': 'List',
    'Cards empilhados com foco em detalhes': 'Stacked cards focused on details',
    'Desfocar episódios não assistidos': 'Blur unwatched episodes',
    'Seções': 'Sections',
    'Redefinir para padrão': 'Reset to default',
    'Exibir hero section': 'Show hero section',
    'Desligue para começar direto nas linhas.': 'Turn off to start directly on catalog rows.',
    'Catálogo do hero': 'Hero catalog',
    'De qual catálogo vêm os destaques do banner.': 'Which catalog supplies the banner highlights.',
    'Linhas da Home': 'Home rows',
    'Ordem e visibilidade': 'Order and visibility',
    'Mova com as setas e oculte com o olho. A Home mostra até 18 linhas; deixe a "For You" em primeiro para ela ficar no topo.': 'Move with arrows and toggle visibility with the eye. Home shows up to 18 rows; keep "For You" first for top placement.',
    'Restaurar padrão': 'Restore default',
    'Continuar assistindo': 'Continue watching',
    'Fileira Continuar Assistindo': 'Continue Watching Row',
    'Formato dos cards': 'Card style',
    'Como os itens em andamento aparecem na Home.': 'How in-progress items appear on Home.',
    '16:9 · título e progresso sobre a arte.': '16:9 · title and progress over artwork.',
    'Panorâmico estilo TV, com temporada, episódio e progresso.': 'Widescreen TV style, with season, episode, and progress.',
    '2:3 · foco só na arte do pôster.': '2:3 · focus on poster artwork only.',
    'Cards da Home': 'Home cards',
    'Pré-visualização ao vivo': 'Live preview',
    'Largura do card': 'Card width',
    'Tamanho dos pôsteres nas fileiras da Home.': 'Poster size in Home rows.',
    'Compacto': 'Compact',
    'Denso': 'Dense',
    'Padrão': 'Default',
    'Equilibrado': 'Balanced',
    'Raio dos cantos': 'Corner radius',
    'Arredondamento dos pôsteres.': 'Poster corner rounding.',
    'Reto': 'Sharp',
    'Arredondado': 'Rounded',
    'Bem arredondado': 'Extra rounded',
    'Prévia dos pôsteres': 'Poster previews',
    'Hover preview nos pôsteres': 'Hover preview on posters',
    'Prévia animada ao passar o mouse nos cards da Home.': 'Animated preview when hovering Home cards.',
    'Visão geral': 'Overview',
    'Ativos': 'Active',
    'Catálogos': 'Catalogs',
    'Adicionar addon': 'Add addon',
    'Instalar': 'Install',
    'Instalados': 'Installed',
    'Repositórios': 'Repositories',
    'Ativar plugins': 'Enable plugins',
    'Habilita repositórios e scrapers JavaScript.': 'Enables JavaScript repositories and scrapers.',
    'Adicionar repo': 'Add repo',
    'Repositórios instalados': 'Installed repositories',
    'Sincronização automática de legenda': 'Automatic subtitle sync',
    'Ajuste a legenda do addon ao tempo das legendas do vídeo.': 'Sync addon subtitles to the video subtitle timing.',
    'Busca da sincronização automática: Aprofundada': 'Auto-sync search: Deep',
    'Continua comparando outras legendas e faixas incorporadas em busca de uma correspondência mais precisa antes de sincronizar. Apenas correspondências confiáveis são aplicadas.': 'Keeps comparing other subtitles and embedded tracks for a more accurate match before syncing. Only reliable matches are applied.',
    'Melhorias de vídeo': 'Video enhancements',
    'Melhorias de vídeo podem aumentar o uso de CPU e GPU. Modos de maior qualidade funcionam melhor em hardware capaz. Se a reprodução engasgar, tente um modo mais leve ou desative as melhorias.': 'Video enhancements may increase CPU and GPU usage. Higher quality modes work best on capable hardware. If playback stutters, try a lighter mode or disable enhancements.',
    'Upscaler de anime': 'Anime upscaler',
    'Somente anime': 'Anime only',
    'Desativado': 'Disabled',
    'Todos os vídeos': 'All videos',
    'Modo de ampliação': 'Upscale mode',
    'Suave e claro': 'Smooth & crisp',
    'Leve': 'Light',
    'Nítido': 'Sharp',
    'Interpolação de movimento (SVP)': 'Motion interpolation (SVP)',
    'Requer SVP Manager em execução e mpv com VapourSynth.': 'Requires running SVP Manager and mpv with VapourSynth.',
    'Usar configuração personalizada do mpv': 'Use custom mpv configuration',
    'Aplica sua configuração salva quando o player abre.': 'Applies your saved configuration when the player opens.',
    'Configuração personalizada do mpv': 'Custom mpv configuration',
    'Defina qualquer opção do mpv, como shaders, filtros, escala, HDR, legendas e cache.': 'Define any mpv option such as shaders, filters, scaling, HDR, subtitles, and cache.',
    'Prévias ao navegar no vídeo (Seekr.tv)': 'Seek previews (Seekr.tv)',
    'Prévias ao navegar no vídeo': 'Video seek previews',
    'Mostra uma faixa de miniaturas ao arrastar a linha do tempo.': 'Shows a thumbnail strip when scrubbing the timeline.',
    'Chave de API do Seekr': 'Seekr API Key',
    'Necessária para buscar as miniaturas no Seekr.tv.': 'Required to fetch thumbnails from Seekr.tv.',
    'Mostrar prévias ao arrastar na linha do tempo': 'Show previews when dragging timeline',
    'Mostrar prévias ao passar o mouse': 'Show previews on hover',
    'Mostrar prévias ao avançar ou voltar pelo teclado': 'Show previews when seeking with keyboard',
    'Quantidade de miniaturas': 'Thumbnail count',
    'Miniaturas exibidas na faixa de prévia.': 'Thumbnails shown in the preview strip.',
    'Tamanho das prévias': 'Preview size',
    'Pequeno (75%)': 'Small (75%)',
    'Médio (100%)': 'Medium (100%)',
    'Grande (125%)': 'Large (125%)',
    'Abrir sempre no player externo': 'Always open in external player',
    'Usa o mpv instalado no sistema em vez do player integrado.': 'Uses the system mpv instead of the built-in player.',
    'Overlay de pausa ("Você está assistindo")': 'Pause overlay ("You are watching")',
    'Cartão de próximo episódio': 'Next episode card',
    'Segurar mouse/Espaço para acelerar vídeo': 'Hold mouse/Space to speed up video',
    'Velocidade ao segurar': 'Hold speed',
    'Caminho do player externo': 'External player path',
    'Deixe vazio para usar o player integrado.': 'Leave empty to use built-in player.',
    'Automático (player integrado)': 'Automatic (built-in player)',
    'Seleção de streams': 'Stream selection',
    'Reutilizar último link': 'Reuse last link',
    'Reproduzir automaticamente sua última stream funcional para este mesmo filme/episódio enquanto o cache estiver válido.': 'Automatically play your last working stream for this movie/episode while cached.',
    'Duração do cache do último link': 'Last link cache duration',
    '1 hora': '1 hour',
    '6 horas': '6 hours',
    '1 dia': '1 day',
    '3 dias': '3 days',
    '7 dias': '7 days',
    'Seleção automática de stream': 'Auto-select stream',
    'Reproduzir a primeira stream que casar com o padrão regex.': 'Play the first stream matching the regex pattern.',
    'Padrão regex': 'Regex pattern',
    'Aplicado ao nome, título e descrição de cada stream. Aceita o prefixo (?i) para ignorar maiúsculas.': 'Matched against stream name, title, and description. Supports (?i) case-insensitive prefix.',
    'Tentar próxima fonte se a atual falhar': 'Try next source if current fails',
    'Avança automaticamente caso uma stream falhe ou dê timeout.': 'Automatically falls back if a stream fails or times out.',
    'Máximo de fontes alternativas': 'Max fallback sources',
    'Tempo limite para iniciar o vídeo (segundos)': 'Source start timeout (seconds)',
    'Áudio & idiomas': 'Audio & languages',
    'Idioma preferido de áudio': 'Preferred audio language',
    'Usado para selecionar automaticamente a faixa de áudio.': 'Used to automatically select the audio track.',
    'Idioma do dispositivo': 'Device language',
    'Áudio original': 'Original audio',
    'Português (Brasil)': 'Portuguese (Brazil)',
    'Português': 'Portuguese',
    'Inglês': 'English',
    'Espanhol': 'Spanish',
    'Francês': 'French',
    'Alemão': 'German',
    'Italiano': 'Italian',
    'Japonês': 'Japanese',
    'Coreano': 'Korean',
    'Chinês': 'Chinese',
    'Russo': 'Russian',
    'Árabe': 'Arabic',
    'Turco': 'Turkish',
    'Polonês': 'Polish',
    'Holandês': 'Dutch',
    'Tailandês': 'Thai',
    'Indonésio': 'Indonesian',
    'Sueco': 'Swedish',
    'Ucraniano': 'Ukrainian',
    'Idioma secundário de áudio': 'Secondary audio language',
    'Usado quando a primeira opção não existe no arquivo.': 'Used when the primary language is unavailable.',
    'Nenhum': 'None',
    'Modo noturno (normalizar volume)': 'Night mode (normalize volume)',
    'Deixa explosões e sussurros no mesmo nível.': 'Balances loud explosions and quiet dialogue.',
    'Desligado': 'Off',
    'Baixo': 'Low',
    'Médio': 'Medium',
    'Alto': 'High',
    'Legendas': 'Subtitles',
    'Idioma preferido de legenda': 'Preferred subtitle language',
    'Faixa escolhida automaticamente ao abrir o vídeo.': 'Track chosen automatically when opening a video.',
    'Nenhuma (desligada)': 'None (disabled)',
    'Apenas forçadas': 'Forced only',
    'Idioma secundário de legenda': 'Secondary subtitle language',
    'Usado quando a primeira opção não existe.': 'Used when the first option is unavailable.',
    'Selecionar legenda automaticamente': 'Auto-select subtitle',
    'Escolhe uma faixa compatível assim que o vídeo abre.': 'Picks a matching track as soon as video opens.',
    'Remover marcações SDH': 'Strip SDH cues',
    'Tira descrições de som como [música] e (passos).': 'Removes sound descriptions like [music] and (footsteps).',
    'Pular abertura & segmentos': 'Skip intro & segments',
    'Exibir botão "Pular abertura / encerramento"': 'Show "Skip intro / outro" button',
    'Pular abertura automaticamente': 'Auto-skip intro',
    'Pular recapitulação automaticamente': 'Auto-skip recap',
    'Pular encerramento / créditos automaticamente': 'Auto-skip outro / credits',
    'Usar AniSkip para animes': 'Use AniSkip for anime',
    'URL da API IntroDB': 'IntroDB API URL',
    'Opcional.': 'Optional.',
    'Chave da API IntroDB': 'IntroDB API Key',
    'Opcional, usada para enviar segmentos.': 'Optional, used to submit segments.',
    'Aparência padrão das legendas': 'Default subtitle appearance',
    'Tamanho da fonte': 'Font size',
    'Em sp.': 'In sp.',
    'Negrito': 'Bold',
    'Contorno': 'Outline',
    'Sombra projetada': 'Drop shadow',
    'Salvar ajustes de reprodução': 'Save playback settings',
    'Enriquecimento do TMDB': 'TMDB enrichment',
    'Controles de enriquecimento de metadados': 'Metadata enrichment controls',
    'Usar metadados do TMDB': 'Use TMDB metadata',
    'Chave de API do TMDB (também usada pelos plugins JS)': 'TMDB API Key (also used by JS plugins)',
    'Idioma dos metadados': 'Metadata language',
    'Usar título, sinopse e data de estreia': 'Use title, overview, and release date',
    'Usar pôster e imagem de fundo': 'Use poster and backdrop image',
    'Coleções de filmes': 'Movie collections',
    'Títulos semelhantes': 'Similar titles',
    'Pôsteres das temporadas': 'Season posters',
    'Informações de episódios': 'Episode info',
    'Emissoras': 'Networks',
    'Produtoras': 'Production companies',
    'Elenco e personagens': 'Cast & crew',
    'Gêneros, duração, idioma e situação': 'Genres, runtime, language, and status',
    'Notas do MDBList': 'MDBList ratings',
    'Provedores externos de notas': 'External rating providers',
    'Mostrar notas externas nos detalhes': 'Show external ratings on details',
    'Mostrar notas também no destaque da tela inicial': 'Also show ratings on Home hero',
    'Chave de API do MDBList': 'MDBList API Key',
    'PROVEDORES EXTERNOS DE NOTAS': 'EXTERNAL RATING PROVIDERS',
    'Serviços conectados': 'Connected services',
    'Conecte contas para links e acesso à biblioteca': 'Connect accounts for links and library access',
    'Estas integrações são experimentais e podem ser mantidas, alteradas ou removidas posteriormente.': 'These integrations are experimental and may be changed or removed later.',
    'Biblioteca na nuvem': 'Cloud library',
    'Navegue e reproduza arquivos que já estão nas suas contas conectadas.': 'Browse and play files already in your connected accounts.',
    'Resolver links reproduzíveis': 'Resolve playable links',
    'Solicita links reproduzíveis a um serviço conectado quando um resultado precisar. Isso pode adicionar o item a esse serviço.': 'Requests playable links from a connected service when needed. This may add the item to that service.',
    'Contas': 'Accounts',
    'Saiba mais': 'Learn more',
    'Ative a biblioteca na nuvem e abra Biblioteca → Arquivos na nuvem para reproduzir seus vídeos. Para resolver magnets, o player consulta primeiro o Torbox e depois o Premiumize entre as contas conectadas.': 'Enable cloud library and open Library → Cloud to play your videos. To resolve magnets, the player checks Torbox first and then Premiumize among connected accounts.',
    'Não conectado': 'Not connected',
    'Conecte o Simkl para sincronizar listas, histórico de visualização, progresso de reprodução e scrobbles.': 'Connect Simkl to sync lists, watch history, playback progress, and scrobbles.',
    'Client ID do aplicativo Simkl': 'Simkl App Client ID',
    '↻ Sincronizar agora': '↻ Sync now',
    'Conectar ao Simkl': 'Connect to Simkl',
    'Acessar o Simkl': 'Open Simkl',
    'Desconectar': 'Disconnect',
    'Como funciona a sincronização': 'How sync works',
    'Escolha abaixo quais dados usar do Simkl neste perfil. A biblioteca salva títulos na lista para assistir. A fonte de progresso lê o histórico e envia a atividade do player integrado para retomar em outros dispositivos. Sincronizar agora atualiza listas, histórico, notas e progresso.': 'Choose below which Simkl data to use on this profile. Library saves titles to your watchlist. Progress source reads watch history and sends built-in player activity to resume across devices.',
    'Sincronize o histórico de visualização e o progresso de reprodução entre dispositivos': 'Sync watch history and playback progress across devices',
    'Salvar': 'Save',
    '↻ Sincronizar MDBList agora': '↻ Sync MDBList now',
    'Conectar MDBList': 'Connect MDBList',
    'Acessar MDBList': 'Open MDBList',
    'Fontes': 'Sources',
    'Fonte da biblioteca': 'Library source',
    'Escolha qual biblioteca usar para salvar e visualizar sua coleção (Nuvio, Simkl ou MDBList)': 'Choose which library to save and view your collection (Nuvio, Simkl, or MDBList)',
    'Progresso de reprodução': 'Playback progress',
    'Escolha qual fonte de progresso controla retomar e continuar assistindo (Nuvio, Simkl ou MDBList)': 'Choose which progress source controls resume and continue watching (Nuvio, Simkl, or MDBList)',
    'Fonte dos títulos semelhantes': 'Similar titles source',
    'Escolha de onde vêm as recomendações nas páginas de detalhes': 'Choose where detail page recommendations come from',
    'Notas pessoais': 'Personal ratings',
    'Onde suas notas são salvas e exibidas': 'Where your ratings are saved and displayed',
    'Recursos do Simkl': 'Simkl features',
    'Preferência de ID de anime': 'Anime ID preference',
    'Escolha qual ID externo será usado como identificador principal para animes.': 'Choose which external ID is used as the primary anime identifier.',
    'Preferir TVDB': 'Prefer TVDB',
    'Preferir IMDb': 'Prefer IMDb',
    'Preferir MyAnimeList': 'Prefer MyAnimeList',
    'Preferir Kitsu': 'Prefer Kitsu',
    'Editor e sincronização': 'Editor and sync',
    'Crie ou importe agrupamentos personalizados de catálogos exibidos na página inicial. Ao salvar conectado na sua conta Nuvio, as coleções são enviadas para a nuvem do perfil (com fallback local quando offline/convidado).': 'Create or import custom catalog folders shown on Home. When signed in, collections sync to your Nuvio profile cloud (with local fallback offline).',
    'Salvar e sincronizar': 'Save and sync',
    'Editar as da conta': 'Edit account ones',
    'Recarregar da conta': 'Reload from account',
    'Limpar locais': 'Clear local',
    'Sincronizadas na conta Nuvio': 'Synced to Nuvio account',
    'Carregando…': 'Loading…',
    'Coleções puxadas da sua conta Nuvio + coleções locais exibidas na página inicial.': 'Collections synced from your Nuvio account + local collections displayed on Home.',
    'Importar': 'Import',
    'Fechar': 'Close',
    'Aplicativo': 'Application',
    'Versão': 'Version',
    'Nuvio Rust — a mesma marcação de versão do NuvioMobile (nome + build).': 'Nuvio Rust — matching NuvioMobile version numbering (name + build).',
    'DNS do aplicativo': 'App DNS',
    'Servidor DNS': 'DNS Server',
    'Usado para addons, catálogos, plugins e metadados. Padrão inicial: Cloudflare (1.1.1.1).': 'Used for addons, catalogs, plugins, and metadata. Default: Cloudflare (1.1.1.1).',
    'Personalizado': 'Custom',
    'Sistema (SO)': 'System (OS)',
    'DNS personalizado (IP ex: 1.1.1.1 ou URL DoH https://...)': 'Custom DNS (IP e.g. 1.1.1.1 or DoH URL https://...)',
    'Salvar DNS': 'Save DNS',
    'Avançado': 'Advanced',
    'Mostra no seu perfil do Discord o que você está navegando ou assistindo. Desativado por padrão.': 'Shows what you are browsing or watching on your Discord profile. Disabled by default.',
    'Estilo de presença': 'Presence style',
    'Assistindo': 'Watching',
    'Jogando': 'Playing',
    'Atividade compartilhada': 'Shared activity',
    'Toda a atividade': 'All activity',
    'Somente reprodução': 'Playback only',
    'Pôster vertical completo': 'Full vertical poster',
    'Exibe o pôster inteiro no Discord sem cortar em quadrado.': 'Displays the full poster on Discord without square cropping.',
    'Mostrar miniatura do episódio': 'Show episode thumbnail',
    'Exibe a imagem do episódio ao lado do pôster no Discord.': 'Shows the episode thumbnail next to the poster on Discord.',
    'Mostrar nome do episódio': 'Show episode title',
    'Exibe o número e o nome do episódio no Discord. Ao desativar, mostra Assistindo ou Pausado.': 'Shows episode number and title on Discord. When off, shows Watching or Paused.',
    'Status da conexão': 'Connection status',
    'Desativada.': 'Disabled.',
    'Conectar agora': 'Connect now',
    'Como funciona no PC': 'How it works on PC',
    'O Discord não permite login web para status. Abra o Discord, Vesktop ou WebCord no PC e clique em': 'Discord does not allow web login for Rich Presence. Open Discord, Vesktop, or WebCord on PC and click',
    '(ou use o bridge arRPC se abrir pelo navegador). No Serein, ative Game Activity antes.': '(or use the arRPC bridge if opening in browser). In Serein, enable Game Activity first.',
    'Diagnóstico': 'Diagnostics',
    'Métricas de runtime': 'Runtime metrics',
    'Mede CPU/memória do app e do WebKit e o estado do player (VO, upscale). O monitor coleta amostras a cada 30 s.': 'Measures app/WebKit CPU & memory and player state (VO, upscale). Samples every 30s.',
    'Medir agora': 'Measure now',
    'Atualizações': 'Updates',
    'Versão do aplicativo': 'App version',
    'Verifique se há uma nova versão no GitHub Releases.': 'Check for a new version on GitHub Releases.',
    'Verificar atualizações': 'Check for updates',
    'Entrar em uma sessão em grupo': 'Join a group session',
    'Insira o código de 6 caracteres que seu amigo compartilhou.': 'Enter the 6-character code your friend shared.',
    'As sessões em grupo são experimentais e podem não funcionar como esperado.': 'Group sessions are experimental and may not work as expected.',
    'Para ser o anfitrião, inicie uma sessão pelo player.': 'To host, start a session from the player.',
    'Sala atual': 'Current room',
    'Nenhuma sala ativa.': 'No active room.',
    'Código da sala': 'Room code',
    'Quem está junto': 'Who is watching',
    'Sair da sala': 'Leave room',
    'Sair': 'Leave',
    'Encerrar': 'End',
    'Reproduzindo': 'Playing',
    'Iniciando player integrado…': 'Starting built-in player…',
    'Pausar': 'Pause',
    'Vol': 'Vol',
    'Ajustes do player': 'Player settings',
    'Legenda em negrito': 'Bold subtitles',
    'Tamanho da legenda': 'Subtitle size',
    'Girar tela': 'Rotate screen',
    'Girar': 'Rotate',
    'Mini player (PiP)': 'Mini player (PiP)',
    'Abrir': 'Open',
    'Configurações do provedor': 'Provider settings',
    'Confirmar': 'Confirm',
    'Não': 'No',
    'Sim': 'Yes',
    'Servidor Customizado': 'Custom Server',
    'Informe a URL da sua instância auto-hospedada do Nuvio': 'Enter the URL of your self-hosted Nuvio instance',
    'Conectar': 'Connect',
    'Nova atualização disponível': 'New update available',
    'Preparando download…': 'Preparing download…',
    'Mais tarde': 'Later',
    'Ver no GitHub': 'View on GitHub',
    'Atualizar agora': 'Update now',
    'Filtrar': 'Filter',
    'Fechar Player': 'Close Player',
    'Faixa de Áudio': 'Audio Track',
    'Velocidade': 'Speed',
    'Tela Cheia': 'Fullscreen',
    'Controles do player': 'Player controls',
    'Voltar 10 segundos': 'Rewind 10 seconds',
    'Reproduzir ou pausar': 'Play or pause',
    'Avançar 10 segundos': 'Forward 10 seconds',
    'Expandir player': 'Expand player',
    'Fechar player': 'Close player',
    'Diminuir legenda': 'Decrease subtitle size',
    'Aumentar legenda': 'Increase subtitle size',
    'Salvar e sincronizar': 'Save and sync',
    'Cole sua chave aqui': 'Paste your key here',
    'Cole sua MDBList API key': 'Paste your MDBList API key',
    'Caractere 1': 'Character 1',
    'Caractere 2': 'Character 2',
    'Caractere 3': 'Character 3',
    'Caractere 4': 'Character 4',
    'Caractere 5': 'Character 5',
    'Caractere 6': 'Character 6',
    'Live TV': 'Live TV',
    'Fonte': 'Source',
    'Playlist M3U / M3U8': 'M3U / M3U8 Playlist',
    'Arquivo local': 'Local file',
    'Guia XMLTV (opcional)': 'XMLTV Guide (optional)',
    'Carregar canais': 'Load channels',
    'Todos os canais': 'All channels',
    'Favoritos': 'Favorites',
    'Recentes': 'Recent',
    'Mostrar mais': 'Show more',
    'Buscar canais': 'Search channels',
    'Grupo': 'Group',
    'Filtro': 'Filter',
    'Assistir': 'Watch',
    'Continuar': 'Continue',
    'Detalhes': 'Details',
    'Temporadas': 'Seasons',
    'Episódios': 'Episodes',
    'Ações': 'Actions',
    'Visão geral': 'Overview',
    'Produção': 'Production',
    'Visível': 'Visible',
    'Padrão restaurado.': 'Reset to default.',
    'Não definido': 'Not set',
    'Tema customizado aplicado.': 'Custom theme applied.',
    'Backup importado.': 'Backup imported.',
    'Backup salvo.': 'Backup saved.',
    'Backup copiado.': 'Backup copied.',
    'JSON inválido.': 'Invalid JSON.',
  };

  let currentLang = (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'en' ? 'en' : 'pt';
    } catch {
      return 'pt';
    }
  })();

  const listeners = new Set();
  let isApplying = false;
  let observerQueued = false;
  let domObserver = null;

  function getLang() {
    return currentLang;
  }

  function format(template, vars) {
    if (!vars || typeof template !== 'string') return template;
    return template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
  }

  function t(key, vars) {
    const dict = STRINGS[currentLang] || STRINGS.pt;
    const fallback = STRINGS.pt;
    const raw = dict[key] ?? fallback[key] ?? key;
    return format(raw, vars);
  }

  function shouldSkipNode(node) {
    let cur = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    while (cur && cur.nodeType === Node.ELEMENT_NODE) {
      if (SKIP_TAGS.has(cur.tagName)) return true;
      if (cur.dataset && cur.dataset.i18nSkip !== undefined) return true;
      if (cur.id && SKIP_AUTO_CONTAINERS.has(cur.id)) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function translatePtString(ptText) {
    if (currentLang === 'pt') return ptText;
    const trimmed = ptText.trim();
    if (!trimmed) return ptText;
    const exact = PT_TO_EN[trimmed];
    if (exact !== undefined) {
      const lead = ptText.match(/^\s*/)?.[0] || '';
      const trail = ptText.match(/\s*$/)?.[0] || '';
      return lead + exact + trail;
    }
    return ptText;
  }

  const AUTO_ATTR_SPECS = [
    ['placeholder', 'i18nPlaceholder', '_nuvioOrigPhPt'],
    ['title', 'i18nTitle', '_nuvioOrigTitlePt'],
    ['aria-label', 'i18nAria', '_nuvioOrigAriaPt'],
  ];

  function isSkippedElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.dataset && el.dataset.i18nSkip !== undefined) return true;
    if (el.id && SKIP_AUTO_CONTAINERS.has(el.id)) return true;
    if (el.classList && el.classList.contains('nv-dropdown-menu')) return true;
    return false;
  }

  function translateElementAttrs(el) {
    for (let i = 0; i < AUTO_ATTR_SPECS.length; i++) {
      const [attr, dataKey, origKey] = AUTO_ATTR_SPECS[i];
      if (el.dataset && el.dataset[dataKey]) continue;
      const val = el.getAttribute(attr);
      if (val === null) continue;
      if (el[origKey] === undefined && PT_TO_EN[val.trim()] !== undefined) {
        el[origKey] = val;
      }
      if (el[origKey] !== undefined) {
        const next = currentLang === 'en' ? translatePtString(el[origKey]) : el[origKey];
        if (val !== next) el.setAttribute(attr, next);
      }
    }
  }

  function translateLayer1Element(el) {
    const ds = el.dataset;
    if (!ds) return;
    if (ds.i18n) {
      const next = t(ds.i18n);
      if (el.textContent !== next) el.textContent = next;
    }
    if (ds.i18nPlaceholder) {
      const next = t(ds.i18nPlaceholder);
      if (el.getAttribute('placeholder') !== next) el.setAttribute('placeholder', next);
    }
    if (ds.i18nTitle) {
      const next = t(ds.i18nTitle);
      if (el.getAttribute('title') !== next) el.setAttribute('title', next);
    }
    if (ds.i18nAria) {
      const next = t(ds.i18nAria);
      if (el.getAttribute('aria-label') !== next) el.setAttribute('aria-label', next);
    }
  }

  function applyDom(root = document.body) {
    if (!root || isApplying) return;
    if (root !== document.body && shouldSkipNode(root)) return;
    isApplying = true;
    if (domObserver) domObserver.disconnect();
    try {
      const nextHtmlLang = currentLang === 'en' ? 'en' : 'pt-BR';
      if (document.documentElement.lang !== nextHtmlLang) {
        document.documentElement.lang = nextHtmlLang;
      }

      // Layer 1: explicit data-i18n attributes (also matches <input> placeholders)
      if (root.nodeType === Node.ELEMENT_NODE) translateLayer1Element(root);
      root.querySelectorAll('[data-i18n], [data-i18n-placeholder], [data-i18n-title], [data-i18n-aria]').forEach(translateLayer1Element);

      // Layer 2: single TreeWalker that rejects skipped subtrees in O(1)
      const selectsToSync = [];
      if (root.nodeType === Node.ELEMENT_NODE && !isSkippedElement(root)) {
        translateElementAttrs(root);
        if (root.tagName === 'SELECT' && root.dataset?.nvDropdownUpgraded === '1') {
          selectsToSync.push(root);
        }
      }
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
        {
          acceptNode(node) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              return isSkippedElement(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
            }
            return NodeFilter.FILTER_ACCEPT;
          },
        },
      );
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          translateElementAttrs(node);
          if (node.tagName === 'SELECT' && node.dataset?.nvDropdownUpgraded === '1') {
            selectsToSync.push(node);
          }
          continue;
        }
        const parent = node.parentElement;
        if (!parent || parent.dataset?.i18n) continue;
        if (node._nuvioOrigPt === undefined) {
          const val = node.nodeValue || '';
          const trimmed = val.trim();
          if (trimmed && PT_TO_EN[trimmed] !== undefined) {
            node._nuvioOrigPt = val;
          }
        }
        if (node._nuvioOrigPt !== undefined) {
          const next = currentLang === 'en' ? translatePtString(node._nuvioOrigPt) : node._nuvioOrigPt;
          if (node.nodeValue !== next) node.nodeValue = next;
        }
      }

      // Sync custom upgraded dropdown labels (<select>) without rebuilding closed menus
      for (let i = 0; i < selectsToSync.length; i++) {
        selectsToSync[i].dispatchEvent(new CustomEvent('nv-i18n-sync'));
      }

      // Sync auth language pill if present
      if (root === document.body) {
        const authLangBtn = document.getElementById('btn-auth-lang');
        if (authLangBtn) {
          const nextAuthText = currentLang === 'en' ? 'EN' : 'PT';
          const nextAuthTitle = currentLang === 'en' ? 'Language: English (click to switch)' : 'Idioma: Português (clique para alternar)';
          if (authLangBtn.textContent !== nextAuthText) authLangBtn.textContent = nextAuthText;
          if (authLangBtn.title !== nextAuthTitle) authLangBtn.title = nextAuthTitle;
        }
        const settingsLangSel = document.getElementById('set-app-language');
        if (settingsLangSel && settingsLangSel.value !== currentLang) {
          settingsLangSel.value = currentLang;
        }
      }
    } finally {
      if (domObserver && document.body) {
        domObserver.takeRecords();
        domObserver.observe(document.body, { childList: true, subtree: true });
      }
      isApplying = false;
    }
  }

  function setLang(lang) {
    const next = lang === 'en' ? 'en' : 'pt';
    const changed = next !== currentLang;
    currentLang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    if (!changed) return next;
    applyDom(document.body);
    for (const cb of listeners) {
      try { cb(next); } catch {}
    }
    return next;
  }

  function onChange(cb) {
    if (typeof cb === 'function') listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function initObserver() {
    if (!document.body || typeof MutationObserver === 'undefined' || domObserver) return;
    const pendingRoots = new Set();
    domObserver = new MutationObserver((mutations) => {
      if (isApplying || currentLang === 'pt') return;
      for (let i = 0; i < mutations.length; i++) {
        const added = mutations[i].addedNodes;
        if (!added || added.length === 0) continue;
        for (let j = 0; j < added.length; j++) {
          const n = added[j];
          const target = n.nodeType === Node.ELEMENT_NODE ? n : n.parentElement;
          if (!target || isSkippedElement(target)) continue;
          pendingRoots.add(target);
        }
      }
      if (pendingRoots.size === 0 || observerQueued) return;
      observerQueued = true;
      queueMicrotask(() => {
        observerQueued = false;
        const roots = Array.from(pendingRoots);
        pendingRoots.clear();
        if (currentLang === 'pt') return;
        if (roots.length > 24 || roots.includes(document.body)) {
          applyDom(document.body);
          return;
        }
        for (let i = 0; i < roots.length; i++) {
          if (roots[i].isConnected) applyDom(roots[i]);
        }
      });
    });
    domObserver.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applyDom(document.body);
      initObserver();
    });
  } else {
    applyDom(document.body);
    initObserver();
  }

  window.nuvioI18n = { t, getLang, setLang, applyDom, onChange, format };
})();
