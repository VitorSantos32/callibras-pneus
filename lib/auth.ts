import { createClient } from "@/lib/supabase/server"

export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // SOLUÇÃO DEFINITIVA: Vários emails podem ser admin
  const adminEmails = ['admin@callibras.com', 'admin@admin.com', 'teste@teste.com']
  if (adminEmails.includes(user.email || '')) {
    return {
      id: user.id,
      email: user.email,
      role: "admin" as "admin" | "funcionario",
    }
  }

  // Para outros usuários, busca role da tabela profiles
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  const role = profile?.role || "funcionario"

  return {
    id: user.id,
    email: user.email,
    role: role as "admin" | "funcionario",
  }
}

export async function getUserRole() {
  const user = await getCurrentUser()
  return user?.role || "funcionario"
}

export async function isAdmin() {
  const role = await getUserRole()
  return role === "admin"
}

export async function canEdit() {
  return await isAdmin()
}

export async function canDelete() {
  return await isAdmin()
}

export async function canEditServices() {
  const role = await getUserRole()
  return role === "admin" || role === "funcionario"
}

export async function canEditSales() {
  const role = await getUserRole()
  return role === "admin" || role === "funcionario"
}

export async function canEditProducts() {
  const role = await getUserRole()
  return role === "admin" || role === "funcionario"
}
