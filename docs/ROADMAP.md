# Prioridades do Nexus RGB

O Nexus RGB está na linha oficial estável **`v1.0.x`**. O objetivo é controlar hardware RGB compatível de forma local no Windows, preservar os ajustes e permitir recuperar o aplicativo sem depender de um desenvolvedor. Esta lista distingue recursos disponíveis de trabalho ainda necessário.

O [plano atual](PLANO-MELHORIAS.md) e o [contexto de desenvolvimento](CONTEXTO-DESENVOLVIMENTO.md) registram o estado das entregas e dos testes.

## Estabilidade e recuperação

- **Disponível:** reinício manual do Nexus e OpenRGB pela bandeja, menu Iniciar e Configurações no PC. A operação confere a identidade dos serviços, preserva os dados e verifica o retorno do controlador.
- **Disponível:** o supervisor recupera um processo que encerrou; a conexão SDK tenta reconectar após falha.
- **Disponível:** recuperação automática limitada de OpenRGB confirmado travado (observação de 60 s, intervalo mínimo de 5 min e até três tentativas por 30 min via canal autenticado e supervisor próprio). Validada em fixtures e VMs Windows.
- **Pendente:** ensaios físicos prolongados, suspensão/retomada do Windows, reconexão USB, mudanças de rede e interação com outros aplicativos RGB em uma matriz maior de computadores.

## Hardware e apresentação

- **Disponível:** detecção pelo OpenRGB Headless empacotado, suporte nativo ao teclado RK61/SinoWealth, zonas separadas quando há mapa completo por LED, quantidade de LEDs configurável e mapa espacial 2D.
- **Disponível:** orientação de primeiro uso para portas ARGB sem LEDs configurados, visualização explícita de peças com ajuste individual ou fora do mapa e retorno ao mapa com um clique.
- **Disponível:** visualização das últimas cores enviadas, com perfis e movimentos compartilhados. Essa saída não é uma leitura física dos LEDs.
- **Disponível:** biblioteca visual com busca, ajustes contextuais por componente, painel web e janelas nativas/instalador em português e inglês.
- **Disponível:** controle opcional e experimental de curvas de ventilação (individual ou compartilhado, até oito sensores seguindo a maior temperatura), começando desligado em instalações novas.
- **Pendente:** validação física em boot real das curvas de fan e testes com mais placas-mãe, controladoras e periféricos. A compatibilidade não é universal.
- **Pendente:** ampliar os idiomas oferecidos.

## Perfis, diagnóstico e distribuição

- **Disponível:** perfis, posições e importações preservados pelo instalador e pela desinstalação padrão. Backup automático antes de atualizar e exportação/importação revisada pelo painel.
- **Disponível:** três modos de acesso LAN (aberto, link autorizado compartilhado revogável e somente PC) e assistente **Reconectar dispositivo** com revisão e backup.
- **Disponível:** versão instalada identificada, consumo consolidado dos processos identificados como pertencentes à instalação (com indicação de leitura parcial quando houver restrições do Windows) e diagnóstico exportável com revisão.
- **Disponível:** testes automatizados de instalação, atualização, recuperação e remoção em duas VMs Windows antes da publicação oficial.
- **Pendente:** assinatura digital comercial dos executáveis e revisão independente de segurança. Licença MIT não substitui assinatura digital.

## Alexa e efeitos

- **Disponível:** comandos de ligar/desligar pela ponte Hue v1 local (`LWB010`, HTTP/1.1 keep-alive, alcance multi-transporte, seções Hue v1 e histórico recente de consultas do Echo em **Conexões**).
- **Disponível:** experiências opcionais (cenas temporárias, gestos Live, WLED, áudio por bandas e contexto de aplicativos) e efeitos próprios/importados JSON e HTML em sandbox QuickJS.
- **Pendente:** confirmação física em diferentes modelos/firmwares de Echo para casos em que o dispositivo executa o comando e ainda anuncia falha.
- **Pendente:** ampliar testes de compatibilidade e orçamento para APIs avançadas do SignalRGB.

Sugestões, problemas e resultados de testes devem ser registrados nas [Issues do GitHub](https://github.com/JonJonGf/nexus-rgb/issues). Não há envio automático de diagnóstico ou feedback pelo aplicativo. Não há prazo prometido para os itens pendentes.
