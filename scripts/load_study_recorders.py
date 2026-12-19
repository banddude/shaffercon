"""Parsers and 15-minute NEC 220.87 demand aggregation for Shaffer load studies.

Supports both field power recorders used by Shaffer Construction:
1. AEMC PEL 103 (PEL Control Panel / DataView .xlsx workbooks and .csv/.tsv exports)
2. Hioki 3169-20 Clamp On Power HiTester (PC Card .CSV files and SF1001 Viewer CSVs)
Plus Shaffer Construction's normalized 15-minute load study CSV format.

Uses only the Python standard library so CLI reporting and CI checks run anywhere.
"""
from __future__ import annotations

import csv
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from io import StringIO
import math
from pathlib import Path
import re
from statistics import median
from typing import Iterable
import xml.etree.ElementTree as ET
import zipfile


@dataclass(frozen=True)
class DemandInterval:
    """One aggregated demand interval (15-minute standard for NEC 220.87)."""

    start: datetime
    end: datetime
    interval_minutes: int
    demand_kw: float
    apparent_kva: float | None = None
    reactive_kvar: float | None = None
    power_factor: float | None = None
    i1_a: float | None = None
    i2_a: float | None = None
    i3_a: float | None = None
    in_a: float | None = None
    i_max_inst_a: float | None = None
    v1_ln: float | None = None
    v2_ln: float | None = None
    v3_ln: float | None = None
    v12_ll: float | None = None
    v23_ll: float | None = None
    v31_ll: float | None = None
    energy_kwh: float | None = None
    data_type: str = "MEASURED"

    @property
    def total_energy_kwh(self) -> float:
        if self.energy_kwh is not None:
            return self.energy_kwh
        return self.demand_kw * (self.interval_minutes / 60.0)

    @property
    def avg_v_ln(self) -> float | None:
        vals = [v for v in (self.v1_ln, self.v2_ln, self.v3_ln) if v is not None and v > 0]
        return sum(vals) / len(vals) if vals else None

    @property
    def avg_v_ll(self) -> float | None:
        vals = [v for v in (self.v12_ll, self.v23_ll, self.v31_ll) if v is not None and v > 0]
        return sum(vals) / len(vals) if vals else None


@dataclass
class LoadStudyDataset:
    """Normalized load study session ready for PDF and CSV generation."""

    recorder_type: str
    recorder_make_model: str
    point_id: str
    intervals: list[DemandInterval]
    interval_minutes: int = 15
    native_interval_seconds: int = 900
    serial_number: str | None = None
    session_name: str | None = None
    wiring: str | None = None
    nominal_voltage: str | None = None
    frequency_hz: str | None = None
    sensor_details: str | None = None
    native_peak_kw: float | None = None
    native_peak_timestamp: datetime | None = None
    partial_intervals_skipped: int = 0
    events: list[str] = field(default_factory=list)
    is_simulated: bool = False
    source_filename: str | None = None

    def __post_init__(self) -> None:
        if not self.intervals:
            raise ValueError("Load study dataset contains zero complete demand intervals.")

    @property
    def recorder_label(self) -> str:
        if self.serial_number:
            return f"{self.recorder_make_model} (SN {self.serial_number})"
        return self.recorder_make_model

    @property
    def start_time(self) -> datetime:
        return self.intervals[0].start

    @property
    def end_time(self) -> datetime:
        return self.intervals[-1].end

    @property
    def duration_days(self) -> float:
        secs = (self.end_time - self.start_time).total_seconds()
        return max(0.0, secs / 86400.0)

    @property
    def expected_intervals(self) -> int:
        step = self.interval_minutes * 60
        secs = (self.end_time - self.start_time).total_seconds()
        return max(len(self.intervals), int(round(secs / step)))

    @property
    def missing_intervals(self) -> int:
        return max(0, self.expected_intervals - len(self.intervals))

    @property
    def coverage_pct(self) -> float:
        exp = self.expected_intervals
        return 100.0 if exp <= 0 else min(100.0, (len(self.intervals) / exp) * 100.0)

    @property
    def peak_interval(self) -> DemandInterval:
        return max(self.intervals, key=lambda row: row.demand_kw)

    @property
    def peak_kw(self) -> float:
        return self.peak_interval.demand_kw

    @property
    def nec_220_87_kw(self) -> float:
        return self.peak_kw * 1.25

    @property
    def mean_kw(self) -> float:
        return sum(r.demand_kw for r in self.intervals) / len(self.intervals)

    @property
    def min_kw(self) -> float:
        return min(r.demand_kw for r in self.intervals)

    @property
    def load_factor_pct(self) -> float:
        return 0.0 if self.peak_kw <= 0 else (self.mean_kw / self.peak_kw) * 100.0

    @property
    def total_kwh(self) -> float:
        return sum(r.total_energy_kwh for r in self.intervals)

    @property
    def has_phase_currents(self) -> bool:
        return any(
            r.i1_a is not None or r.i2_a is not None or r.i3_a is not None
            for r in self.intervals
        )

    @property
    def max_phase_currents(self) -> tuple[float | None, float | None, float | None, float | None]:
        def col_max(vals: Iterable[float | None]) -> float | None:
            clean = [v for v in vals if v is not None]
            return max(clean) if clean else None

        return (
            col_max(r.i1_a for r in self.intervals),
            col_max(r.i2_a for r in self.intervals),
            col_max(r.i3_a for r in self.intervals),
            col_max(r.in_a for r in self.intervals),
        )

    @property
    def peak_kva(self) -> float | None:
        vals = [r.apparent_kva for r in self.intervals if r.apparent_kva is not None]
        return max(vals) if vals else None

    @property
    def voltage_summary(self) -> str | None:
        ll_vals = [
            v
            for r in self.intervals
            for v in (r.v12_ll, r.v23_ll, r.v31_ll)
            if v is not None and v > 10.0
        ]
        ln_vals = [
            v
            for r in self.intervals
            for v in (r.v1_ln, r.v2_ln, r.v3_ln)
            if v is not None and v > 10.0
        ]
        if ln_vals and ll_vals:
            return (
                f"{min(ln_vals):.1f}-{max(ln_vals):.1f} V L-N / "
                f"{min(ll_vals):.1f}-{max(ll_vals):.1f} V L-L"
            )
        if ln_vals:
            return f"{min(ln_vals):.1f}-{max(ln_vals):.1f} V L-N"
        if ll_vals:
            return f"{min(ll_vals):.1f}-{max(ll_vals):.1f} V L-L"
        return None


_EXCEL_EPOCH = datetime(1899, 12, 30)
_PERIOD_RE = re.compile(r"\(\s*(\d+)\s*(min|m|sec|s|hr|h)s?\s*\)\s*$", re.IGNORECASE)
_CELL_REF_RE = re.compile(r"^([A-Z]+)\d+$")


