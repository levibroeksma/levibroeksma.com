import { rootRedirect } from "./redirect";
import type { RequestGeo } from "./types";

export default {
  fetch(request: Request & { cf?: RequestGeo }): Response {
    return rootRedirect(request, request.cf?.country);
  },
};
