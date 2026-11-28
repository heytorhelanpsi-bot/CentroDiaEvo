# CentroDiaEvo

PWA mobile-first e offline-first para **registro rápido, padronizado e exportação de evoluções diárias** de assistidos em um Centro Dia.

## Funcionalidades

| Aba | O que faz |
|---|---|
| **Home** | Detecta automaticamente o dia e o turno (antes de 12:00 → Manhã; a partir de 12:00 → Tarde), com seletor manual de data e turno. Grade de cards quadrados com avatar, nome e status (Pendente, Presente, Falta, Falta justificada). Toque no card para evoluir: frequência, checklist comportamental, engajamento por atividade (Não / Participou / Engajou) e observação livre. |
| **Assistidos** | Lista pesquisável e cadastro/edição com foto opcional, nome, nascimento (idade calculada), observações/diagnóstico, dias da semana (Seg–Sex) e turno (Manhã, Tarde ou Integral — integral aparece nos dois turnos). |
| **Evoluções** | Filtro por período (com atalhos Hoje, Ontem, Semana, Mês), turno e seleção de assistidos. Gera texto clínico organizado por assistido, editável, com **Copiar** (feedback "Copiado!"), **Compartilhar** (Web Share API), **Baixar TXT** e **Gerar PDF** (impressão A4 → "Salvar como PDF"). |
| **Ajustes** | Gerenciar atividades e marcadores comportamentais, backup/restauração em JSON, restaurar listas padrão, instalar o app e apagar dados. |

### Regras do registro
- **Falta justificada** abre o campo de justificativa, que é obrigatório (o botão Salvar só é liberado com ele preenchido).
- **Falta** oculta checklist e atividades.
- Itens removidos das configurações continuam preservados nos registros antigos.

### Exemplo de texto gerado
```
Maria Aparecida Souza - 30/11/2026 (Manhã): Compareceu ao atendimento. Apresentou bom humor e comportamento colaborativo. Participou/engajou nas seguintes atividades: Musicoterapia (engajamento ativo), PERA e Capoeira. Observações: Interagiu bem com os colegas.

João Pedro Lima - 30/11/2026 (Manhã): Falta justificada. Motivo: Consulta médica, informado pela filha.
```

## Tecnologia
- HTML + CSS + JavaScript puros, **sem dependências e sem etapa de build**.
- Persistência em `localStorage` (chave `centrodiaevo:v1`), com pedido de armazenamento persistente.
- Service Worker com cache do app → funciona 100% offline após o primeiro acesso.
- Manifest com ícones normais e *maskable* → instalável na tela inicial (Android/iOS/desktop).

## Executar localmente
O Service Worker exige HTTP(S), então sirva a pasta com qualquer servidor estático:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

## Publicar
Por ser estático, basta hospedar a pasta em qualquer serviço com HTTPS (GitHub Pages, Netlify, Vercel, Cloudflare Pages).
Ao alterar arquivos, incremente `CACHE` em `sw.js` para que os aparelhos recebam a nova versão.

## Privacidade
Todos os dados ficam **somente no dispositivo** — nada é enviado a servidores. Use **Ajustes → Exportar backup** regularmente para não perder registros (ex.: ao trocar de aparelho ou limpar os dados do navegador).
