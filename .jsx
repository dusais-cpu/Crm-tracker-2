import React, { useState, useMemo } from "react";

/* ============================================================
   Creator Outreach CRM — Interactive Demo
   ------------------------------------------------------------
   Clickable prototype. Two boards to start (Creator Onboarding,
   BD), with room to add more. Add creators inline, change
   stages, log contact, and watch the linked dashboard react.
   ============================================================ */

// ---- Pipeline definition --------------------------------------------------
const STAGES = [
  "Mapped",
  "1st Outreach",
  "2nd Follow-up",
  "1st Meeting",
  "Follow-up Meeting",
  "Keep Warm",
  "Discussion",
  "Onboarded",
];

const STAGE_COLOR = {
  Mapped: "#9aa3b2",
  "1st Outreach": "#5b8def",
  "2nd Follow-up": "#3f6fd1",
  "1st Meeting": "#7b61ff",
  "Follow-up Meeting": "#9b6dff",
  "Keep Warm": "#f0a23c",
  Discussion: "#e8744b",
  Onboarded: "#2bb673",
};

const REGIONS = ["US/UK", "SEA", "HMT", "CIS"];
const REGION_COLOR = {
  "US/UK": "#2bb673",
  SEA: "#7b61ff",
  HMT: "#5b8def",
  CIS: "#f0a23c",
};

const PEOPLE = ["Aisha", "Daria", "Daulet", "Dina"];

// ---- Helpers --------------------------------------------------------------
const TODAY = new Date("2026-06-24");
const TODAY_STR = "2026-06-24";

function daysSince(dateStr) {
  const d = new Date(dateStr);
  return Math.round((TODAY - d) / (1000 * 60 * 60 * 24));
}

// Staleness rule: 0-1 days = fresh, 2-7 days = yellow, >7 days = red.
function staleness(dateStr) {
  const d = daysSince(dateStr);
  if (d > 7) return "red";
  if (d >= 2) return "yellow";
  return "fresh";
}

const STALE_META = {
  fresh: { label: "OK", dot: "#2bb673", text: "On track" },
  yellow: { label: "Due", dot: "#f0a23c", text: "Needs a nudge" },
  red: { label: "Overdue", dot: "#e23d3d", text: "Going cold" },
};

// ---- Seed data (random-ish placeholder names + sites) ---------------------
let _id = 0;
const mk = (name, website, person, region, stage, lastContacted, email) => ({
  id: ++_id,
  name,
  website,
  email: email || "hello@" + website,
  person,
  region,
  stage,
  lastContacted,
});

const SEED = {
  onboarding: {
    label: "Creator Onboarding",
    icon: "\u2726",
    items: [
      mk("Lumen Park", "lumenpark.io", "Aisha", "US/UK", "Onboarded", "2026-06-23"),
      mk("Marble Fox", "marblefox.tv", "Dina", "SEA", "Discussion", "2026-06-22"),
      mk("Echo Valley", "echovalley.co", "Daulet", "CIS", "Follow-up Meeting", "2026-06-21"),
      mk("Saffron Reels", "saffronreels.com", "Daria", "HMT", "1st Meeting", "2026-06-16"),
      mk("Northwind", "northwind.studio", "Aisha", "US/UK", "2nd Follow-up", "2026-06-13"),
      mk("Paper Lantern", "paperlantern.gg", "Dina", "SEA", "Keep Warm", "2026-06-04"),
      mk("Tidal Co", "tidalco.media", "Daulet", "CIS", "Onboarded", "2026-06-24"),
    ],
  },
  bd: {
    label: "BD",
    icon: "\u25C6",
    items: [
      mk("Cobalt Studio", "cobaltstudio.dev", "Daulet", "SEA", "Discussion", "2026-06-24"),
      mk("Harbor Bloom", "harborbloom.io", "Aisha", "US/UK", "1st Meeting", "2026-06-20"),
      mk("Velvet Pine", "velvetpine.co", "Dina", "HMT", "1st Outreach", "2026-06-19"),
      mk("Crane & Co", "craneco.games", "Daria", "SEA", "2nd Follow-up", "2026-06-12"),
      mk("Aster Labs", "asterlabs.tv", "Daulet", "CIS", "Mapped", "2026-06-09"),
      mk("Glasshouse", "glasshouse.media", "Aisha", "US/UK", "Keep Warm", "2026-06-01"),
      mk("Rividian", "rividian.kz", "Dina", "CIS", "1st Outreach", "2026-06-18"),
    ],
  },
};

