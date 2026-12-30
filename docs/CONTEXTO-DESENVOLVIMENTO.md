# Contexto atual — 30/12/2026

Leia este resumo, o [plano](PLANO-MELHORIAS.md) e o [índice do código](ARCHITECTURE.md). [AGENTS.md](../AGENTS.md) continua obrigatório. Históricos preservam as evidências anteriores.

## Lote atual: extração de rotas HTTP e correção do cancelamento de experiências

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
- **Estado do Git e diferença entre código/publicação/instalação:**
  - Código desta etapa está somente na branch `work/http-routes-and-experience-cancel`, baseada em `origin/main` (`9179e68`), sem tag ou nova release.
  - O instalador publicado continua sendo **v1.0.1** (`294b2e3`). Nenhuma mudança desta branch altera o binário publicado ou a instalação no PC.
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

Assinatura comercial, matriz física ampliada e boot real das curvas continuam limites explícitos. Protocolos adicionais e piloto Tailwind permanecem evolução incremental, sem promessa de suporte universal. Leitura de bateria de periféricos (cancelada; mantida intacta apenas na cópia separada `codex/peripheral-battery`), RX 7600, aviso de voz Alexa e Steck/Tuya permanecem fora do escopo ativo; não reabrir automaticamente.

Preservar RAM SMBus a 20 FPS, filas/gerações, energia, perfis/biblioteca, exclusões e mapa. Recuperação controla somente processos próprios. Dados privados em `data/` ignorada; checkpoints/backups/tags imutáveis. Consulte [plano](PLANO-MELHORIAS.md), [arquitetura](ARCHITECTURE.md), [histórico até 07/11](HISTORICO-DESENVOLVIMENTO-2026-11-07.md) e [histórico anterior](HISTORICO-DESENVOLVIMENTO-2026-10-30.md) conforme a tarefa.