def _col_letters_to_index(letters: str) -> int:
    idx = 0
    for ch in letters:
        idx = idx * 26 + (ord(ch) - ord("A") + 1)
    return idx - 1


def _parse_number(raw: object) -> float | None:
    if raw is None or isinstance(raw, bool):
        return None
    if isinstance(raw, (int, float)):
        val = float(raw)
        if math.isnan(val) or math.isinf(val) or abs(val) >= 1e30:
            return None
        return val
    s = str(raw).strip()
    if not s:
        return None
    upper = s.upper()
    if (
        "- -" in s
        or s.startswith("--")
        or "# #" in s
        or s.startswith("##")
        or "E+99" in upper
        or "E-99" in upper
        or upper in {"OL", "OVER", "NAN", "INF", "-INF", "N/A", "NULL"}
    ):
        return None
    cleaned = s.replace(",", "")
    try:
        val = float(cleaned)
    except ValueError:
        return None
    if math.isnan(val) or math.isinf(val) or abs(val) >= 1e30:
        return None
    return val


def _parse_period_seconds(text: str | None) -> int | None:
    if not text:
        return None
    m = re.search(r"(\d+)\s*(min|minute|m|sec|second|s|hr|hour|h)\b", text.strip(), re.I)
    if not m:
        return None
    qty = int(m.group(1))
    unit = m.group(2).lower()
    if unit.startswith("h"):
        return qty * 3600
    if unit.startswith("m"):
        return qty * 60
    return qty


def _parse_date_time_pair(date_val: object, time_val: object) -> datetime | None:
    if isinstance(date_val, datetime):
        base_date = date_val.date()
    elif isinstance(date_val, (int, float)) and 20000 <= float(date_val) <= 80000:
        base_date = (_EXCEL_EPOCH + timedelta(days=int(float(date_val)))).date()
    else:
        ds = str(date_val or "").strip()
        if not ds or ds.startswith("--"):
            return None
        if re.fullmatch(r"\d{5}(?:\.\d+)?", ds):
            base_date = (_EXCEL_EPOCH + timedelta(days=int(float(ds)))).date()
        else:
            base_date = None
            for fmt in ("%m/%d/%Y", "%Y/%m/%d", "%Y-%m-%d", "%m/%d/%y", "%d/%m/%Y"):
                try:
                    base_date = datetime.strptime(ds, fmt).date()
                    break
                except ValueError:
                    continue
            if base_date is None:
                return None

    if isinstance(time_val, datetime):
        t_delta = timedelta(
            hours=time_val.hour,
            minutes=time_val.minute,
            seconds=time_val.second,
        )
    elif isinstance(time_val, (int, float)) and 0.0 <= float(time_val) < 2.0:
        t_delta = timedelta(seconds=int(round(float(time_val) * 86400)))
    else:
        ts = str(time_val or "").strip()
        if not ts or ts.startswith("--"):
            return None
        if re.fullmatch(r"0?\.\d+", ts):
            t_delta = timedelta(seconds=int(round(float(ts) * 86400)))
        else:
            parsed_t = None
            for fmt in ("%I:%M:%S %p", "%I:%M %p", "%H:%M:%S", "%H:%M"):
                try:
                    parsed_t = datetime.strptime(ts.upper(), fmt)
                    break
                except ValueError:
                    continue
            if parsed_t is None:
                return None
            t_delta = timedelta(
                hours=parsed_t.hour,
                minutes=parsed_t.minute,
                seconds=parsed_t.second,
            )

    return datetime(base_date.year, base_date.month, base_date.day) + t_delta


def _parse_single_timestamp(raw: str) -> datetime | None:
    s = raw.strip()
    if not s:
        return None
    try:
        return datetime.fromisoformat(s)
    except ValueError:
        pass
    for fmt in (
        "%Y-%m-%d %H:%M:%S",
        "%Y-%m-%d %H:%M",
        "%Y/%m/%d %H:%M:%S",
        "%Y/%m/%d %H:%M",
        "%m/%d/%Y %I:%M:%S %p",
        "%m/%d/%Y %H:%M:%S",
        "%m/%d/%Y %H:%M",
    ):
        try:
            return datetime.strptime(s, fmt)
        except ValueError:
            continue
    return None


def _read_xlsx_sheets(xlsx_path: Path) -> dict[str, list[list[str]]]:
    """Read all worksheets from an .xlsx archive using only the Python stdlib."""
    ns_main = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
    ns_rel = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"

    with zipfile.ZipFile(xlsx_path, "r") as zf:
        names = set(zf.namelist())
        shared_strings: list[str] = []
        if "xl/sharedStrings.xml" in names:
            with zf.open("xl/sharedStrings.xml") as f:
                for event, elem in ET.iterparse(f, events=("end",)):
                    if elem.tag == f"{ns_main}si":
                        parts = [t.text or "" for t in elem.iter(f"{ns_main}t")]
                        shared_strings.append("".join(parts))
                        elem.clear()

        rels: dict[str, str] = {}
        if "xl/_rels/workbook.xml.rels" in names:
            rel_root = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
            for rel in rel_root:
                rid = rel.attrib.get("Id", "")
                target = rel.attrib.get("Target", "").lstrip("/")
                if not target.startswith("xl/"):
                    target = f"xl/{target}"
                rels[rid] = target

        wb_root = ET.fromstring(zf.read("xl/workbook.xml"))
        sheet_targets: list[tuple[str, str]] = []
        for idx, sh in enumerate(wb_root.iter(f"{ns_main}sheet"), start=1):
            title = sh.attrib.get("name", f"Sheet{idx}")
            rid = sh.attrib.get(f"{ns_rel}id", "")
            target = rels.get(rid, f"xl/worksheets/sheet{idx}.xml")
            if target in names:
                sheet_targets.append((title, target))

        sheets: dict[str, list[list[str]]] = {}
        for title, target in sheet_targets:
            rows: list[list[str]] = []
            with zf.open(target) as f:
                current_row: list[str] = []
                for event, elem in ET.iterparse(f, events=("end",)):
                    if elem.tag == f"{ns_main}c":
                        ref = elem.attrib.get("r", "")
                        cell_type = elem.attrib.get("t", "")
                        val_text = ""
                        if cell_type == "inlineStr":
                            val_text = "".join(t.text or "" for t in elem.iter(f"{ns_main}t"))
                        else:
                            v_el = elem.find(f"{ns_main}v")
                            raw_v = v_el.text if (v_el is not None and v_el.text is not None) else ""
                            if cell_type == "s" and raw_v.isdigit():
                                s_idx = int(raw_v)
                                val_text = shared_strings[s_idx] if s_idx < len(shared_strings) else ""
                            else:
                                val_text = raw_v
                        m = _CELL_REF_RE.match(ref)
                        col_idx = _col_letters_to_index(m.group(1)) if m else len(current_row)
                        if col_idx >= len(current_row):
                            current_row.extend([""] * (col_idx + 1 - len(current_row)))
                        current_row[col_idx] = val_text
                    elif elem.tag == f"{ns_main}row":
                        rows.append(current_row)
                        current_row = []
                        elem.clear()
            sheets[title] = rows
    return sheets


