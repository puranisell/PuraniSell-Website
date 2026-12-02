// ===== WEBAPP PROXY =====
// puranisell.pages.dev/app/...  ->  Webapp (workers.dev) ka content dikhata hai.
// Isse website ka "Download App" button seedha webapp install kar paata hai
// (install ke liye app aur website ka origin same hona zaroori hai).
// Webapp ka address badalna ho to sirf neeche ORIGIN badlein.
const ORIGIN = "https://puranisell.puranisell.workers.dev";

const MANIFEST = {
  id: "/app/",
  name: "Puranisell",
  short_name: "Puranisell",
  description: "Sell old clothes with free doorstep pickup in Kolkata",
  start_url: "/app/",
  scope: "/app/",
  display: "standalone",
  orientation: "portrait",
  background_color: "#730000",
  theme_color: "#730000",
  icons: [
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ]
};

export async function onRequest({ request, params }) {
  const url = new URL(request.url);

  // /app  ->  /app/  (relative links ke liye zaroori)
  if (url.pathname === "/app") return Response.redirect(url.origin + "/app/" + url.search, 301);

  const path = params.path ? [].concat(params.path).join("/") : "";

  // Install ke liye hamesha yahi manifest use hota hai
  if (path === "manifest.json") {
    return new Response(JSON.stringify(MANIFEST), {
      headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=3600" }
    });
  }

  const res = await fetch(ORIGIN + "/" + path + url.search, {
    method: request.method === "HEAD" ? "HEAD" : "GET",
    headers: { accept: request.headers.get("accept") || "*/*" },
    redirect: "follow"
  });

  const headers = new Headers(res.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");   // Google me webapp na dikhe
  headers.delete("content-security-policy");
  headers.delete("set-cookie");
  return new Response(res.body, { status: res.status, headers });
}
