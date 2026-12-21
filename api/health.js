export default {
  fetch(request) {
    if (request.method !== "GET") {
      return new Response(JSON.stringify({ error: "Method not allowed." }), {
        status: 405,
        headers: {
          "allow": "GET",
          "cache-control": "no-store",
          "content-type": "application/json; charset=utf-8",
        },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: {
        "cache-control": "no-store",
        "content-type": "application/json; charset=utf-8",
      },
    });
  },
};
