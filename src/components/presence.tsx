"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Circle } from "lucide-react";

export function Presence({ companyId, userId, userName }: { companyId: string; userId: string; userName: string }) {
  const [online, setOnline] = useState(0);
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(`sigo-presence:${companyId}`, {
      config: { private: true, presence: { key: userId } }
    });
    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState();
      setOnline(Object.keys(state).length);
    }).subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({ user_id: userId, name: userName, area: "SIgo", online_at: new Date().toISOString() });
      }
    });
    return () => { void supabase.removeChannel(channel); };
  }, [companyId, userId, userName]);

  return <span className="presence"><Circle size={8} fill="currentColor" /> {online} online</span>;
}