def _infer_nominal_voltage(
    wiring: str | None,
    intervals: list[DemandInterval],
    override: str | None = None,
) -> str | None:
    if override:
        return override
    ln_vals = [v for r in intervals for v in (r.v1_ln, r.v2_ln, r.v3_ln) if v is not None and v > 20]
    ll_vals = [v for r in intervals for v in (r.v12_ll, r.v23_ll, r.v31_ll) if v is not None and v > 20]
    w_up = (wiring or "").upper()
    is_3p = "3P" in w_up or "3-PHASE" in w_up or len([1 for r in intervals[:5] if r.i3_a is not None]) > 0
    has_3_ln = any(
        (x.v1_ln is not None and x.v2_ln is not None and x.v3_ln is not None)
        for x in intervals[:5]
    )
    is_4w = "4W" in w_up or "4-WIRE" in w_up or "WYE" in w_up or w_up.endswith("Y") or has_3_ln

    if ln_vals:
        med_ln = median(ln_vals)
        if is_3p and (is_4w or ll_vals):
            if 250 <= med_ln <= 305:
                return "480Y/277V"
            if 105 <= med_ln <= 135:
                if ll_vals and 230 <= median(ll_vals) <= 255:
                    return "240/120V"
                return "208Y/120V"
            if 320 <= med_ln <= 370:
                return "600Y/347V"
        elif not is_3p:
            if 105 <= med_ln <= 135:
                return "240/120V" if ("3W" in w_up or "3-WIRE" in w_up) else "120V"
            if 250 <= med_ln <= 305:
                return "277V"
            if 220 <= med_ln <= 255:
                return "240V"
    if ll_vals:
        med_ll = median(ll_vals)
        if 440 <= med_ll <= 515:
            return "480Y/277V" if is_4w else "480V"
        if 195 <= med_ll <= 222:
            return "208Y/120V" if is_4w else "208V"
        if 225 <= med_ll <= 256:
            return "240V"
    return None


def _normalize_wiring_label(raw: str | None) -> str | None:
    if not raw:
        return None
    s = raw.strip()
    u = s.upper().replace(" ", "")
    mapping = {
        "3P4W": "3-Phase, 4-Wire Wye",
        "3-PHASE4-WIREY": "3-Phase, 4-Wire Wye",
        "3P3W": "3-Phase, 3-Wire",
        "3P3W2M": "3-Phase, 3-Wire (2-Wattmeter)",
        "3P3W3M": "3-Phase, 3-Wire (3-Wattmeter)",
        "3-PHASE3-WIRED": "3-Phase, 3-Wire Delta",
        "1P3W": "1-Phase, 3-Wire (Split-Phase)",
        "1P2W": "1-Phase, 2-Wire",
    }
    return mapping.get(u, s)


def _derive_point_id(raw_name: str | None, fallback: str = "MAIN-01") -> str:
    if not raw_name:
        return fallback
    m = re.search(r"\b(panel|msb|swbd|switchboard|feeder|mdp|subpanel)\s+([A-Za-z0-9_-]+)", raw_name, re.I)
    if m:
        return f"{m.group(1).upper()}-{m.group(2).upper()}"
    slug = re.sub(r"[^A-Za-z0-9]+", "-", raw_name).strip("-").upper()
    return slug[:24] if slug else fallback


