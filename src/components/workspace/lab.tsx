"use client";
import { workspaceItemHref } from "@/lib/workspace/href";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import {
  FavoriteButton,
  MaterialRows,
  TopicFilter,
  WorkspaceEmpty,
  materialMatches,
} from "./shared";
export function MathLab() {
  const ws = useWorkspace(),
    { t } = useWorkspaceText(),
    router = useRouter();
  const [query, setQuery] = useState(""),
    [topic, setTopic] = useState(""),
    [favorite, setFavorite] = useState(false);
  const items = ws.graphs
    .filter(
      (g) =>
        materialMatches(g, query) &&
        (!topic || g.topicIds?.includes(topic)) &&
        (!favorite || g.favorite),
    )
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .map((g) => ({
      ...g,
      kind: "experiment" as const,
      href: workspaceItemHref("lab", g.id),
      meta: g.description || g.expressions.join(" · "),
    }));
  return (
    <div className="ws-page">
      <header className="ws-page-header">
        <div>
          <p className="eyebrow">MATH LAB</p>
          <h1>{t("lab")}</h1>
          <p>{t("labIntro")}</p>
        </div>
        <button
          className="button"
          disabled={ws.graphs.length >= 30}
          onClick={() => {
            const id = ws.createExperiment(t("untitled"));
            if (id) router.push(workspaceItemHref("lab", id));
          }}
        >
          <Plus size={17} />
          {t("newExperiment")}
        </button>
      </header>
      <div className="ws-toolbar">
        <label className="ws-search">
          <Search size={17} />
          <input
            aria-label={t("search")}
            placeholder={t("search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <TopicFilter value={topic} onChange={setTopic} />
        <FavoriteButton
          value={favorite}
          onClick={() => setFavorite(!favorite)}
        />
      </div>
      {items.length ? (
        <MaterialRows
          items={items}
          onFavorite={(item) =>
            ws.setGraphs(
              ws.graphs.map((g) =>
                g.id === item.id ? { ...g, favorite: !g.favorite } : g,
              ),
            )
          }
        />
      ) : (
        <WorkspaceEmpty
          title={ws.graphs.length ? t("nothingFound") : t("nothingYet")}
          description={ws.graphs.length ? t("changeSearch") : t("labIntro")}
        />
      )}
      <p className="ws-limit-hint">{t("experimentLimit")}</p>
    </div>
  );
}
