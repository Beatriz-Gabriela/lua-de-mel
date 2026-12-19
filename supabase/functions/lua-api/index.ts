import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-lua-code",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}

function constantTimeEqual(a: string, b: string) {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i++) {
    difference |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return difference === 0;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const sharedCode = Deno.env.get("LUA_SHARED_CODE") ?? "";
  const suppliedCode = request.headers.get("x-lua-code") ?? "";
  if (sharedCode.length < 8 || !constantTimeEqual(sharedCode, suppliedCode)) {
    return json({ error: "Código de acesso inválido." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: "A API do LUA ainda não foi configurada." }, 503);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);
  const resource = segments[segments.length - 1] ?? "";

  try {
    if (resource === "state" && request.method === "GET") {
      const { data, error } = await supabase
        .from("lua_shared_state")
        .select("payload, updated_at")
        .eq("id", "shared")
        .maybeSingle();
      if (error) throw error;
      return json({ payload: data?.payload ?? null, updatedAt: data?.updated_at ?? null });
    }

    if (resource === "state" && request.method === "PUT") {
      const body = await request.json();
      if (!body || typeof body.payload !== "object" || body.payload === null || Array.isArray(body.payload)) {
        return json({ error: "Formato de dados inválido." }, 400);
      }
      const { data, error } = await supabase.rpc("save_lua_state", {
        p_payload: body.payload,
        p_expected_updated_at: body.expectedUpdatedAt ?? null,
      });
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      if (!result?.saved) {
        return json({ error: "Os dados foram alterados em outro dispositivo. Sincronize e tente novamente.", conflict: true, updatedAt: result?.updated_at ?? null }, 409);
      }
      return json({ saved: true, updatedAt: result.updated_at });
    }

    if (segments.includes("attachments")) {
      const attachmentIndex = segments.indexOf("attachments");
      const attachmentId = segments[attachmentIndex + 1];
      if (!attachmentId || !/^[a-zA-Z0-9_-]{8,100}$/.test(attachmentId)) {
        return json({ error: "Identificador de anexo inválido." }, 400);
      }
      const bucket = supabase.storage.from("lua-attachments");

      if (request.method === "POST") {
        const file = await request.arrayBuffer();
        if (file.byteLength > 10 * 1024 * 1024) {
          return json({ error: "Cada arquivo deve ter no máximo 10 MB." }, 413);
        }
        const contentType = request.headers.get("content-type") || "application/octet-stream";
        const { error } = await bucket.upload(attachmentId, file, {
          upsert: true,
          contentType,
        });
        if (error) throw error;
        return json({ uploaded: true });
      }

      if (request.method === "GET") {
        const { data, error } = await bucket.createSignedUrl(attachmentId, 60);
        if (error) throw error;
        return json({ url: data.signedUrl });
      }

      if (request.method === "DELETE") {
        const { error } = await bucket.remove([attachmentId]);
        if (error) throw error;
        return json({ deleted: true });
      }
    }

    return json({ error: "Rota não encontrada." }, 404);
  } catch (error) {
    console.error("LUA API error:", error);
    return json({ error: "Não foi possível concluir a operação. Tente novamente." }, 500);
  }
});
