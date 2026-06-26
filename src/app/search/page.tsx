"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import type { Student, SearchHistory } from "@/lib/types";
import Header from "@/components/Header";

export default function SearchPage() {
  const router = useRouter();
  const supabase = createClient();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [history, setHistory] = useState<SearchHistory[]>([]);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const loadHistory = useCallback(async () => {
    const { data } = await supabase
      .from("search_history")
      .select("id, query, result_count, created_at")
      .order("created_at", { ascending: false })
      .limit(20);
    if (data) setHistory(data as SearchHistory[]);
  }, [supabase]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const saveHistory = async (q: string, count: number) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("search_history").insert({
      user_id: user.id,
      query: q,
      result_count: count,
    });
    loadHistory();
  };

  const performSearch = useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setResults([]);
        setSearched(false);
        return;
      }
      setLoading(true);
      setSearched(true);

      const { data } = await supabase
        .from("students")
        .select("*")
        .ilike("name", `%${q.trim()}%`)
        .order("rank", { ascending: true })
        .limit(100);

      if (data) {
        setResults(data as Student[]);
        if (data.length > 0) saveHistory(q.trim(), data.length);
      } else {
        setResults([]);
      }
      setLoading(false);
    },
    [supabase]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    performSearch(query);
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (val.trim()) performSearch(val);
    }, 400);
  };

  const handleHistoryClick = (q: string) => {
    setQuery(q);
    performSearch(q);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fa]">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* Search Bar */}
        <div className="search-card mb-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6b7280]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                value={query}
                onChange={handleQueryChange}
                placeholder="Search by student name..."
                className="w-full pl-12 pr-4 py-3.5 border border-[#e5e7eb] rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-[#1f4e79] focus:border-transparent bg-white"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 bg-[#1f4e79] text-white rounded-lg font-medium hover:bg-[#2a6ba8] transition-colors disabled:opacity-50"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {/* Results + History */}
        <div className="flex gap-6">
          {/* Results Table */}
          <div className="flex-1 min-w-0">
            <div className="search-card">
              {!searched && (
                <div className="text-center py-16">
                  <div className="text-5xl mb-4 opacity-30">🔍</div>
                  <h2 className="text-xl font-semibold text-[#1a1a2e] mb-2">
                    Search Students
                  </h2>
                  <p className="text-[#6b7280]">
                    Enter a student name above to find their TG ECET allotment details
                  </p>
                </div>
              )}

              {searched && loading && (
                <div className="text-center py-16">
                  <div className="animate-spin w-8 h-8 border-4 border-[#1f4e79] border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-[#6b7280]">Searching...</p>
                </div>
              )}

              {searched && !loading && results.length === 0 && (
                <div className="text-center py-16">
                  <div className="text-5xl mb-4 opacity-30">📭</div>
                  <h2 className="text-xl font-semibold text-[#1a1a2e] mb-2">
                    No Results
                  </h2>
                  <p className="text-[#6b7280]">
                    No students found for &ldquo;{query}&rdquo;
                  </p>
                </div>
              )}

              {searched && !loading && results.length > 0 && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-[#6b7280]">
                      Found {results.length} student{results.length !== 1 ? "s" : ""}
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Rank</th>
                          <th>Hall Ticket</th>
                          <th>College</th>
                          <th>Branch</th>
                          <th>Gender</th>
                          <th>Caste</th>
                          <th>Region</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.map((s) => (
                          <tr
                            key={s.id}
                            className="cursor-pointer"
                            onClick={() => router.push(`/student/${s.id}`)}
                          >
                            <td className="font-medium text-[#1f4e79]">
                              {s.name}
                            </td>
                            <td>{s.rank}</td>
                            <td className="font-mono text-sm">{s.ht}</td>
                            <td>{s.college_name}</td>
                            <td>{s.branch_name}</td>
                            <td>{s.sex}</td>
                            <td>{s.caste}</td>
                            <td>{s.region}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* History Sidebar */}
          <div className="w-72 hidden lg:block">
            <div className="sidebar-card">
              <h3 className="text-sm font-semibold text-[#1a1a2e] mb-4 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Search History
              </h3>
              {history.length === 0 ? (
                <p className="text-sm text-[#6b7280]">No searches yet</p>
              ) : (
                <ul className="space-y-2">
                  {history.slice(0, 15).map((h) => (
                    <li key={h.id}>
                      <button
                        onClick={() => handleHistoryClick(h.query)}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-[#f5f7fa] transition-colors"
                      >
                        <span className="font-medium text-[#1a1a2e] block truncate">
                          {h.query}
                        </span>
                        <span className="text-xs text-[#6b7280]">
                          {h.result_count} result{h.result_count !== 1 ? "s" : ""}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {history.length > 0 && (
                <button
                  onClick={() => router.push("/history")}
                  className="w-full mt-4 text-sm text-[#1f4e79] font-medium hover:underline text-center"
                >
                  View All History
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
