import { studySiteOrigin } from "@/lib/published-site";
import { getServices } from "@/lib/server/auth";
import { studyCorsHeaders, studyPreflight } from "@/lib/server/study-cors";

export const runtime = "nodejs";

export function OPTIONS(request: Request) {
  return studyPreflight(request, "GET, OPTIONS");
}

export async function GET(request: Request) {
  const headers = studyCorsHeaders(request);
  if (!studySiteOrigin || !headers.has("Access-Control-Allow-Origin"))
    return Response.json({ error: "Forbidden" }, { status: 403, headers });

  const { auth } = await getServices();
  const session = await auth.api.getSession({ headers: request.headers });
  return Response.json({
    user: session ? { id: session.user.id, name: session.user.name, username: session.user.username } : null,
  }, { headers });
}
