export type Quote = {
  id: string;
  body: string;
  context: string | null;
  submitted_by: string | null;
  created_at: string;
  speaker_id: string;
  speaker_name: string;
  vote_count: number;
  times_said: number;
};

export type SpeakerStats = {
  id: string;
  name: string;
  quote_count: number;
  times_said: number;
  total_votes: number;
  last_quote_at: string | null;
  aliases: string[];
};

export type SpeakerMatch = {
  id: string;
  name: string;
  matched_alias: string | null;
  score: number;
};

export type SimilarQuote = {
  id: string;
  body: string;
  speaker_name: string;
  times_said: number;
  score: number;
};