def _rollup_to_15min(
    raw_intervals: list[DemandInterval],
    native_seconds: int,
) -> tuple[list[DemandInterval], int]:
    """Aggregate sub-15-minute intervals into aligned, complete 15-minute blocks."""
    if not raw_intervals:
        return [], 0
    raw_sorted = sorted(raw_intervals, key=lambda r: r.start)
    if native_seconds >= 900:
        return raw_sorted, 0

    buckets: dict[datetime, list[DemandInterval]] = {}
    for item in raw_sorted:
        b_min = (item.start.minute // 15) * 15
        b_start = item.start.replace(minute=b_min, second=0, microsecond=0)
        buckets.setdefault(b_start, []).append(item)

    exact_needed = (900 // native_seconds) if (900 % native_seconds == 0) else None
    rolled: list[DemandInterval] = []
    skipped_partial = 0

    def avg_opt(vals: list[float | None]) -> float | None:
        clean = [v for v in vals if v is not None]
        return sum(clean) / len(clean) if clean else None

    def max_opt(vals: list[float | None]) -> float | None:
        clean = [v for v in vals if v is not None]
        return max(clean) if clean else None

    for b_start in sorted(buckets):
        by_start = {r.start: r for r in buckets[b_start]}
        grp = [by_start[k] for k in sorted(by_start)]
        if exact_needed is not None:
            if len(grp) < exact_needed:
                skipped_partial += 1
                continue
        else:
            covered = len(grp) * native_seconds
            if covered < int(0.85 * 900):
                skipped_partial += 1
                continue

        kw = sum(r.demand_kw for r in grp) / len(grp)
        kva = avg_opt([r.apparent_kva for r in grp])
        kvar = avg_opt([r.reactive_kvar for r in grp])
        pf = avg_opt([r.power_factor for r in grp])
        if pf is None and kva and kva > 0:
            pf = min(1.0, abs(kw) / kva)
        kwh = sum(r.total_energy_kwh for r in grp)

        rolled.append(
            DemandInterval(
                start=b_start,
                end=b_start + timedelta(minutes=15),
                interval_minutes=15,
                demand_kw=kw,
                apparent_kva=kva,
                reactive_kvar=kvar,
                power_factor=pf,
                i1_a=avg_opt([r.i1_a for r in grp]),
                i2_a=avg_opt([r.i2_a for r in grp]),
                i3_a=avg_opt([r.i3_a for r in grp]),
                in_a=avg_opt([r.in_a for r in grp]),
                i_max_inst_a=max_opt([r.i_max_inst_a for r in grp]),
                v1_ln=avg_opt([r.v1_ln for r in grp]),
                v2_ln=avg_opt([r.v2_ln for r in grp]),
                v3_ln=avg_opt([r.v3_ln for r in grp]),
                v12_ll=avg_opt([r.v12_ll for r in grp]),
                v23_ll=avg_opt([r.v23_ll for r in grp]),
                v31_ll=avg_opt([r.v31_ll for r in grp]),
                energy_kwh=kwh,
                data_type=grp[0].data_type,
            )
        )

    return rolled, skipped_partial


def _parse_pel103_summary_rows(
    summary_rows: list[list[object]],
    config: dict[str, str],
    events: list[str],
    source_path: Path,
    point_id: str | None = None,
    nominal_voltage: str | None = None,
    rollup_15min: bool = True,
) -> LoadStudyDataset:
    header_idx: int | None = None
    for idx, row in enumerate(summary_rows[:15]):
        c0 = str(row[0] if len(row) > 0 and row[0] is not None else "").strip().lower()
        c1 = str(row[1] if len(row) > 1 and row[1] is not None else "").strip().lower()
        if c0 == "date" and c1 == "time":
            header_idx = idx
            break
    if header_idx is None:
        raise ValueError(f"Could not find AEMC PEL 'Date, Time' header row in {source_path.name}.")

    raw_headers = [str(c or "").strip() for c in summary_rows[header_idx]]
    period_sec = _parse_period_seconds(config.get("Aggregation period"))
    base_headers: dict[str, int] = {}
    for col_i, h in enumerate(raw_headers):
        if not h:
            continue
        if period_sec is None:
            m = _PERIOD_RE.search(h)
            if m:
                period_sec = _parse_period_seconds(m.group(0))
        stripped = _PERIOD_RE.sub("", h).strip()
        base_headers[stripped] = col_i
        base_headers[stripped.upper()] = col_i

    data_start_idx = header_idx + 1
    units_row: list[str] = []
    if data_start_idx < len(summary_rows):
        cand = summary_rows[data_start_idx]
        c0 = str(cand[0] if len(cand) > 0 and cand[0] is not None else "").strip()
        c1 = str(cand[1] if len(cand) > 1 and cand[1] is not None else "").strip()
        non_empty_units = {str(x or "").strip() for x in cand[2:25] if str(x or "").strip()}
        if not c0 and not c1 and (non_empty_units & {"V", "A", "W", "kW", "VA", "kVA", "Hz", "var"}):
            units_row = [str(x or "").strip() for x in cand]
            data_start_idx += 1

    def find_col(*candidates: str) -> int | None:
        for cand_name in candidates:
            if cand_name in base_headers:
                return base_headers[cand_name]
            if cand_name.upper() in base_headers:
                return base_headers[cand_name.upper()]
        return None

    def unit_scale(col_idx: int | None, header_default_is_watts: bool = True) -> float:
        if col_idx is None:
            return 1.0
        u = units_row[col_idx].lower() if col_idx < len(units_row) else ""
        h = raw_headers[col_idx].lower() if col_idx < len(raw_headers) else ""
        if u in {"kw", "kva", "kvar"} or "(kw" in h or "(kva" in h or "(kvar" in h:
            return 1.0
        if u in {"mw", "mva", "mvar"}:
            return 1000.0
        if u in {"w", "va", "var"} or "(w" in h or "(va" in h or "(var" in h:
            return 0.001
        return 0.001 if header_default_is_watts else 1.0

    col_pt_load = find_col("PT+ (W Load)", "PT+ (kW Load)")
    col_pt = find_col("PT (W)", "PT (kW)", "PT", "P (W)", "P (kW)")
    col_p1 = find_col("P1+ (W Load)", "P1 (W)", "P1 (kW)", "P1")
    col_p2 = find_col("P2+ (W Load)", "P2 (W)", "P2 (kW)", "P2")
    col_p3 = find_col("P3+ (W Load)", "P3 (W)", "P3 (kW)", "P3")

    col_st = find_col("ST+ (VA Load)", "ST (VA)", "ST (kVA)", "ST", "S1 (VA)")
    col_qt = find_col("QT+ (var Load)", "QT (var)", "QT (kvar)", "QT")
    col_pf = find_col("PFT+ (Load)", "PFT", "PF+ (Load)", "PF", "PF1+ (Load)")

    col_i1 = find_col("I1")
    col_i2 = find_col("I2")
    col_i3 = find_col("I3")
    col_in = find_col("IN", "In")

    col_v1n = find_col("V1-N", "V1")
    col_v2n = find_col("V2-N", "V2")
    col_v3n = find_col("V3-N", "V3")
    col_v12 = find_col("V1-2", "U1-2", "V12")
    col_v23 = find_col("V2-3", "U2-3", "V23")
    col_v31 = find_col("V3-1", "U3-1", "V31")

    scale_pt_load = unit_scale(col_pt_load)
    scale_pt = unit_scale(col_pt)
    scale_p1 = unit_scale(col_p1)
    scale_st = unit_scale(col_st)
    scale_qt = unit_scale(col_qt)

    parsed_rows: list[tuple[datetime, dict[str, float | None]]] = []
    for row in summary_rows[data_start_idx:]:
        if len(row) < 3:
            continue
        ts = _parse_date_time_pair(row[0], row[1])
        if ts is None:
            continue

        def cell(idx: int | None) -> float | None:
            if idx is None or idx >= len(row):
                return None
            return _parse_number(row[idx])

        kw: float | None = None
        if col_pt_load is not None:
            v = cell(col_pt_load)
            if v is not None:
                kw = v * scale_pt_load
        if kw is None and col_pt is not None:
            v = cell(col_pt)
            if v is not None:
                kw = v * scale_pt
        if kw is None:
            p_parts = [
                (cell(c) * scale_p1)
                for c in (col_p1, col_p2, col_p3)
                if c is not None and cell(c) is not None
            ]
            if p_parts:
                kw = sum(p_parts)
        if kw is None:
            continue

        st_v = cell(col_st)
        kva = st_v * scale_st if st_v is not None else None
        qt_v = cell(col_qt)
        kvar = qt_v * scale_qt if qt_v is not None else None
        pf = cell(col_pf)
        if pf is None and kva and kva > 0:
            pf = min(1.0, abs(kw) / kva)

        parsed_rows.append(
            (
                ts,
                {
                    "kw": kw,
                    "kva": kva,
                    "kvar": kvar,
                    "pf": pf,
                    "i1": cell(col_i1),
                    "i2": cell(col_i2),
                    "i3": cell(col_i3),
                    "in": cell(col_in),
                    "v1n": cell(col_v1n),
                    "v2n": cell(col_v2n),
                    "v3n": cell(col_v3n),
                    "v12": cell(col_v12),
                    "v23": cell(col_v23),
                    "v31": cell(col_v31),
                },
            )
        )
    if not parsed_rows:
        raise ValueError(f"No valid timestamped power readings found in {source_path.name}.")

    parsed_rows.sort(key=lambda item: item[0])
    if period_sec is None:
        if len(parsed_rows) >= 2:
            deltas = [
                int(round((parsed_rows[i + 1][0] - parsed_rows[i][0]).total_seconds()))
                for i in range(min(50, len(parsed_rows) - 1))
                if (parsed_rows[i + 1][0] - parsed_rows[i][0]).total_seconds() > 0
            ]
            period_sec = int(median(deltas)) if deltas else 900
        else:
            period_sec = 900

    native_min = max(1, int(round(period_sec / 60)))
    raw_intervals: list[DemandInterval] = []
    for end_ts, vals in parsed_rows:
        start_ts = end_ts - timedelta(seconds=period_sec)
        raw_intervals.append(
            DemandInterval(
                start=start_ts,
                end=end_ts,
                interval_minutes=native_min,
                demand_kw=float(vals["kw"] or 0.0),
                apparent_kva=vals["kva"],
                reactive_kvar=vals["kvar"],
                power_factor=vals["pf"],
                i1_a=vals["i1"],
                i2_a=vals["i2"],
                i3_a=vals["i3"],
                in_a=vals["in"],
                v1_ln=vals["v1n"],
                v2_ln=vals["v2n"],
                v3_ln=vals["v3n"],
                v12_ll=vals["v12"],
                v23_ll=vals["v23"],
                v31_ll=vals["v31"],
            )
        )

    native_peak_row = max(raw_intervals, key=lambda r: r.demand_kw)
    native_peak_kw = native_peak_row.demand_kw if period_sec < 900 else None
    native_peak_ts = native_peak_row.end if period_sec < 900 else None

    if rollup_15min and period_sec < 900:
        final_intervals, skipped = _rollup_to_15min(raw_intervals, period_sec)
        final_min = 15
    else:
        final_intervals, skipped = raw_intervals, 0
        final_min = native_min

    raw_model = config.get("PEL model", "PEL 103").strip()
    if raw_model.upper().startswith("PEL") and " " not in raw_model:
        raw_model = "PEL " + raw_model[3:]
    make_model = f"AEMC {raw_model}" if not raw_model.upper().startswith("AEMC") else raw_model

    serial = config.get("PEL serial number", "").strip() or None
    if serial and "- -" in serial:
        serial = None
    session_name = config.get("Session name", "").strip() or source_path.stem
    wiring = _normalize_wiring_label(config.get("Electrical hook-up"))
    freq = config.get("Nominal frequency", "").strip() or None

    sensor = config.get("Current sensor I1", "").strip()
    s_range = config.get("Line flexible sensor range", "").strip()
    sensor_details = None
    if sensor and "- -" not in sensor:
        sensor_details = f"{sensor} ({s_range})" if (s_range and "- -" not in s_range) else sensor

    resolved_point = point_id or _derive_point_id(session_name, "PEL-MAIN-01")
    resolved_voltage = _infer_nominal_voltage(wiring, final_intervals, nominal_voltage)

    return LoadStudyDataset(
        recorder_type="aemc_pel103",
        recorder_make_model=make_model,
        serial_number=serial,
        session_name=session_name,
        point_id=resolved_point,
        wiring=wiring,
        nominal_voltage=resolved_voltage,
        frequency_hz=freq,
        sensor_details=sensor_details,
        native_interval_seconds=period_sec,
        interval_minutes=final_min,
        intervals=final_intervals,
        native_peak_kw=native_peak_kw,
        native_peak_timestamp=native_peak_ts,
        partial_intervals_skipped=skipped,
        events=events,
        is_simulated=False,
        source_filename=source_path.name,
    )


def parse_pel103_xlsx(
    path: Path,
    point_id: str | None = None,
    nominal_voltage: str | None = None,
    rollup_15min: bool = True,
) -> LoadStudyDataset:
    sheets = _read_xlsx_sheets(path)
    config: dict[str, str] = {}
    if "Configuration" in sheets:
        for row in sheets["Configuration"]:
            non_empty = [c.strip() for c in row if c and c.strip()]
            if len(non_empty) >= 2:
                config[non_empty[0]] = non_empty[1]

    events: list[str] = []
    if "Event Log" in sheets:
        for row in sheets["Event Log"]:
            if len(row) >= 3 and row[0].strip().lower() not in {"", "event log", "date"}:
                ev_text = f"{row[0].strip()} {row[1].strip()}: {row[2].strip()}"
                events.append(ev_text)

    summary_sheet_name = None
    for candidate in ("Summary", "Trend", "Data"):
        if candidate in sheets:
            summary_sheet_name = candidate
            break
    if summary_sheet_name is None:
        for s_name, s_rows in sheets.items():
            for r in s_rows[:10]:
                if len(r) >= 2 and r[0].strip().lower() == "date" and r[1].strip().lower() == "time":
                    if s_name != "Event Log":
                        summary_sheet_name = s_name
                        break
            if summary_sheet_name:
                break
    if summary_sheet_name is None:
        raise ValueError(f"Workbook {path.name} does not contain an AEMC PEL Summary sheet.")

    return _parse_pel103_summary_rows(
        sheets[summary_sheet_name],
        config=config,
        events=events,
        source_path=path,
        point_id=point_id,
        nominal_voltage=nominal_voltage,
        rollup_15min=rollup_15min,
    )


def parse_pel103_delimited(
    text: str,
    source_path: Path,
    point_id: str | None = None,
    nominal_voltage: str | None = None,
    rollup_15min: bool = True,
) -> LoadStudyDataset:
    sample_lines = "\n".join(text.splitlines()[:15])
    delimiter = "\t" if sample_lines.count("\t") > sample_lines.count(",") else ","
    if sample_lines.count(";") > max(sample_lines.count(","), sample_lines.count("\t")):
        delimiter = ";"
    rows = list(csv.reader(StringIO(text), delimiter=delimiter))
    return _parse_pel103_summary_rows(
        rows,
        config={},
        events=[],
        source_path=source_path,
        point_id=point_id,
        nominal_voltage=nominal_voltage,
        rollup_15min=rollup_15min,
    )


def _parse_etime_seconds(etime_str: str) -> int | None:
    s = etime_str.strip()
    m = re.fullmatch(r"(\d+):(\d{2}):(\d{2})", s)
    if not m:
        return None
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3))


