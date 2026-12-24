# Thiago Figurinhas

No Windows, execute **Abrir Thiago Figurinhas.cmd** e acesse [o editor local](http://127.0.0.1:3017). Deixe a janela aberta enquanto usa o site. Se o servidor já estiver rodando, basta abrir o link. Ctrl+C encerra o servidor no terminal.

Escolha **Testar com exemplo** para editar a animação silenciosa do gato ou selecione um MP4 ou MOV de até 25 MB. Ajuste as alças na linha do tempo. Ao escrever uma legenda, arraste o texto na prévia. Para ouvir um efeito, gere o vídeo e ative o som na prévia do resultado. Volte à edição para alterar as escolhas.

- WebP animado de 512 × 512, até 10 segundos e 500 KB, sem áudio. Importe o arquivo em um aplicativo que monte pacotes para WhatsApp.
- MP4 de 512 × 512, até 30 segundos com áudio quando disponível. Compartilhe como vídeo. O botão de compartilhamento depende do navegador e do sistema.

## Desenvolvimento

Node.js com npm, testado com Node 26 no Windows x64. Na pasta do projeto execute `npm ci` em uma instalação nova e `npm run dev` para desenvolver. Para produção local, execute `npm run build` e depois `npm start`. Com o servidor ativo, use `npm test` em outro terminal. FFmpeg e FFprobe vêm nos pacotes de plataforma do npm.

O navegador precisa decodificar o vídeo para a prévia. Prefira H.264 com AAC. MOV com HEVC depende do aparelho. O exemplo não contém áudio.

O navegador transfere o arquivo para a API local na análise e nas exportações. A API usa diretórios temporários, remove cada tarefa ao terminar e tenta limpar resíduos de mais de uma hora na próxima solicitação. O processamento limita tempo, concorrência e alocação individual, sem um teto global de memória. Uso local com arquivos de confiança. Antes de expor na internet, atualize e isole os binários de mídia e configure limites de recursos e acesso.

Veja [validação](VALIDACAO.md).


## Figurinhas com som

Em vídeos com áudio, selecione um trecho de até 10 segundos e use **Figurinhas com som**. O editor gera três versões animadas (original, preto e branco e zoom) com a mesma faixa Ogg Opus de 32 kbps. Toque na prévia para ouvir. O arquivo thiago-figurinhas.json contém a mídia e deve ser tratado como o próprio vídeo em termos de privacidade.

O JSON é para os importadores Thiago Figurinhas. O WhatsApp não abre o arquivo diretamente. Os projetos estão em [Android](mobile/android/README.md) e [iOS](mobile/ios/README.md). Exigem compilação e instalação separadas, ainda sem validação em aparelhos reais. O site não envia mensagens.

## Versão para GitHub Pages

O site estático usa o próprio aparelho para converter os arquivos em um Web Worker. O primeiro uso carrega cerca de 32 MB do motor FFmpeg. Use um navegador recente e mantenha a aba aberta até concluir. Vídeos grandes podem exceder a memória do celular.

O arquivo thiago-figurinhas.zip reúne o código-fonte do editor, do servidor local, dos importadores e do gerador da versão estática. Extraia o ZIP antes de usar os comandos deste guia. Para atualizar a versão estática, rode `npm ci` e `npm run pages` e publique o conteúdo de build na raiz do Pages.

O motor é [@ffmpeg/core 0.12.10](https://www.npmjs.com/package/@ffmpeg/core/v/0.12.10), [código e compilação](https://github.com/ffmpegwasm/ffmpeg.wasm), sob [GPL v2 ou posterior](https://www.gnu.org/licenses/old-licenses/gpl-2.0.html). Os dois arquivos binários são partes do mesmo módulo WebAssembly. A fonte Plus Jakarta Sans inclui a licença em font-license.txt.
