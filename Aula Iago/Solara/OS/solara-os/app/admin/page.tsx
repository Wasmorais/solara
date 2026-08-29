"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface Perfil {
  id: string;
  email: string;
  nome: string;
  papel: string;
  areas: string[];
}

export default function AdminPage() {
  const supabase = createClient();
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    nome: "",
    papel: "operador",
    areas: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadPerfis();
  }, []);

  const loadPerfis = async () => {
    setLoading(true);
    const { data } = await supabase.from("perfis").select("*");
    if (data) setPerfis(data);
    setLoading(false);
  };

  const handleAreaChange = (area: string) => {
    setFormData((prev) => ({
      ...prev,
      areas: prev.areas.includes(area)
        ? prev.areas.filter((a) => a !== area)
        : [...prev.areas, area],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/criar-usuario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(`Erro: ${data.error}`);
      } else {
        setMessage("Usuário criado com sucesso!");
        setFormData({
          email: "",
          password: "",
          nome: "",
          papel: "operador",
          areas: [],
        });
        await loadPerfis();
      }
    } catch (error) {
      setMessage(`Erro: ${error}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5", padding: "40px 20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1>Administração</h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", marginBottom: "40px" }}>
          {/* Tabela de Perfis */}
          <div>
            <h2>Usuários</h2>
            {loading ? (
              <p>Carregando...</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    backgroundColor: "white",
                  }}
                >
                  <thead>
                    <tr style={{ backgroundColor: "#f9f9f9" }}>
                      <th style={{ padding: "10px", textAlign: "left", fontSize: "12px" }}>E-mail</th>
                      <th style={{ padding: "10px", textAlign: "left", fontSize: "12px" }}>Nome</th>
                      <th style={{ padding: "10px", textAlign: "left", fontSize: "12px" }}>Papel</th>
                      <th style={{ padding: "10px", textAlign: "left", fontSize: "12px" }}>Áreas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perfis.map((perfil) => (
                      <tr key={perfil.id} style={{ borderBottom: "1px solid #eee" }}>
                        <td style={{ padding: "10px", fontSize: "13px" }}>{perfil.email}</td>
                        <td style={{ padding: "10px", fontSize: "13px" }}>{perfil.nome}</td>
                        <td style={{ padding: "10px", fontSize: "13px" }}>{perfil.papel}</td>
                        <td style={{ padding: "10px", fontSize: "13px" }}>
                          {perfil.areas.join(", ") || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Formulário de Criação */}
          <div>
            <h2>Criar Usuário</h2>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "500" }}>
                  E-mail
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  disabled={submitting}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "500" }}>
                  Senha
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  disabled={submitting}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "500" }}>
                  Nome
                </label>
                <input
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                  disabled={submitting}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "500" }}>
                  Papel
                </label>
                <select
                  value={formData.papel}
                  onChange={(e) => setFormData({ ...formData, papel: e.target.value })}
                  disabled={submitting}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    fontSize: "14px",
                  }}
                >
                  <option value="operador">Operador</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "500" }}>
                  Áreas
                </label>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {["vendas", "financeiro"].map((area) => (
                    <label key={area} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                      <input
                        type="checkbox"
                        checked={formData.areas.includes(area)}
                        onChange={() => handleAreaChange(area)}
                        disabled={submitting}
                      />
                      {area.charAt(0).toUpperCase() + area.slice(1)}
                    </label>
                  ))}
                </div>
              </div>

              {message && (
                <div
                  style={{
                    padding: "10px",
                    backgroundColor: message.includes("sucesso") ? "#e8f5e9" : "#ffebee",
                    color: message.includes("sucesso") ? "#2e7d32" : "#d32f2f",
                    borderRadius: "4px",
                    fontSize: "13px",
                  }}
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: "10px",
                  backgroundColor: submitting ? "#ccc" : "#1976d2",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                  cursor: submitting ? "default" : "pointer",
                  fontWeight: "500",
                }}
              >
                {submitting ? "Criando..." : "Criar Usuário"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