def parse_hioki_3169_csv(
    text: str,
    source_path: Path,
    point_id: str | None = None,
    nominal_voltage: str | None = None,
    circuit: str = "auto",
    rollup_15min: bool = True,
) -> LoadStudyDataset:
    rows = list(csv.reader(StringIO(text)))
    preamble: dict[str, str] = {}
    events: list[str] = []
    header_idx: int | None = None

    for idx, row in enumerate(rows):
        if not row or all(not c.strip() for c in row):
            continue
        c0 = row[0].strip()
        c0_up = c0.upper()
        if c0_up in {"DATE", "DATE/TIME", "DATETIME", "TIMESTAMP"} and len(row) >= 5:
            header_idx = idx
            break
        if len(row) == 3 and row[2].strip().upper() in {"START", "STOP", "POWER OFF", "POWER ON"}:
            events.append(f"{row[0].strip()} {row[1].strip()}: {row[2].strip()}")
            continue
        if len(row) >= 2:
            preamble[c0.strip('"').upper()] = ",".join(x.strip() for x in row[1:] if x.strip())

    if header_idx is None:
        raise ValueError(f"Could not find Hioki 3169-20 column header row in {source_path.name}.")

    headers = [c.strip() for c in rows[header_idx]]
    col_map = {h: i for i, h in enumerate(headers)}
    col_upper = {h.upper(): i for i, h in enumerate(headers)}

    def col_idx(*names: str) -> int | None:
        for n in names:
            if n in col_map:
                return col_map[n]
            if n.upper() in col_upper:
                return col_upper[n.upper()]
        return None

    circuits_found = sorted(
        {
            int(m.group(1))
            for h in headers
            for m in [re.search(r"_(?:DEM|AVE|INST)\[[^\]]+\]_([1-4])$", h, re.I)]
            if m
        }
    )
    if not circuits_found:
        circuits_found = [1]

    sum_circuits = str(circuit).lower() == "sum"
    if sum_circuits:
        selected_circuits = circuits_found
    elif str(circuit).lower() == "auto":
        pref_ckt = preamble.get("CIRCUIT", "").split(",")[0].strip()
        selected_circuits = [int(pref_ckt)] if (pref_ckt.isdigit() and int(pref_ckt) in circuits_found) else [circuits_found[0]]
    else:
        c_num = int(circuit)
        if c_num not in circuits_found:
            raise ValueError(f"Requested circuit {c_num} not found in {source_path.name} (available: {circuits_found}).")
        selected_circuits = [c_num]

    def find_circuit_col(prefixes: list[str], units: list[str], ckt: int) -> tuple[int | None, float]:
        for pfx in prefixes:
            for u in units:
                scale = 0.001 if u.lower() in {"w", "va", "var", "wh", "varh"} else 1.0
                for cand in (f"{pfx}[{u}]_{ckt}", f"{pfx}[{u}]"):
                    idx = col_idx(cand)
                    if idx is not None:
                        return idx, scale
        return None, 1.0

    ckt_cols = []
    for ckt in selected_circuits:
        p_col, p_scale = find_circuit_col(["P_DEM", "P_AVE", "P_INST", "P"], ["W", "kW"], ckt)
        q_col, q_scale = find_circuit_col(["Q_DEM", "Q_AVE", "Q_INST", "Q"], ["var", "kvar"], ckt)
        s_col, s_scale = find_circuit_col(["S_DEM", "S_AVE", "S_INST", "S"], ["VA", "kVA"], ckt)
        wp_col, wp_scale = find_circuit_col(["WP+_INTVL", "WP_INTVL"], ["Wh", "kWh"], ckt)
        pf_col = col_idx(f"PF_DEM_{ckt}", f"PF_AVE_{ckt}", f"PF_INST_{ckt}", "PF_DEM", "PF_AVE")
        i1_col, _ = find_circuit_col(["I1_AVE", "I1_DEM", "I1_INST", "I1"], ["A"], ckt)
        i2_col, _ = find_circuit_col(["I2_AVE", "I2_DEM", "I2_INST", "I2"], ["A"], ckt)
        i3_col, _ = find_circuit_col(["I3_AVE", "I3_DEM", "I3_INST", "I3"], ["A"], ckt)
        in_col, _ = find_circuit_col(["I4_AVE", "In_AVE", "IN_AVE", "I4_INST"], ["A"], ckt)
        i1_max, _ = find_circuit_col(["I1_MAX"], ["A"], ckt)
        i2_max, _ = find_circuit_col(["I2_MAX"], ["A"], ckt)
        i3_max, _ = find_circuit_col(["I3_MAX"], ["A"], ckt)
        ckt_cols.append(
            {
                "p": (p_col, p_scale),
                "q": (q_col, q_scale),
                "s": (s_col, s_scale),
                "wp": (wp_col, wp_scale),
                "pf": pf_col,
                "i1": i1_col,
                "i2": i2_col,
                "i3": i3_col,
                "in": in_col,
                "imax": (i1_max, i2_max, i3_max),
            }
        )
    if all(cc["p"][0] is None for cc in ckt_cols):
        raise ValueError(f"Hioki file {source_path.name} has no active power (P_DEM/P_AVE/P_INST) column.")

    u1_col = col_idx("U1_AVE[V]", "U1_INST[V]", "U1[V]", "V1_AVE[V]")
    u2_col = col_idx("U2_AVE[V]", "U2_INST[V]", "U2[V]", "V2_AVE[V]")
    u3_col = col_idx("U3_AVE[V]", "U3_INST[V]", "U3[V]", "V3_AVE[V]")
    date_col = col_idx("DATE", "DATE/TIME", "DATETIME", "TIMESTAMP") or 0
    time_col = col_idx("TIME")
    etime_col = col_idx("ETIME")

    raw_wiring = preamble.get("WIRING", "").strip() or None
    wiring = _normalize_wiring_label(raw_wiring)
    is_3w_delta = bool(raw_wiring and raw_wiring.upper().startswith("3P3W"))
    period_sec = _parse_period_seconds(preamble.get("INTERVAL"))

    staged: list[tuple[datetime, int | None, dict[str, float | None]]] = []
    for row in rows[header_idx + 1 :]:
        if not row or all(not c.strip() for c in row):
            continue
        if len(row) <= 4:
            if len(row) >= 3 and row[2].strip():
                events.append(f"{row[0].strip()} {row[1].strip()}: {row[2].strip()}")
            continue

        if time_col is not None and time_col != date_col:
            ts = _parse_date_time_pair(row[date_col], row[time_col])
        else:
            ts = _parse_single_timestamp(row[date_col])
        if ts is None:
            continue

        etime_sec = _parse_etime_seconds(row[etime_col]) if (etime_col is not None and etime_col < len(row)) else None
        if etime_sec == 0:
            continue

        def rcell(idx: int | None) -> float | None:
            if idx is None or idx >= len(row):
                return None
            return _parse_number(row[idx])

        p_vals: list[float] = []
        q_vals: list[float] = []
        s_vals: list[float] = []
        wp_vals: list[float] = []
        for cc in ckt_cols:
            pv = rcell(cc["p"][0])
            if pv is not None:
                p_vals.append(pv * cc["p"][1])
            qv = rcell(cc["q"][0])
            if qv is not None:
                q_vals.append(qv * cc["q"][1])
            sv = rcell(cc["s"][0])
            if sv is not None:
                s_vals.append(sv * cc["s"][1])
            wpv = rcell(cc["wp"][0])
            if wpv is not None:
                wp_vals.append(wpv * cc["wp"][1])

        if not p_vals:
            continue

        kw = sum(p_vals)
        kvar = sum(q_vals) if q_vals else None
        kva = sum(s_vals) if s_vals else (math.hypot(kw, kvar) if kvar is not None else None)
        kwh = sum(wp_vals) if wp_vals else None

        cc0 = ckt_cols[0]
        pf = rcell(cc0["pf"]) if len(ckt_cols) == 1 else None
        if pf is None and kva and kva > 0:
            pf = min(1.0, abs(kw) / kva)
        elif pf is not None:
            pf = abs(pf)

        i1 = rcell(cc0["i1"]) if len(ckt_cols) == 1 else None
        i2 = rcell(cc0["i2"]) if len(ckt_cols) == 1 else None
        i3 = rcell(cc0["i3"]) if len(ckt_cols) == 1 else None
        in_a = rcell(cc0["in"]) if len(ckt_cols) == 1 else None
        imax_candidates = [rcell(ix) for ix in cc0["imax"] if rcell(ix) is not None]
        imax = max(imax_candidates) if (len(ckt_cols) == 1 and imax_candidates) else None

        u1, u2, u3 = rcell(u1_col), rcell(u2_col), rcell(u3_col)
        staged.append(
            (
                ts,
                etime_sec,
                {
                    "kw": kw,
                    "kva": kva,
                    "kvar": kvar,
                    "kwh": kwh,
                    "pf": pf,
                    "i1": i1,
                    "i2": i2,
                    "i3": i3,
                    "in": in_a,
                    "imax": imax,
                    "u1": u1,
                    "u2": u2,
                    "u3": u3,
                },
            )
        )

    if not staged:
        raise ValueError(f"No valid demand intervals found in Hioki file {source_path.name}.")

    staged.sort(key=lambda item: item[0])
    if period_sec is None:
        if len(staged) >= 2:
            deltas = [
                int(round((staged[i + 1][0] - staged[i][0]).total_seconds()))
                for i in range(min(50, len(staged) - 1))
                if (staged[i + 1][0] - staged[i][0]).total_seconds() > 0
            ]
            period_sec = int(median(deltas)) if deltas else 900
        else:
            period_sec = 900

    skipped_partial = 0
    if len(staged) >= 2:
        last_delta = (staged[-1][0] - staged[-2][0]).total_seconds()
        if 0 < last_delta < 0.9 * period_sec:
            staged.pop()
            skipped_partial += 1

    native_min = max(1, int(round(period_sec / 60)))
    raw_intervals: list[DemandInterval] = []
    for end_ts, _etime, vals in staged:
        start_ts = end_ts - timedelta(seconds=period_sec)
        u1, u2, u3 = vals["u1"], vals["u2"], vals["u3"]
        raw_intervals.append(
            DemandInterval(
                start=start_ts,
                end=end_ts,
                interval_minutes=native_min,
                demand_kw=float(vals["kw"] or 0.0),
                apparent_kva=vals["kva"],
                reactive_kvar=vals["kvar"],
                power_factor=vals["pf"],
                i1_a=vals["i1"],
                i2_a=vals["i2"],
                i3_a=vals["i3"],
                in_a=vals["in"],
                i_max_inst_a=vals["imax"],
                v1_ln=None if is_3w_delta else u1,
                v2_ln=None if is_3w_delta else u2,
                v3_ln=None if is_3w_delta else u3,
                v12_ll=u1 if is_3w_delta else None,
                v23_ll=u2 if is_3w_delta else None,
                v31_ll=u3 if is_3w_delta else None,
                energy_kwh=vals["kwh"],
            )
        )

    native_peak_row = max(raw_intervals, key=lambda r: r.demand_kw)
    native_peak_kw = native_peak_row.demand_kw if period_sec < 900 else None
    native_peak_ts = native_peak_row.end if period_sec < 900 else None

    if rollup_15min and period_sec < 900:
        final_intervals, roll_skipped = _rollup_to_15min(raw_intervals, period_sec)
        skipped_partial += roll_skipped
        final_min = 15
    else:
        final_intervals = raw_intervals
        final_min = native_min

    serial = preamble.get("SERIAL", "").strip() or None
    i_range = preamble.get("I RANGE", "").split(",")[0].strip()
    u_range = preamble.get("U RANGE", "").strip()
    ct_ratio = preamble.get("CT", "").split(",")[0].strip()
    vt_ratio = preamble.get("VT(PT)", "").strip()
    sensor_parts = []
    if i_range:
        sensor_parts.append(f"Clamp CT {i_range}")
    if u_range:
        sensor_parts.append(f"U Range {u_range}")
    if ct_ratio:
        sensor_parts.append(f"CT {ct_ratio}")
    if vt_ratio:
        sensor_parts.append(f"VT {vt_ratio}")
    sensor_details = ", ".join(sensor_parts) if sensor_parts else None

    ckt_tag = "SUM" if sum_circuits else f"CKT{selected_circuits[0]}"
    resolved_point = point_id or _derive_point_id(source_path.stem, f"HIOKI-{ckt_tag}")
    resolved_voltage = _infer_nominal_voltage(wiring, final_intervals, nominal_voltage)

    return LoadStudyDataset(
        recorder_type="hioki_3169_20",
        recorder_make_model="Hioki 3169-20",
        serial_number=serial,
        session_name=source_path.stem,
        point_id=resolved_point,
        wiring=wiring,
        nominal_voltage=resolved_voltage,
        frequency_hz=preamble.get("FREQUENCY") or None,
        sensor_details=sensor_details,
        native_interval_seconds=period_sec,
        interval_minutes=final_min,
        intervals=final_intervals,
        native_peak_kw=native_peak_kw,
        native_peak_timestamp=native_peak_ts,
        partial_intervals_skipped=skipped_partial,
        events=events,
        is_simulated=False,
        source_filename=source_path.name,
    )


