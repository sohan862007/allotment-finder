"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { useState, useEffect } from "react";

export default function Header() {
  const router = useRouter();
  const supabase = createClient();
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) setUserEmail(data.user.email ?? "");
    });
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="bg-[#1f4e79] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1
            className="text-xl font-bold cursor-pointer"
            onClick={() => router.push("/search")}
          >
            TG ECET Allotment
          </h1>
          <nav className="hidden sm:flex items-center gap-4">
            <button
              onClick={() => router.push("/search")}
              className="text-sm text-white/80 hover:text-white transition-colors"
            >
              Search
            </button>
            <button
              onClick={() => router.push("/history")}
              className="text-sm text-white/80 hover:text-white transition-colors"
            >
              History
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-white/70 hidden sm:block">
            {userEmail}
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm border border-white/30 rounded-lg hover:bg-white/10 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
