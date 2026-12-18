"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight,
  Boxes,
  Check,
  Clipboard,
  Compass,
  FileSpreadsheet,
  Layers,
  Mail,
  PackageCheck,
  PenTool,
  Plus,
} from "lucide-react";
import { PRECON_QUOTE } from "@/app/config";
import styles from "./Precon.module.css";

type Category = "all" | "drafting" | "bim" | "prefab" | "estimating" | "layout";

interface Deliverable {
  id: string;
  shortLabel: string;
  category: Exclude<Category, "all">;
  title: string;
  description: string;
  inputs: string;
  outputs: string;
  formats: string[];
  Icon: typeof PenTool;
}

const DELIVERABLES: Deliverable[] = [
  {
    id: "cad-shop",
    shortLabel: "CAD shop drawings",
    category: "drafting",
    title: "CAD drafting & shop drawings",
    description:
      "Electrical room layouts, equipment pads, feeder routing plans, seismic hanger details and one-line drafting built for GC submittal approval.",
    inputs: "Permit PDFs, CAD backgrounds, gear cutsheets or field redlines",
    outputs: "Submittal-ready shop drawings, room enlargements and as-built updates",
    formats: [".DWG", ".PDF"],
    Icon: PenTool,
  },
  {
    id: "bim-coord",
    shortLabel: "3D BIM & clash resolution",
    category: "bim",
    title: "3D BIM coordination & clash detection",
    description:
      "Revit modeling to LOD 350 or 400 for overhead conduit racks, cable trays, switchgear rooms and underground duct banks coordinated against MEP and structure.",
    inputs: "Architectural/structural models, mechanical ducts and BIM execution plan",
    outputs: "Clash-free federated models, Navisworks viewpoints and sign-off exports",
    formats: [".RVT", ".NWD", ".NWC"],
    Icon: Boxes,
  },
  {
    id: "prefab-spool",
    shortLabel: "Prefab & spooling sheets",
    category: "prefab",
    title: "Prefabrication & spooling sheets",
    description:
      "Shop-ready assembly sheets for multi-tier trapeze racks, pre-bent conduit runs, stub-up clusters and rough-in box assemblies before crews mobilize.",
    inputs: "Approved coordination model or dimensioned conduit routing plan",
    outputs: "Numbered spool sheets with cut lengths, bend schedules and bill of materials",
    formats: [".PDF", ".DWG", ".CSV"],
    Icon: PackageCheck,
  },
  {
    id: "takeoff-ve",
    shortLabel: "Takeoffs & constructability",
    category: "estimating",
    title: "Constructability, takeoffs & value engineering",
    description:
      "Detailed feeder, branch, gear and fixture quantity takeoffs paired with drawing-versus-spec gap reviews and code-compliant routing alternates.",
    inputs: "Bid or CD drawing set, project specifications and addenda",
    outputs: "Itemized takeoff workbook, RFI log candidates and VE option summary",
    formats: [".XLSX", ".CSV", ".PDF"],
    Icon: FileSpreadsheet,
  },
  {
    id: "field-layout",
    shortLabel: "Digital field layout (.CSV)",
    category: "layout",
    title: "Digital field layout & total station prep",
    description:
      "Robotic total station point files for deck inserts, housekeeping pads, slab stub-ups, core drills and underground trench centerlines tied to building control.",
    inputs: "Coordinated 2D/3D model and structural grid control benchmarks",
    outputs: "Trimble-ready coordinate CSVs and numbered point verification plans",
    formats: [".CSV", ".DWG", ".PDF"],
    Icon: Compass,
  },
];

const FILTERS: Array<{ id: Category; label: string }> = [
  { id: "all", label: "All deliverables (5)" },
  { id: "drafting", label: "CAD & shop drawings" },
  { id: "bim", label: "3D BIM" },
  { id: "prefab", label: "Prefab & spooling" },
  { id: "estimating", label: "Takeoffs & VE" },
  { id: "layout", label: "Field layout" },
];

