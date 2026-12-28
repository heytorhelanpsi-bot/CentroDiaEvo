# CentroDiaEvo

PWA mobile-first e offline-first para **registro rápido, padronizado e exportação de evoluções diárias** de assistidos em um Centro Dia.

## Funcionalidades

| Aba | O que faz |
|---|---|
| **Home** | Segue o **horário de Brasília** (independente do fuso do aparelho): até 11h59 mostra a Manhã (8h–11h30), a partir de 12h a Tarde (13h–16h30). Escolhas manuais de dia/turno valem até o próximo turno começar, com seletor manual de data e turno. Grade compacta de cards quadrados (3 por fila no celular) com avatar, nome e status (Pendente, Presente, Falta, Falta justificada). Toque no card para evoluir: frequência, checklist comportamental, engajamento por atividade (Não / Participou / Engajou) e observação livre. |
| **Assistidos** | Lista pesquisável (nome, CID ou observação) e cadastro/edição com foto opcional, nome, nascimento (idade calculada), **diagnóstico por CID-10** (busca por código ou nome na tabela oficial do DATASUS, disponível offline, além de texto livre para DSM-5-TR/CID-11), **medicações em uso** (nome e posologia), observações gerais, dias da semana (Seg–Sex) e turno (Manhã ou Tarde). |
| **Perfil do assistido** | Ao tocar em um assistido, mostra o histórico em ícones de documento (verde = presença, vermelho = ausência, laranja = ausência justificada), com filtro e contagem por tipo. Tocar em um documento gera a evolução resumida ou detalhada daquele dia, pronta para copiar ou compartilhar. |
| **Evoluções** | Filtro por período (com atalhos Hoje, Ontem, Semana, Mês), turno (Todos/Manhã/Tarde), frequência (Todos/Presentes/Ausentes) e seleção de assistidos. Gera evolução **resumida** (texto enxuto só com atividades e comportamento, sem nome, data ou horário — um texto por atendimento, cada um com seu botão Copiar) ou **detalhada** (texto extenso com data, descrição do atendimento, comportamento comparado aos 30 dias anteriores e síntese do período), editável, com **Copiar** (feedback "Copiado!"), **Compartilhar** (Web Share API), **Baixar TXT** e **Gerar PDF** (impressão A4 → "Salvar como PDF"). |
| **Ajustes** | **Sincronização entre aparelhos** por código da equipe, gerenciar atividades e marcadores comportamentais, backup/restauração em JSON, restaurar listas padrão, instalar o app e apagar dados. |

### Regras do registro
- **Falta justificada** abre o campo de justificativa, que é obrigatório (o botão Salvar só é liberado com ele preenchido).
- **Falta** oculta checklist e atividades.
- Itens removidos das configurações continuam preservados nos registros antigos.

### Exemplo de texto gerado
```
Maria Aparecida Souza - 30/11/2026 (Manhã): Compareceu ao atendimento. Apresentou bom humor e comportamento colaborativo. Participou/engajou nas seguintes atividades: Musicoterapia (engajamento ativo), PERA e Capoeira. Observações: Interagiu bem com os colegas.

João Pedro Lima - 30/11/2026 (Manhã): Falta justificada. Motivo: Consulta médica, informado pela filha.
```

## Sincronização entre aparelhos

Em **Ajustes → Sincronização**, crie um *código da equipe* (mín. 10 caracteres) e digite o mesmo código em cada celular, tablet ou computador.

- **Criptografia ponta a ponta:** do código são derivados (PBKDF2-SHA256, 310 mil iterações) uma chave AES-GCM 256 bits e o identificador da equipe. Os dados são criptografados no aparelho; o servidor e o armazenamento (Vercel Blob privado, região São Paulo) só recebem texto cifrado. O código nunca é enviado.
- **Offline-first:** tudo continua funcionando sem internet; as alterações são enviadas quando a conexão volta.
- **Conflitos:** cada registro guarda a data da última alteração e vale o mais recente. O servidor só aceita uma gravação se ninguém tiver gravado antes (ETag); caso contrário o app busca, mescla e tenta de novo. Exclusões também são sincronizadas.
- **O código não pode ser recuperado.** Se for perdido, crie um novo código e reenvie os dados a partir de um aparelho que os tenha (ou de um backup).

## CID-10

`data/cid10.json` contém 14.233 códigos (categorias e subcategorias) da **CID-10, revisão 2008, publicada pelo Ministério da Saúde/DATASUS** (dados públicos, sem alteração de conteúdo). O DSM-5-TR é uma obra protegida por direitos autorais da American Psychiatric Association e não pode ser distribuído no app; como seus diagnósticos usam códigos CID, use o código CID-10 equivalente ou registre o código como texto livre.

## Tecnologia
- Front-end em HTML + CSS + JavaScript puros, **sem etapa de build**.
- Persistência local em `localStorage` (chave `centrodiaevo:v1`), com pedido de armazenamento persistente.
- `api/sync.js`: função serverless da Vercel que guarda um documento cifrado por equipe no Vercel Blob (requer a variável `BLOB_READ_WRITE_TOKEN`, criada ao conectar o Blob ao projeto).
- Service Worker com cache do app → funciona 100% offline após o primeiro acesso.
- Manifest com ícones normais e *maskable* → instalável na tela inicial (Android/iOS/desktop).

## Executar localmente
```bash
npm install
npx vercel dev        # app + API de sincronização (precisa do projeto vinculado na Vercel)
# ou, sem sincronização:
python3 -m http.server 8080
```

## Publicar
Publicado na Vercel (projeto `centrodiaevo`). Pushes na branch de produção geram um novo deploy automaticamente.
Ao alterar arquivos, incremente `CACHE` em `sw.js` para que os aparelhos recebam a nova versão.

## Privacidade
Sem sincronização, os dados ficam **somente no aparelho**. Com sincronização, saem do aparelho **apenas criptografados** com a chave derivada do código da equipe. Use **Ajustes → Exportar backup** regularmente.
