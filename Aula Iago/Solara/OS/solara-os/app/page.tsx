import { redirect } from "next/navigation";
import { createServerClient_ } from "@/lib/supabase/server";
import Link from "next/link";

export default async function Home() {
  const supabase = await createServerClient_();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("areas, papel")
    .eq("id", user.id)
    .single();

  const areas = perfil?.areas || [];
  const isAdmin = perfil?.papel === "admin";

  const todasAreas = [
    { id: "vendas", nome: "Vendas", ativo: areas.includes("vendas") },
    {
      id: "financeiro",
      nome: "Financeiro",
      ativo: areas.includes("financeiro"),
    },
    { id: "rh", nome: "RH", ativo: false, emBreve: true },
    { id: "juridico", nome: "Jurídico", ativo: false, emBreve: true },
    { id: "operacoes", nome: "Operações", ativo: false, emBreve: true },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "40px",
          }}
        >
          <div>
            <h1 style={{ margin: "0 0 8px 0" }}>Solara OS</h1>
            <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
              {user.email}
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            {isAdmin && (
              <Link
                href="/admin"
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#1976d2",
                  color: "white",
                  textDecoration: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                }}
              >
                Admin
              </Link>
            )}
            <form
              action="/api/auth/logout"
              method="POST"
              style={{ margin: 0 }}
            >
              <button
                type="submit"
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#d32f2f",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                Sair
              </button>
            </form>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          {todasAreas.map((area) =>
            area.ativo ? (
              <Link
                key={area.id}
                href={`/${area.id}`}
                style={{
                  padding: "20px",
                  backgroundColor: "white",
                  borderRadius: "8px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  textDecoration: "none",
                  color: "inherit",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow =
                    "0 4px 12px rgba(0,0,0,0.15)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow =
                    "0 1px 3px rgba(0,0,0,0.1)";
                }}
              >
                <h2 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                  {area.nome}
                </h2>
                <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
                  Clique para acessar
                </p>
              </Link>
            ) : (
              <div
                key={area.id}
                style={{
                  padding: "20px",
                  backgroundColor: "#f9f9f9",
                  borderRadius: "8px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  opacity: 0.6,
                }}
              >
                <h2 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                  {area.nome}
                </h2>
                <p style={{ margin: 0, fontSize: "12px", color: "#999" }}>
                  {area.emBreve ? "Em breve" : "Sem acesso"}
                </p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
