"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import type { Student } from "@/lib/types";
import Header from "@/components/Header";

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("students")
        .select("*")
        .eq("id", id)
        .single();
      setStudent(data as Student | null);
      setLoading(false);
    })();
  }, [id, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f5f7fa]">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-[#1f4e79] border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f5f7fa]">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-[#1a1a2e] mb-2">
              Student Not Found
            </h2>
            <button
              onClick={() => router.push("/search")}
              className="text-[#1f4e79] font-medium hover:underline"
            >
              Back to Search
            </button>
          </div>
        </div>
      </div>
    );
  }

  const fields = [
    { label: "Name", value: student.name },
    { label: "Rank", value: student.rank },
    { label: "Hall Ticket", value: student.ht },
    { label: "College", value: student.college_name },
    { label: "Branch Code", value: student.branch_code },
    { label: "Branch", value: student.branch_name },
    { label: "Gender", value: student.sex },
    { label: "Caste", value: student.caste },
    { label: "Region", value: student.region },
    { label: "Seat Category", value: student.seat_category },
    { label: "Allotment Round", value: student.allotment_round },
    { label: "Year", value: student.year },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fa]">
      <Header />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-[#6b7280] hover:text-[#1f4e79] mb-6 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="search-card">
          <h2 className="text-2xl font-bold text-[#1a1a2e] mb-6">
            {student.name}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {fields.map((f) => (
              <div key={f.label}>
                <dt className="text-sm text-[#6b7280]">{f.label}</dt>
                <dd className="text-base font-medium text-[#1a1a2e] mt-0.5">
                  {f.value || "—"}
                </dd>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
