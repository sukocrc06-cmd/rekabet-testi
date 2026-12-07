// finteclub.com.tr/demo/* isteklerini karşılar: /demo önekini atıp statik dosyayı sunar.
const PREFIX = "/demo";

// Cloudflare statik dosya sunucusu "temiz adres" yönlendirmesi yapıyor
// (ör. /admin.html -> /admin, /index.html -> /). Önek atılmış istekte bu
// yönlendirme öneki kaybeder; burada Location başlığına önek geri ekleniyor.
async function serveWithPrefix(env, request, url, assetPath, prefix) {
  url.pathname = assetPath;
  const r = await env.ASSETS.fetch(new Request(url, request));
  const loc = r.headers.get('Location');
  if (r.status >= 300 && r.status < 400 && loc) {
    const l = new URL(loc, url);
    if (l.origin === url.origin && !l.pathname.startsWith(prefix + '/')) {
      const h = new Headers(r.headers);
      h.set('Location', prefix + l.pathname + l.search);
      return new Response(null, { status: r.status, headers: h });
    }
  }
  return r;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // /demo -> /demo/ (göreli dosya yolları doğru çözülsün diye)
    if (url.pathname === PREFIX) {
      url.pathname = PREFIX + "/";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname.startsWith(PREFIX + "/")) {
      return serveWithPrefix(env, request, url, url.pathname.slice(PREFIX.length) || "/", PREFIX);
    }

    return env.ASSETS.fetch(request);
  },
};
