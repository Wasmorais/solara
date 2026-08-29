"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Execucao {
  id: string;
  agente: string;
  status: string;
  entrada: unknown;
  saida: unknown;
  erro: string;
  tokens_entrada: number;
  tokens_saida: number;
  inicio: string;
  fim: string;
}

interface LinhaDoTempoProps {
  item_id: string;
}

export function LinhaDoTempo({ item_id }: LinhaDoTempoProps) {
  const supabase = createClient();
  const [execucoes, setExecucoes] = useState<Execucao[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    loadExecucoes();

    const channel = supabase
      .channel(`execucoes:${item_id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "execucoes_agentes",
          filter: `item_id=eq.${item_id}`,
        },
        () => {
          loadExecucoes();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [item_id, supabase]);

  const loadExecucoes = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("execucoes_agentes")
      .select("*")
      .eq("item_id", item_id)
      .order("inicio");

    if (data) setExecucoes(data);
    setLoading(false);
  };

  if (loading) {
    return <div style={{ padding: "20px", color: "#999" }}>Carregando...</div>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h3 style={{ marginTop: 0 }}>Linha do Tempo</h3>

      {execucoes.length === 0 ? (
        <p style={{ color: "#999" }}>Nenhuma execução</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {execucoes.map((exec) => {
            const isExpanded = expanded === exec.id;
            const duration =
              exec.fim && exec.inicio
                ? Math.round(
                    (new Date(exec.fim).getTime() -
                      new Date(exec.inicio).getTime()) /
                      1000
                  )
                : null;

            return (
              <div key={exec.id} style={{ borderLeft: "2px solid #ddd", paddingLeft: "12px" }}>
                <button
                  onClick={() =>
                    setExpanded(isExpanded ? null : exec.id)
                  }
                  style={{
                    background: "none",
                    border: "none",
                    padding: "8px 0",
                    cursor: "pointer",
                    textAlign: "left",
                    width: "100%",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ fontSize: "13px", fontWeight: 500 }}>
                      {exec.agente}
                    </span>
                    <span
                      style={{
                        fontSize: "12px",
                        padding: "2px 6px",
                        backgroundColor:
                          exec.status === "ok"
                            ? "#e8f5e9"
                            : exec.status === "erro"
                            ? "#ffebee"
                            : "#f5f5f5",
                        color:
                          exec.status === "ok"
                            ? "#2e7d32"
                            : exec.status === "erro"
                            ? "#d32f2f"
                            : "#666",
                        borderRadius: "3px",
                      }}
                    >
                      {exec.status}
                    </span>
                    {duration && (
                      <span style={{ fontSize: "12px", color: "#666" }}>
                        {duration}s
                      </span>
                    )}
                    {exec.tokens_entrada > 0 && (
                      <span style={{ fontSize: "12px", color: "#666" }}>
                        {exec.tokens_entrada + exec.tokens_saida} tokens
                      </span>
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div
                    style={{
                      marginTop: "8px",
                      padding: "12px",
                      backgroundColor: "#f9f9f9",
                      borderRadius: "4px",
                      fontSize: "12px",
                      fontFamily: "monospace",
                    }}
                  >
                    {exec.entrada && (
                      <div style={{ marginBottom: "12px" }}>
                        <strong>Entrada:</strong>
                        <pre
                          style={{
                            margin: "4px 0 0 0",
                            padding: "8px",
                            backgroundColor: "white",
                            borderRadius: "3px",
                            overflow: "auto",
                            maxHeight: "200px",
                          }}
                        >
                          {JSON.stringify(exec.entrada, null, 2)}
                        </pre>
                      </div>
                    )}

                    {exec.saida && (
                      <div style={{ marginBottom: "12px" }}>
                        <strong>Saída:</strong>
                        <pre
                          style={{
                            margin: "4px 0 0 0",
                            padding: "8px",
                            backgroundColor: "white",
                            borderRadius: "3px",
                            overflow: "auto",
                            maxHeight: "200px",
                          }}
                        >
                          {JSON.stringify(exec.saida, null, 2)}
                        </pre>
                      </div>
                    )}

                    {exec.erro && (
                      <div>
                        <strong style={{ color: "#d32f2f" }}>Erro:</strong>
                        <pre
                          style={{
                            margin: "4px 0 0 0",
                            padding: "8px",
                            backgroundColor: "#ffebee",
                            borderRadius: "3px",
                            color: "#d32f2f",
                            overflow: "auto",
                            maxHeight: "200px",
                          }}
                        >
                          {exec.erro}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
