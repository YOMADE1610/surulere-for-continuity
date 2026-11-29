module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed." });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(503).json({ error: "Directory service is not configured." });
  try {
    const endpoint = url.replace(/\\/$/, "") + "/rest/v1/public_business_directory?select=id,organisation_name,contact_name,phone,email,address,locality,category,verification_status,source_name,source_url&order=organisation_name.asc";
    const response = await fetch(endpoint, {
      headers: { apikey: key, authorization: "Bearer " + key, Prefer: "count=exact", Range: "0-9999" }
    });
    if (!response.ok) return res.status(502).json({ error: "Business directory is temporarily unavailable." });
    const rows = await response.json();
    const range = response.headers.get("content-range") || "";
    const match = range.match(/\\/(\\d+)$/);
    return res.status(200).json({ count: match ? Number(match[1]) : rows.length, businesses: rows });
  } catch (_) {
    return res.status(502).json({ error: "Business directory is temporarily unavailable." });
  }
};
