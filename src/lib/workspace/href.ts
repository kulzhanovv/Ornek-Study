export function workspaceItemHref(kind: "notebook" | "library" | "lab", id: string) {
  const root = "/workspace/" + kind;
  const encoded = encodeURIComponent(id);
  return process.env.NEXT_PUBLIC_ORNEK_GUEST === "1" ? root + "/edit?id=" + encoded : root + "/" + encoded;
}
