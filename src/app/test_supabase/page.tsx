import { supabase } from "@/lib/supabase";

export default async function TestSupabase() {
  const { data, error } = await supabase.from("test").select("*");

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold">Tes Koneksi Supabase</h1>

      {error ? (
        <pre className="mt-4 text-red-600">
          {JSON.stringify(error, null, 2)}
        </pre>
      ) : (
        <pre className="mt-4">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}