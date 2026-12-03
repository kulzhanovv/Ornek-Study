import { googleEnabled } from "@/lib/server/auth";
export function GET() {
  return Response.json({ googleEnabled });
}
