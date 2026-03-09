const ALLOWED_ORIGIN_PATTERNS = [
  "https://med-context-ear.lovable.app",
  /^https:\/\/.*\.lovableproject\.com$/,
  /^https:\/\/.*\.lovable\.app$/,
];

function isAllowedOrigin(origin: string): boolean {
  return ALLOWED_ORIGIN_PATTERNS.some(p => typeof p === "string" ? p === origin : p.test(origin));
}

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const allowedOrigin = isAllowedOrigin(origin) ? origin : "https://med-context-ear.lovable.app";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  };
}

// Simple in-memory rate limiter: max 10 calls per user per 60s
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(userId) || []).filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateLimitMap.set(userId, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(userId, timestamps);
  return true;
}

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const anonClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await anonClient.auth.getUser();
    if (userError || !userData?.user?.id) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    // Rate limit
    if (!checkRateLimit(userId)) {
      return new Response(JSON.stringify({ error: "Trop de requêtes. Réessayez dans une minute." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.text();
    if (body.length > 50_000) {
      return new Response(JSON.stringify({ error: "Payload trop volumineux" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    let parsed: any;
    try { parsed = JSON.parse(body); } catch {
      return new Response(JSON.stringify({ error: "JSON invalide" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { transcription, sddTitre, sddNumero, typeStation, dureeMinutes } = parsed;

    // Strict validation: reject unknown fields
    const allowedKeys = new Set(["transcription", "sddTitre", "sddNumero", "typeStation", "dureeMinutes"]);
    const extraKeys = Object.keys(parsed).filter(k => !allowedKeys.has(k));
    if (extraKeys.length > 0) {
      return new Response(JSON.stringify({ error: "Champs inconnus rejetés" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate required fields and types
    if (!transcription || typeof transcription !== 'string' || transcription.trim().length < 10 || transcription.length > 20_000) {
      return new Response(JSON.stringify({ error: "transcription requise (string, 10-20000 caractères)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!sddTitre || typeof sddTitre !== 'string' || sddTitre.length > 200) {
      return new Response(JSON.stringify({ error: "sddTitre requis (string, max 200)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!sddNumero || typeof sddNumero !== 'number' || sddNumero < 1 || sddNumero > 400) {
      return new Response(JSON.stringify({ error: "sddNumero requis (number, 1-400)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const validStationTypes = ["interrogatoire", "annonce", "education_therapeutique", "examen_clinique", "urgence", "cooperation", "autre"];
    if (!typeStation || typeof typeStation !== 'string' || !validStationTypes.includes(typeStation)) {
      return new Response(JSON.stringify({ error: `typeStation requis, valeurs: ${validStationTypes.join(", ")}` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (dureeMinutes !== undefined && (typeof dureeMinutes !== 'number' || dureeMinutes < 0 || dureeMinutes > 60)) {
      return new Response(JSON.stringify({ error: "dureeMinutes optionnel (number, 0-60)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Fetch ECOS rules for context
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: rules } = await supabase
      .from("ecos_rules")
      .select("key, value")
      .in("key", ["grille_communication", "conseils_communication", "domaines_evaluation"]);

    const rulesContext = rules?.map(r => `${r.key}: ${JSON.stringify(r.value)}`).join("\n") || "";

    const systemPrompt = `Tu es un examinateur ECOS expérimenté (médecine France, R2C). Tu évalues la COMMUNICATION d'un étudiant en station ECOS.

RÈGLES OFFICIELLES :
${rulesContext}

Station : ${typeStation} — SDD ${sddNumero} "${sddTitre}"${dureeMinutes ? ` (${dureeMinutes} min)` : ""}

Évalue la transcription de l'étudiant selon 3 axes :
1. EMPATHIE (0-10) : écoute active, reformulation, validation émotionnelle
2. CLARTÉ (0-10) : vocabulaire adapté, structuration, vérification compréhension
3. STRUCTURE (0-10) : respect du cadre ECOS, séquençage logique, conclusion

Réponds UNIQUEMENT via l'appel de fonction.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Voici la transcription de l'étudiant :\n\n${transcription}` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "score_communication",
              description: "Retourne le scoring détaillé de la communication ECOS",
              parameters: {
                type: "object",
                properties: {
                  empathie_score: { type: "number", minimum: 0, maximum: 10 },
                  empathie_commentaire: { type: "string" },
                  clarte_score: { type: "number", minimum: 0, maximum: 10 },
                  clarte_commentaire: { type: "string" },
                  structure_score: { type: "number", minimum: 0, maximum: 10 },
                  structure_commentaire: { type: "string" },
                  total_score: { type: "number", minimum: 0, maximum: 30 },
                  commentaire_global: { type: "string" },
                  suggestions: { type: "array", items: { type: "string" }, description: "3-5 suggestions d'amélioration" },
                },
                required: [
                  "empathie_score", "empathie_commentaire",
                  "clarte_score", "clarte_commentaire",
                  "structure_score", "structure_commentaire",
                  "total_score", "commentaire_global", "suggestions"
                ],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "score_communication" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Trop de requêtes IA. Réessayez dans quelques secondes." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Crédits IA épuisés." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiData = await response.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      throw new Error("No structured response from AI");
    }

    const scoring = JSON.parse(toolCall.function.arguments);

    // Save to database
    const { error: insertError } = await supabase.from("communication_scores").insert({
      user_id: userId,
      sdd_numero: sddNumero,
      sdd_titre: sddTitre,
      type_station: typeStation,
      transcription: transcription.slice(0, 5000),
      empathie_score: Math.min(10, Math.max(0, Math.round(scoring.empathie_score))),
      empathie_commentaire: scoring.empathie_commentaire || "",
      clarte_score: Math.min(10, Math.max(0, Math.round(scoring.clarte_score))),
      clarte_commentaire: scoring.clarte_commentaire || "",
      structure_score: Math.min(10, Math.max(0, Math.round(scoring.structure_score))),
      structure_commentaire: scoring.structure_commentaire || "",
      total_score: Math.min(30, Math.max(0, Math.round(scoring.total_score))),
      commentaire_global: scoring.commentaire_global || "",
      suggestions: (scoring.suggestions || []).slice(0, 8),
    });

    if (insertError) {
      console.error("Insert error:", insertError);
    }

    return new Response(JSON.stringify(scoring), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const corsHeaders = getCorsHeaders(req);
    console.error("score-communication error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erreur inconnue" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
