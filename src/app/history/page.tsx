"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import type { SearchHistory } from "@/lib/types";
import Header from "@/components/Header";

export default function HistoryPage() {
  const router = useRouter();
  const supabase = createClient();
  const [history, setHistory] = useState<SearchHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("search_history")
        .select("id, query, result_count, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (data) setHistory(data as SearchHistory[]);
      setLoading(false);
    })();
  }, [supabase]);

  const handleSearch = (q: string) => {
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleClear = async () => {
    await supabase.from("search_history").delete().neq("id", 0);
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fa]">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-[#1a1a2e]">Search History</h2>
          {history.length > 0 && (
            <button
              onClick={handleClear}
              className="text-sm text-red-500 hover:text-red-700 transition-colors"
            >
              Clear History
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-[#1f4e79] border-t-transparent rounded-full" />
          </div>
        ) : history.length === 0 ? (
          <div className="search-card text-center py-16">
            <div className="text-5xl mb-4 opacity-30">📭</div>
            <h3 className="text-lg font-semibold text-[#1a1a2e] mb-2">
              No History
            </h3>
            <p className="text-[#6b7280] mb-4">
              You haven&apos;t searched for any students yet
            </p>
            <button
              onClick={() => router.push("/search")}
              className="px-6 py-2.5 bg-[#1f4e79] text-white rounded-lg font-medium hover:bg-[#2a6ba8] transition-colors"
            >
              Search Students
            </button>
          </div>
        ) : (
          <div className="search-card">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Query</th>
                    <th>Results</th>
                    <th>Date</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className="font-medium text-[#1f4e79]">{h.query}</td>
                      <td>{h.result_count}</td>
                      <td className="text-sm text-[#6b7280]">
                        {new Date(h.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td>
                        <button
                          onClick={() => handleSearch(h.query)}
                          className="text-sm text-[#1f4e79] font-medium hover:underline"
                        >
                          Search Again
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
