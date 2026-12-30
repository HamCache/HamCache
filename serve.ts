const dist = `${import.meta.dir}/dist`;

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT ?? 4173),
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const file = Bun.file(dist + (pathname.endsWith("/") ? `${pathname}index.html` : pathname));
    return (await file.exists())
      ? new Response(file)
      : new Response(Bun.file(`${dist}/404.html`), { status: 404 });
  },
});

process.stdout.write(`${server.url}\n`);