def parse_normalized_csv(
    text: str,
    source_path: Path,
    point_id: str | None = None,
    nominal_voltage: str | None = None,
) -> LoadStudyDataset:
    reader = csv.DictReader(StringIO(text))
    intervals: list[DemandInterval] = []
    detected_point = point_id
    is_sim = False

    for row in reader:
        ts_raw = (row.get("interval_start_local") or "").strip()
        ts = _parse_single_timestamp(ts_raw)
        kw = _parse_number(row.get("demand_kw"))
        if ts is None or kw is None:
            continue
        dur = int(_parse_number(row.get("interval_minutes")) or 15)
        dtype = (row.get("data_type") or "MEASURED").strip().upper()
        if dtype == "SIMULATED":
            is_sim = True
        if not detected_point and row.get("point_id"):
            detected_point = row["point_id"].strip()

        intervals.append(
            DemandInterval(
                start=ts,
                end=ts + timedelta(minutes=dur),
                interval_minutes=dur,
                demand_kw=kw,
                apparent_kva=_parse_number(row.get("apparent_kva")),
                reactive_kvar=_parse_number(row.get("reactive_kvar")),
                power_factor=_parse_number(row.get("power_factor")),
                i1_a=_parse_number(row.get("i1_a")),
                i2_a=_parse_number(row.get("i2_a")),
                i3_a=_parse_number(row.get("i3_a")),
                in_a=_parse_number(row.get("in_a")),
                v1_ln=_parse_number(row.get("v1_ln")),
                v2_ln=_parse_number(row.get("v2_ln")),
                v3_ln=_parse_number(row.get("v3_ln")),
                v12_ll=_parse_number(row.get("v12_ll")),
                v23_ll=_parse_number(row.get("v23_ll")),
                v31_ll=_parse_number(row.get("v31_ll")),
                data_type=dtype,
            )
        )

    intervals.sort(key=lambda r: r.start)
    dur_min = intervals[0].interval_minutes if intervals else 15
    return LoadStudyDataset(
        recorder_type="simulated" if is_sim else "normalized_csv",
        recorder_make_model="Simulated 15-Min Logger" if is_sim else "15-Min Power Logger",
        point_id=detected_point or "MAIN-01",
        nominal_voltage=nominal_voltage,
        native_interval_seconds=dur_min * 60,
        interval_minutes=dur_min,
        intervals=intervals,
        is_simulated=is_sim,
        source_filename=source_path.name,
    )


