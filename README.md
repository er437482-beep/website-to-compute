# L&E — Erick Ramon & Letícia Monteiro

Convite digital mobile-first, com identidade visual em tons marfim e champagne. O projeto parte do template Vite/Fastly `website-to-compute`.

## Desenvolvimento

```sh
npm install
npm run start
```

Para validar o build: `npm run build`.

## O que já funciona nesta versão

- Convite responsivo com navegação por seções, contagem regressiva quando a data for preenchida, links de mapa e compartilhamento.
- Formulário RSVP com confirmação/recusa e acompanhantes.
- QR Code gerado a partir da URL atual.
- Painel de edição acessível pelo ícone de engrenagem ou link no rodapé.
- Edição de nomes, data, locais, horários e Pix; estatísticas simples, exportação CSV e limpeza das respostas.

## Limitações importantes

Esta primeira versão é estática e armazena configurações e RSVPs no `localStorage` do navegador. Isso serve para validar a experiência, **não** como sistema de produção: não há autenticação administrativa, banco de dados remoto, sincronização entre dispositivos, controle de acesso nem proteção de dados dos convidados. Qualquer pessoa com acesso ao navegador pode editar/ver os dados locais. Não publique nem colete informações reais de convidados com essa versão.

Para produção, conectar um backend com autenticação segura, banco de dados, autorização por convite/família, validação no servidor, política de privacidade e armazenamento protegido. As fotos, nomes das famílias e padrinhos, data, endereços, Pix e textos específicos permanecem pendentes de dados fornecidos pelos noivos. O monograma tipográfico L&E é provisório; o arquivo oficial do monograma e as fotos ainda precisam ser enviados.
