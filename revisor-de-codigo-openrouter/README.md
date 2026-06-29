# Revisor de Código com IA

Atividade de Fundamentos de Inteligência Artificial – ADS.

Aplicação web que recebe um trecho de código, envia para um modelo de IA pelo OpenRouter e devolve uma revisão didática: erros, melhorias e uma versão corrigida.

Modelo usado: `openai/gpt-oss-120b:free`

## Como rodar

1. Instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env` na raiz do projeto com sua chave do OpenRouter:

```
OPENROUTER_API_KEY=sua_chave_aqui
```

> Pegue sua chave em https://openrouter.ai/keys. Sem aspas e sem espaços.

3. Inicie o servidor:

```bash
npm start
```

4. Abra no navegador:

```
http://localhost:3000
```

Cole um código, clique em **Revisar código** e veja a resposta da IA.

## Observações

- Precisa do Node.js 18 ou superior.
- A chave fica no `.env` e nunca é enviada ao navegador.
- Não suba o `.env` para o GitHub (já está no `.gitignore`).
- O tier gratuito tem limite de uso por dia.