def write_normalized_csv(dataset: LoadStudyDataset, output_path: Path, minimal_public_schema: bool = False) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    include_elec = (not minimal_public_schema) and (
        dataset.has_phase_currents
        or dataset.peak_kva is not None
        or dataset.voltage_summary is not None
    )

    headers = ["interval_start_local", "point_id", "interval_minutes", "demand_kw", "data_type"]
    if include_elec:
        headers.extend(
            [
                "interval_end_local",
                "apparent_kva",
                "power_factor",
                "i1_a",
                "i2_a",
                "i3_a",
                "in_a",
                "v_ln_avg",
                "v_ll_avg",
            ]
        )

    def fmt_opt(val: float | None, decimals: int = 2) -> str:
        return "" if val is None else f"{val:.{decimals}f}"

    with output_path.open("w", newline="", encoding="ascii") as dest:
        writer = csv.writer(dest, lineterminator="\n")
        writer.writerow(headers)
        kw_decimals = 1 if minimal_public_schema else 2
        for item in dataset.intervals:
            stamp = item.start.isoformat(timespec="minutes" if minimal_public_schema else "seconds")
            row = [
                stamp,
                dataset.point_id,
                item.interval_minutes,
                f"{item.demand_kw:.{kw_decimals}f}",
                item.data_type,
            ]
            if include_elec:
                row.extend(
                    [
                        item.end.isoformat(timespec="seconds"),
                        fmt_opt(item.apparent_kva, 2),
                        fmt_opt(item.power_factor, 3),
                        fmt_opt(item.i1_a, 2),
                        fmt_opt(item.i2_a, 2),
                        fmt_opt(item.i3_a, 2),
                        fmt_opt(item.in_a, 2),
                        fmt_opt(item.avg_v_ln, 1),
                        fmt_opt(item.avg_v_ll, 1),
                    ]
                )
            writer.writerow(row)


