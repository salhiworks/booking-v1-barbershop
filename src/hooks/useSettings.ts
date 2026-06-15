import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { BarbershopSettings } from "@/lib/types";
import { DEMO_SETTINGS } from "@/lib/demo";

export function useSettings() {
  const [settings, setSettings] = useState<BarbershopSettings>(DEMO_SETTINGS);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("barbershop_settings")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;
      if (data) setSettings(data as BarbershopSettings);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { settings, loading };
}
