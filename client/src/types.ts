export interface GoLink {
  slug: string;
  destination_url: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  click_count: number;
  last_visited_at: string | null;
}

export interface FieldError {
  path: string;
  message: string;
}

export class ApiError extends Error {
  constructor(message: string, public status: number, public fieldErrors: FieldError[] = []) {
    super(message);
  }
}
