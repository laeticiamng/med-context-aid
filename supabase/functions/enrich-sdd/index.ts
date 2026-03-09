import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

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

// Simple in-memory rate limiter: max 5 calls per user per 60s
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_MAX = 5;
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
    // ── Auth check ──
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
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

    // ── Rate limit ──
    if (!checkRateLimit(userId)) {
      return new Response(JSON.stringify({ error: "Trop de requêtes. Réessayez dans une minute." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── Payload validation ──
    const body = await req.text();
    if (body.length > 10_000) {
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
    const { sddNumero, sddTitre, famille, specialites } = parsed;

    const allowedKeys = new Set(["sddNumero", "sddTitre", "famille", "specialites"]);
    const extraKeys = Object.keys(parsed).filter(k => !allowedKeys.has(k));
    if (extraKeys.length > 0) {
      return new Response(JSON.stringify({ error: "Champs inconnus rejetés" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!sddNumero || !sddTitre || typeof sddNumero !== 'number' || typeof sddTitre !== 'string' || sddNumero < 1 || sddNumero > 400 || sddTitre.length > 200) {
      return new Response(JSON.stringify({ error: "Paramètres invalides: sddNumero (1-400) et sddTitre (string, max 200) requis" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (famille !== undefined && typeof famille !== 'string') {
      return new Response(JSON.stringify({ error: "famille doit être une string" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (specialites !== undefined && (!Array.isArray(specialites) || specialites.some((s: any) => typeof s !== 'string'))) {
      return new Response(JSON.stringify({ error: "specialites doit être un tableau de strings" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: rules } = await supabase
      .from("ecos_rules")
      .select("key, value")
      .in("key", ["domaines_evaluation", "types_station", "grille_communication", "conseils_communication", "procedures_gestes"]);

    const rulesContext = rules?.map(r => `${r.key}: ${JSON.stringify(r.value)}`).join("\n") || "";

    const systemPrompt = `Tu es un expert ECOS médecine France (R2C). Tu enrichis les fiches SDD avec du contenu COMPLET et actionnable pour les étudiants.

RÈGLES ECOS OFFICIELLES :
${rulesContext}

Pour la SDD ${sddNumero} "${sddTitre}" (Famille ${famille}, Spécialités: ${specialites?.join(", ") || "non spécifié"}), génère du contenu COMPLET et STRUCTURÉ.

IMPORTANT :
- Contenu basé sur les recommandations HAS/ANSM et collèges de spécialité
- Adapté au format ECOS (actionnable, pas de cours théorique)
- Sections "SI ON ME DEMANDE DE..." pour chaque action possible
- Réflexes ECOS = ce qu'il ne faut JAMAIS oublier en station
- Phrases clés = formulations exactes à utiliser (avec PS ou PSS)
- Pièges = erreurs fréquentes des étudiants
- Attendus d'apprentissage = objectifs pédagogiques spécifiques à cette SDD
- Compétences génériques = parmi clinicien, communicateur, cooperateur, acteur_sante_publique, praticien_reflexif, scientifique, responsable_ethique
- Items de connaissance R2C = détails Rang A et Rang B rattachés aux items R2C de cette SDD

Réponds UNIQUEMENT via l'appel de fonction.`;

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
            { role: "user", content: `Enrichis complètement la SDD ${sddNumero} : ${sddTitre}` },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "enrich_sdd",
                description: "Retourne le contenu enrichi complet d'une fiche SDD ECOS avec attendus, compétences et items R2C",
                parameters: {
                  type: "object",
                  properties: {
                    definition: { type: "string", description: "Définition concise de la situation" },
                    resumeRapide: { type: "string", description: "Résumé en 2-3 phrases actionnables" },
                    etiologiesPrincipales: { type: "string", description: "Étiologies principales à connaître" },
                    signesGravite: { type: "string", description: "Signes de gravité à ne pas manquer" },
                    interrogatoireCible: { type: "string", description: "Questions clés à poser (SI ON ME DEMANDE D'INTERROGER)" },
                    examenCliniqueCible: { type: "string", description: "Examen clinique ciblé (SI ON ME DEMANDE D'EXAMINER)" },
                    bilanPremiereIntention: { type: "string", description: "Bilan de première intention (SI ON ME DEMANDE UN BILAN)" },
                    strategieDiagnostique: { type: "string", description: "Stratégie diagnostique (SI ON ME DEMANDE UN DIAGNOSTIC)" },
                    principesTraitement: { type: "string", description: "Principes de traitement (SI ON ME DEMANDE DE TRAITER)" },
                    surveillance: { type: "string", description: "Éléments de surveillance" },
                    educationPatient: { type: "string", description: "Éducation thérapeutique du patient" },
                    urgenceVitale: { type: "string", description: "Conduite en urgence vitale si applicable" },
                    reflexesECOS: { type: "array", items: { type: "string" }, description: "5-8 réflexes ECOS incontournables" },
                    phrasesCles: { type: "array", items: { type: "string" }, description: "5-8 phrases clés à dire en station" },
                    piegesFrequents: { type: "array", items: { type: "string" }, description: "5-8 pièges fréquents des étudiants" },
                    aNeJamaisOublier: { type: "array", items: { type: "string" }, description: "3-5 points critiques à ne jamais oublier" },
                    presentationsTypiques: { type: "array", items: { type: "string" }, description: "3-5 présentations cliniques typiques en vignette ECOS" },
                    attendusApprentissage: { type: "array", items: { type: "string" }, description: "5-8 attendus d'apprentissage spécifiques à cette SDD" },
                    competencesGeneriques: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          code: { type: "string", enum: ["clinicien", "communicateur", "cooperateur", "acteur_sante_publique", "praticien_reflexif", "scientifique", "responsable_ethique"] },
                          label: { type: "string" }
                        },
                        required: ["code", "label"],
                        additionalProperties: false
                      },
                      description: "Compétences génériques mobilisées par cette SDD"
                    },
                    itemsConnaissanceR2C: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          itemNumero: { type: "number", description: "Numéro de l'item R2C (1-367)" },
                          itemTitre: { type: "string" },
                          rang: { type: "string", enum: ["A", "B"] },
                          rubrique: { type: "string", description: "Ex: Définition, Diagnostic, Prise en charge" },
                          intitule: { type: "string", description: "L'intitulé de l'item de connaissance" }
                        },
                        required: ["itemNumero", "itemTitre", "rang", "rubrique", "intitule"],
                        additionalProperties: false
                      },
                      description: "Items de connaissance R2C Rang A et B rattachés à cette SDD"
                    },
                  },
                  required: [
                    "definition", "resumeRapide", "interrogatoireCible",
                    "examenCliniqueCible", "bilanPremiereIntention",
                    "strategieDiagnostique", "principesTraitement",
                    "reflexesECOS", "phrasesCles", "piegesFrequents", "aNeJamaisOublier",
                    "attendusApprentissage", "competencesGeneriques", "itemsConnaissanceR2C"
                  ],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "enrich_sdd" } },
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
          JSON.stringify({ error: "Crédits IA épuisés." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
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

    const enrichment = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(enrichment), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const corsHeaders = getCorsHeaders(req);
    console.error("enrich-sdd error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erreur inconnue" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
