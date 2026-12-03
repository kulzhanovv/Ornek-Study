"use client";
import { useState } from "react";
import Link from "next/link";
import { Formula } from "./explanations";
import { playSound } from "@/lib/sounds";
import { useProgress } from "@/lib/progress";
const checks: Record<
  string,
  {
    question: string;
    options: string[];
    correct: number;
    why: string;
    analogy: string;
  }
> = {
  quadratic: {
    question: "Значение выражения при x = 1 равно нулю. Что это означает?",
    options: ["x = 1 не подходит", "x = 1 — один из корней", "Подойдёт любое x"],
    correct: 1,
    why: "Корень — значение, которое при подстановке даёт ноль. Чтобы найти остальные корни, нужно проверить другие значения или решить уравнение.",
    analogy:
      "Корень уравнения — такое значение x, при котором результат вычисления равен нулю. На графике это точка встречи с горизонтальной осью.",
  },
  trigonometry: {
    question: "Какой знак у cos α во второй четверти?",
    options: ["Положительный", "Отрицательный", "Всегда ноль"],
    correct: 1,
    why: "Косинус — горизонтальная координата точки единичной окружности. Во второй четверти точка левее центра, поэтому координата отрицательна.",
    analogy:
      "Представь стрелку длиной 1, вращающуюся вокруг начала координат. Её горизонтальная проекция — косинус, а вертикальная — синус.",
  },
  derivative: {
    question: "Если f′(x₀) = −2, что это говорит о касательной?",
    options: [
      "Она идёт вниз слева направо",
      "Она горизонтальна",
      "Значение функции равно −2",
    ],
    correct: 0,
    why: "Производная задаёт наклон касательной, а не высоту точки. Отрицательный наклон означает убывание касательной.",
    analogy:
      "Средняя скорость описывает весь путь за промежуток времени. Производная похожа на показание спидометра сейчас: она измеряет мгновенное изменение.",
  },
  probability: {
    question: "После извлечения шара без возвращения что меняется?",
    options: [
      "Только цвет шара",
      "Состав набора и общее число шаров",
      "Ничего",
    ],
    correct: 1,
    why: "Первого шара больше нет в наборе. На втором шаге уменьшаются общее количество и количество шаров извлечённого цвета.",
    analogy:
      "Вероятность — доля подходящих исходов среди всех равновозможных. Представь одинаковые билеты: сначала посчитай все, затем подходящие.",
  },
  remainders: {
    question:
      "Если число имеет остаток 4 при делении на 7, какой остаток у числа на 7 больше?",
    options: ["0", "4", "11"],
    correct: 1,
    why: "Добавление 7 добавляет одну полную группу по 7. Неполная группа из четырёх элементов остаётся той же.",
    analogy:
      "Остатки работают как часы. После полного оборота мы снова в той же точке: прибавление делителя не меняет остатка.",
  },
  pigeonhole: {
    question: "В 3 ящика распределили 7 предметов. Что гарантировано?",
    options: [
      "В каждом ящике по 3",
      "В каком-то ящике хотя бы 3",
      "В одном ящике все 7",
    ],
    correct: 1,
    why: "Если бы в каждом было не больше 2, всего было бы максимум 6. Но предметов 7 — значит хотя бы в одном их 3 или больше.",
    analogy:
      "Принцип Дирихле не говорит, где именно окажется большая группа. Он доказывает, что спрятать все предметы в маленькие группы невозможно.",
  },
  logarithms: {
    question: "Чему равен log₂1?",
    options: ["0", "1", "Не существует"],
    correct: 0,
    why: "2⁰ = 1. Логарифм ищет показатель, поэтому ответ 0. Аргумент 1 положителен и допустим.",
    analogy:
      "Степень отвечает «что получится?», логарифм — «какой показатель использовали?». Это два направления одного вычисления.",
  },
  sequences: {
    question: "Сколько переходов от первого до седьмого члена?",
    options: ["5", "6", "7"],
    correct: 1,
    why: "1→2, 2→3, 3→4, 4→5, 5→6, 6→7: всего 6 переходов. Поэтому в формуле стоит n − 1.",
    analogy:
      "Последовательность — лестница с одинаковой высотой ступени d. Первый член — начальная высота; номер показывает, сколько переходов уже сделано.",
  },
};
export function ConceptLab({ id }: { id: string }) {
  const [value, setValue] = useState(id === "trigonometry" ? 45 : 2);
  const [choice, setChoice] = useState<number | null>(null);
  const { progress } = useProgress();
  const check = checks[id];
  if (!check) return null;
  const angle = (value * Math.PI) / 180;
  const configs: Record<
    string,
    { label: string; min: number; max: number; formula: string; text: string }
  > = {
    quadratic: {
      label: "Значение x",
      min: -1,
      max: 6,
      formula: `f(${value})=(${value})^2-4\\cdot(${value})+3=${value * value - 4 * value + 3}`,
      text:
        value === 1 || value === 3
          ? "Получился ноль: это корень уравнения. Попробуй найти второй."
          : "Пока результат не ноль. Измени x: найди два значения, при которых выражение обращается в ноль.",
    },
    trigonometry: {
      label: "Угол в градусах",
      min: 0,
      max: 360,
      formula: `\\cos ${value}^\\circ\\approx${Math.cos(angle).toFixed(2)},\\quad\\sin ${value}^\\circ\\approx${Math.sin(angle).toFixed(2)}`,
      text: "Двигай угол и следи, в какой четверти находится точка. Знаки координат меняются при пересечении осей.",
    },
    derivative: {
      label: "Точка касания x₀",
      min: -4,
      max: 4,
      formula: `f(x)=x^2,\\quad f'(${value})=2\\cdot(${value})=${2 * value}`,
      text:
        value === 0
          ? "В вершине касательная горизонтальна, её наклон равен нулю."
          : `В точке x₀ = ${value} наклон касательной равен ${2 * value}. Высота точки при этом ${value * value}. Это разные величины.`,
    },
    probability: {
      label: "Благоприятные грани кубика",
      min: 0,
      max: 6,
      formula: `P=\\frac{${value}}6${value === 6 ? "=1" : value === 0 ? "=0" : ""}`,
      text: "У честного кубика шесть равновозможных исходов. Закрашенные грани считаем подходящими; их доля и есть вероятность.",
    },
    remainders: {
      label: "Число предметов",
      min: 0,
      max: 28,
      formula: `${value}=7\\cdot${Math.floor(value / 7)}+${value % 7}`,
      text: `Получается ${Math.floor(value / 7)} полных групп по 7 и ещё ${value % 7} предметов. Прибавь 7 и сравни остаток.`,
    },
    pigeonhole: {
      label: "Предметов в трёх ящиках",
      min: 1,
      max: 15,
      formula: `\\max(n_1,n_2,n_3)\\ge${Math.ceil(value / 3)}`,
      text: `Даже при самом равномерном распределении в одном ящике будет ${Math.ceil(value / 3)}. При другом распределении максимум может быть больше.`,
    },
    logarithms: {
      label: "Показатель c",
      min: -4,
      max: 5,
      formula: `2^{${value}}=${2 ** value},\\quad\\log_2(${2 ** value})=${value}`,
      text: "Читай равенство в обе стороны: степень вычисляет результат, а логарифм возвращает показатель.",
    },
    sequences: {
      label: "Номер члена n",
      min: 1,
      max: 10,
      formula: `a_{${value}}=3+(${value}-1)\\cdot4=${3 + (value - 1) * 4}`,
      text: `Первый член 3, шаг 4. До места ${value} нужно ${value - 1} переходов. Результат — ${3 + (value - 1) * 4}.`,
    },
  };
  const c = configs[id];
  return (
    <section className="card stack concept-lab" id="intuition">
      <p className="eyebrow">СНАЧАЛА ПОЙМИ ИДЕЮ</p>
      <h2>Посмотри, как это работает</h2>
      <p className="concept-analogy">{check.analogy}</p>
      <label className="stack">
        {c.label}: <strong>{value}</strong>
        <input
          aria-label={c.label}
          type="range"
          min={c.min}
          max={c.max}
          step="1"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
        />
      </label>
      {id === "trigonometry" && (
        <svg
          className="concept-circle"
          viewBox="0 0 240 240"
          role="img"
          aria-label={`Единичная окружность: угол ${value} градусов`}
        >
          <line x1="15" y1="120" x2="225" y2="120" />
          <line x1="120" y1="15" x2="120" y2="225" />
          <circle cx="120" cy="120" r="90" fill="none" />
          <path
            d={`M120,120 L${120 + 90 * Math.cos(angle)},${120 - 90 * Math.sin(angle)}`}
            className="radius"
          />
          <circle
            cx={120 + 90 * Math.cos(angle)}
            cy={120 - 90 * Math.sin(angle)}
            r="5"
            fill="currentColor"
          />
          <text x="220" y="138">
            x
          </text>
          <text x="130" y="20">
            y
          </text>
        </svg>
      )}
      {id === "probability" && (
        <div className="demo-dots">
          {Array.from({ length: 6 }, (_, i) => (
            <span className={i < value ? "on" : ""} key={i}>
              {i + 1}
            </span>
          ))}
        </div>
      )}
      {id === "pigeonhole" && (
        <div className="demo-dots">
          {Array.from({ length: 3 }, (_, i) => (
            <span className="on" key={i}>
              {Math.floor(value / 3) + (i < value % 3 ? 1 : 0)} шт.
            </span>
          ))}
        </div>
      )}
      <Formula value={c.formula} />
      <p aria-live="polite">{c.text}</p>
      {["quadratic", "derivative", "trigonometry", "logarithms"].includes(
        id,
      ) && (
        <Link href="/graph" className="text-button">
          Исследовать функцию в калькуляторе →
        </Link>
      )}
      <div className="quick-check">
        <h3>Остановись на минуту</h3>
        <p>{check.question}</p>
        <div className="check-options">
          {check.options.map((option, i) => (
            <button
              key={option}
              className={`button secondary ${choice === i ? "selected" : ""}`}
              aria-pressed={choice === i}
              onClick={() => {
                setChoice(i);
                playSound(
                  i === check.correct ? "correct" : "incorrect",
                  progress.soundEnabled,
                  progress.soundVolume,
                );
              }}
            >
              {option}
            </button>
          ))}
        </div>
        {choice !== null && (
          <p
            role="status"
            className={
              choice === check.correct ? "feedback success" : "feedback error"
            }
          >
            {choice === check.correct ? "Верно. " : "Разберёмся. "}
            {check.why}
          </p>
        )}
        <small className="muted">
          Это проверка понимания внутри урока; она не влияет на статистику
          задач.
        </small>
      </div>
    </section>
  );
}
