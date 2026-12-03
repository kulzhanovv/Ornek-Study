"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  addDays,
  formatDate,
  parseDate,
  todayKey,
  weekDays,
} from "@/lib/dates";
import { useProgress, type Task } from "@/lib/progress";
import Link from "next/link";
import { activityHref, activityTitle } from "@/lib/preparation-flow";
import { topicForActivity } from "@/lib/exam-lessons";
import { isStudyActivity, type StudyActivity } from "@/lib/progress-data";
import { useExamText } from "./exam-locale";

export function TaskRow({
  task,
  onEdit,
}: {
  task: Task;
  onEdit?: (task: Task) => void;
}) {
  const { toggleTask, deleteTask } = useProgress();
  const { t } = useExamText();
  const href = task.activity && activityHref(task.activity);
  return (
    <div className={`task-row${task.done ? " done" : ""}`}>
      <button
        type="button"
        className="task-check"
        aria-pressed={task.done}
        aria-label={`${task.done ? "Вернуть в план" : "Выполнить"} «${task.title}»`}
        onClick={() => toggleTask(task.id)}
      >
        {task.done && <Check size={14} aria-hidden="true" />}
      </button>
      <div className="task-info">
        <strong>{task.title}</strong>
        <span className="muted">
          {task.category} · {task.minutes} мин
        </span>
        {href && <Link className="text-link" href={href}>{t("open")}</Link>}
      </div>
      {onEdit && (
        <button
          type="button"
          className="icon-button"
          aria-label={`Редактировать «${task.title}»`}
          title="Редактировать"
          onClick={() => onEdit(task)}
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        className="icon-button"
        aria-label={`Удалить «${task.title}»`}
        title="Удалить"
        onClick={() => deleteTask(task.id)}
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

type TaskDraft = {
  title: string;
  date: string;
  minutes: string;
  category: Task["category"];
};

function emptyDraft(date: string): TaskDraft {
  return { title: "", date, minutes: "30", category: "Практика" };
}

export function PlannerPage() {
  const { progress, ready, saveTask } = useProgress();
  const searchParams = useSearchParams();
  const { locale } = useExamText();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [view, setView] = useState<"day" | "week">("day");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activity, setActivity] = useState<StudyActivity>();
  const [draft, setDraft] = useState<TaskDraft>(() => emptyDraft(todayKey()));
  const [formError, setFormError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const handledQuery = useRef<string | null>(null);
  const week = weekDays(selectedDate);
  const selectedTasks = progress.tasks.filter(
    (task) => task.date === selectedDate,
  );
  const visibleDays = view === "day" ? [selectedDate] : week;

  const openEditor = useCallback(
    (task: Task | null = null, date = selectedDate, seed?: StudyActivity) => {
      setEditingTask(task);
      setActivity(task?.activity ?? seed);
      setDraft(
        task
          ? {
              title: task.title,
              date: task.date,
              minutes: String(task.minutes),
              category: task.category,
            }
          : seed ? {
              ...emptyDraft(date),
              title: (activityTitle(seed, locale) ?? "").slice(0, 120),
              minutes: seed.kind === "exam-lesson" ? String(topicForActivity(seed.id)?.minutes ?? 15)
                : seed.kind === "sample" ? "15" : "30",
              category: seed.kind === "lesson" ? "Теория" : "Практика",
            }
          : emptyDraft(date),
      );
      setFormError("");
      dialogRef.current?.showModal();
    },
    [locale, selectedDate],
  );

  useEffect(() => {
    if (!ready) return;
    const query = searchParams.toString();
    if (handledQuery.current === query) return;
    handledQuery.current = query;
    let initialDate = todayKey();
    const requestedDate = searchParams.get("date");
    if (requestedDate) {
      try {
        parseDate(requestedDate);
        initialDate = requestedDate;
        // Apply the date from the URL to the already open planner.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedDate(requestedDate);
      } catch {
        // An invalid deep link leaves the currently selected calendar day intact.
      }
    }
    if (searchParams.get("new") === "1") {
      const requested = { kind: searchParams.get("kind"), id: searchParams.get("activity") };
      const seed = isStudyActivity(requested) && activityHref(requested) ? requested : undefined;
      openEditor(null, initialDate, seed);
    }
  }, [searchParams, ready, openEditor]);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.title.trim()) {
      setFormError("Добавьте название задания.");
      return;
    }
    try {
      parseDate(draft.date);
    } catch {
      setFormError("Выберите корректную дату с четырёхзначным годом.");
      return;
    }
    const minutes = Number(draft.minutes);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) {
      setFormError("Укажите время от 1 до 240 минут.");
      return;
    }
    saveTask({
      id: editingTask?.id ?? crypto.randomUUID(),
      title: draft.title.trim(),
      date: draft.date,
      minutes,
      category: draft.category,
      done: editingTask?.done ?? false,
      ...(activity ? { activity } : {}),
    });
    setSelectedDate(draft.date);
    dialogRef.current?.close();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>План занятий</h1>
          <p className="muted">Добавляй задания и выбирай, когда их выполнить.</p>
        </div>
        <button
          type="button"
          className="button"
          disabled={!ready}
          onClick={() => openEditor()}
        >
          <Plus size={17} aria-hidden="true" /> Добавить задание
        </button>
      </div>

      <div className="planner-toolbar">
        <div className="form-row">
          <button
            type="button"
            className="icon-button"
            aria-label={
              view === "day" ? "Предыдущий день" : "Предыдущая неделя"
            }
            onClick={() =>
              setSelectedDate(addDays(selectedDate, view === "day" ? -1 : -7))
            }
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <strong>
            {view === "day"
              ? formatDate(selectedDate, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : `${formatDate(week[0], { day: "numeric", month: "short" })} — ${formatDate(week[6], { day: "numeric", month: "short", year: "numeric" })}`}
          </strong>
          <button
            type="button"
            className="icon-button"
            aria-label={view === "day" ? "Следующий день" : "Следующая неделя"}
            onClick={() =>
              setSelectedDate(addDays(selectedDate, view === "day" ? 1 : 7))
            }
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="button secondary"
            onClick={() => setSelectedDate(todayKey())}
          >
            Сегодня
          </button>
        </div>
        <div className="track-tabs" aria-label="Вид планировщика">
          <button
            type="button"
            className={view === "day" ? "active" : ""}
            aria-pressed={view === "day"}
            onClick={() => setView("day")}
          >
            День
          </button>
          <button
            type="button"
            className={view === "week" ? "active" : ""}
            aria-pressed={view === "week"}
            onClick={() => setView("week")}
          >
            Неделя
          </button>
        </div>
      </div>

      <div className="week-strip" aria-label="Выбрать день недели">
        {week.map((day) => {
          const count = progress.tasks.filter(
            (task) => task.date === day,
          ).length;
          return (
            <button
              type="button"
              key={day}
              className={`day-button${selectedDate === day ? " selected" : ""}`}
              aria-label={`${formatDate(day, { weekday: "long", day: "numeric", month: "long" })}, заданий ${count}`}
              aria-pressed={selectedDate === day}
              aria-current={day === todayKey() ? "date" : undefined}
              onClick={() => setSelectedDate(day)}
            >
              <span>{formatDate(day, { weekday: "short" })}</span>
              <strong>{formatDate(day, { day: "numeric" })}</strong>
              <small>{count > 0 ? `${count} зад.` : "—"}</small>
            </button>
          );
        })}
      </div>

      <div className={view === "week" ? "week-agenda" : "stack"}>
        {visibleDays.map((day) => {
          const tasks =
            view === "day"
              ? selectedTasks
              : progress.tasks.filter((task) => task.date === day);
          const complete = tasks.filter((task) => task.done).length;
          return (
            <section
              className="card"
              key={day}
              aria-label={formatDate(day, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            >
              <div className="section-title">
                <h2>
                  {view === "day"
                    ? "План на день"
                    : formatDate(day, {
                        weekday: "long",
                        day: "numeric",
                        month: "short",
                      })}
                </h2>
                {tasks.length > 0 && (
                  <span className="muted">
                    {complete} / {tasks.length}
                  </span>
                )}
                {view === "week" && (
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Добавить задание на ${formatDate(day)}`}
                    onClick={() => openEditor(null, day)}
                  >
                    <Plus size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
              {tasks.length > 0 ? (
                tasks.map((task) => (
                  <TaskRow key={task.id} task={task} onEdit={openEditor} />
                ))
              ) : (
                <div className="empty-state">
                  {view === "day" && (
                    <CalendarDays size={32} aria-hidden="true" />
                  )}
                  <p>
                    {view === "day"
                      ? "День начинается с небольшого плана"
                      : "Свободный день"}
                  </p>
                  {view === "day" && (
                    <>
                      <p className="muted">
                        Выдели время на урок, задачу или повторение.
                      </p>
                      <button
                        type="button"
                        className="button secondary"
                        disabled={!ready}
                        onClick={() => openEditor(null, day)}
                      >
                        <Plus size={16} aria-hidden="true" /> Создать первое
                        задание
                      </button>
                    </>
                  )}
                </div>
              )}
              {tasks.length > 0 && (
                <p className="muted">
                  Запланировано{" "}
                  {tasks.reduce((total, task) => total + task.minutes, 0)} мин
                </p>
              )}
            </section>
          );
        })}
      </div>

      <dialog
        className="modal"
        ref={dialogRef}
        aria-labelledby="task-dialog-title"
      >
        <div className="section-title">
          <h2 id="task-dialog-title">
            {editingTask ? "Редактировать задание" : "Новое задание"}
          </h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Закрыть окно"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <form className="modal-form" onSubmit={save}>
          <label className="form-field">
            Название
            <input
              autoFocus
              name="title"
              required
              maxLength={120}
              placeholder="Например, разобрать производные"
              value={draft.title}
              onChange={(event) =>
                setDraft({ ...draft, title: event.target.value })
              }
            />
          </label>
          <div className="form-row">
            <label className="form-field">
              Дата
              <input
                name="date"
                type="date"
                required
                value={draft.date}
                onChange={(event) =>
                  setDraft({ ...draft, date: event.target.value })
                }
              />
            </label>
            <label className="form-field">
              Время, мин
              <input
                name="minutes"
                type="number"
                required
                min={1}
                max={240}
                step={1}
                value={draft.minutes}
                onChange={(event) =>
                  setDraft({ ...draft, minutes: event.target.value })
                }
              />
            </label>
          </div>
          <label className="form-field">
            Тип занятия
            <select
              name="category"
              value={draft.category}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  category: event.target.value as Task["category"],
                })
              }
            >
              <option>Теория</option>
              <option>Практика</option>
              <option>Повторение</option>
            </select>
          </label>
          {formError && <p role="alert">{formError}</p>}
          <div className="modal-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => dialogRef.current?.close()}
            >
              Отмена
            </button>
            <button type="submit" className="button">
              {editingTask ? "Сохранить" : "Добавить в план"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