const NAME_BITS_A = ["Amber", "Cedar", "Onyx", "Willow", "Quartz", "Hazel", "Vela", "Indigo", "Pine", "Ravel"];
const NAME_BITS_B = ["Studio", "Labs", "Media", "Collective", "Works", "House", "Reels", "Co"];
const TLDS = ["io", "co", "tv", "studio", "media", "gg", "dev"];
function randItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomDraft() {
  const a = randItem(NAME_BITS_A);
  const b = randItem(NAME_BITS_B);
  const name = a + " " + b;
  const website = a.toLowerCase() + b.toLowerCase() + "." + randItem(TLDS);
  const email = "hello@" + website;
  return { name, website, email };
}

// ===========================================================================
// Small presentational pieces
// ===========================================================================

function StageTag({ stage }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        color: "#fff",
        background: STAGE_COLOR[stage],
        whiteSpace: "nowrap",
      }}
    >
      {stage}
    </span>
  );
}

function RegionTag({ region }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#3a4151" }}>
      <span style={{ width: 8, height: 8, borderRadius: 2, background: REGION_COLOR[region] }} />
      {region}
    </span>
  );
}

function StaleDot({ dateStr }) {
  const s = staleness(dateStr);
  const m = STALE_META[s];
  const d = daysSince(dateStr);
  const title =
    s === "fresh"
      ? "Contacted " + d + " day" + (d === 1 ? "" : "s") + " ago - on track"
      : s === "yellow"
      ? d + " days with no update - follow up soon"
      : d + " days with no update - going cold";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }} title={title}>
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: m.dot,
          boxShadow: s === "red" ? "0 0 0 3px rgba(226,61,61,.18)" : "none",
        }}
      />
      <span style={{ fontSize: 12.5, color: "#69707d" }}>{d}d</span>
    </span>
  );
}

