import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check — only authenticated users can use AI scoring
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const anonClient = createClient(supabaseUrl, anonKey);
    const { data: { user }, error: authError } = await anonClient.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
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

    if (!sddTitre || typeof sddTitre !== 'string' || sddTitre.length > 200) {
      return new Response(JSON.stringify({ error: "sddTitre invalide" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!sddNumero || typeof sddNumero !== 'number' || sddNumero < 1 || sddNumero > 400) {
      return new Response(JSON.stringify({ error: "sddNumero invalide (1-400)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const validTypes = ['avec_PS', 'avec_PSS', 'sans_PS'];
    if (!typeStation || !validTypes.includes(typeStation)) {
      return new Response(JSON.stringify({ error: "typeStation invalide" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    if (!transcription || transcription.trim().length < 10) {
      return new Response(
        JSON.stringify({
          error: "Transcription trop courte pour une analyse pertinente.",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `Tu es un examinateur ECOS expert et bienveillant. Tu évalues la COMMUNICATION d'un étudiant en médecine lors d'une station ECOS.

Analyse la transcription suivante et évalue sur 3 axes (note de 1 à 5 chacun) :

1. **CLARTÉ** (1-5) : Le discours est-il clair, compréhensible, bien articulé ? Les termes médicaux sont-ils utilisés à bon escient (vulgarisés si PS, techniques si PSS) ?

2. **STRUCTURE** (1-5) : L'entretien suit-il un plan logique ? Y a-t-il une introduction, un développement structuré, une conclusion/synthèse ? Les étapes clés sont-elles couvertes ?

3. **EMPATHIE** (1-5) : L'étudiant montre-t-il de l'écoute active, de la reformulation, du respect, de la bienveillance ? Utilise-t-il le "je comprends", "n'hésitez pas à me poser des questions" ?

Pour chaque axe, donne :
- La note (1 à 5)
- Un commentaire court (1-2 phrases)

Ajoute ensuite :
- Un commentaire global (2-3 phrases) avec les points forts et axes d'amélioration
- 3 suggestions concrètes pour s'améliorer

Contexte de la station :
- SDD ${sddNumero} : ${sddTitre}
- Type : ${typeStation === 'avec_PS' ? 'Avec Patient Standardisé (langage vulgarisé attendu)' : typeStation === 'avec_PSS' ? 'Avec Professionnel de Santé Standardisé (termes médicaux attendus)' : 'Sans PS/PSS (raisonnement à voix haute)'}
- Durée : ${dureeMinutes} minutes

Réponds UNIQUEMENT avec un appel à la fonction score_communication.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Voici la transcription de la station :\n\n"${transcription}"` },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "score_communication",
                description: "Retourne le scoring communication ECOS structuré",
                parameters: {
                  type: "object",
                  properties: {
                    clarte: {
                      type: "object",
                      properties: {
                        score: { type: "number", minimum: 1, maximum: 5 },
                        commentaire: { type: "string" },
                      },
                      required: ["score", "commentaire"],
                    },
                    structure: {
                      type: "object",
                      properties: {
                        score: { type: "number", minimum: 1, maximum: 5 },
                        commentaire: { type: "string" },
                      },
                      required: ["score", "commentaire"],
                    },
                    empathie: {
                      type: "object",
                      properties: {
                        score: { type: "number", minimum: 1, maximum: 5 },
                        commentaire: { type: "string" },
                      },
                      required: ["score", "commentaire"],
                    },
                    commentaireGlobal: { type: "string" },
                    suggestions: {
                      type: "array",
                      items: { type: "string" },
                      minItems: 3,
                      maxItems: 3,
                    },
                  },
                  required: ["clarte", "structure", "empathie", "commentaireGlobal", "suggestions"],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "score_communication" } },
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Trop de requêtes. Réessayez dans quelques secondes." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Crédits IA épuisés. Ajoutez des crédits dans les paramètres." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall?.function?.arguments) {
      throw new Error("No structured response from AI");
    }

    const scoring = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(scoring), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("score-communication error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erreur inconnue" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
