import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createBookingDeletionHandler } from "./bookingDeletionHandler";

const handleBookingDeletion = createBookingDeletionHandler((token) =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    },
  ),
);

export async function POST(request: NextRequest) {
  return handleBookingDeletion(request);
}
