# Contexto atual — 31/12/2026

Leia este resumo, o [plano](PLANO-MELHORIAS.md) e o [índice do código](ARCHITECTURE.md). [AGENTS.md](../AGENTS.md) continua obrigatório. Históricos preservam as evidências anteriores.

## Próxima fase aprovada (ainda não iniciada): rebranding `NEXUS` v2.0

- **Direção aprovada pelo usuário (31/12/2026, somente estudo — nenhum código alterado):**
  - Marca simplificada para **`NEXUS`** (sem o visual genérico gamer/neon de IA).
  - Sistema visual híbrido com alternância de tema **Escuro** (grafite fosco tátil + acento Laranja Internacional `#FF4F00`, estilo Braun/Teenage Engineering) e **Claro** (alabastro/grafite com janela óptica escura para prévia RGB), mantendo o **Mapa** ultra-limpo e monocromático (estilo Linear) para que a luz seja a única cor vibrante.
  - Nova navegação enxuta (**5 abas principais**): `Iluminação`, `Mapa`, `Dispositivos`, `Perfis`, `Ventilação` + **`Configurações`** fixo no rodapé com 3 sub-abas (`Geral · Rede & Alexa · Sistema`). Sem slogans na lateral (`MAKE LIGHT YOURS.`) nem títulos poéticos nos cards.
  - **Telefone e tablet (PWA na LAN):** mesma identidade híbrida (Claro/Escuro salvos por dispositivo), controles grandes para toque, barra inferior limpa de **4 itens** no modo convidado (`Luz`, `Mapa`, `Peças`, `Perfis`, sem abas administrativas) e layout responsivo com barra lateral recolhível no tablet.
  - Desmembrar `Experiências` (Áudio em `Iluminação`, WLED em `Dispositivos`, regras por app em `Perfis`; decidir destino de Live/Cenas ao iniciar o lote) e absorver `Conexões` em `Configurações → Rede & Alexa`.
  - **Próximo passo:** amadurecer o escopo detalhado e executar em lotes isolados na próxima sessão (preservando os contratos de backend, `data-i18n` PT/EN e testes Playwright).

## Entrega encerrada: versão oficial v1.0.3 (31/12/2026)

- **Validação física confirmada pelo usuário (31/12/2026):** após instalar o build local de teste com recusa rápida na porta `443`, o usuário confirmou resposta imediata no Echo real sem erro de voz e sem desligamento automático. As métricas reais em **Últimas consultas do Echo** caíram de **`20.035 ms`** para **`47 ms`** no ciclo completo (`2× 443 RST` + `PUT` + `2× 443 RST` + `GET`, ~425× mais rápido).
- **Decisões do usuário (31/12/2026):**
  - Publicar oficialmente a **`v1.0.3`** com essa correção.
  - Remover o rótulo `DESENVOLVIMENTO / RESFRIAMENTO` (e referências a experimental) da aba **Ventilação** e enxugar textos excessivos em toda a interface do aplicativo (PT/EN).
- **O que mudou nesta preparação:**
  - `server/alexa.js`, `scripts/ports.ps1`, `public/app.js`, `public/en.js`: recusa rápida TCP RST na porta `443` quando a ponte HTTP roda na porta `80` (regra `LocalSubnet` restrita ao `node.exe`, removida ao trocar de porta ou desinstalar), `HUE_DEVICE_TYPE` = `urn:schemas-upnp-org:device:Basic:1`, contador `httpsRejects` e exibição de `ligar`/`apagar` + `TLS · RST` em **Últimas consultas do Echo**.
  - `public/index.html`, `public/cooling.js`, `public/app.js`, `public/en.js`: `DESENVOLVIMENTO / RESFRIAMENTO` → `NEXUS / VENTILAÇÃO`, parágrafos redundantes removidos/encurtados em todas as abas e diálogos (mantendo controles, acessibilidade e avisos de segurança como estrobo), e `100%` das chaves `data-i18n` cobertas em `public/en.js` (326/326, incluindo `Modo` e `Perfil`).
  - Versão atualizada de `1.0.2` para `1.0.3` em `package.json`, `package-lock.json`, `native/AppInfo.cs`, `native/NexusDiagnostic.cs`, `installer/NexusRGB.iss`, `installer/backup-before-upgrade.ps1`, `README.md`, `README-en.md`, `README-pt.md`, `docs/en/README.md`, `docs/ASSINATURA.md`, `docs/COMERCIAL.md`, `docs/DESENVOLVIMENTO.md`, `docs/VENTILACAO.md`, `docs/en/COOLING.md`, `docs/PLANO-MELHORIAS.md`, `docs/ALEXA.md`, `docs/en/ALEXA.md` e novas notas em `docs/releases/v1.0.3.md`.
  - Testes atualizados: `tests/alexa.test.js`, `tests/alexa-http.test.js`, `tests/port-settings.test.js` e `tests/ui/alexa-diagnostics.spec.js`.
