const API = "https://api.mangadex.org";
const ALLOWED_IMAGE_HOST = "uploads.mangadex.org";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "public, max-age=300"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" }
  });
}
function proxyImageUrl(request, original) {
  const url = new URL(request.url);
  return url.origin + "/image?url=" + encodeURIComponent(original);
}
async function api(path) {
  const response = await fetch(API + path, {
    headers: { "User-Agent": "MangaBox/1.0 (GitHub Pages reader)" }
  });
  if (!response.ok) throw new Error("MangaDex respondeu com HTTP " + response.status);
  return response.json();
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (request.method !== "GET") return json({ error: "Método não permitido." }, 405);

    try {
      if (url.pathname === "/api/manga") {
        const title = (url.searchParams.get("title") || "").trim();
        const qs = new URLSearchParams({
          limit: "20",
          "includes[]": "cover_art",
          "contentRating[]": "suggestive"
        });
        if (title) {
          qs.set("title", title);
          qs.set("order[relevance]", "desc");
        } else {
          qs.set("order[followedCount]", "desc");
        }
        qs.append("contentRating[]", "safe");
        qs.append("contentRating[]", "erotica");
        qs.append("contentRating[]", "pornographic");
        const result = await api("/manga?" + qs.toString());
        const data = (result.data || []).map(m => {
          const cover = (m.relationships || []).find(r => r.type === "cover_art");
          const file = cover && cover.attributes && cover.attributes.fileName;
          return {
            id: m.id,
            title: (m.attributes.title && (m.attributes.title["pt-br"] || m.attributes.title.en)) ||
              Object.values(m.attributes.title || {})[0] || "Sem título",
            description: (m.attributes.description && (m.attributes.description["pt-br"] || m.attributes.description.en)) ||
              Object.values(m.attributes.description || {})[0] || "",
            status: m.attributes.status || "",
            year: m.attributes.year || "",
            coverUrl: file ? proxyImageUrl(request, "https://" + ALLOWED_IMAGE_HOST + "/covers/" + m.id + "/" + file + ".256.jpg") : ""
          };
        });
        return json({ data });
      }

      if (url.pathname === "/api/chapters") {
        const mangaId = url.searchParams.get("mangaId");
        if (!mangaId || !/^[0-9a-f-]{36}$/i.test(mangaId)) return json({ error: "ID de mangá inválido." }, 400);
        const qs = new URLSearchParams({
          limit: "100",
          "translatedLanguage[]": "pt-br",
          "order[chapter]": "asc",
          "includes[]": "scanlation_group",
          "contentRating[]": "safe",
          "contentRating[]": "suggestive"
        });
        qs.append("contentRating[]", "safe");
        qs.append("contentRating[]", "erotica");
        qs.append("contentRating[]", "pornographic");
        const result = await api("/manga/" + mangaId + "/feed?" + qs.toString());
        const data = (result.data || []).map(ch => {
          const group = (ch.relationships || []).find(r => r.type === "scanlation_group");
          return {
            id: ch.id,
            chapter: ch.attributes.chapter || "?",
            title: ch.attributes.title || "",
            volume: ch.attributes.volume || "",
            language: ch.attributes.translatedLanguage || "",
            group: group && group.attributes && group.attributes.name ? group.attributes.name : "Grupo não informado"
          };
        });
        return json({ data });
      }

      if (url.pathname === "/api/chapter") {
        const id = url.searchParams.get("id");
        if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "ID de capítulo inválido." }, 400);
        const [home, chapter] = await Promise.all([
          api("/at-home/server/" + id),
          api("/chapter/" + id + "?includes[]=scanlation_group")
        ]);
        const attrs = chapter.data && chapter.data.attributes ? chapter.data.attributes : {};
        const group = (chapter.data.relationships || []).find(r => r.type === "scanlation_group");
        const hash = home.chapter.hash;
        const files = home.chapter.data || [];
        const pages = files.map(file => proxyImageUrl(request,
          home.baseUrl + "/data/" + hash + "/" + file));
        return json({
          pages,
          chapter: attrs.chapter || "?",
          title: attrs.title || "",
          group: group && group.attributes && group.attributes.name ? group.attributes.name : "Grupo não informado"
        });
      }

      if (url.pathname === "/image") {
        const target = url.searchParams.get("url");
        if (!target) return new Response("URL ausente.", { status: 400, headers: CORS });
        let imageUrl;
        try { imageUrl = new URL(target); } catch { return new Response("URL inválida.", { status: 400, headers: CORS }); }
        if (imageUrl.protocol !== "https:" || imageUrl.hostname !== ALLOWED_IMAGE_HOST ||
            !imageUrl.pathname.startsWith("/covers/") && !imageUrl.pathname.startsWith("/data/")) {
          return new Response("Origem de imagem não permitida.", { status: 403, headers: CORS });
        }
        const imageResponse = await fetch(imageUrl.toString(), {
          headers: { "User-Agent": "MangaBox/1.0 (GitHub Pages reader)" }
        });
        if (!imageResponse.ok) return new Response("Imagem indisponível.", { status: imageResponse.status, headers: CORS });
        const headers = new Headers(CORS);
        headers.set("Content-Type", imageResponse.headers.get("Content-Type") || "image/jpeg");
        headers.set("Cache-Control", "public, max-age=86400");
        return new Response(imageResponse.body, { status: 200, headers });
      }

      return json({ error: "Rota não encontrada." }, 404);
    } catch (error) {
      return json({ error: error.message || "Falha ao consultar MangaDex." }, 502);
    }
  }
};