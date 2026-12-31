# Plano atual — revisão de 07/11/2026

Este é o índice atual. [Propostas e evidências anteriores](HISTORICO-PLANO-MELHORIAS-2026-10-30.md) foram preservadas; rótulos antigos “pendente” não devem iniciar implementações repetidas. [Git/instalação](CONTEXTO-DESENVOLVIMENTO.md).

## Entrega atual: oficial 1.0.3 (preparação e validação)

Recusa rápida TCP RST na porta `443` para a ponte Alexa (eliminando o atraso de 10 s no Firewall do Windows e o desligamento de reversão no Echo; validada em Echo físico: `20.035 ms` → `47 ms`), ajuste UPnP `Basic:1`, logs `ligar`/`apagar` + `TLS · RST` em **Últimas consultas do Echo**, remoção do rótulo de desenvolvimento na aba **Ventilação** e limpeza geral de textos excessivos na interface (PT/EN). Consulte [notas da v1.0.3](releases/v1.0.3.md) e [guia da Alexa](ALEXA.md).

## Entrega anterior: oficial 1.0.2 (publicada)

Reabertura solicitada pelo usuário para descontinuar definitivamente o experimento de bateria, incorporar a modularização das rotas HTTP (`dc3ad9a`), melhorar a compatibilidade Hue v1 da ponte Alexa, consolidar tokens/regras CSS, extrair `server/hardware-snapshot.js` e alinhar `docs/ROADMAP.md`. Consulte [notas da v1.0.2](releases/v1.0.2.md) e [guia da Alexa](ALEXA.md).

## Entrega anterior: oficial 1.0.1

