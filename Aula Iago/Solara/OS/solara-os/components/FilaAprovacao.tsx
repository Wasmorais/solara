"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Aprovacao {
  id: string;
  item_id: string;
  titulo: string;
  proposta: unknown;
  status: string;
}

interface FilaAprovacaoProps {
  area: string;
}

export function FilaAprovacao({ area }: FilaAprovacaoProps) {
  const supabase = createClient();
  const [aprovacoes, setAprovacoes] = useState<Aprovacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [proposta, setProposta] = useState("");
  const [observacao, setObservacao] = useState("");
  const [acao, setAcao] = useState<"aprovar" | "editar" | "rejeitar" | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAprovacoes();

    const channel = supabase
      .channel(`aprovacoes:${area}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "aprovacoes",
          filter: `area=eq.${area}`,
        },
        () => {
          loadAprovacoes();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [area, supabase]);

  const loadAprovacoes = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("aprovacoes")
      .select("*")
      .eq("area", area)
      .eq("status", "pendente")
      .order("criado_em");

    if (data) setAprovacoes(data);
    setLoading(false);
  };

  const handleSelect = (item: Aprovacao) => {
    setSelectedId(item.id);
    setProposta(JSON.stringify(item.proposta, null, 2));
    setAcao(null);
    setObservacao("");
  };

  const handleSubmit = async () => {
    if (!selectedId || !acao) return;

    setSubmitting(true);

    try {
      const updates: Record<string, unknown> = {
        status:
          acao === "aprovar" || acao === "editar"
            ? "aprovada"
            : "rejeitada",
        decidido_em: new Date().toISOString(),
      };

      if (acao === "editar") {
        try {
          updates.proposta = JSON.parse(proposta);
        } catch {
          alert("Proposta inválida (JSON)");
          return;
        }
      }

      if (acao === "rejeitar") {
        updates.observacao = observacao;
      }

      const { error } = await supabase
        .from("aprovacoes")
        .update(updates)
        .eq("id", selectedId);

      if (error) {
        alert(`Erro: ${error.message}`);
      } else {
        setSelectedId(null);
        setProposta("");
        setObservacao("");
        setAcao(null);
        await loadAprovacoes();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selected = aprovacoes.find((a) => a.id === selectedId);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
      {/* Lista */}
      <div>
        <h3>Fila ({aprovacoes.length})</h3>
        {loading ? (
          <p>Carregando...</p>
        ) : aprovacoes.length === 0 ? (
          <p style={{ color: "#999" }}>Nada aguardando aprovação</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {aprovacoes.map((a) => (
              <button
                key={a.id}
                onClick={() => handleSelect(a)}
                style={{
                  padding: "12px",
                  backgroundColor: selectedId === a.id ? "#e3f2fd" : "white",
                  border: selectedId === a.id ? "2px solid #1976d2" : "1px solid #ddd",
                  borderRadius: "4px",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontWeight: 500, fontSize: "13px" }}>
                  {a.titulo}
                </div>
                <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                  {a.item_id}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detalhe */}
      {selected && (
        <div style={{ backgroundColor: "#f9f9f9", padding: "16px", borderRadius: "4px" }}>
          <h4 style={{ marginTop: 0 }}>Detalhes</h4>

          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontSize: "13px", fontWeight: "500" }}>
              Proposta (JSON)
            </label>
            <textarea
              value={proposta}
              onChange={(e) => setProposta(e.target.value)}
              disabled={submitting || acao === "rejeitar"}
              style={{
                width: "100%",
                height: "200px",
                padding: "8px",
                fontFamily: "monospace",
                fontSize: "12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                boxSizing: "border-box",
                opacity: submitting || acao === "rejeitar" ? 0.6 : 1,
              }}
            />
          </div>

          {acao === "rejeitar" && (
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "13px", fontWeight: "500" }}>
                Observação
              </label>
              <textarea
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                disabled={submitting}
                style={{
                  width: "100%",
                  height: "100px",
                  padding: "8px",
                  fontSize: "13px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          )}

          <div style={{ display: "flex", gap: "8px" }}>
            {acao === null ? (
              <>
                <button
                  onClick={() => setAcao("aprovar")}
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: "8px",
                    backgroundColor: "#4CAF50",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: submitting ? "default" : "pointer",
                    fontSize: "13px",
                  }}
                >
                  Aprovar
                </button>
                <button
                  onClick={() => setAcao("editar")}
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: "8px",
                    backgroundColor: "#2196F3",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: submitting ? "default" : "pointer",
                    fontSize: "13px",
                  }}
                >
                  Editar
                </button>
                <button
                  onClick={() => setAcao("rejeitar")}
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: "8px",
                    backgroundColor: "#F44336",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: submitting ? "default" : "pointer",
                    fontSize: "13px",
                  }}
                >
                  Rejeitar
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: "8px",
                    backgroundColor: submitting ? "#ccc" : "#1976d2",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: submitting ? "default" : "pointer",
                    fontSize: "13px",
                  }}
                >
                  {submitting ? "Salvando..." : "Confirmar"}
                </button>
                <button
                  onClick={() => {
                    setAcao(null);
                    setProposta(JSON.stringify(selected.proposta, null, 2));
                    setObservacao("");
                  }}
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: "8px",
                    backgroundColor: "#999",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: submitting ? "default" : "pointer",
                    fontSize: "13px",
                  }}
                >
                  Cancelar
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