// ---- Pie chart (regions) --------------------------------------------------
function PieChart({ data, size = 168 }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = size / 2;
  let acc = 0;
  const segs = data.map((d) => {
    const start = (acc / total) * 2 * Math.PI;
    acc += d.value;
    const end = (acc / total) * 2 * Math.PI;
    const large = end - start > Math.PI ? 1 : 0;
    const x1 = r + r * Math.sin(start);
    const y1 = r - r * Math.cos(start);
    const x2 = r + r * Math.sin(end);
    const y2 = r - r * Math.cos(end);
    return {
      ...d,
      path: "M" + r + "," + r + " L" + x1 + "," + y1 + " A" + r + "," + r + " 0 " + large + " 1 " + x2 + "," + y2 + " Z",
      pct: Math.round((d.value / total) * 100),
    };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <svg width={size} height={size} viewBox={"0 0 " + size + " " + size}>
        {segs.length === 1 ? (
          <circle cx={r} cy={r} r={r} fill={segs[0].color} />
        ) : (
          segs.map((s) => <path key={s.label} d={s.path} fill={s.color} stroke="#fff" strokeWidth="2" />)
        )}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {segs.map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <span style={{ width: 11, height: 11, borderRadius: 3, background: s.color }} />
            <span style={{ color: "#3a4151", minWidth: 52 }}>{s.label}</span>
            <span style={{ color: "#9aa3b2" }}>{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Bar chart (stages) ---------------------------------------------------
function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {data.map((d) => {
        const pct = Math.round((d.value / total) * 100);
        return (
          <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 120, fontSize: 12.5, color: "#3a4151", textAlign: "right" }}>{d.label}</span>
            <div style={{ flex: 1, background: "#f0f2f6", borderRadius: 6, height: 20, overflow: "hidden" }}>
              <div
                style={{
                  width: (d.value / max) * 100 + "%",
                  height: "100%",
                  background: d.color,
                  borderRadius: 6,
                  transition: "width .4s ease",
                }}
              />
            </div>
            <span style={{ width: 64, fontSize: 12.5, color: "#69707d" }}>
              {d.value} {"\u00B7"} {pct}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ===========================================================================
// Main app
// ===========================================================================
export default function App() {
  const [boards, setBoards] = useState(SEED);
  const [boardOrder, setBoardOrder] = useState(["onboarding", "bd"]);
  const [view, setView] = useState("summary");

  const allItems = useMemo(
    () => boardOrder.flatMap((k) => boards[k].items.map((it) => ({ ...it, board: k }))),
    [boards, boardOrder]
  );

  function updateField(boardKey, id, field, value) {
    setBoards((prev) => ({
      ...prev,
      [boardKey]: {
        ...prev[boardKey],
        items: prev[boardKey].items.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
      },
    }));
  }

  function updateStage(boardKey, id, stage) {
    setBoards((prev) => ({
      ...prev,
      [boardKey]: {
        ...prev[boardKey],
        items: prev[boardKey].items.map((it) =>
          it.id === id ? { ...it, stage, lastContacted: TODAY_STR } : it
        ),
      },
    }));
  }

  function addItem(boardKey, draft) {
    const item = mk(
      draft.name || "Untitled creator",
      draft.website || "-",
      draft.person,
      draft.region,
      draft.stage,
      TODAY_STR,
      draft.email || ""
    );
    setBoards((prev) => ({
      ...prev,
      [boardKey]: { ...prev[boardKey], items: [...prev[boardKey].items, item] },
    }));
  }

  function addBoard(name) {
    const key = "b" + (++_id);
    setBoards((prev) => ({
      ...prev,
      [key]: { label: name || "Untitled board", icon: "\u25B8", items: [] },
    }));
    setBoardOrder((o) => [...o, key]);
    setView(key);
  }

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandMark}>BD</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14.5, color: "#1c2230" }}>Creator CRM</div>
            <div style={{ fontSize: 11.5, color: "#9aa3b2" }}>Outreach workspace</div>
          </div>
        </div>

        <div style={styles.navLabel}>Overview</div>
        <button
          style={{ ...styles.navItem, ...(view === "summary" ? styles.navActive : {}) }}
          onClick={() => setView("summary")}
        >
          <span style={styles.navDot} /> Central Dashboard
        </button>

        <div style={{ ...styles.navLabel, marginTop: 18 }}>Boards</div>
        {boardOrder.map((k) => (
          <button
            key={k}
            style={{ ...styles.navItem, ...(view === k ? styles.navActive : {}) }}
            onClick={() => setView(k)}
          >
            <span style={styles.navIcon}>{boards[k].icon}</span>
            <span style={{ flex: 1, textAlign: "left" }}>{boards[k].label}</span>
            <span style={styles.navCount}>{boards[k].items.length}</span>
          </button>
        ))}

        <AddBoardButton onAdd={addBoard} />
      </aside>

      <main style={styles.main}>
        {view === "summary" ? (
          <Summary allItems={allItems} boards={boards} boardOrder={boardOrder} />
        ) : (
          <Board
            boardKey={view}
            board={boards[view]}
            onStage={updateStage}
            onField={updateField}
            onAdd={addItem}
          />
        )}
      </main>
    </div>
  );
}

// ---- Add-board control ----------------------------------------------------
function AddBoardButton({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  if (!open)
    return (
      <button style={styles.addBoardBtn} onClick={() => setOpen(true)}>
        + Add board
      </button>
    );
  return (
    <div style={{ padding: "4px 8px", display: "flex", gap: 6 }}>
      <input
        autoFocus
        value={name}
        placeholder="Board name"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onAdd(name.trim());
            setName("");
            setOpen(false);
          }
          if (e.key === "Escape") setOpen(false);
        }}
        style={styles.addBoardInput}
      />
      <button
        style={styles.addBoardGo}
        onClick={() => {
          onAdd(name.trim());
          setName("");
          setOpen(false);
        }}
      >
        Add
      </button>
    </div>
  );
}

// ---- Summary view ---------------------------------------------------------
function Summary({ allItems, boards, boardOrder }) {
  // which boards are included in this dashboard view
  const [scope, setScope] = useState(() => {
    const o = {};
    boardOrder.forEach((k) => (o[k] = true));
    return o;
  });

  // keep scope in sync if a new board is added
  const scopeSafe = {};
  boardOrder.forEach((k) => (scopeSafe[k] = k in scope ? scope[k] : true));

  const items = allItems.filter((it) => scopeSafe[it.board]);

  const selectedKeys = boardOrder.filter((k) => scopeSafe[k]);
  const selectedNames = selectedKeys.map((k) => boards[k].label);

  const regionData = REGIONS.map((rg) => ({
    label: rg,
    color: REGION_COLOR[rg],
    value: items.filter((it) => it.region === rg).length,
  })).filter((d) => d.value > 0);

  const stageData = STAGES.map((st) => ({
    label: st,
    color: STAGE_COLOR[st],
    value: items.filter((it) => it.stage === st).length,
  }));

  return (
    <>
      <header style={styles.header}>
        <div>
          <h1 style={styles.h1}>Central Dashboard</h1>
          <p style={styles.sub}>
            {selectedNames.length === 0
              ? "No boards selected"
              : selectedNames.join(" + ")}{" "}
            {"\u00B7"} {items.length} creators
          </p>
        </div>
      </header>

      {/* board scope selector */}
      <div style={styles.scopeBar}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#69707d", marginRight: 4 }}>
          Boards in this summary:
        </span>
        {boardOrder.map((k) => {
          const on = scopeSafe[k];
          return (
            <button
              key={k}
              onClick={() => setScope({ ...scopeSafe, [k]: !on })}
              style={{ ...styles.scopeChip, ...(on ? styles.scopeChipOn : {}) }}
            >
              <span style={{ marginRight: 6 }}>{boards[k].icon}</span>
              {boards[k].label}
            </button>
          );
        })}
      </div>

      <div style={styles.cardGrid}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>Creators by Region</div>
          <div style={{ fontSize: 12, color: "#9aa3b2", marginBottom: 16 }}>
            % of creators added from each region
          </div>
          {regionData.length ? <PieChart data={regionData} /> : <Empty />}
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>Pipeline by Stage</div>
          <div style={{ fontSize: 12, color: "#9aa3b2", marginBottom: 16 }}>
            % of creators at each stage
          </div>
          {items.length ? <BarChart data={stageData} /> : <Empty />}
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.cardTitle}>Pipeline summary</div>
        <div style={{ fontSize: 12, color: "#9aa3b2", marginBottom: 14 }}>
          Totals across the selected boards.
        </div>
        <SummaryTable items={items} />
      </div>

      <CustomWidget items={items} />
    </>
  );
}

