import { createServiceRoleClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const supabase = await createServiceRoleClient();

  const { email, password, nome, papel, areas } = await request.json();

  if (!email || !password || !nome || !papel) {
    return NextResponse.json(
      { error: "Campos obrigatórios faltando" },
      { status: 400 }
    );
  }

  try {
    const { data, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError || !data.user) {
      return NextResponse.json(
        { error: authError?.message || "Erro ao criar usuário no Auth" },
        { status: 400 }
      );
    }

    const { error: profileError } = await supabase.from("perfis").insert({
      id: data.user.id,
      email,
      nome,
      papel,
      areas: areas || [],
    });

    if (profileError) {
      return NextResponse.json(
        { error: profileError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, id: data.user.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erro desconhecido" },
      { status: 500 }
    );
  }
}
