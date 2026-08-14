import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { listChallenges } from "../services/challenge.service";
import type { Challenge, ChallengeCategory } from "../types";
import ChallengeCard from "../components/challenge/ChallengeCard";
import PageLoading from "../components/ui/PageLoading";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import { CATEGORY_LABELS_KY, categoryEmoji } from "../utils/gamification";
import "./Challenges.css";

const CATEGORIES = Object.keys(CATEGORY_LABELS_KY) as ChallengeCategory[];

export default function Challenges() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = (searchParams.get("category") as ChallengeCategory | null) ?? null;
  const sortBy = (searchParams.get("sort") as "popular" | "new" | null) ?? "popular";
  const [search, setSearch] = useState("");
  const [challenges, setChallenges] = useState<Challenge[] | null>(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setChallenges(null);
    try {
      const result = await listChallenges({ category: category ?? undefined, sortBy, max: 60 });
      setChallenges(result);
    } catch (err) {
      console.error("Challenges load failed:", err);
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sortBy]);

  const filtered = useMemo(() => {
    if (!challenges) return null;
    const term = search.trim().toLowerCase();
    if (!term) return challenges;
    return challenges.filter(
      (c) => c.title.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)
    );
  }, [challenges, search]);

  function setCategory(cat: ChallengeCategory | null) {
    const params = new URLSearchParams(searchParams);
    if (cat) params.set("category", cat);
    else params.delete("category");
    setSearchParams(params);
  }

  function setSort(next: "popular" | "new") {
    const params = new URLSearchParams(searchParams);
    params.set("sort", next);
    setSearchParams(params);
  }

  return (
    <div className="container section">
      <div className="flex-between challenges-header">
        <h1 className="section-title" style={{ marginBottom: 0 }}>
          Challenge'дер
        </h1>
        <Link to="/challenges/create" className="btn btn-primary btn-sm">
          + Түзүү
        </Link>
      </div>

      <input
        className="input"
        placeholder="🔍 Challenge издөө..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 14 }}
      />

      <div className="category-filter">
        <button className={`chip${category === null ? " active" : ""}`} onClick={() => setCategory(null)}>
          Баары
        </button>
        {CATEGORIES.map((cat) => (
          <button key={cat} className={`chip${category === cat ? " active" : ""}`} onClick={() => setCategory(cat)}>
            {categoryEmoji(cat)} {CATEGORY_LABELS_KY[cat]}
          </button>
        ))}
      </div>

      <div className="sort-row">
        <button className={`chip${sortBy === "popular" ? " active" : ""}`} onClick={() => setSort("popular")}>
          🔥 Популярдуу
        </button>
        <button className={`chip${sortBy === "new" ? " active" : ""}`} onClick={() => setSort("new")}>
          🆕 Жаңы
        </button>
      </div>

      {error && <ErrorState onRetry={load} />}
      {!error && filtered === null && <PageLoading />}
      {filtered && filtered.length === 0 && (
        <EmptyState
          icon="🔍"
          title="Эч нерсе табылган жок"
          description="Башка сөз же категория менен издеп көрүңүз."
        />
      )}
      {filtered && filtered.length > 0 && (
        <div className="grid grid-cards">
          {filtered.map((c) => (
            <ChallengeCard key={c.id} challenge={c} />
          ))}
        </div>
      )}
    </div>
  );
}