def _decode_text_bytes(raw: bytes) -> str:
    for enc in ("utf-8-sig", "utf-16", "cp1252", "latin-1"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


def load_recorder_file(
    path: str | Path,
    *,
    recorder: str = "auto",
    point_id: str | None = None,
    nominal_voltage: str | None = None,
    circuit: str = "auto",
    rollup_15min: bool = True,
) -> LoadStudyDataset:
    file_path = Path(path)
    if not file_path.is_file():
        raise FileNotFoundError(f"Input recorder file not found: {file_path}")

    rec = recorder.strip().lower()
    suffix = file_path.suffix.lower()

    if suffix == ".xlsx" or zipfile.is_zipfile(file_path):
        if rec not in {"auto", "pel", "pel103", "aemc"}:
            raise ValueError(f"Workbook {file_path.name} is an Excel .xlsx file; expected AEMC PEL 103 format.")
        return parse_pel103_xlsx(
            file_path,
            point_id=point_id,
            nominal_voltage=nominal_voltage,
            rollup_15min=rollup_15min,
        )

    text = _decode_text_bytes(file_path.read_bytes())
    head_upper = "\n".join(text.splitlines()[:30]).upper()

    if rec in {"hioki", "3169", "3169-20"}:
        return parse_hioki_3169_csv(
            text,
            file_path,
            point_id=point_id,
            nominal_voltage=nominal_voltage,
            circuit=circuit,
            rollup_15min=rollup_15min,
        )
    if rec in {"pel", "pel103", "aemc"}:
        return parse_pel103_delimited(
            text,
            file_path,
            point_id=point_id,
            nominal_voltage=nominal_voltage,
            rollup_15min=rollup_15min,
        )
    if rec == "normalized":
        return parse_normalized_csv(text, file_path, point_id=point_id, nominal_voltage=nominal_voltage)

    if (
        "HIOKI 3169" in head_upper
        or "P_DEM[" in head_upper
        or "P_AVE[" in head_upper
        or "I1_AVE[" in head_upper
        or "ETIME,STATUS" in head_upper
    ):
        return parse_hioki_3169_csv(
            text,
            file_path,
            point_id=point_id,
            nominal_voltage=nominal_voltage,
            circuit=circuit,
            rollup_15min=rollup_15min,
        )

    if "INTERVAL_START_LOCAL" in head_upper and "DEMAND_KW" in head_upper:
        return parse_normalized_csv(text, file_path, point_id=point_id, nominal_voltage=nominal_voltage)

    if ("DATE" in head_upper and "TIME" in head_upper) and (
        "V1-N" in head_upper
        or "PT (" in head_upper
        or "PT+ (" in head_upper
        or "P1 (" in head_upper
        or "I1 (" in head_upper
    ):
        return parse_pel103_delimited(
            text,
            file_path,
            point_id=point_id,
            nominal_voltage=nominal_voltage,
            rollup_15min=rollup_15min,
        )

    raise ValueError(
        f"Unrecognized recorder export format in {file_path.name}. "
        "Supported inputs: AEMC PEL 103 (.xlsx/.csv/.tsv), Hioki 3169-20 (.csv), "
        "or Shaffer normalized 15-minute CSV."
    )
