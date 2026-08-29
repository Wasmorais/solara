import { createServiceRoleClient } from "./supabase/server";
import Anthropic from "@anthropic-ai/sdk";
import { readFile } from "fs/promises";
import path from "path";

interface Contexto {
  area: string;
  item_tipo: string;
  item_id: string;
  chamado_por?: string;
}

export async function agente(
  papel: string,
  entrada: unknown,
  contexto: Contexto
): Promise<{ saida: unknown; execucao_id: string }> {
  const supabase = await createServiceRoleClient();

  const execucao = await supabase
    .from("execucoes_agentes")
    .insert({
      area: contexto.area,
      item_tipo: contexto.item_tipo,
      item_id: contexto.item_id,
      agente: papel,
      chamado_por: contexto.chamado_por || null,
      status: "rodando",
      entrada,
      inicio: new Date().toISOString(),
    })
    .select()
    .single();

  if (execucao.error) {
    throw execucao.error;
  }

  const execucao_id = execucao.data.id;

  try {
    const promptPath = path.join(
      process.cwd(),
      "prompts",
      contexto.area,
      `${papel}.md`
    );
    const systemPrompt = await readFile(promptPath, "utf-8");

    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: JSON.stringify(entrada),
        },
      ],
    });

    const textContent = response.content.find((c) => c.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("Resposta da API sem texto");
    }

    let saida;
    try {
      saida = JSON.parse(textContent.text);
    } catch (e) {
      throw new Error(
        `Falha ao fazer parse JSON: ${textContent.text.substring(0, 200)}`
      );
    }

    await supabase
      .from("execucoes_agentes")
      .update({
        status: "ok",
        saida,
        tokens_entrada: response.usage.input_tokens,
        tokens_saida: response.usage.output_tokens,
        fim: new Date().toISOString(),
      })
      .eq("id", execucao_id);

    return { saida, execucao_id };
  } catch (error) {
    const mensagem = error instanceof Error ? error.message : String(error);

    await supabase
      .from("execucoes_agentes")
      .update({
        status: "erro",
        erro: mensagem,
        fim: new Date().toISOString(),
      })
      .eq("id", execucao_id);

    throw error;
  }
}
