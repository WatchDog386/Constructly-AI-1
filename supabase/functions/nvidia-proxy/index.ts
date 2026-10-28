import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-jtech-ai, x-application-name",
  "Access-Control-Expose-Headers": "x-request-id, x-service-name",
};

const NVIDIA_BASE = "https://integrate.api.nvidia.com/v1";
const VISION_MODEL = "meta/llama-3.2-90b-vision-instruct";
const TEXT_MODEL = "meta/llama-3.2-11b-vision-instruct";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, model: modelOverride, max_tokens, temperature } = await req.json();

    const nvidiaKey = Deno.env.get("VITE_NVIDIA_API_KEY");
    if (!nvidiaKey) {
      return new Response(
        JSON.stringify({ error: "NVIDIA_API_KEY not configured on Supabase Edge Function secrets. Add VITE_NVIDIA_API_KEY in Supabase Dashboard → Edge Functions → Secrets." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const isVision = messages.some(
      (m: any) =>
        typeof m.content === "string" && m.content.includes("image_url"),
    );

    // If messages are in OpenAI format (role/content), convert;
    // if already in NIM format (role/parts with inlineData), pass through
    const nimMessages = messages.every(
      (m: any) => m.parts && Array.isArray(m.parts),
    )
      ? messages
      : messages.map((m: any) => {
          if (typeof m.content === "string") {
            return { role: m.role, content: m.content };
          }
          if (Array.isArray(m.content)) {
            const content = m.content.map((part: any) => {
              if (part.type === "text") return part;
              if (part.inlineData) {
                return {
                  type: "image_url",
                  image_url: { url: `data:${part.inlineData.mimeType || "image/jpeg"};base64,${part.inlineData.data}` },
                };
              }
              return part;
            });
            return { role: m.role, content };
          }
          return m;
        });

    const model = isVision ? VISION_MODEL : (modelOverride || TEXT_MODEL);

    const res = await fetch(`${NVIDIA_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${nvidiaKey}`,
      },
      body: JSON.stringify({
        model,
        messages: nimMessages,
        max_tokens: max_tokens ?? 8192,
        temperature: temperature ?? 0.7,
        stream: false,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(
        JSON.stringify({ error: `NVIDIA NIM error ${res.status}: ${errText}` }),
        { status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const data: any = await res.json();
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || "Proxy error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
