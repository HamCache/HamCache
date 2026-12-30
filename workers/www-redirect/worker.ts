export default {
  fetch(request: Request): Response {
    const { hostname, pathname, search } = new URL(request.url);
    return Response.redirect(`https://${hostname.replace(/^www\./, "")}${pathname}${search}`, 301);
  },
};