function Empty() {
  return <div style={{ fontSize: 13, color: "#9aa3b2" }}>No data for the selected boards.</div>;
}

// ---- Pipeline summary table (plain numbers, no graphs) -------------------
function SummaryTable({ items }) {
  const total = items.length;
  const mapped = items.filter((it) => it.stage === "Mapped").length;
  const onboarded = items.filter((it) => it.stage === "Onboarded").length;
  const pct = (n, base) => (base ? Math.round((n / base) * 100) + "%" : "0%");

  // Rows: total, total by region, total mapped by region, total per stage, onboarded.
  const rows = [];
  rows.push({ kind: "head", label: "Overall" });
  rows.push({ label: "Total creators", value: total, pct: "100%" });
  rows.push({ label: "Total mapped", value: mapped, pct: pct(mapped, total) });
  rows.push({ label: "Total onboarded", value: onboarded, pct: pct(onboarded, total) });

  rows.push({ kind: "head", label: "Total by region" });
  REGIONS.forEach((rg) => {
    const v = items.filter((it) => it.region === rg).length;
    rows.push({ label: rg, value: v, pct: pct(v, total), dot: REGION_COLOR[rg] });
  });

  rows.push({ kind: "head", label: "Total mapped by region" });
  REGIONS.forEach((rg) => {
    const v = items.filter((it) => it.region === rg && it.stage === "Mapped").length;
    rows.push({ label: rg, value: v, pct: pct(v, mapped), dot: REGION_COLOR[rg] });
  });

  rows.push({ kind: "head", label: "Total by stage" });
  STAGES.forEach((st) => {
    const v = items.filter((it) => it.stage === st).length;
    rows.push({ label: st, value: v, pct: pct(v, total), dot: STAGE_COLOR[st] });
  });

  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th style={styles.sumTh}>Metric</th>
          <th style={{ ...styles.sumTh, textAlign: "right", width: 90 }}>Count</th>
          <th style={{ ...styles.sumTh, textAlign: "right", width: 70 }}>Share</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) =>
          r.kind === "head" ? (
            <tr key={i}>
              <td colSpan={3} style={styles.sumSection}>
                {r.label}
              </td>
            </tr>
          ) : (
            <tr key={i}>
              <td style={styles.sumTd}>
                {r.dot ? (
                  <span
                    style={{
                      display: "inline-block",
                      width: 8,
                      height: 8,
                      borderRadius: 2,
                      background: r.dot,
                      marginRight: 8,
                    }}
                  />
                ) : null}
                {r.label}
              </td>
              <td style={{ ...styles.sumTd, textAlign: "right", fontWeight: 600, color: "#1c2230" }}>
                {r.value}
              </td>
              <td style={{ ...styles.sumTd, textAlign: "right", color: "#9aa3b2" }}>{r.pct}</td>
            </tr>
          )
        )}
      </tbody>
    </table>
  );
}

