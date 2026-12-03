import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page empty-state">
      <h1>Страница не найдена</h1>
      <p>Выбери урок или вернись в своё пространство.</p>
      <Link href="/" className="button">
        К обзору
      </Link>
    </div>
  );
}
