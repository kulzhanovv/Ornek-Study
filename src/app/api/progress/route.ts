import { getServices, appOrigin } from "@/lib/server/auth";
import { emptyProgress, readProgress } from "@/lib/progress-data";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const { auth, db } = await getServices();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "Войди в аккаунт." }, { status: 401 });
  const row = db
    .prepare("SELECT payload, revision FROM study_progress WHERE user_id=?")
    .get(session.user.id);
  return Response.json(
    {
      progress: row ? readProgress(String(row.payload)) : emptyProgress(),
      revision: row?.revision ?? 0,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function PUT(request: Request) {
  if (request.headers.get("origin") !== appOrigin)
    return Response.json(
      { error: "Недопустимый источник запроса." },
      { status: 403 },
    );
  const { auth, db } = await getServices();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json(
      { error: "Сессия истекла. Войди снова." },
      { status: 401 },
    );
  const raw = await request.text();
  if (raw.length > 16_000_000)
    return Response.json(
      { error: "Слишком большой объём прогресса." },
      { status: 413 },
    );
  try {
    const body = JSON.parse(raw);
    if (body.ownerId !== session.user.id)
      return Response.json(
        { error: "Аккаунт изменился. Обнови страницу." },
        { status: 403 },
      );
    if (!Number.isSafeInteger(body.revision) || body.revision < 0)
      throw new Error();
    const progress = readProgress(JSON.stringify(body.progress));
    db.prepare(
      "INSERT OR IGNORE INTO study_progress(user_id,payload,revision) VALUES(?,?,0)",
    ).run(session.user.id, JSON.stringify(emptyProgress()));
    const updated = db
      .prepare(
        "UPDATE study_progress SET payload=?, revision=revision+1 WHERE user_id=? AND revision=?",
      )
      .run(JSON.stringify(progress), session.user.id, body.revision);
    if (!updated.changes)
      return Response.json(
        {
          error:
            "Прогресс изменён в другой вкладке. Обнови страницу перед продолжением.",
        },
        { status: 409 },
      );
    return Response.json({ revision: body.revision + 1 });
  } catch {
    return Response.json(
      { error: "Некорректный формат прогресса." },
      { status: 400 },
    );
  }
}