type LayerKey = "routing" | "spools" | "points" | "clearances";

const LAYER_LABELS: Array<{ key: LayerKey; label: string }> = [
  { key: "routing", label: "Conduit routing" },
  { key: "spools", label: "Prefab spool tags" },
  { key: "points", label: "Layout points (.CSV)" },
  { key: "clearances", label: "Working clearances" },
];

export default function PreconInteractive({ email }: { email: string }) {
  const [filter, setFilter] = useState<Category>("all");
  const [selected, setSelected] = useState<string[]>(["cad-shop", "bim-coord"]);
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    routing: true,
    spools: true,
    points: true,
    clearances: true,
  });
  const [projectSite, setProjectSite] = useState("");
  const [drawingStage, setDrawingStage] = useState("IFC / Permit set");
  const [deadline, setDeadline] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const requestRef = useRef<HTMLParagraphElement>(null);

  function toggleScope(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setCopyStatus("");
  }

  function toggleLayer(key: LayerKey) {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const visibleCards =
    filter === "all"
      ? DELIVERABLES
      : DELIVERABLES.filter((item) => item.category === filter);

  const chosenItems = DELIVERABLES.filter((item) => selected.includes(item.id));
  const chosenFormats = Array.from(
    new Set(chosenItems.flatMap((item) => item.formats))
  );

  const scopeLines =
    chosenItems.length > 0
      ? chosenItems.map((item) => `- ${item.title} (${item.formats.join(", ")})`).join("\n")
      : "- [Select one or more pre-construction deliverables]";

  const template = `Please quote electrical pre-construction support for ${
    projectSite.trim() || "[project name / city]"
  }.

Requested deliverables:
${scopeLines}

Current document stage: ${drawingStage}.
Required native file formats: ${
    chosenFormats.length > 0 ? chosenFormats.join(", ") : "[.DWG / .RVT / .PDF / .CSV]"
  }.
Target submittal or bid deadline: ${deadline.trim() || "[date]"}.

We will attach the current plan set, specifications and any GC CAD/BIM standards. Please confirm fixed-scope pricing, turnaround schedule and exclusions.`;

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(template);
      setCopyStatus("Scope request copied. Attach your drawings when sending.");
    } catch {
      if (requestRef.current) {
        const range = document.createRange();
        range.selectNodeContents(requestRef.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setCopyStatus("Text selected above. Press Cmd+C or open an email draft.");
    }
  }

  const activeLayerCount = Object.values(layers).filter(Boolean).length;

  return (
    <>
      {/* Deliverables Catalog */}
      <section id="deliverables" className="sc-shell sc-section">
        <p className="sc-eyebrow">Deliverables</p>
        <h2 className="sc-heading">Contractor-ready drafting &amp; coordination</h2>
        <p className="sc-intro">
          Order a single submittal package or combine scopes from bid takeoff through robotic total station layout. Every drawing is built from a licensed C-10 contractor&apos;s field perspective so racks, bends and equipment clearances fit on day one.
        </p>

        <div className={styles.filterRow}>
          <div className={styles.filters} role="group" aria-label="Filter pre-construction deliverables">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={`${styles.filterBtn} ${
                  filter === item.id ? styles.filterBtnActive : ""
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className={styles.selectionSummary}>
            <strong>{chosenItems.length}</strong>{" "}
            {chosenItems.length === 1 ? "deliverable" : "deliverables"} selected for RFQ{" "}
            {chosenFormats.length > 0 && `(${chosenFormats.join(", ")})`}
          </p>
        </div>

        <div className={styles.catalog}>
          {visibleCards.map((item) => {
            const isSelected = selected.includes(item.id);
            const Icon = item.Icon;
            return (
              <article
                key={item.id}
                className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
              >
                <div className={styles.cardTop}>
                  <Icon
                    size={28}
                    strokeWidth={1.75}
                    className={styles.cardIcon}
                    aria-hidden="true"
                  />
                  <div className={styles.cardFormats}>
                    {item.formats.map((fmt) => (
                      <span key={fmt}>{fmt}</span>
                    ))}
                  </div>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className={styles.cardSpecs}>
                  <div>
                    <strong>What you send</strong>
                    <span>{item.inputs}</span>
                  </div>
                  <div>
                    <strong>What you get</strong>
                    <span>{item.outputs}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleScope(item.id)}
                  aria-pressed={isSelected}
                  className={`${styles.toggleBtn} ${
                    isSelected ? styles.toggleBtnSelected : ""
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check size={17} aria-hidden="true" /> Included in RFQ scope
                    </>
                  ) : (
                    <>
                      <Plus size={17} aria-hidden="true" /> Add to RFQ scope
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Coordinated Sheet Preview */}
      <section id="sheet-preview" className={`sc-section ${styles.paleBand}`}>
        <div className={`sc-shell ${styles.sheetSplit}`}>
          <div>
            <p className="sc-eyebrow">Sheet preview</p>
            <h2 className="sc-heading">Resolved on paper before rough-in starts</h2>
            <p className="sc-intro">
              Toggle the CAD layers to inspect how equipment footprints, NEC working clearances, prefabricated trapeze racks and total station insert coordinates come together on one shop drawing.
            </p>
            <div className={styles.layerControls} role="group" aria-label="Toggle CAD preview layers">
              {LAYER_LABELS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleLayer(key)}
                  aria-pressed={layers[key]}
                  className={`${styles.layerChip} ${
                    layers[key] ? styles.layerChipActive : ""
                  }`}
                >
                  <span className={styles.layerDot} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <p className={styles.note}>
              <strong>Illustrative coordination sheet (E-401).</strong> Conduit elevations, hanger spacing and slab insert points are coordinated against structural framing and mechanical ductwork prior to fabrication.
            </p>
          </div>

          <figure className={styles.sheetCard}>
            <div className={styles.sheetHeader}>
              <Layers size={21} aria-hidden="true" />
              <span>Main electrical room shop drawing</span>
              <span className={styles.sheetMeta}>
                E-401 · {activeLayerCount}/4 layers active
              </span>
            </div>

            <svg
              viewBox="0 0 600 340"
              role="img"
              aria-label="Coordinated electrical room CAD layout showing main switchboard MSB-1, transformer T-1, panels HP-1 and LP-1, overhead conduit rack, spool callouts and total station layout points"
              className={styles.cadSvg}
            >
              {/* Subtle architectural grid */}
              <g stroke="var(--sc-border)" strokeWidth="0.75">
                <line x1="60" y1="20" x2="60" y2="310" strokeDasharray="3 3" />
                <line x1="300" y1="20" x2="300" y2="310" strokeDasharray="3 3" />
                <line x1="540" y1="20" x2="540" y2="310" strokeDasharray="3 3" />
                <line x1="30" y1="55" x2="570" y2="55" strokeDasharray="3 3" />
                <line x1="30" y1="285" x2="570" y2="285" strokeDasharray="3 3" />
              </g>

              {/* Column Grid Bubbles */}
              <g fill="none" stroke="var(--sc-ink)" strokeWidth="1.2">
                <circle cx="60" cy="18" r="10" fill="var(--background)" />
                <circle cx="300" cy="18" r="10" fill="var(--background)" />
                <circle cx="540" cy="18" r="10" fill="var(--background)" />
              </g>
              <g
                fill="var(--sc-ink)"
                fontSize="10"
                fontWeight="800"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                <text x="60" y="22">A</text>
                <text x="300" y="22">B</text>
                <text x="540" y="22">C</text>
              </g>

              {/* Room Walls */}
              <rect
                x="45"
                y="45"
                width="510"
                height="255"
                fill="none"
                stroke="var(--sc-ink)"
                strokeWidth="3"
              />
              {/* Double Door Opening */}
              <line x1="470" y1="300" x2="525" y2="300" stroke="var(--background)" strokeWidth="5" />
              <path
                d="M 470 300 L 470 272 A 28 28 0 0 1 498 300 M 525 300 L 525 272 A 28 28 0 0 0 497 300"
                fill="none"
                stroke="var(--sc-muted)"
                strokeWidth="1.2"
              />

              {/* Gear Footprints & Housekeeping Pads */}
              <rect
                x="62"
                y="58"
                width="186"
                height="50"
                fill="var(--sc-pale)"
                stroke="var(--sc-ink)"
                strokeWidth="1.8"
              />
              <text x="155" y="81" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--sc-ink)">
                MSB-1 (3000A 480/277V)
              </text>
              <text x="155" y="96" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--sc-muted)">
                4&quot; CONC. HOUSEKEEPING PAD
              </text>

              <rect
                x="284"
                y="60"
                width="82"
                height="56"
                fill="var(--sc-pale)"
                stroke="var(--sc-ink)"
                strokeWidth="1.8"
              />
              <text x="325" y="86" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--sc-ink)">
                XFMR T-1
              </text>
              <text x="325" y="100" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--sc-muted)">
                150 kVA
              </text>

              <rect
                x="410"
                y="56"
                width="62"
                height="22"
                fill="var(--sc-pale)"
                stroke="var(--sc-ink)"
                strokeWidth="1.8"
              />
              <text x="441" y="71" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--sc-ink)">
                HP-1
              </text>

              <rect
                x="482"
                y="56"
                width="62"
                height="22"
                fill="var(--sc-pale)"
                stroke="var(--sc-ink)"
                strokeWidth="1.8"
              />
              <text x="513" y="71" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--sc-ink)">
                LP-1
              </text>

              {/* Layer: NEC 110.26 Working Clearances */}
              {layers.clearances && (
                <g>
                  <rect
                    x="62"
                    y="108"
                    width="186"
                    height="56"
                    fill="none"
                    stroke="var(--sc-muted)"
                    strokeWidth="1.2"
                    strokeDasharray="5 4"
                  />
                  <text x="155" y="140" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--sc-muted)">
                    NEC 110.26 CLEARANCE (48&quot; MIN)
                  </text>
                  <rect
                    x="410"
                    y="78"
                    width="134"
                    height="48"
                    fill="none"
                    stroke="var(--sc-muted)"
                    strokeWidth="1.2"
                    strokeDasharray="5 4"
                  />
                  <text x="477" y="106" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--sc-muted)">
                    42&quot; CLEAR WORKING SPACE
                  </text>
                </g>
              )}

              {/* Layer: Coordinated Conduit Routing */}
              {layers.routing && (
                <g fill="none" stroke="var(--primary)" strokeLinecap="round" strokeLinejoin="round">
                  {/* Parallel overhead feeder rack */}
                  <path d="M 96 108 V 210 H 555" strokeWidth="2.6" />
                  <path d="M 112 108 V 222 H 555" strokeWidth="2.6" />
                  <path d="M 128 108 V 234 H 555" strokeWidth="2.6" />
                  {/* MSB-1 to XFMR T-1 primary & T-1 to LP-1 secondary */}
                  <path d="M 218 108 V 176 H 312 V 116" strokeWidth="2.2" />
                  <path d="M 342 116 V 176 H 513 V 78" strokeWidth="2.2" />
                  {/* MSB-1 to HP-1 feeder */}
                  <path d="M 234 108 V 156 H 441 V 78" strokeWidth="2" strokeDasharray="6 3" />
                  {/* Trapeze supports */}
                  <line x1="205" y1="202" x2="205" y2="242" stroke="var(--sc-ink)" strokeWidth="2.2" />
                  <line x1="365" y1="202" x2="365" y2="242" stroke="var(--sc-ink)" strokeWidth="2.2" />
                  <line x1="495" y1="202" x2="495" y2="242" stroke="var(--sc-ink)" strokeWidth="2.2" />
                  <text
                    x="285"
                    y="198"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="800"
                    fill="var(--primary)"
                    stroke="none"
                  >
                    (3) 4&quot; EMT FEEDER RACK · B.O.R. +9&apos;-6&quot; AFF
                  </text>
                </g>
              )}

              {/* Layer: Prefab Spool Callouts */}
              {layers.spools && (
                <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
                  <rect
                    x="148"
                    y="252"
                    width="116"
                    height="26"
                    rx="4"
                    fill="var(--sc-ink)"
                  />
                  <text x="206" y="269" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--background)">
                    SPOOL ER-01 (TRAPEZE)
                  </text>
                  <line x1="205" y1="242" x2="205" y2="252" stroke="var(--sc-ink)" strokeWidth="1.4" />

                  <rect
                    x="325"
                    y="252"
                    width="124"
                    height="26"
                    rx="4"
                    fill="var(--sc-ink)"
                  />
                  <text x="387" y="269" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--background)">
                    SPOOL ER-02 (90° BENDS)
                  </text>
                  <line x1="365" y1="242" x2="380" y2="252" stroke="var(--sc-ink)" strokeWidth="1.4" />
                </g>
              )}

              {/* Layer: Total Station Layout Points */}
              {layers.points && (
                <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="8.5" fontWeight="800">
                  {[
                    [62, 58, "PT-101"],
                    [248, 58, "PT-102"],
                    [205, 202, "PT-103"],
                    [365, 202, "PT-104"],
                    [495, 202, "PT-105"],
                  ].map(([cx, cy, label]) => (
                    <g key={String(label)}>
                      <circle
                        cx={Number(cx)}
                        cy={Number(cy)}
                        r="5.5"
                        fill="var(--background)"
                        stroke="var(--primary)"
                        strokeWidth="2"
                      />
                      <line
                        x1={Number(cx) - 8}
                        y1={Number(cy)}
                        x2={Number(cx) + 8}
                        y2={Number(cy)}
                        stroke="var(--primary)"
                        strokeWidth="1.3"
                      />
                      <line
                        x1={Number(cx)}
                        y1={Number(cy) - 8}
                        x2={Number(cx)}
                        y2={Number(cy) + 8}
                        stroke="var(--primary)"
                        strokeWidth="1.3"
                      />
                      <text x={Number(cx) + 9} y={Number(cy) - 7} fill="var(--primary)">
                        {String(label)}
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </svg>

            <figcaption className={styles.sheetFooter}>
              <span>
                <strong>Native exports:</strong> .DWG, .RVT, .NWD, .PDF &amp; .CSV point coordinates
              </span>
              <span>LOD 350 / LOD 400 ready</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* What to Include in a Quote Request + Scope Boundary */}
      <section id="scope" className="sc-shell sc-section">
        <p className="sc-eyebrow">What to send</p>
        <h2 className="sc-heading">What to include in a pre-con quote request</h2>
        <div className={styles.points}>
          <div>
            <PenTool size={28} strokeWidth={1.7} aria-hidden="true" />
            <h3>Drawing set &amp; models</h3>
            <p>
              Share the current PDF drawings, AutoCAD backgrounds or Revit/Navisworks models along with electrical specifications, gear submittals and recent addenda.
            </p>
          </div>
          <div>
            <Boxes size={28} strokeWidth={1.7} aria-hidden="true" />
            <h3>Target rooms &amp; systems</h3>
            <p>
              Identify which switchgear rooms, levels, underground duct banks or feeder racks need shop drawings, 3D clash coordination, spool sheets or takeoffs.
            </p>
          </div>
          <div>
            <Layers size={28} strokeWidth={1.7} aria-hidden="true" />
            <h3>CAD standards &amp; LOD</h3>
            <p>
              Note any GC BIM execution plan, title block, layer convention, required Level of Development (LOD 300, 350 or 400) and preferred native delivery formats.
            </p>
          </div>
          <div>
            <Compass size={28} strokeWidth={1.7} aria-hidden="true" />
            <h3>Submittal &amp; pour schedule</h3>
            <p>
              Include bid deadlines, weekly coordination sign-off dates and slab or deck pour milestones so we sequence critical layout and rough-in areas first.
            </p>
          </div>
        </div>
        <p className={styles.note}>
          <strong>Scope boundary.</strong> Pre-construction drafting, 3D BIM coordination, spooling, quantity takeoffs and field layout files are prepared from your contract documents, engineer-of-record designs or field redlines. We do not provide automated power-system calculation services, short-circuit or arc-flash studies, or PE-stamped third-party engineering reports. Where a project requires formal engineering calculations or a professional seal, those remain with the licensed electrical engineer of record.
        </p>
      </section>

      {/* Live Synced Bid-Package Scope Builder */}
      <section id="request" className={`sc-section ${styles.paleBand}`}>
        <div className={`sc-shell ${styles.requestSplit}`}>
          <div>
            <p className="sc-eyebrow">Project template</p>
            <h2 className="sc-heading">Request pre-con pricing</h2>
            <p className="sc-intro">
              Check the deliverables you need to build a clean RFQ, then copy it into your bid package, open an email draft to attach drawings, or use our online quote form.
            </p>
            <div className="mt-4">
              <a
                className="sc-link"
                href={`mailto:${email}?subject=${encodeURIComponent(
                  "Electrical pre-construction & CAD scope"
                )}&body=${encodeURIComponent(template)}`}
              >
                {email}
              </a>
            </div>
            <div>
              <Link className="sc-link" href={PRECON_QUOTE} prefetch={false}>
                Use the online quote form <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <div className={styles.requestCard}>
            <div className={styles.scopeChecks} role="group" aria-label="Select deliverables for quote request">
              {DELIVERABLES.map((item) => (
                <label key={item.id} className={styles.scopeCheck}>
                  <input
                    type="checkbox"
                    checked={selected.includes(item.id)}
                    onChange={() => toggleScope(item.id)}
                  />
                  <span>{item.shortLabel}</span>
                </label>
              ))}
            </div>

            <div className={styles.metaInputs}>
              <label htmlFor="precon-site">
                Project or city
                <input
                  id="precon-site"
                  type="text"
                  value={projectSite}
                  onChange={(e) => setProjectSite(e.target.value)}
                  placeholder="e.g. Culver City TI"
                  maxLength={140}
                />
              </label>
              <label htmlFor="precon-stage">
                Drawing stage
                <select
                  id="precon-stage"
                  value={drawingStage}
                  onChange={(e) => setDrawingStage(e.target.value)}
                >
                  <option>IFC / Permit set</option>
                  <option>60-90% CD set</option>
                  <option>Bid set</option>
                  <option>Design-build / Redlines</option>
                </select>
              </label>
              <label htmlFor="precon-deadline">
                Target deadline
                <input
                  id="precon-deadline"
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  placeholder="e.g. Jan 15"
                  maxLength={80}
                />
              </label>
            </div>

            <p className={styles.template} ref={requestRef}>
              {template}
            </p>

            <div className="sc-actions">
              <button type="button" className="sc-button" onClick={copyRequest}>
                <Clipboard size={17} /> Copy request
              </button>
              <a
                className="sc-link"
                href={`mailto:${email}?subject=${encodeURIComponent(
                  "Electrical pre-construction & CAD quote"
                )}&body=${encodeURIComponent(template)}`}
              >
                <Mail size={18} /> Open email draft
              </a>
              <Link className="sc-link" href={PRECON_QUOTE} prefetch={false}>
                Online quote form <ArrowRight size={17} />
              </Link>
            </div>
            <p className={styles.notice} role="status">
              {copyStatus}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
