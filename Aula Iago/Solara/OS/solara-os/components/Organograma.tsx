"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";

interface Execucao {
  id: string;
  agente: string;
  status: string;
  tokens_entrada: number;
  tokens_saida: number;
  inicio: string;
  fim: string;
}

interface OrganogramaProps {
  area: string;
  item_id: string;
}

export function Organograma({ area, item_id }: OrganogramaProps) {
  const supabase = createClient();
  const [execucoes, setExecucoes] = useState<Record<string, Execucao>>({});
  const [loading, setLoading] = useState(true);
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);

  const agentesArea = {
    vendas: ["orquestrador", "triador", "pesquisador", "redator", "revisor"],
    financeiro: [
      "orquestrador",
      "investigador",
      "consolidador",
      "revisor",
    ],
  };

  const agents = agentesArea[area as keyof typeof agentesArea] || [];

  useEffect(() => {
    loadExecucoes();

    const ch = supabase
      .channel(`execucoes:${item_id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "execucoes_agentes",
          filter: `item_id=eq.${item_id}`,
        },
        (payload) => {
          const data = payload.new as Execucao;
          setExecucoes((prev) => ({
            ...prev,
            [data.agente]: data,
          }));
        }
      )
      .subscribe();

    setChannel(ch);

    return () => {
      ch?.unsubscribe();
    };
  }, [item_id, supabase]);

  const loadExecucoes = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("execucoes_agentes")
      .select("*")
      .eq("item_id", item_id)
      .order("agente");

    if (data) {
      const map: Record<string, Execucao> = {};
      data.forEach((e) => {
        map[e.agente] = e;
      });
      setExecucoes(map);
    }
    setLoading(false);
  };

  if (loading) {
    return <div style={{ padding: "20px", color: "#999" }}>Carregando...</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "rodando":
        return "#2196F3";
      case "ok":
        return "#4CAF50";
      case "erro":
        return "#F44336";
      default:
        return "#ddd";
    }
  };

  const getStatusAnimation = (status: string) => {
    return status === "rodando"
      ? "pulse 2s infinite"
      : "none";
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "white", borderRadius: "8px" }}>
      <h3 style={{ marginTop: 0 }}>Processamento</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {agents.map((agent) => {
          const execucao = execucoes[agent];
          const status = execucao?.status || "pendente";
          const color = getStatusColor(status);

          return (
            <div
              key={agent}
              style={{
                padding: "12px",
                backgroundColor: color === "#ddd" ? "#f5f5f5" : "white",
                border: `2px solid ${color}`,
                borderRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                animation: getStatusAnimation(status),
              }}
            >
              <div>
                <strong style={{ textTransform: "capitalize" }}>
                  {agent}
                </strong>
                <span style={{ marginLeft: "8px", fontSize: "12px", color: "#666" }}>
                  {status}
                </span>
              </div>
              {execucao && execucao.status === "ok" && (
                <div style={{ fontSize: "12px", color: "#666" }}>
                  {execucao.tokens_entrada + execucao.tokens_saida} tokens
                  {execucao.fim && (
                    <span>
                      {" · "}
                      {Math.round(
                        (new Date(execucao.fim).getTime() -
                          new Date(execucao.inicio).getTime()) /
                          1000
                      )}
                      s
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
