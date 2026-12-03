"use client";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  GitBranch,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useAccount } from "./account-boundary";
import { useProgress } from "@/lib/progress";
import { lessons, problems } from "@/lib/content";
import { formatDate, todayKey } from "@/lib/dates";
import {
  lessonBlocks,
  revisionQueue,
  topicProgress,
  weeklyReport,
} from "@/lib/learning";
import { WorkspaceQuickAccess } from "./workspace/home";
import { Formula } from "./explanations";
import { problemMastery } from "@/lib/mastery";

export function DashboardPage() {
  const { progress, toggleTask } = useProgress();
  const user = useAccount();
  const today = todayKey();
  const next =
    lessons.find(
      (l) =>
        l.id === progress.lastLesson && !topicProgress(progress, l.id).mastered,
    ) ??
    lessons.find((l) => !topicProgress(progress, l.id).mastered) ??
    lessons[0];
  const current = topicProgress(progress, next.id);
  const blocks = lessonBlocks(next, progress.explanationLevel);
  const position = Math.max(
    0,
    blocks.findIndex((b) => b.id === progress.lessonPositions[next.id]),
  );
  const tasks = progress.tasks.filter((t) => t.date === today);
  const queue = revisionQueue(progress, today);
  const due = queue.filter((r) => r.ready);
  const week = weeklyReport(progress, today);
  const solved = new Set(problems.filter(p => problemMastery(progress, p.id, today).independent).map(p => p.id));
  const recommended = lessons.find(
    (l) => l.id !== next.id && !progress.completedLessons[l.id],
  );
  return (
    <div className="stack dashboard-v3">
      <header className="page-header">
        <div>
          <p className="eyebrow">ТВОЁ ПРОСТРАНСТВО</p>
          <h1>
            {user
              ? `Привет, ${user.name.split(" ")[0]}.`
              : "Хороший день, чтобы понять."}
          </h1>
          <p className="muted">
            Одна ясная идея. Несколько решений. В твоём темпе.
          </p>
        </div>
        <span className="date-label">
          <CalendarDays size={16} />
          {formatDate(today, { day: "numeric", month: "long" })}
        </span>
      </header>
      <section className="continue-card">
        <div className="continue-copy">
          <p className="eyebrow">
            <span className="live-dot" />{" "}
            {progress.lastLesson
              ? "ПРОДОЛЖИМ С ТОГО ЖЕ МЕСТА"
              : "ТВОЙ ПЕРВЫЙ ШАГ"}
          </p>
          <h2>{next.title}</h2>
          <p>{next.description}</p>
          <div className="continue-meta">
            <span>{next.track}</span>
            <span>~{next.minutes} мин на урок</span>
          </div>
          <Link
            className="button"
            href={
              current.read ? `/practice?lesson=${next.id}` : `/learn/${next.id}`
            }
          >
            {current.read
              ? "Закрепить практикой"
              : progress.lessonPositions[next.id]
                ? "Продолжить урок"
                : "Начать урок"}
            <ArrowRight size={17} />
          </Link>
          <span className="continue-location">
            {current.read
              ? `Самостоятельно: ${current.count} из ${next.problemIds.length}. Повторено: ${current.retained}.`
              : `Шаг ${position + 1} из ${blocks.length} · ${blocks[position].title}`}
          </span>
        </div>
        <div className="continue-visual">
          <div className="orbit-figure" aria-hidden="true">
            <svg viewBox="0 0 280 180">
              <defs>
                <linearGradient id="curve" x1="0" x2="1">
                  <stop stopColor="#8ba7df" />
                  <stop offset="1" stopColor="#4772b5" />
                </linearGradient>
              </defs>
              <path
                d="M20 140H260M140 15V165"
                stroke="currentColor"
                opacity=".2"
              />
              <path
                d="M40 25Q140 255 240 25"
                fill="none"
                stroke="url(#curve)"
                strokeWidth="3"
              />
              <circle cx="140" cy="140" r="6" fill="currentColor" />
              <path
                d="M40 25H240M40 65H240M40 105H240M60 15V165M100 15V165M180 15V165M220 15V165"
                stroke="currentColor"
                opacity=".07"
              />
            </svg>
          </div>
          <div className="current-topic">
            <div>
              <span>Прогресс темы</span>
              <strong>{current.label}</strong>
            </div>
            <small>
              Теория {current.read ? "✓" : "ещё впереди"} · Самостоятельно{" "}
              {current.count}/{next.problemIds.length}
            </small>
          </div>
        </div>
      </section>
      <div className="compact-stats" aria-label="Твой прогресс">
        <div>
          <strong>
            {solved.size}
            <span> / {problems.length}</span>
          </strong>
          <span>самостоятельных решений</span>
        </div>
        <div>
          <strong>
            {lessons.filter((l) => progress.completedLessons[l.id]).length}
            <span> / {lessons.length}</span>
          </strong>
          <span>уроков изучено</span>
        </div>
        <div>
          <strong>
            {week.days}
            <span> / 7</span>
          </strong>
          <span>дней с учёбой за неделю</span>
        </div>
        <Link href="/analytics">
          Все результаты <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="home-columns">
        <section className="card home-plan">
          <div className="section-title">
            <h2>
              Небольшой план на сегодня{" "}
              <span className="count-badge">
                {tasks.filter((t) => t.done).length}/{tasks.length}
              </span>
            </h2>
            <Link
              className="text-link"
              href="/planner"
              aria-label="Открыть планировщик"
            >
              <ArrowUpRight size={18} />
            </Link>
          </div>
          {tasks.length ? (
            <div className="today-tasks">
              {[...tasks]
                .sort((a, b) => Number(a.done) - Number(b.done))
                .slice(0, 3)
                .map((task) => (
                  <div
                    key={task.id}
                    className={`task-row ${task.done ? "done" : ""}`}
                  >
                    <button
                      className="task-check"
                      aria-pressed={task.done}
                      aria-label={`${task.done ? "Вернуть" : "Завершить"} ${task.title}`}
                      onClick={() => toggleTask(task.id)}
                    >
                      {task.done && <Check size={14} />}
                    </button>
                    <div className="task-info">
                      <strong>{task.title}</strong>
                      <span>
                        {task.category} · {task.minutes} мин
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="quiet-empty">
              <CalendarDays size={24} />
              <h3>План пока свободен</h3>
              <p>Даже 15 минут достаточно для одного понятного шага.</p>
            </div>
          )}
          <Link href="/planner?new=1" className="add-task-link">
            <Plus size={16} />
            Добавить задание
          </Link>
        </section>
        <section className="card revision-card">
          <div className="section-title">
            <h2>
              <RotateCcw size={17} /> Вспомнить и закрепить
            </h2>
            <span className="pill">
              {due.length ? `${due.length} сейчас` : "Smart Revision"}
            </span>
          </div>
          {queue.length ? (
            <div className="revision-list">
              {queue.slice(0, 3).map((item) => (
                <Link key={item.id} href={item.href}>
                  <span>
                    <strong>{item.title}</strong>
                    <small>
                      {item.reason} ·{" "}
                      {item.ready
                        ? "можно сегодня"
                        : formatDate(item.due, {
                            day: "numeric",
                            month: "short",
                          })}
                    </small>
                  </span>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="quiet-empty">
              <RotateCcw size={24} />
              <h3>Дадим знаниям остаться</h3>
              <p>После первых ответов здесь появятся задачи для повторения.</p>
            </div>
          )}
          <Link
            href={due.length ? "/workspace/review" : "/practice"}
            className="text-link"
          >
            {due.length ? "Начать повторение" : "К практике"}
            <ArrowRight size={15} />
          </Link>
          <p className="revision-note">
            После успеха: через 1, 3, 7, 14 и 30 дней. После ошибки — ещё одна
            попытка в удобное время.
          </p>
        </section>
      </div>
      <WorkspaceQuickAccess />
      <div className="home-secondary">
        <Link className="map-shortcut" href="/tree">
          <span className="feature-icon">
            <GitBranch size={24} />
          </span>
          <div>
            <p className="eyebrow">ПОСМОТРИ НА КАРТИНУ ЦЕЛИКОМ</p>
            <h2>Твоё дерево знаний</h2>
            <p className="muted">Связи между темами и уже пройденный путь.</p>
          </div>
          <ArrowUpRight size={20} />
        </Link>
        {recommended && (
          <Link
            className="next-recommendation"
            href={`/learn/${recommended.id}`}
          >
            <BookOpen size={20} />
            <div>
              <small>Затем можно изучить · {recommended.track}</small>
              <strong>{recommended.title}</strong>
            </div>
            <ArrowRight size={17} />
          </Link>
        )}
      </div>
      <section className="discovery">
        <span className="feature-icon">
          <Sparkles size={22} />
        </span>
        <div>
          <p className="eyebrow">МАЛЕНЬКОЕ ОТКРЫТИЕ</p>
          <h2>Нечётные числа строят квадраты</h2>
          <p>
            Добавь к квадрату 3 × 3 полоску из 7 клеток — получится 4 × 4.
            Каждый следующий квадрат добавляет следующее нечётное число.
          </p>
          <Formula value="1+3+5+\cdots+(2n-1)=n^2" />
          <Link className="text-link" href="/learn/sequences">
            Разобраться в закономерности <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
