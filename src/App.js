import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:5000/v3/pokemon";

const PAGE_SIZE = 8;

const SORT_FIELDS = [
    { label: "ID", value: "id" },
    { label: "Name", value: "name" },
    { label: "HP", value: "hp" },
    { label: "Attack", value: "attack" },
    { label: "Defense", value: "defense" },
    { label: "Special Attack", value: "spattack" },
    { label: "Special Defense", value: "spdefense" },
    { label: "Speed", value: "speed" },
    { label: "Total", value: "total" },
];

const TYPE_OPTIONS = [
    "",
    "Bug",
    "Dark",
    "Dragon",
    "Electric",
    "Fairy",
    "Fighting",
    "Fire",
    "Flying",
    "Ghost",
    "Grass",
    "Ground",
    "Ice",
    "Normal",
    "Poison",
    "Psychic",
    "Rock",
    "Steel",
    "Water",
];

function formatPokemonId(id) {
    return `#${String(id).padStart(3, "0")}`;
}

const TYPE_COLORS = {
    Bug: "#A7B723",
    Dark: "#75574C",
    Dragon: "#7037FF",
    Electric: "#F9CF30",
    Fairy: "#E69EAC",
    Fighting: "#C12239",
    Fire: "#F57D31",
    Flying: "#A891EC",
    Ghost: "#70559B",
    Grass: "#74CB48",
    Ground: "#DEC16B",
    Ice: "#9AD6DF",
    Normal: "#AAA67F",
    Poison: "#A43E9E",
    Psychic: "#FB5584",
    Rock: "#B69E31",
    Steel: "#B7B9D0",
    Water: "#6493EB",
};

function getPrimaryTypeColor(types) {
    const primary = Array.isArray(types) && types.length ? types[0] : null;
    return TYPE_COLORS[primary] || "#94a3b8";
}

const App = () => {
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [nextUrl, setNextUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [page, setPage] = useState(1);
    const [q, setQ] = useState("");
    const [type, setType] = useState("");
    const [sort, setSort] = useState("");
    const [order, setOrder] = useState("asc");

    const queryString = useMemo(() => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("q", q);
        params.set("type", type);
        params.set("sort", sort);
        params.set("order", order);
        return params.toString();
    }, [page, q, type, sort, order]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        fetch(`${API_BASE_URL}?${queryString}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Request failed: ${res.status}`);
                }
                return res.json();
            })
            .then((json) => {
                if (cancelled) return;
                const nextItems = Array.isArray(json?.data) ? json.data.slice(0, PAGE_SIZE) : [];
                setItems((prev) => (page === 1 ? nextItems : [...prev, ...nextItems]));
                setTotal(typeof json?.total === "number" ? json.total : 0);
                setNextUrl(typeof json?.next === "string" ? json.next : null);
            })
            .catch((e) => {
                if (cancelled) return;
                setError(e?.message || "Something went wrong");
                setItems([]);
                setTotal(0);
                setNextUrl(null);
            })
            .finally(() => {
                if (cancelled) return;
                setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [queryString]);

    const canGoPrev = page > 1;
    const canGoNext = Boolean(nextUrl);

    return (
        <div className="App">
            <div className="navbar">
                <div className="navbarInner">
                    <div className="brand">
                        <div className="brandIcon" aria-hidden="true" />
                        <div className="brandText">Pokédex</div>
                    </div>
                    <div className="navbarSearch">
                        <input
                            className="navbarSearchInput"
                            value={q}
                            placeholder="Search by name"
                            onChange={(e) => {
                                setItems([]);
                                setPage(1);
                                setQ(e.target.value);
                            }}
                        />
                    </div>
                </div>
            </div>

            <div className="frame">
                <div className="controlsRow">
                    <div className="filters">
                        <select
                            className="select"
                            value={sort}
                            onChange={(e) => {
                                setItems([]);
                                setPage(1);
                                setSort(e.target.value);
                            }}
                        >
                            <option value="">Sort</option>
                            {SORT_FIELDS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>

                        <select
                            className="select"
                            value={order}
                            onChange={(e) => {
                                setItems([]);
                                setPage(1);
                                setOrder(e.target.value);
                            }}
                        >
                            <option value="asc">Sort Order</option>
                            <option value="asc">Ascending</option>
                            <option value="desc">Descending</option>
                        </select>

                        <select
                            className="select"
                            value={type}
                            onChange={(e) => {
                                setItems([]);
                                setPage(1);
                                setType(e.target.value);
                            }}
                        >
                            {TYPE_OPTIONS.map((t) => (
                                <option key={t || "__all"} value={t}>
                                    {t || "Type"}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {error ? <div className="errorBanner">{error}</div> : null}

                <div className="cardGrid">
                    {items.map((p) => {
                        const bg = getPrimaryTypeColor(p?.type);
                        return (
                            <div className="pokeCard" key={p.id} style={{ backgroundColor: bg }}>
                                <div className="pokeCardTop">
                                    <div className="pokeCardId">{formatPokemonId(p.id)}</div>
                                </div>
                                <div className="pokeCardInner">
                                    <div className="pokeImageWrap">
                                        <img
                                            className="pokeImage"
                                            src={p?.image?.thumbnail}
                                            alt={p?.name?.english || "Pokemon"}
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="pokeName" style={{ color: bg }}>
                                        {p?.name?.english}
                                    </div>
                                    <div className="typeRow">
                                        {(p?.type || []).map((t) => (
                                            <span
                                                className="typeBadge"
                                                key={t}
                                                style={{ backgroundColor: TYPE_COLORS[t] || bg }}
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="loadMoreRow">
                    <button
                        className="loadMoreButton"
                        disabled={!canGoNext || loading}
                        onClick={() => setPage((p) => p + 1)}
                    >
                        {loading ? "Loading…" : "Load More"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default App;