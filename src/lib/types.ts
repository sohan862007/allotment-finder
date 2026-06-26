export interface Student {
  id: number;
  ht: string;
  rank: number;
  name: string;
  sex: string;
  caste: string;
  region: string;
  seat_category: string;
  college_code: string;
  college_name: string;
  branch_code: string;
  branch_name: string;
  allotment_round: string;
  year: number;
}

export interface SearchHistory {
  id: number;
  user_id: string;
  query: string;
  result_count: number;
  created_at: string;
}
