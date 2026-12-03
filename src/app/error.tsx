"use client";

export default function PageError({ retry }: { retry: () => void }) {
  return (
    <section className="empty-state" role="alert">
      <h1>Страница не загрузилась</h1>
      <p>Попробуй открыть её ещё раз.</p>
      <button type="button" className="button" onClick={retry}>Попробовать снова</button>
    </section>
  );
}