function Metric({ label, value, sub, accent }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: "#9aa3b2" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 7 }}>
        <span style={{ fontSize: 26, fontWeight: 700, color: accent || "#1c2230" }}>{value}</span>
        {sub ? <span style={{ fontSize: 12.5, color: "#9aa3b2" }}>{sub}</span> : null}
      </div>
    </div>
  );
}

// ---- Custom widget builder -----------------------------------------------
function CustomWidget({ items }) {
  const [groupBy, setGroupBy] = useState("region"); // region | stage | person
  const [chartType, setChartType] = useState("bar"); // bar | pie | number
  const [managerFilter, setManagerFilter] = useState("All");
  const [regionFilter, setRegionFilter] = useState("All");

  const filtered = items.filter(
    (it) =>
      (managerFilter === "All" || it.person === managerFilter) &&
      (regionFilter === "All" || it.region === regionFilter)
  );

  const buckets =
    groupBy === "region" ? REGIONS : groupBy === "stage" ? STAGES : PEOPLE;
  const colorFor = (label) =>
    groupBy === "region"
      ? REGION_COLOR[label]
      : groupBy === "stage"
      ? STAGE_COLOR[label]
      : ["#5b8def", "#7b61ff", "#f0a23c", "#2bb673"][buckets.indexOf(label) % 4];

  const data = buckets
    .map((b) => ({
      label: b,
      color: colorFor(b),
      value: filtered.filter((it) => it[groupBy] === b).length,
    }))
    .filter((d) => (chartType === "pie" ? d.value > 0 : true));

  return (
    <div style={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={styles.cardTitle}>Custom widget</div>
          <div style={{ fontSize: 12, color: "#9aa3b2" }}>
            Pick a filter and a chart type to build your own view.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <LabeledSelect label="Group by" value={groupBy} onChange={setGroupBy}
            options={[["region", "Region"], ["stage", "Stage"], ["person", "Manager"]]} />
          <LabeledSelect label="Chart" value={chartType} onChange={setChartType}
            options={[["bar", "Bar"], ["pie", "Pie"], ["number", "Number"]]} />
          <LabeledSelect label="Manager" value={managerFilter} onChange={setManagerFilter}
            options={[["All", "All"], ...PEOPLE.map((p) => [p, p])]} />
          <LabeledSelect label="Region" value={regionFilter} onChange={setRegionFilter}
            options={[["All", "All"], ...REGIONS.map((r) => [r, r])]} />
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        {filtered.length === 0 ? (
          <Empty />
        ) : chartType === "bar" ? (
          <BarChart data={data} />
        ) : chartType === "pie" ? (
          <PieChart data={data} />
        ) : (
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {data.map((d) => (
              <Metric key={d.label} label={d.label} value={d.value} accent={d.color} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LabeledSelect({ label, value, onChange, options }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <span style={{ fontSize: 10.5, fontWeight: 700, color: "#9aa3b2", textTransform: "uppercase", letterSpacing: ".04em" }}>
        {label}
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={styles.select}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

// ---- Board view -----------------------------------------------------------
function Board({ boardKey, board, onStage, onField, onAdd }) {
  const [filterStage, setFilterStage] = useState("All");
  const [filterManager, setFilterManager] = useState("All");
  const [draft, setDraft] = useState(null);

  const rows = board.items.filter(
    (it) =>
      (filterStage === "All" || it.stage === filterStage) &&
      (filterManager === "All" || it.person === filterManager)
  );

  function openDraft() {
    const r = randomDraft();
    setDraft({ name: r.name, website: r.website, email: r.email, person: PEOPLE[0], region: REGIONS[0], stage: STAGES[0] });
  }
  function commitDraft() {
    onAdd(boardKey, draft);
    setDraft(null);
  }

  return (
    <>
      <header style={styles.header}>
        <div>
          <h1 style={styles.h1}>
            <span style={{ marginRight: 8, color: "#9aa3b2" }}>{board.icon}</span>
            {board.label}
          </h1>
          <p style={styles.sub}>{board.items.length} creators {"\u00B7"} unlimited rows</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <select value={filterManager} onChange={(e) => setFilterManager(e.target.value)} style={styles.select}>
            <option value="All">All managers</option>
            {PEOPLE.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select value={filterStage} onChange={(e) => setFilterStage(e.target.value)} style={styles.select}>
            <option value="All">All stages</option>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button style={styles.primaryBtn} onClick={openDraft}>
            + Add creator
          </button>
        </div>
      </header>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{ ...styles.th, paddingLeft: 18 }}>Name</th>
              <th style={styles.th}>Website</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Region</th>
              <th style={styles.th}>Owner</th>
              <th style={styles.th}>Stage</th>
              <th style={styles.th}>Last contact</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((it) => {
              const s = staleness(it.lastContacted);
              return (
                <tr
                  key={it.id}
                  style={{
                    background:
                      s === "red"
                        ? "rgba(226,61,61,.05)"
                        : s === "yellow"
                        ? "rgba(240,162,60,.07)"
                        : "#fff",
                  }}
                >
                  <td style={{ ...styles.td, paddingLeft: 18, fontWeight: 600, color: "#1c2230" }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 3,
                        height: 18,
                        borderRadius: 2,
                        marginRight: 12,
                        verticalAlign: "middle",
                        background: s === "red" ? "#e23d3d" : s === "yellow" ? "#f0a23c" : "transparent",
                      }}
                    />
                    {it.name}
                  </td>
                  <td style={styles.td}>
                    <a href="#" onClick={(e) => e.preventDefault()} style={styles.link}>
                      {it.website}
                    </a>
                  </td>
                  <td style={styles.td}>
                    <input
                      value={it.email}
                      onChange={(e) => onField(boardKey, it.id, "email", e.target.value)}
                      style={styles.emailInput}
                      placeholder="email@domain.com"
                    />
                  </td>
                  <td style={styles.td}>
                    <select
                      value={it.region}
                      onChange={(e) => onField(boardKey, it.id, "region", e.target.value)}
                      style={styles.plainSelect}
                    >
                      {REGIONS.map((rg) => (
                        <option key={rg}>{rg}</option>
                      ))}
                    </select>
                  </td>
                  <td style={styles.td}>
                    <select
                      value={it.person}
                      onChange={(e) => onField(boardKey, it.id, "person", e.target.value)}
                      style={styles.plainSelect}
                    >
                      {PEOPLE.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </td>
                  <td style={styles.td}>
                    <select
                      value={it.stage}
                      onChange={(e) => onStage(boardKey, it.id, e.target.value)}
                      style={{ ...styles.stageSelect, background: STAGE_COLOR[it.stage] }}
                    >
                      {STAGES.map((s2) => (
                        <option key={s2} value={s2} style={{ background: "#fff", color: "#1c2230" }}>
                          {s2}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ ...styles.td, paddingRight: 14 }}>
                    <StaleDot dateStr={it.lastContacted} />
                  </td>
                </tr>
              );
            })}

            {draft ? (
              <tr style={{ background: "#f4f8ff" }}>
                <td style={{ ...styles.td, paddingLeft: 18 }}>
                  <input
                    autoFocus
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    style={styles.cellInput}
                    placeholder="Creator name"
                  />
                </td>
                <td style={styles.td}>
                  <input
                    value={draft.website}
                    onChange={(e) => setDraft({ ...draft, website: e.target.value })}
                    style={styles.cellInput}
                    placeholder="website.com"
                  />
                </td>
                <td style={styles.td}>
                  <input
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    style={styles.cellInput}
                    placeholder="email@domain.com"
                  />
                </td>
                <td style={styles.td}>
                  <select
                    value={draft.region}
                    onChange={(e) => setDraft({ ...draft, region: e.target.value })}
                    style={styles.plainSelect}
                  >
                    {REGIONS.map((rg) => (
                      <option key={rg}>{rg}</option>
                    ))}
                  </select>
                </td>
                <td style={styles.td}>
                  <select
                    value={draft.person}
                    onChange={(e) => setDraft({ ...draft, person: e.target.value })}
                    style={styles.plainSelect}
                  >
                    {PEOPLE.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </td>
                <td style={styles.td}>
                  <select
                    value={draft.stage}
                    onChange={(e) => setDraft({ ...draft, stage: e.target.value })}
                    style={{ ...styles.stageSelect, background: STAGE_COLOR[draft.stage] }}
                  >
                    {STAGES.map((s2) => (
                      <option key={s2} value={s2} style={{ background: "#fff", color: "#1c2230" }}>
                        {s2}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={styles.td}>
                  <span style={{ fontSize: 12, color: "#9aa3b2" }}>today</span>
                </td>
                <td style={{ ...styles.td, paddingRight: 14, whiteSpace: "nowrap" }}>
                  <button style={styles.saveBtn} onClick={commitDraft}>
                    Save
                  </button>
                  <button style={styles.cancelBtn} onClick={() => setDraft(null)}>
                    Cancel
                  </button>
                </td>
              </tr>
            ) : (
              <tr>
                <td colSpan={7} style={{ padding: 0 }}>
                  <button style={styles.addRow} onClick={openDraft}>
                    + Add creator
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={styles.legend}>
        <span style={styles.legendItem}>
          <span style={{ ...styles.legendDot, background: "#2bb673" }} /> Fresh (0-1 days)
        </span>
        <span style={styles.legendItem}>
          <span style={{ ...styles.legendDot, background: "#f0a23c" }} /> Due - 2-7 days no update
        </span>
        <span style={styles.legendItem}>
          <span style={{ ...styles.legendDot, background: "#e23d3d" }} /> Overdue - 7+ days
        </span>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "#9aa3b2" }}>
          Changing a stage or logging contact resets the clock.
        </span>
      </div>
    </>
  );
}

// ===========================================================================
// Styles
// ===========================================================================
const styles = {
  shell: {
    display: "flex",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    background: "#f6f7f9",
    minHeight: "100vh",
    color: "#1c2230",
  },
  sidebar: {
    width: 248,
    flexShrink: 0,
    background: "#fff",
    borderRight: "1px solid #eceef2",
    padding: "20px 14px",
    display: "flex",
    flexDirection: "column",
  },
  brand: { display: "flex", alignItems: "center", gap: 11, padding: "0 6px 18px" },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 9,
    background: "linear-gradient(135deg,#5b8def,#7b61ff)",
    color: "#fff",
    fontWeight: 800,
    fontSize: 13,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  navLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: "#9aa3b2",
    letterSpacing: ".06em",
    textTransform: "uppercase",
    padding: "6px 8px",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    border: "none",
    background: "transparent",
    padding: "9px 10px",
    borderRadius: 8,
    fontSize: 13.5,
    color: "#3a4151",
    cursor: "pointer",
    textAlign: "left",
  },
  navActive: { background: "#eef2fb", color: "#2c5fd6", fontWeight: 600 },
  navDot: { width: 8, height: 8, borderRadius: "50%", background: "#5b8def" },
  navIcon: { width: 18, textAlign: "center", color: "#9aa3b2" },
  navCount: { fontSize: 11.5, color: "#9aa3b2", background: "#f0f2f6", borderRadius: 999, padding: "1px 7px" },
  addBoardBtn: {
    border: "1px dashed #cfd5de",
    background: "transparent",
    color: "#69707d",
    borderRadius: 8,
    padding: "8px 10px",
    fontSize: 13,
    cursor: "pointer",
    marginTop: 4,
    textAlign: "left",
  },
  addBoardInput: { flex: 1, border: "1px solid #cfd5de", borderRadius: 7, padding: "6px 9px", fontSize: 13, outline: "none" },
  addBoardGo: { border: "none", background: "#2c5fd6", color: "#fff", borderRadius: 7, padding: "6px 11px", fontSize: 13, cursor: "pointer" },

  main: { flex: 1, padding: "28px 34px", overflow: "auto", maxWidth: 1100 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22, gap: 16 },
  h1: { fontSize: 23, fontWeight: 700, margin: 0, letterSpacing: "-.01em" },
  sub: { fontSize: 13, color: "#9aa3b2", margin: "5px 0 0" },

  scopeBar: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    background: "#fff",
    border: "1px solid #eceef2",
    borderRadius: 12,
    padding: "12px 16px",
    marginBottom: 16,
  },
  scopeChip: {
    border: "1px solid #d9dde4",
    background: "#fff",
    color: "#69707d",
    borderRadius: 999,
    padding: "6px 14px",
    fontSize: 13,
    cursor: "pointer",
    fontWeight: 500,
  },
  scopeChipOn: {
    background: "#eef2fb",
    borderColor: "#bcd0f7",
    color: "#2c5fd6",
    fontWeight: 600,
  },

  cardGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 },
  card: { background: "#fff", border: "1px solid #eceef2", borderRadius: 12, padding: 20, marginBottom: 16 },
  cardTitle: { fontSize: 15, fontWeight: 700, color: "#1c2230" },

  sumTh: {
    textAlign: "left",
    fontSize: 11,
    fontWeight: 700,
    color: "#9aa3b2",
    textTransform: "uppercase",
    letterSpacing: ".04em",
    padding: "8px 4px",
    borderBottom: "1px solid #eceef2",
  },
  sumTd: { padding: "7px 4px", fontSize: 13, color: "#3a4151", borderBottom: "1px solid #f3f4f7" },
  sumSection: {
    padding: "14px 4px 6px",
    fontSize: 12,
    fontWeight: 700,
    color: "#69707d",
    textTransform: "uppercase",
    letterSpacing: ".04em",
  },

  tableWrap: { background: "#fff", border: "1px solid #eceef2", borderRadius: 12, overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left",
    fontSize: 11.5,
    fontWeight: 700,
    color: "#9aa3b2",
    textTransform: "uppercase",
    letterSpacing: ".04em",
    padding: "12px 10px",
    borderBottom: "1px solid #eceef2",
    background: "#fafbfc",
  },
  td: { padding: "12px 10px", fontSize: 13.5, borderBottom: "1px solid #f3f4f7", verticalAlign: "middle" },
  link: { color: "#3f6fd1", textDecoration: "none", fontSize: 13 },
  select: { border: "1px solid #d9dde4", borderRadius: 8, padding: "7px 12px", fontSize: 13, color: "#3a4151", background: "#fff", cursor: "pointer" },
  plainSelect: { border: "1px solid transparent", borderRadius: 6, padding: "4px 6px", fontSize: 13, color: "#3a4151", background: "transparent", cursor: "pointer" },
  stageSelect: {
    border: "none",
    borderRadius: 999,
    padding: "4px 12px",
    fontSize: 12,
    fontWeight: 600,
    color: "#fff",
    cursor: "pointer",
    appearance: "none",
    outline: "none",
  },
  cellInput: { width: "100%", border: "1px solid #b9c5e6", borderRadius: 6, padding: "6px 8px", fontSize: 13, outline: "none" },
  emailInput: { width: "100%", minWidth: 130, border: "1px solid transparent", borderRadius: 6, padding: "5px 7px", fontSize: 13, color: "#3f6fd1", background: "transparent", outline: "none" },
  primaryBtn: { border: "none", background: "#2c5fd6", color: "#fff", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  touchBtn: { border: "1px solid #d9dde4", background: "#fff", borderRadius: 7, padding: "5px 11px", fontSize: 12, color: "#3a4151", cursor: "pointer", whiteSpace: "nowrap" },
  saveBtn: { border: "none", background: "#2bb673", color: "#fff", borderRadius: 7, padding: "5px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer", marginRight: 6 },
  cancelBtn: { border: "1px solid #d9dde4", background: "#fff", borderRadius: 7, padding: "5px 10px", fontSize: 12, color: "#69707d", cursor: "pointer" },
  addRow: {
    width: "100%",
    border: "none",
    background: "transparent",
    color: "#69707d",
    padding: "12px 18px",
    fontSize: 13,
    cursor: "pointer",
    textAlign: "left",
  },
  legend: { display: "flex", alignItems: "center", gap: 20, padding: "14px 4px 0", flexWrap: "wrap" },
  legendItem: { display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "#69707d" },
  legendDot: { width: 10, height: 10, borderRadius: "50%" },
};
