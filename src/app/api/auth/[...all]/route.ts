import { getServices } from "@/lib/server/auth";
export const runtime = "nodejs";
async function handle(request: Request) {
  const { auth } = await getServices();
  return auth.handler(request);
}
export { handle as GET, handle as POST };
