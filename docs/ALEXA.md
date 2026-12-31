# Alexa: ligar e desligar

A ponte local do Nexus publica uma única luz, **Iluminação Nexus**, para Echos aprovados na mesma sub-rede. O controle físico oferecido é ligar/desligar; brilho, cor, velocidade, configurações individuais e perfis continuam sob controle do Nexus.

## Compatibilidade Hue a partir da alpha.20

A ponte mantém a descrição `Dimmable light` usada na descoberta e passa a reconhecer um brilho **virtual**, separado dos ajustes RGB. Ele serve para manter respostas Hue coerentes, sem implementar dimmer físico pela Alexa.

| Pedido | Energia dos LEDs | Resposta |
| --- | --- | --- |
| `{"on":false,"bri":127}` | Desliga | Confirma `on: false` e `bri: 127` separadamente. |
| `{"on":true,"bri":0}` | Liga com o brilho RGB salvo | Confirma os dois campos; brilho virtual zero não é um comando de desligar. |
| `{"bri":254}` ou `{"bri":0}` | Mantém o estado atual | Confirma apenas o brilho virtual, sem gravar ajustes ou enviar comando aos LEDs. |
| `{"on":true}` | Liga com os ajustes salvos | Confirma apenas energia. |
| `{"on":true,"bri":"127"}` | Mantém o estado atual | Recusa a mensagem antes de aplicar energia: brilho precisa ser inteiro entre 0 e 254. |

Uma consulta posterior retorna o último brilho virtual aceito. Ele começa em 254 a cada novo processo da ponte e não é salvo em `settings.json` ou nos perfis. O brilho RGB real não acompanha esse número. O estado `on` continua refletindo a energia geral do Nexus, e `reachable` reflete a conexão com o controlador.

Campos de cor, efeito e transição enviados junto com `on`/`bri` não modificam ajustes e não recebem confirmação de aplicação. Um pedido contendo apenas propriedades não suportadas continua retornando erro Hue. A alteração não implementa cenas ou grupos Hue no Nexus; grupos e rotinas do aplicativo Alexa precisam de teste específico.

As rotas aceitam barra final, inclusive `POST /api/`, mantendo as verificações de sub-rede, Host, origem e aprovação do Echo. Identidades da ponte e da luz não mudam com este ajuste; não é necessário apagar o cadastro como primeiro passo.

## Compatibilidade Hue v1 (a partir da v1.0.2)

Além do brilho virtual da alpha.20 (separado do brilho RGB real e exigindo `on` explícito para alterar energia), a ponte passou a incluir:

- **Descritor `LWB010` (`Hue white lamp`)**: substitui `HASS123` preservando UUID da ponte, `bridgeId`, `uniqueid` da luz e chaves de `state`, sem exigir recadastro inicial.
- **Alcance multi-transporte (`reachable`)**: considera o estado consolidado de conexão (`OpenRGB`, teclados USB-HID nativos e `WLED`), em vez de depender exclusivamente do socket TCP do OpenRGB.
- **HTTP/1.1 keep-alive e cabeçalhos anti-cache**: mantém o socket aberto quando o cliente não pede `Connection: close`, envia `Cache-Control: no-store, no-cache...` e `Content-Length` explícito inclusive em `description.xml`.
- **Seções Hue v1 adicionais**: responde `200` válido para `/lights/new`, `/groups/0`, `/capabilities`, `/schedules`, `/sensors`, `/rules` e `/resourcelinks`. Rotas não reconhecidas seguem com `404` e rótulo fixo **Rota Hue desconhecida** (sem expor URL ou nome de usuário nos diagnósticos).
- **Diagnóstico recente em Conexões**: a seção recolhível **Últimas consultas do Echo** mostra método, rota fixa, status HTTP, alcance e tempo de resposta das últimas 8 consultas da sessão.

> **Importante:** testes automatizados validam o protocolo HTTP e a coerência das respostas, mas não reproduzem o firmware de um Echo físico. Se o Echo apagar a luz e anunciar falha após alguns segundos, remova eventuais cadastros antigos duplicados de *Iluminação Nexus* e desative a skill Philips Hue na nuvem no app Alexa antes de testar novamente.

## Recusa rápida HTTPS na porta 443 (a partir da v1.0.3)

Firmwares recentes do Echo tentam HTTPS na porta `443` duas vezes (`5 s + 5 s = 10 s`) antes de cair para HTTP na porta `80`. Com o *Stealth Mode* do Firewall do Windows descartando a porta `443` em silêncio, o comando sofria atraso de 10 s, estourava o tempo-limite de voz e levava o Echo a enviar um `PUT` de desligamento ~20 s depois.

A partir da `v1.0.3`, quando a ponte HTTP roda na porta `80`:

- Um socket TCP *best-effort* na porta `443` recusa conexões imediatamente com `TCP RST` (`socket.resetAndDestroy()`), sem handshake TLS nem leitura de payload. Se outro aplicativo ocupar a `443`, a ponte HTTP na porta `80` continua funcionando normalmente.
- O instalador cria a regra `Nexus RGB — Alexa HTTPS (recusa rápida)` (`Inbound`, `Allow`, `LocalSubnet`, `EdgeTraversalPolicy Block`, restrita ao `node.exe` do Nexus) apenas quando a porta da Alexa é `80`, removendo-a ao trocar de porta ou desinstalar.
- O descritor UPnP usa `urn:schemas-upnp-org:device:Basic:1` (a busca continua case-insensitive).
- **Últimas consultas do Echo** exibe `ligar`/`apagar` nos `PUT` e entradas `TLS · Recusa rápida HTTPS (443) · RST`.

No teste físico de validação com o Echo real do mantenedor, o ciclo completo (`2× 443` + `PUT` + `2× 443` + `GET`) caiu de **`20.035 ms`** para **`47 ms`**, sem erro de voz e sem desligamento automático.

## Teste com um Echo físico

1. Anote brilho, cor/efeito e estado de componentes individuais no Nexus.
2. Pelo app Alexa, apague **Iluminação Nexus**, espere a conclusão e observe se aparece falha.
3. Acenda pelo app e confirme se o brilho, efeito e escolhas individuais foram preservados.
4. Repita por voz: **Alexa, apagar Iluminação Nexus** e **Alexa, acender Iluminação Nexus**.
5. Se usar grupos ou rotinas, teste-os separadamente. O controle de brilho da Alexa não deve ser usado como comando de energia; use ligar/desligar.
6. Caso o aviso persista, abra o diagnóstico local da Alexa. Compare o pedido, a energia e `hueBrightness` devolvidos; revise os dados antes de compartilhar.

Testes automatizados validam respostas, consultas posteriores, HTTP e preservação de dados. Eles não reproduzem o firmware de um Echo. No teste físico realizado após instalar a alpha.20, o usuário informou que o aviso persistiu ao acender e apagar; os pedidos observados de desligamento continham somente `on`, sem brilho. Essa adaptação não demonstrou resolver o aviso nesse equipamento.

Em um teste posterior com Alexa+, o usuário relatou que pedir para não anunciar mais o erro suprimiu a resposta de voz. Não houve nova mudança do Nexus; o estado no app não foi retestado. Esse relato não garante o mesmo resultado em outros aparelhos nem demonstra correção do protocolo.
