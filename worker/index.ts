import { contactPath, handleContact } from "./contact";
import { rootRedirect } from "./redirect";
import type { Env, RequestGeo } from "./types";

export default {
  async fetch(request: Request & { cf?: RequestGeo }, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === contactPath) return handleContact(request, env);
    return rootRedirect(request, request.cf?.country);
  },
};
