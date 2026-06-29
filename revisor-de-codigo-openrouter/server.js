import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
const PORT = 3000;
const API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = "openai/gpt-oss-120b:free";

// Sem a chave o projeto nao funciona, entao avisamos e encerramos.
if (!API_KEY) {
  console.error("Erro: configure OPENROUTER_API_KEY no arquivo .env.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Rota simples para conferir se o servidor esta de pe.
app.get("/api/status", (req, res) => {
  res.json({ status: "API local funcionando", model: MODEL });
});

// ---------------------------------------------------------------------------
// Prompt de sistema: aqui esta a "personalidade" do projeto.
// E ele que transforma um LLM generico em um REVISOR DE CODIGO.
// ---------------------------------------------------------------------------
const SYSTEM_PROMPT = `Voce e um monitor de programacao que revisa codigo para alunos
iniciantes de ADS (Analise e Desenvolvimento de Sistemas). Seu objetivo e ensinar,
nao apenas corrigir.

Sempre responda em portugues do Brasil, em Markdown, seguindo EXATAMENTE esta estrutura:

## Resumo
Uma ou duas frases dizendo, em linguagem simples, o que o codigo faz e qual a impressao geral.

## Problemas encontrados
Uma lista. Para cada item: diga o que esta errado, por que e um problema e o impacto.
Se nao houver problemas, escreva "Nenhum erro grave encontrado.".

## Melhorias sugeridas
Uma lista com boas praticas, legibilidade, nomes de variaveis, performance simples, etc.

## Versao corrigida
Um unico bloco de codigo com a versao melhorada e comentada nos pontos importantes.

## Explicacao didatica
Explique as mudancas principais como um professor explicaria, com calma e sem jargao.

Regras importantes:
- Nao invente bibliotecas, funcoes ou comportamentos que nao existem.
- Se o codigo enviado estiver incompleto ou ambiguo, assuma o cenario mais comum e avise.
- Seja direto, gentil e encorajador. O publico esta aprendendo.`;

// Rota principal: recebe o codigo do aluno e devolve a revisao.
app.post("/api/revisar", async (req, res) => {
  try {
    const { codigo, linguagem } = req.body;

    // ------- Validacao da entrada (exigida no checklist) -------
    if (!codigo || codigo.trim().length === 0) {
      return res.status(400).json({ erro: "Cole um trecho de codigo para revisar." });
    }
    if (codigo.length > 6000) {
      return res.status(400).json({ erro: "Limite: 6000 caracteres. Envie um trecho menor." });
    }

    const linguagemInformada =
      linguagem && linguagem.trim().length > 0 ? linguagem.trim() : "detecte automaticamente";

    const mensagemUsuario =
      `Revise o codigo a seguir (linguagem: ${linguagemInformada}).\n\n` +
      "```\n" + codigo + "\n```";

    // ------- Chamada ao OpenRouter -------
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-OpenRouter-Title": "Revisor de Codigo - FIA ADS"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: mensagemUsuario }
        ],
        temperature: 0.4,
        max_completion_tokens: 1200
      })
    });

    if (!response.ok) {
      const detalhe = await response.text();
      return res.status(502).json({
        erro: "Erro ao consultar o OpenRouter.",
        status: response.status,
        detalhe
      });
    }

    const data = await response.json();
    const texto = data.choices?.[0]?.message?.content;

    if (!texto) {
      return res.status(502).json({ erro: "Resposta vazia ou em formato inesperado." });
    }

    res.json({ modelo: MODEL, revisao: texto, uso: data.usage ?? null });
  } catch (error) {
    res.status(500).json({ erro: "Erro interno no servidor.", detalhe: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