- **Testes locais aprovados (antes da tag):**
  - `node scripts/check-release.cjs v1.0.3`: `{"tag":"v1.0.3","version":"1.0.3","prerelease":false}`.
  - Cobertura `data-i18n` em `public/en.js`: **326/326** chaves (`MISSING=0`).
  - `npm.cmd audit --audit-level=moderate`: 0 vulnerabilidades.
  - `npm.cmd test`: **337/337** aprovados (0 falhas, 0 pulados, 89,9 s).
  - `npm.cmd run test:ui`: **80/80** aprovados (Edge Playwright, 2,0 min).
  - `npm.cmd run test:supervisor`: aprovado (28 s).
- **Publicação e workflows verificados (commit/tag `34435b92adac752e25ccbed6a2c072b8fdf8ca07`):**
  - [Release oficial v1.0.3](https://github.com/JonJonGf/nexus-rgb/releases/tag/v1.0.3) (`latest`, `draft: false`, `prerelease: false`), com 5 assets oficiais.
  - [CI main `52959553245`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52959553245): `success`.
  - [CodeQL main `52959553265`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52959553265): `success` (`actions`, `csharp`, `javascript-typescript`).
  - [CI da tag `v1.0.3` `52960466847`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52960466847): `success`.
  - [Publicar versão Windows `52960465694`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52960465694): `success` (duas VMs Windows Server 2025 padrão e personalizada, 3 análises CodeQL da tag, gate de segurança e `publish`).
- **Assets oficiais baixados e verificados (sem executar o instalador):**
  - Todos os 5 assets foram baixados em `dist/releases/v1.0.3/` e conferidos byte a byte contra os digests da API do GitHub, `SHA256SUMS.txt` e `BUILD-INFO.json` (`tag: v1.0.3`, `commit: 34435b92adac752e25ccbed6a2c072b8fdf8ca07`, `runId: 52960465694`, `signed: false`).
  - `NexusRGB-Setup-1.0.3.exe` (87.481.178 bytes): `a89e6cb6b050732f20e857edd0de59c5bd1cfe40cf5e31f3bdd273394d581122`.
  - `NexusRGB-Uninstall-1.0.3.exe` (242.176 bytes): `56877a9b639e2b172f68c51b45614744a5643b4bc3befbae52029b66ff9e695d`.
  - `NexusRGB-GPU-Diagnostic-dev.zip` (240.318 bytes): `c2bf3d430ef6f5365067c50c41f5021b4160740a92411b65570d4e6f192d2b97`.
  - `NexusRGB-Setup-1.0.3.exe` copiado para a pasta `Downloads` do usuário com SHA-256 revalidado, sem executar e sem disparar UAC.
- **Estado do Git e diferença código/binário/instalação:** commit do código/tag publicado é `34435b92adac752e25ccbed6a2c072b8fdf8ca07`; este registro documental posterior à tag não altera o binário publicado. O PC instalado ainda roda o **build local de teste da correção `443`** (`1.0.2` dev) até o usuário executar `NexusRGB-Setup-1.0.3.exe` da pasta `Downloads` para aplicar também a limpeza de textos e o binário oficial da `v1.0.3`.

## Diagnóstico anterior (30–31/12/2026): recusa rápida HTTPS (443) para Alexa

- **Diagnóstico real observado na `v1.0.2` (30/12/2026):**
  - Após instalar a `v1.0.2`, o painel **Últimas consultas do Echo** mostrou intervalos cravados de `10.015–10.033 ms` entre requisições consecutivas (`PUT` → `GET` → `PUT` de reversão → `GET`), apesar de o servidor HTTP na porta `80` responder em `6–12 ms` com `HTTP 200` e `reachable: true`.
  - Causa compatível com o firmware atual do Echo + *Stealth Mode* do Firewall do Windows: o Echo tenta HTTPS na porta `443` duas vezes (`5 s + 5 s = 10 s`) antes de cair para HTTP na porta `80`; sem regra/socket na `443`, o firewall descarta em silêncio, estourando o tempo-limite de voz e levando o Echo a enfileirar `PUT` de desligamento (reversão ~20 s após acender).
- **Decisão do usuário (31/12/2026):** autorizou implementar a correção e instalar um build de teste local neste PC (com confirmação UAC, sem PawnIO, sem reiniciar o Windows) **antes** de commitar ou publicar uma eventual `v1.0.3`.
- **O que mudou (somente local, não commitado, sem push/tag/release):**
  - `server/alexa.js`: `startHttpsReject()` best-effort (ativo automaticamente na porta `443` quando a ponte HTTP roda na porta `80`) encerrando conexões TCP imediatamente via `socket.resetAndDestroy()` (`TCP RST` sem handshake TLS nem leitura de payload), sem derrubar a porta `80` se a `443` estiver ocupada; contador `diagnostics.httpsRejects` e entrada `TLS` (`Recusa rápida HTTPS (443)`) em `diagnostics.recent` sem sobrescrever `lastHttp`; `HUE_DEVICE_TYPE` ajustado para `urn:schemas-upnp-org:device:Basic:1` (busca segue case-insensitive).
  - `scripts/ports.ps1`: `Set-NexusPortFirewall` adiciona a regra `Nexus RGB — Alexa HTTPS (recusa rápida)` na porta TCP `443` (`Inbound`, `Allow`, `LocalSubnet`, `EdgeTraversalPolicy Block`, restrita ao `node.exe` do Nexus) somente quando `$AlexaPort -eq 80`, removendo-a ao trocar de porta ou desinstalar.
  - `public/app.js` e `public/en.js`: exibe `ligar`/`apagar` nos registros `PUT` e formato `TLS · Recusa rápida HTTPS (443) · RST` em **Últimas consultas do Echo** (PT/EN).
  - Testes atualizados: `tests/alexa.test.js`, `tests/alexa-http.test.js` (teste TCP real de recusa rápida), `tests/port-settings.test.js` (escopo e remoção da regra `443`) e `tests/ui/alexa-diagnostics.spec.js`.
- **Testes e instalação local executados:**
  - `node --test tests/alexa.test.js tests/alexa-http.test.js tests/port-settings.test.js`: **15/15** aprovados.
  - `npx.cmd playwright test tests/ui/alexa-diagnostics.spec.js`: **1/1** aprovado (PT/EN, desktop e 390 px).
  - `npm.cmd test`: **337/337** aprovados (0 falhas, 0 pulados, 85,0 s).
  - Backup privado dos 89 arquivos de dados salvo em `data/alexa443-test/backup-before/` antes da instalação.
  - Build local gerado via `scripts/build.ps1` (`dist/NexusRGB-Setup-1.0.2.exe`, SHA-256 `9b1a098998650c06ec002ba0ef5df366d22fa7427613f8bac6b5ca52cedbe9bc`, `npm audit --omit=dev` com 0 vulnerabilidades) e instalado com `/SILENT /NORESTART /TASKS="!pawnio"` (`INSTALL_EXIT=0`, sem reinício do Windows).
  - Pós-instalação: serviços `NexusRGB` e `NexusRGBHardware` `Running`, `/api/health` `ready: true` (6 dispositivos conectados), regra de firewall da porta `443` ativa com escopo `LocalSubnet`, `node.exe` ouvindo nas portas `80` e `443`, sonda TCP loopback em `443` respondeu `ECONNRESET` em **2,42 ms**. Dados preservados: 88/89 arquivos byte a byte idênticos (apenas `service.log` atualizado pelo novo serviço e novo backup automático pré-atualização).
- **Git, release e instalação:** release pública no GitHub continua sendo **`v1.0.2`** (`8c8b303f0624464ffdedeb0cdfd9989cdb10cb15`); fechamento documental anterior em `47adbcb`. O código deste lote está **não commitado** localmente e o PC instalado roda este **build de teste local `1.0.2`** (diferente do binário oficial publicado da `v1.0.2`).
- **Pendência / próximo passo concreto:** aguardar o usuário testar comandos de voz reais no Echo físico e conferir **Conexões → Últimas consultas do Echo** (deve aparecer `TLS · Recusa rápida HTTPS (443) · RST` seguido imediatamente de `PUT` e `GET` no mesmo segundo, sem erro de voz nem desligamento automático). Somente após confirmação física, decidir sobre commit, bump de versão e publicação da `v1.0.3`. Testes simulados e sonda loopback não comprovam sozinhos o comportamento do firmware do Echo.

## Entrega encerrada: versão oficial v1.0.2 (30/12/2026)

- **Decisões do usuário (30/12/2026):**
  - Experimento de leitura de bateria de periféricos **descontinuado definitivamente**: arquivado localmente apenas na branch `codex/peripheral-battery` (commit local `4707069`, não enviado ao remoto e não mesclado), fora da `main` e da `v1.0.2`.
  - Worktree temporária `E:\Nexus RGB-work` removida após fast-forward da `main` local para `origin/main` (`9179e68`) e `work/http-routes-and-experience-cancel` (`dc3ad9a`).
  - Autorizado implementar as melhorias reais identificadas (Alexa Hue v1 + diagnóstico recente, consolidação CSS, extração pura de snapshot de hardware, alinhamento de `docs/ROADMAP.md`), validar tudo, publicar a `v1.0.2` no GitHub e baixar o instalador oficial neste PC para teste físico (sem executar o instalador/UAC nem reiniciar serviços automaticamente).
- **O que mudou nesta etapa:**
  - `server/alexa.js`: `isReachable()` multi-transporte (`OpenRGB` + USB-HID nativo + `WLED`), descritor Hue v1 `LWB010` (`Hue white lamp`) preservando UUID/`bridgeId`/`uniqueid`/`state`, HTTP/1.1 `keep-alive` com cabeçalhos anti-cache e `Content-Length` explícito em `description.xml`, seções Hue v1 (`/lights/new`, `/groups/0`, `/capabilities`, `/schedules`, `/sensors`, `/rules`, `/resourcelinks`) e rótulos fixos de diagnóstico (`Rota Hue desconhecida` para `404` sem expor URL ou usuário Hue).
  - `public/index.html`, `public/app.js`, `public/en.js`, `public/style.css`: seção recolhível **Últimas consultas do Echo** em **Conexões** (últimas 8 consultas com método, rota fixa, status HTTP, alcance e tempo em ms) e orientação sobre cadastros duplicados/skill Philips Hue na nuvem, em PT/EN.
  - `public/style.css`, `public/studio.css`, `public/cooling.css`: tokens semânticos `--warn-*`/`--danger-*` em `:root` e remoção de regras duplicadas (`.cooling-graph`, `.cooling-channel`, `.map-handle-size`).
  - `server/hardware-snapshot.js` e `server/hardware.js`: extração pura de `buildHardwareSnapshot(hw, isSmbusRam)` sem alterar propriedades, tipos ou o teto de 20 FPS da RAM SMBus.
  - `docs/ROADMAP.md`, `docs/ALEXA.md`, `docs/en/ALEXA.md`: alinhados à linha estável `v1.0.x` e às melhorias Hue v1 da `v1.0.2`.
  - Versão atualizada de `1.0.1` para `1.0.2` em `package.json`, `package-lock.json`, `native/AppInfo.cs`, `native/NexusDiagnostic.cs`, `installer/NexusRGB.iss`, `installer/backup-before-upgrade.ps1`, `README.md`, `README-en.md`, `README-pt.md`, `docs/en/README.md`, `docs/ASSINATURA.md`, `docs/COMERCIAL.md`, `docs/DESENVOLVIMENTO.md`, `docs/VENTILACAO.md`, `docs/en/COOLING.md` e novas notas em `docs/releases/v1.0.2.md`.
  - Testes adicionados/atualizados: `tests/alexa.test.js`, `tests/alexa-http.test.js` (HTTP/1.1 keep-alive) e `tests/ui/alexa-diagnostics.spec.js`.
- **Testes locais executados (antes da tag):**
  - `node scripts/check-release.cjs v1.0.2`: aprovado (`prerelease: false`).
  - `npm.cmd audit --audit-level=moderate`: 0 vulnerabilidades.
  - `npm.cmd test`: **336/336** testes aprovados (0 falhas, 0 pulados, 84,6 s).
  - `npm.cmd run test:ui`: **80/80** testes Playwright Edge aprovados (2,2 min), incluindo `tests/ui/alexa-diagnostics.spec.js`.
  - `npm.cmd run test:supervisor`: aprovado em fixture isolada.
- **Publicação e workflows verificados (commit/tag `8c8b303f0624464ffdedeb0cdfd9989cdb10cb15`):**
  - [Release oficial v1.0.2](https://github.com/JonJonGf/nexus-rgb/releases/tag/v1.0.2) (`latest`, `draft: false`, `prerelease: false`), com 5 assets oficiais.
  - [CI main `52869231235`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52869231235): `success`.
  - [CodeQL main `52869231248`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52869231248): `success` (`actions`, `javascript-typescript`, `csharp`).
  - [CI da tag `v1.0.2` `52870493903`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52870493903): `success`.
  - [Publicar versão Windows `52870494012`](https://github.com/JonJonGf/nexus-rgb/actions/runs/52870494012): `success` (duas VMs Windows Server 2025 padrão e personalizada, 3 análises CodeQL da tag, gate de segurança e publicação `publish`).
- **Assets oficiais baixados e verificados (sem instalar):**
  - Os 5 assets foram baixados em `dist/releases/v1.0.2/` e conferidos byte a byte contra os digests da API do GitHub, `SHA256SUMS.txt` e `BUILD-INFO.json` (`tag: v1.0.2`, `commit: 8c8b303f0624464ffdedeb0cdfd9989cdb10cb15`, `runId: 52870494012`, `runAttempt: 1`, `signed: false`).
  - `NexusRGB-Setup-1.0.2.exe` (87.474.784 bytes): `bf2e2ffeae9a91adf5f06e9543b10fa0baef408c40a29db3ad43b4b05a23dba5`.
  - `NexusRGB-Uninstall-1.0.2.exe` (242.176 bytes): `ad7f88f456705f1531402316e913d80920743cc6454bf4e7303f4be903c162fd`.
  - `NexusRGB-GPU-Diagnostic-dev.zip` (240.318 bytes): `3eeae8f0fe88dd00b65c8b2a9b5f6298cbae2a6a37c069732cedc8cede52b398`.
  - `NexusRGB-Setup-1.0.2.exe` copiado para a pasta `Downloads` do usuário com SHA-256 revalidado, sem executar o instalador, sem UAC e sem reiniciar serviços.
- **Estado do Git e diferença código/binário/instalação:** commit do código/tag publicado é `8c8b303f0624464ffdedeb0cdfd9989cdb10cb15`; o registro documental posterior à tag na `main` não altera o binário publicado. A instalação real neste PC **não** foi atualizada automaticamente — o instalador oficial está pronto em `Downloads` para o usuário executar e testar.
- **Limites e próximo passo:** testes simulados não comprovam que um Echo físico deixará de anunciar falha; após o usuário instalar a `v1.0.2`, validar no Echo real usando **Conexões → Últimas consultas do Echo** (e conferir se há cadastros duplicados/skill Philips Hue na nuvem na Alexa). `scripts/update-code-map.ps1` não foi executado por ausência de `graphifyy` neste ambiente.

## Lote anterior: extração de rotas HTTP e correção do cancelamento de experiências (`dc3ad9a`)

- **Decisões do usuário:** a leitura de bateria de periféricos foi **cancelada** e não deve ser continuada, incorporada, publicada ou usada. A cópia original (`E:\Nexus RGB`, branch `codex/peripheral-battery`, base `9179e68`) permanece intacta e suja com esses arquivos preservados. Todo este trabalho foi feito em worktree limpa isolada baseada em `origin/main` (`9179e68`), branch `work/http-routes-and-experience-cancel`, sem release, tag ou instalação.
- **O que mudou e por quê (item 3 do plano + defeitos confirmados):**
  - Reproduzidos em `tests/http-routes.test.js` (4/4 falharam antes da correção): (1) o hook global `experiences.cancel()` em `server/index.js` rodava antes de `admin()` e validação, cancelando cenas ativas em POSTs LAN 403 e payloads 400/404/409/415; (2) `POST /api/devices/reconnect/review` (somente leitura) cancelava cenas ativas; (3) `POST /api/control` com cena ativa emitia dois broadcasts SSE (um pré-mutação obsoleto); (4) `Studio.configure`/`recover`/`remove` usavam `this.config` (com override temporário de experiência), arriscando vazar estado da cena para `store.data.studio` ao remover o hook cego.
  - Também ajustada a ordem de autorização em `POST /api/devices/:id/resize`: `admin()` é conferido antes da busca do dispositivo, garantindo `403` na LAN sem sondagem de IDs nem cancelamento de cena.
  - `server/experiences.js`: `cancel(notify = true, { emit = notify } = {})` mantém compatibilidade e permite evitar frame SSE duplicado antes do `broadcast()`/`Studio.changed()`.
  - `server/studio.js`: adicionado `savedConfig()` (configuração persistida sem override de experiência), usado em `get config()`, `configure()`, `recover()` e `remove()`; cancelamento explícito só após validação/gravação.
  - Rotas extraídas de `server/index.js` para `server/routes/system.js`, `server/routes/experiences.js`, `server/routes/studio.js` e `server/routes/lighting.js`, mantendo headers, origem/CSRF, rate limits, sessões, `/api/health`, `/api/session`, `/api/state`, `/api/events`, assets e ciclo de vida centrais em `server/index.js`, com helper compartilhado `pruneClients()`.
- **Testes executados e limites:**
  - `node --test tests/http-routes.test.js`: 4/4 falharam na reprodução inicial (antes da correção) e 4/4 passaram após a correção.
  - `npm.cmd test`: **335/335** testes aprovados (0 falhas, 0 pulados, 88,4 s), usando helper `nexus-cooling.exe` compilado na worktree via `scripts/build-cooling.ps1` (somente compilação, sem abrir sensores).
  - `npx.cmd playwright test tests/ui/app.spec.js tests/ui/access.spec.js tests/ui/device-reconnect.spec.js tests/ui/experiences.spec.js tests/ui/studio.spec.js tests/ui/cooling.spec.js tests/ui/backups.spec.js`: **34/34** testes Edge aprovados (1,1 min).
  - `scripts/update-code-map.ps1` não foi executado porque `graphifyy` não está instalado em `uv tool dir` neste ambiente.
  - Não foram executados: suíte completa de 79 testes Edge, teste de supervisor/estabilidade, build de instalador/VM, instalação no PC, UAC, reinício de serviços ou testes físicos de RGB/ventoinhas/Echo. Resultados simulados não comprovam compatibilidade física.
- **Estado do Git e diferença entre código/publicação/instalação (nota histórica):** na ocasião daquela branch, o trabalho estava em `work/http-routes-and-experience-cancel` (base `9179e68`), enquanto o instalador publicado era a **v1.0.1** (`294b2e3`). Posteriormente integrado à `main` e incluído na release oficial **v1.0.2** (`8c8b303`).
- **Próximo passo concreto:** revisar e integrar `work/http-routes-and-experience-cancel` na `main` (quando o usuário autorizar), rodar CI/CodeQL e seguir para o próximo lote incremental do plano (ex.: consolidação de tokens CSS ou novos testes/adaptadores sob demanda). Eventual nova release e atualização do PC permanecem etapas separadas.

## Entrega encerrada: primeira versão oficial 1.0.1 (07/11/2026)

- Usuário pediu concluir as pendências e publicar a versão oficial 1.0. A primeira distribuição estável pública é **v1.0.1**, código/tag **294b2e341be4bcc770e10a4a3f6b6f2e996d5a94**, branch de trabalho `codex/stable-1-0`. [Release oficial](https://github.com/JonJonGf/nexus-rgb/releases/tag/v1.0.1). GitHub confirmou latest, draft/prerelease false. Instalação no PC não foi solicitada/executada nesta rodada.
- Corrigidos mapa/navegação no telefone (flex-shrink, oito abas alcançáveis), bootstrap isolado de efeitos (15 s para bibliotecas confiáveis, 6 s para validar o efeito) e janela de promoção. Limites QuickJS/desenho/quadro preservados. Reprodução anterior e testes PT/EN/rotação/toque documentados.
- Recuperação limitada de OpenRGB confirmado travado em `server/controller-recovery.js`, heartbeat existente, broker autenticado e supervisor Windows. Exige 60 s de travamento, mínimo de 5 min entre tentativas e três por 30 min, com orçamento em Node/nativo, cancelamento e exclusão mútua com resume/stop. Renova somente o filho OpenRGB próprio; processo de rede é preservado. Desconexão comum não dispara recuperação.
- Ventilação incluída na estável 1+, com versão/tag/marcador/commit/binário conferidos. Módulo segue opcional e experimental por hardware; instalação nova começa desligada. Guias PT/EN, nomes de artefatos e metadados 1.0.1.0 coerentes.
- A tag de ensaio **v1.0.0** em **6314a70** foi preservada sem release pública. Dois defeitos na preparação da nova fixture de migração foram corrigidos: pedir PNG com energia apagada e escolher um backup histórico em vez do criado na atualização. Não se alteraram os comportamentos corretos do app para acomodar os testes. Evidências e workflows anteriores no [relatório da entrega](validation/2026-11-07-stable-1.0.md).

## Verificação e publicação observadas

- **331 testes gerais e 79 Edge** aprovados, supervisor real em fixture, 12 Inno PT/EN e contratos nativos/pacote/diagnóstico. Estabilidade isolada de 300 s: 712 requisições, dez reinícios abruptos, RSS 52,23→54,11 MiB; hardware/Alexa desativados. Não equivale a medição do app físico nem prova de ausência de vazamento de longo prazo.
- [CI main](https://github.com/JonJonGf/nexus-rgb/actions/runs/42387190818), [CodeQL main](https://github.com/JonJonGf/nexus-rgb/actions/runs/42387190796), [CI da tag](https://github.com/JonJonGf/nexus-rgb/actions/runs/42387193588) e [publicação/duas VMs/segurança](https://github.com/JonJonGf/nexus-rgb/actions/runs/42387193711): sucesso. Gate confirmou três análises da tag/commit e zero alertas abertos.
- VM padrão: **105 verificações**, incluindo atualização real do instalador alpha.44 fixado por SHA256, perfis/curvas com CPU+GPU byte a byte, luzes apagadas preservadas e backup novo correto. VM de pasta/portas personalizadas: **100 verificações**. Ambas cobriram instalação, atualização, bandeja aberta, recuperação, remoção e reinstalação. Não são testes físicos de RGB/fans/Echo.
- Cinco assets oficiais baixados em `dist/releases/v1.0.1/`, digests/tamanhos/GitHub/SHA256SUMS/BUILD-INFO conferidos. Instalador: `7442741464d625bfaaafd9e7d272231061321fbbf778d277112769460b458b40`. Metadados Nexus RGB/1.0.1.0, origem 294b2e3, run 42387193711 attempt 1. Executáveis próprios sem assinatura, condição declarada nos guias/notas. [Todos os hashes e limites](validation/2026-11-07-stable-1.0.md).
- Build local da tag também passou, development false, ventilação disponível/off sem helper/polling. Mapa conservador regenerado: 1.238 nós/2.326 relações, 92 comunidades; extração/auditoria/histórico preservados, sem API de IA. Evidências privadas em `data/cooling-dev/stable101*` e `stable-*.log`.

## Código, binário e instalação

Fechamento documental posterior à tag não altera os executáveis publicados. Confirme o hash desse fechamento no Git; o commit do código é 294b2e3. Novos workflows de um commit exclusivamente documental não produzem outro instalador. Sem arquivos de código pendentes deste lote.

Não houve instalação, UAC, reinício de serviço ou comando físico nesta rodada. Usuário pediu também baixar no PC: instalador oficial copiado para Downloads e SHA256 revalidado, sem executar. O caminho pessoal fica fora deste registro público. Último registro de instalação no contexto anterior: desenvolvimento c0dcfcd; não foi reinspecionada aqui. Não afirmar que a versão publicada já está instalada no PC. Instalação futura requer autorização/conexão da sessão atual, dados preservados e sem reiniciar o Windows automaticamente.

## Backlog e invariantes

Assinatura comercial, matriz física ampliada e boot real das curvas continuam limites explícitos. Protocolos adicionais e piloto Tailwind permanecem evolução incremental, sem promessa de suporte universal. Leitura de bateria de periféricos (descontinuada; arquivada localmente apenas em `codex/peripheral-battery`, `4707069`), RX 7600 e Steck/Tuya permanecem fora do escopo ativo; não reabrir automaticamente. A compatibilidade física da ponte Alexa v1.0.2 aguarda ensaio no Echo real do usuário.

Preservar RAM SMBus a 20 FPS, filas/gerações, energia, perfis/biblioteca, exclusões e mapa. Recuperação controla somente processos próprios. Dados privados em `data/` ignorada; checkpoints/backups/tags imutáveis. Consulte [plano](PLANO-MELHORIAS.md), [arquitetura](ARCHITECTURE.md), [histórico até 07/11](HISTORICO-DESENVOLVIMENTO-2026-11-07.md) e [histórico anterior](HISTORICO-DESENVOLVIMENTO-2026-10-30.md) conforme a tarefa.
