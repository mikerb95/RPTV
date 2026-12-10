import { getAuth } from "@/lib/auth/server";

/** Rutas HTTP de Better Auth (/api/auth/*). El acceso desde la interfaz va por server actions; esto queda para el cliente y la sesión. */
export async function GET(request: Request) {
  return getAuth().handler(request);
}

export async function POST(request: Request) {
  return getAuth().handler(request);
}
