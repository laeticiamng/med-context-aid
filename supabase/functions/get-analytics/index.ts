import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Verify token and get user
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await anonClient.auth.getUser();
    if (userError || !userData?.user?.id) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    // Check admin role
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Accès réservé aux administrateurs" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = new URL(req.url);
    const days = parseInt(url.searchParams.get("days") || "30", 10);
    const since = new Date(Date.now() - days * 86_400_000).toISOString();

    // Fetch analytics events
    const { data: events, error: eventsError } = await supabase
      .from("analytics_events")
      .select("event_type, page_path, created_at, referrer, screen_width, session_id")
      .gte("created_at", since)
      .order("created_at", { ascending: true });

    if (eventsError) throw eventsError;

    // Fetch email leads
    const { data: leads, error: leadsError } = await supabase
      .from("email_leads")
      .select("created_at, source")
      .gte("created_at", since)
      .order("created_at", { ascending: true });

    if (leadsError) throw leadsError;

    // Aggregate by day
    const dailyMap: Record<string, { pageviews: number; conversions: number; cta_clicks: number; unique_sessions: Set<string> }> = {};
    
    for (const e of events || []) {
      const day = e.created_at.slice(0, 10);
      if (!dailyMap[day]) {
        dailyMap[day] = { pageviews: 0, conversions: 0, cta_clicks: 0, unique_sessions: new Set() };
      }
      if (e.session_id) dailyMap[day].unique_sessions.add(e.session_id);
      if (e.event_type === "pageview") dailyMap[day].pageviews++;
      if (e.event_type.startsWith("conversion_")) dailyMap[day].conversions++;
      if (e.event_type.startsWith("cta_click")) dailyMap[day].cta_clicks++;
    }

    const daily = Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, d]) => ({
        date,
        pageviews: d.pageviews,
        conversions: d.conversions,
        cta_clicks: d.cta_clicks,
        sessions: d.unique_sessions.size,
      }));

    // Top pages
    const pageMap: Record<string, number> = {};
    for (const e of events || []) {
      if (e.event_type === "pageview") {
        pageMap[e.page_path] = (pageMap[e.page_path] || 0) + 1;
      }
    }
    const topPages = Object.entries(pageMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 15)
      .map(([path, views]) => ({ path, views }));

    // Event type breakdown
    const eventMap: Record<string, number> = {};
    for (const e of events || []) {
      eventMap[e.event_type] = (eventMap[e.event_type] || 0) + 1;
    }
    const eventBreakdown = Object.entries(eventMap)
      .sort(([, a], [, b]) => b - a)
      .map(([type, count]) => ({ type, count }));

    // Referrers
    const refMap: Record<string, number> = {};
    for (const e of events || []) {
      const ref = e.referrer || "(direct)";
      refMap[ref] = (refMap[ref] || 0) + 1;
    }
    const referrers = Object.entries(refMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([referrer, count]) => ({ referrer, count }));

    // Share breakdown
    const shareTypes = ["share_copy", "share_native", "share_twitter", "share_linkedin"];
    const shareMap: Record<string, number> = {};
    const shareDaily: Record<string, number> = {};
    for (const e of events || []) {
      if (shareTypes.includes(e.event_type)) {
        shareMap[e.event_type] = (shareMap[e.event_type] || 0) + 1;
        const day = e.created_at.slice(0, 10);
        shareDaily[day] = (shareDaily[day] || 0) + 1;
      }
    }
    const shareBreakdown = Object.entries(shareMap)
      .sort(([, a], [, b]) => b - a)
      .map(([type, count]) => ({ type: type.replace("share_", ""), count }));
    const totalShares = Object.values(shareMap).reduce((a, b) => a + b, 0);

    const dailyWithShares = daily.map(d => ({
      ...d,
      shares: shareDaily[d.date] || 0,
    }));

    // Retention
    const sessionFirstSeen: Record<string, string> = {};
    for (const e of events || []) {
      if (e.session_id) {
        const day = e.created_at.slice(0, 10);
        if (!sessionFirstSeen[e.session_id] || day < sessionFirstSeen[e.session_id]) {
          sessionFirstSeen[e.session_id] = day;
        }
      }
    }
    const retentionDaily: Record<string, { newUsers: number; returning: number }> = {};
    const sessionCounted: Record<string, Set<string>> = {};
    for (const e of events || []) {
      if (!e.session_id) continue;
      const day = e.created_at.slice(0, 10);
      if (!sessionCounted[day]) sessionCounted[day] = new Set();
      if (sessionCounted[day].has(e.session_id)) continue;
      sessionCounted[day].add(e.session_id);
      if (!retentionDaily[day]) retentionDaily[day] = { newUsers: 0, returning: 0 };
      if (sessionFirstSeen[e.session_id] === day) {
        retentionDaily[day].newUsers++;
      } else {
        retentionDaily[day].returning++;
      }
    }
    const retention = Object.entries(retentionDaily)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, d]) => ({
        date,
        newUsers: d.newUsers,
        returning: d.returning,
        retentionRate: d.newUsers + d.returning > 0 ? Math.round((d.returning / (d.newUsers + d.returning)) * 100) : 0,
      }));

    // Totals
    const totalPageviews = (events || []).filter(e => e.event_type === "pageview").length;
    const totalConversions = (events || []).filter(e => e.event_type.startsWith("conversion_")).length;
    const totalCtaClicks = (events || []).filter(e => e.event_type.startsWith("cta_click")).length;
    const uniqueSessions = new Set((events || []).map(e => e.session_id).filter(Boolean)).size;
    const totalLeads = (leads || []).length;

    return new Response(
      JSON.stringify({
        totals: { pageviews: totalPageviews, conversions: totalConversions, cta_clicks: totalCtaClicks, sessions: uniqueSessions, leads: totalLeads, shares: totalShares },
        daily: dailyWithShares,
        topPages,
        eventBreakdown,
        referrers,
        shareBreakdown,
        retention,
        leads: (leads || []).map(l => ({ created_at: l.created_at, source: l.source })),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const corsHeaders = getCorsHeaders(req);
    console.error("get-analytics error:", err);
    return new Response(JSON.stringify({ error: "Erreur interne du serveur" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