Usuário autorizou concluir pendências e publicar a versão oficial 1.0. A primeira distribuição estável é a **[v1.0.1 publicada](https://github.com/JonJonGf/nexus-rgb/releases/tag/v1.0.1)**, código `294b2e3`; tag de ensaio 1.0.0 preservada sem publicação. [Relatório com evidências, histórico e limites](validation/2026-11-07-stable-1.0.md).

| Pendência da entrega | Estado |
| --- | --- |
| Sobreposição do mapa no telefone | Corrigida com reprodução anterior; rolagem, oito abas, toque e PT/EN verificados no Edge. |
| Timeout de importação durante inicialização do worker | Bootstrap confiável separado da validação do efeito; processo lento válido e processo que nunca inicia exercitados pelo worker real. |
| Recuperação parcial de OpenRGB travado | Canal autenticado existente e supervisor próprio, observação sustentada, cooldown e orçamento em duas camadas; IPC e processos reais em fixture aprovados. |
| Ventilação no instalador oficial estável | Política 1+ com versão/tag/marcador/commit conferidos; opcional e experimental por hardware. |
| Migração alpha.44 para 1.0.1 | Aprovada: dados/curvas/energia preservados, backup novo conferido, ciclo padrão com 105 verificações e instalação personalizada com 100. Correções na fixture documentadas. |
| Publicação 1.0.1 | Concluída: 331 gerais/79 Edge, estabilidade, build, CI, três CodeQL/zero alertas e duas VMs aprovados. Cinco assets oficiais baixados e hashes/proveniência conferidos; latest estável confirmada. |

Certificado de assinatura, matriz física ampliada, novos protocolos e piloto Tailwind são trabalho posterior com dependências próprias. Os detalhes históricos abaixo ficam subordinados a este estado atual.

## Entrega anterior: ventilação conjunta

Implementado na main em `codex/cooling-linked-sensors`: curva opcional para os canais selecionados, até oito fontes seguindo a maior temperatura, configurações individuais preservadas e prévia recolhível de perfis sem comandos. Seleção de canal permanece explícita; nenhuma associação de RPM é adivinhada. Testes/limites/envio no [relatório](validation/2026-11-02-cooling-linked.md). **Alpha.44 publicada** após segurança e duas VMs, com cinco assets verificados. [Publicação e limites](validation/2026-11-02-alpha44.md). Usuário pediu instalação posterior e recebeu candidata de desenvolvimento; revisão posterior **c0dcfcd instalada**, com cartões reorganizados e temperatura por fonte. Ajustes preservados; vínculo não foi alterado pela atualização. [Correção visual](validation/2026-11-02-cooling-layout.md).

## Corrigido na 1.0.1: sobreposição no celular

Adiado explicitamente pelo usuário durante a revisão dos cartões de ventilação. Na captura do Mapa do setup, a prévia cobre parte de Ajustar efeito/Trocar efeito e a área inferior encobre controles/conteúdo perto do painel Componente/Efeito. Reproduzir em navegador móvel/viewport estreito com efeito ativo, conferir altura/scroll/camadas e área segura da navegação inferior. Corrigir layout e cobrir interação por toque, sem reduzir o mapa nem esconder ações essenciais apenas para passar teste. Causa ainda não investigada; captura do usuário é evidência visual, não prova de um seletor CSS específico. Não foi incluído na alpha.44. Corrigido na candidata 1.0.1 conforme a tabela atual.

## Manutenção com menos contexto

Organizar responsabilidades, compartilhar regras e documentar interfaces para ler menos arquivos por atualização. A revisão inicial ficou em `codex/architecture-review`; depois o usuário autorizou implementar melhorias e publicar a alpha.43 em `codex/alpha43-improvements`. Alpha.43 publicada após CI/CodeQL/dois ciclos Windows; instalação real continua separada. Menos linhas não é o objetivo: fonte comprimido pode dificultar manutenção.

| Ordem | Entrega | Estado / critério |
| --- | --- | --- |
| 1 | Contexto curto, plano atual e índice de módulos/testes | Entregue na alpha.43, histórico preservado e links conferidos. |
| 2 | Configuração de ventilação separada da execução; curva compartilhada | Entregue na alpha.43; equivalência calculada, HTTP/Edge e ciclo de instalação validados. Retomada física após boot ainda requer observação. |
| 3 | Separar política e configuração da composição HTTP | Alpha.43: acesso/reconexão/rede em módulos próprios. v1.0.2 (`dc3ad9a`): extrai `server/routes/{system,experiences,studio,lighting}.js` mantendo gates/limites/SSE centrais em `server/index.js`, remove cancelamento cego pré-validação de experiências e isola `Studio.savedConfig()`. |
| 4 | Separar transporte, topologia e agendamento RGB | Alpha.43 extrai interpretação de capacidades/modos e elimina notificações descartadas. v1.0.2 extrai `server/hardware-snapshot.js` mantendo agendamento/topologia e o teto de 20 FPS da RAM intactos. |
| 5 | Separar editor, desenho e conexão de prévia do Studio | Alpha.43 extrai EventSource com geração e corrige reconexão obsoleta; editor/desenho continuam próximos do estado compartilhado para evitar duplicação. |
| 6 | Consolidar estilos e contratos dos módulos | v1.0.2 define tokens semânticos `--warn-*`/`--danger-*` em `:root`, remove regras duplicadas em `cooling.css`/`studio.css` e atualiza `docs/ROADMAP.md`. |
| 7 | Tailwind | Avaliado, sem adoção automática. [Decisão](adr/0001-maintenance-and-styles.md): piloto real precisa justificar migração. |

Cada lote deve ser revisável em commit próprio. Não reescrever tudo de uma vez nem criar módulos que apenas repassam chamadas. Usar [mapa de tarefas](ARCHITECTURE.md) e contratos existentes. A branch protege a main; código executado nela pode afetar hardware se apontado à instalação real. Usar fixtures independentes.

## Recursos ainda não concluídos

| Recurso | Estado confirmado / próximo passo |
| --- | --- |
| Três modos de acesso LAN | Entregues na alpha.43: aberto, link autorizado compartilhado revogável/renovável e somente PC; revogação de streams e Alexa independente. Não há revogação por telefone individual. [Guia](ACESSO-LAN.md). |
| “Reconectar dispositivo” | Entregue na alpha.43 com origem/destino explícitos, revisão temporária, conflitos/faixas bloqueados, backup e transferência de referências. Modos internos/contagem ARGB não são adivinhados. [Guia](RECONECTAR-DISPOSITIVO.md). |
| Novos adaptadores de teclado/ventilação | OpenRGB genérico e nativo RK61 já existem; LampArray/protocolos adicionais não são suporte universal. Exigir capacidades, identidade, retorno seguro e teste por modelo. |
| Recuperação autônoma de controlador travado | Implementada na candidata 1.0.1 com canal autenticado existente, observação sustentada, limite de tentativas e exclusão mútua com resume/stop. Fixtures aprovadas; validação física ampliada continua separada. |
| Ensaios físicos adicionais | Transições em outros controladores, WLED, áudio/contexto em outras sessões e novos dispositivos precisam de observação. Recurso implementado com teste sintético não vira recurso ausente. |
| Boot real das fans | Candidata de desenvolvimento c0dcfcd instalada a pedido; três associações retomadas após reinício de serviços. Falta observação em boot real. Não reiniciar PC para encerrar esta revisão. |

As duas primeiras entregas estão publicadas na alpha.43; foram mantidas nesta tabela para localizar seus limites. Ensaios físicos e novos protocolos dependentes de dispositivo/empacotamento não podem ser declarados concluídos com simulações. Recuperação elevada limitada está implementada na candidata 1.0.1 pelo canal autenticado; ampliações além desse contrato continuam separadas.

## Entregue: não refazer como pendência

- Alpha.21/23: descoberta gradual, economia com RGB apagado, encerramento, exclusões visíveis, interface LAN, limites separados, vagas de prévia e API fora do Service Worker.
- Alpha.24–26: desfazer/refazer, recuperação de efeitos, diagnóstico revisável e transições; limites físicos continuam explícitos.
- Alpha.38–40: edição JSON/HTML de perfis espaciais, zonas agrupadas e backend headless fixado. Orientação de primeiro uso ARGB veio depois.
- Alpha.41: ventilação opcional, Linear/Suave, três perfis próprios, identificação manual e guias PT/EN.
- Alpha.42: retomada da curva aplicada/ativação; Desligar cancela retomada sem apagar curvas.
- A02–A17 tiveram [correções registradas](validation/2026-10-19-correcoes-auditoria.md). S01 teve [correção posterior](validation/2026-10-19-conflitos-windows.md). Não reabrir apenas ao ler relatório anterior à correção.

## Retirado das pendências ativas

- **Leitura de bateria de periféricos na bandeja:** cancelada e descontinuada pelo usuário em 30/12/2026; não continuar, incorporar, publicar ou retomar. O experimento local foi arquivado somente na branch `codex/peripheral-battery` (commit local não publicado), fora da `main` e de qualquer release.
- **RGB da RX 7600 e Steck/Tuya:** usuário pediu retirar das pendências ativas em 30/10. Histórico preservado, sem investigação prometida; integrações atuais permanecem. (A investigação da ponte Alexa/Hue foi reaberta a pedido em 30/12/2026 e incluída na v1.0.2; confirmação física no Echo permanece etapa de teste do usuário.)

## Validação e documentação

Testes direcionados por lote, suíte ampla quando a integração justificar; navegador real para interação/visual, VM quando mudar ciclo do instalador. Documentar responsabilidades, invariantes, comandos e limites. Não prometer economia exata de tokens sem tarefas equivalentes; contagem de linhas não mede clareza.
