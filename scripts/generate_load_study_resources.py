"""Generate Shaffer Construction load study PDFs, normalized 15-min CSVs, and public resources.

Modes:
1. Public website resource generation (default, no --input):
     python3 scripts/generate_load_study_resources.py
   Regenerates in site/public/resources/:
     - shaffer-load-studies.vcf
     - sample-load-study-15min.csv
     - shaffer-load-study-scope.pdf (1-page fillable OfficeAdmin-styled scope sheet)
     - sample-load-study-report.pdf (2-page OfficeAdmin-styled sample load study report)

2. Field recorder report generation (--input):
     python3 scripts/generate_load_study_resources.py \
       --input /path/to/recorder_export.xlsx \
       --output-pdf /path/to/load-study-report.pdf \
       [--output-csv /path/to/normalized-15min.csv] \
       [--client "Client Name"] [--address "Site Address"] \
       [--project "Project / Scope Title"] [--point-id "PANEL-3HA"] \
       [--voltage "480Y/277V"] [--panel-rating 400] \
       [--recorder auto|pel103|hioki] [--circuit auto|1|2|3|4|sum]

Supports both Shaffer Construction field power recorders:
  - AEMC PEL 103 (PEL Control Panel / DataView .xlsx workbooks and .csv/.tsv exports)
  - Hioki 3169-20 Clamp On Power HiTester (PC Card .CSV files and SF1001 Viewer CSVs)
"""
from __future__ import annotations

import argparse
from collections import OrderedDict
import csv
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
import json
import math
from pathlib import Path
from random import Random
import re
import sqlite3
import sys
import textwrap

from reportlab.graphics import renderPDF
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfgen import canvas

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from load_study_recorders import (  # noqa: E402
    DemandInterval,
    LoadStudyDataset,
    load_recorder_file,
    parse_normalized_csv,
    write_normalized_csv,
)

ROOT = SCRIPT_DIR.parent
PUBLIC = ROOT / "site/public"
DEST = PUBLIC / "resources"
WORDMARK_PATH = PUBLIC / "images/shaffer-wordmark-doc.png"
ENGINEERS_URL = "https://shaffercon.com/electrical-load-studies/for-engineers/"
QUOTE_SUBJECT = "Electrical%20load%20study%20quote"

OA_PAPER = HexColor("#ffffff")
OA_TEXT = HexColor("#333333")
OA_MUTED = HexColor("#666666")
OA_LABEL = HexColor("#999999")
OA_RULE = HexColor("#dddddd")
OA_ROW_RULE = HexColor("#eeeeee")
OA_DASH = HexColor("#cccccc")
OA_SUBTLE_BG = HexColor("#f9fafb")
OA_BRAND = HexColor("#2b7fbd")
OA_BRAND_TINT = HexColor("#eef6fc")

FONT_REG = "Helvetica"
FONT_BOLD = "Helvetica-Bold"


@dataclass(frozen=True)
class CompanyConfig:
    display_name: str
    legal_name: str
    street: str
    city_state_zip: str
    phone: str
    phone_e164: str
    email: str
    website_host: str
    website_url: str
    license_number: str


@dataclass(frozen=True)
class ReportMetadata:
    report_number: str
    issue_date: str
    client_lines: list[str]
    project_title: str
    point_id: str
    nominal_voltage: str | None = None
    panel_rating_amps: float | None = None
    extra_assumptions: list[str] | None = None


def load_company_config() -> CompanyConfig:
    db_path = ROOT / "database/data/site.db"
    db = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    db.row_factory = sqlite3.Row
    info = dict(db.execute("SELECT * FROM site_config LIMIT 1").fetchone())
    db.close()

    legal = str(info["site_name"]).strip()
    display = re.sub(r",?\s+Inc\.?$", "", legal, flags=re.I).strip() or "Shaffer Construction"
    phone = str(info["phone"]).strip()
    phone_e164 = "+1" + re.sub(r"\D", "", phone)
    street = str(info["address_street"]).strip()
    csz = f"{info['address_city']}, {info['address_state']} {info['address_zip']}".strip()
    email = str(info["email"]).strip()
    return CompanyConfig(
        display_name=display,
        legal_name=legal,
        street=street,
        city_state_zip=csz,
        phone=phone,
        phone_e164=phone_e164,
        email=email,
        website_host="shaffercon.com",
        website_url="https://shaffercon.com/",
        license_number="994593",
    )


def tracked(source: str, medium: str) -> str:
    return f"{ENGINEERS_URL}?utm_source={source}&utm_medium={medium}&utm_campaign=load_studies"


def write_vcard(company: CompanyConfig, dest_dir: Path = DEST) -> Path:
    """Write ASCII-only vCard 3.0 folded to 74 chars with CRLF line endings."""
    dest_dir.mkdir(parents=True, exist_ok=True)
    db_path = ROOT / "database/data/site.db"
    db = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    db.row_factory = sqlite3.Row
    info = dict(db.execute("SELECT * FROM site_config LIMIT 1").fetchone())
    db.close()

    organization = "Shaffer Construction\\, Inc."
    fields = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "N:Shaffer Construction - Load Studies;;;;",
        "FN:Shaffer Construction - Load Studies",
        "ORG:" + organization + ";Electrical Load Studies",
        "X-ABShowAs:COMPANY",
        "TEL;TYPE=WORK,VOICE:" + company.phone_e164,
        "EMAIL;TYPE=INTERNET,WORK:" + company.email,
        "URL;TYPE=WORK:" + tracked("contact_card", "referral"),
        "ADR;TYPE=WORK:;;{address_street};{address_city};{address_state};{address_zip};USA".format(**info),
        f"NOTE:Los Angeles electrical load monitoring. CSLB #{company.license_number}. Ask about 30-day studies and PDF and CSV reporting.",
        "END:VCARD",
    ]
    lines = [
        line
        for field in fields
        for line in textwrap.wrap(
            field,
            width=74,
            subsequent_indent=" ",
            break_on_hyphens=False,
            drop_whitespace=False,
        )
    ]
    out_file = dest_dir / "shaffer-load-studies.vcf"
    out_file.write_bytes(("\r\n".join(lines) + "\r\n").encode("ascii"))
    return out_file


def generate_simulated_csv(dest_dir: Path = DEST) -> LoadStudyDataset:
    """Write the deterministic 30-day public sample CSV and return its dataset."""
    dest_dir.mkdir(parents=True, exist_ok=True)
    template = json.loads((ROOT / "site/app/electrical-load-studies/example-day.json").read_text())
    if len(template) != 96:
        raise ValueError("example-day.json must contain 96 15-minute intervals.")

    start = datetime(2026, 6, 1, tzinfo=timezone(timedelta(hours=-7)))
    rng = Random(994593)
    csv_path = dest_dir / "sample-load-study-15min.csv"
    with csv_path.open("w", newline="", encoding="ascii") as dest:
        writer = csv.writer(dest, lineterminator="\n")
        writer.writerow(["interval_start_local", "point_id", "interval_minutes", "demand_kw", "data_type"])
        for day in range(30):
            cur_date = start + timedelta(days=day)
            factor = rng.uniform(0.35, 0.52) if cur_date.weekday() > 4 else rng.uniform(0.78, 0.96)
            for n, v in enumerate(template):
                kw = v if cur_date.day == 17 else round(max(12, v * factor) + rng.uniform(-2, 2), 1)
                stamp = cur_date + timedelta(minutes=n * 15)
                writer.writerow([stamp.isoformat(timespec="minutes"), "SAMPLE-MAIN-01", 15, f"{kw:.1f}", "SIMULATED"])

    return parse_normalized_csv(csv_path.read_text(encoding="ascii"), csv_path, point_id="SAMPLE-MAIN-01")


PAGE_W, PAGE_H = letter
MARGIN_X = 43.2
RIGHT_X = PAGE_W - MARGIN_X
CONTENT_W = RIGHT_X - MARGIN_X


def _sanitize_no_emdash(text: str) -> str:
    return text.replace("\u2014", "-").replace("\u2013", "-")


def _truncate_to_width(text: str, font: str, size: float, max_w: float) -> str:
    clean = _sanitize_no_emdash(text)
    if pdfmetrics.stringWidth(clean, font, size) <= max_w:
        return clean
    ell = "..."
    lo, hi = 0, len(clean)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if pdfmetrics.stringWidth(clean[:mid].rstrip() + ell, font, size) <= max_w:
            lo = mid
        else:
            hi = mid - 1
    return clean[:lo].rstrip() + ell


def _wrap_to_width(text: str, font: str, size: float, max_w: float) -> list[str]:
    clean = _sanitize_no_emdash(text).strip()
    if not clean:
        return []
    words = clean.split()
    lines: list[str] = []
    cur = words[0]
    for w in words[1:]:
        cand = f"{cur} {w}"
        if pdfmetrics.stringWidth(cand, font, size) <= max_w:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


def _draw_text(
    c: canvas.Canvas,
    x: float,
    y_top: float,
    text: str,
    *,
    size: float = 9.0,
    font: str = FONT_REG,
    color=OA_TEXT,
    align: str = "left",
    max_w: float | None = None,
) -> float:
    s = _sanitize_no_emdash(text)
    if max_w is not None:
        s = _truncate_to_width(s, font, size, max_w)
    w = pdfmetrics.stringWidth(s, font, size)
    draw_x = x
    if align == "right":
        draw_x = x - w
    elif align == "center":
        draw_x = x - (w / 2.0)
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawString(draw_x, PAGE_H - y_top, s)
    return w


def _draw_link(
    c: canvas.Canvas,
    x: float,
    y_top: float,
    text: str,
    url: str,
    *,
    size: float = 8.8,
    font: str = FONT_REG,
    color=OA_TEXT,
) -> float:
    w = _draw_text(c, x, y_top, text, size=size, font=font, color=color)
    c.linkURL(url, (x, PAGE_H - y_top - 2, x + w, PAGE_H - y_top + size + 1), relative=0, thickness=0)
    return w


def _draw_rule(c: canvas.Canvas, y_top: float, *, x0: float = MARGIN_X, x1: float = RIGHT_X, color=OA_RULE, width: float = 0.65, dash: tuple[int, int] | None = None) -> None:
    c.saveState()
    c.setStrokeColor(color)
    c.setLineWidth(width)
    if dash:
        c.setDash(dash[0], dash[1])
    c.line(x0, PAGE_H - y_top, x1, PAGE_H - y_top)
    c.restoreState()


def _draw_oa_header(c: canvas.Canvas, company: CompanyConfig) -> float:
    _draw_text(c, MARGIN_X, 46, company.display_name, size=10.5, font=FONT_BOLD, color=OA_TEXT)
    _draw_text(c, MARGIN_X, 61, company.street, size=8.6, font=FONT_REG, color=OA_TEXT)
    _draw_text(c, MARGIN_X, 74, company.city_state_zip, size=8.6, font=FONT_REG, color=OA_TEXT)
    _draw_link(c, MARGIN_X, 87, company.phone, f"tel:{company.phone_e164}", size=8.6, color=OA_TEXT)
    _draw_link(c, MARGIN_X, 100, company.email, f"mailto:{company.email}?subject={QUOTE_SUBJECT}", size=8.6, color=OA_TEXT)
    _draw_link(c, MARGIN_X, 113, company.website_host, company.website_url, size=8.6, color=OA_TEXT)

    if WORDMARK_PATH.is_file():
        wm_w = 114.0
        wm_h = wm_w * (184.0 / 668.0)
        wm_x = RIGHT_X - wm_w
        wm_y_bottom = PAGE_H - 42.0 - wm_h
        c.drawImage(ImageReader(str(WORDMARK_PATH)), wm_x, wm_y_bottom, wm_w, wm_h, mask="auto")
    else:
        _draw_text(c, RIGHT_X, 54, "SHAFFER CONSTRUCTION", size=12.5, font=FONT_BOLD, color=OA_BRAND, align="right")

    return 146.0


def _draw_oa_footer(c: canvas.Canvas, company: CompanyConfig, page_num: int, total_pages: int) -> None:
    center_x = PAGE_W / 2.0
    _draw_text(c, center_x, PAGE_H - 29, f"LICENSE #{company.license_number}", size=7.6, font=FONT_REG, color=OA_MUTED, align="center")
    _draw_text(c, center_x, PAGE_H - 18, f"Page {page_num} of {total_pages}", size=7.6, font=FONT_REG, color=OA_MUTED, align="center")


def _draw_oa_section_heading(c: canvas.Canvas, y_top: float, title: str) -> float:
    _draw_text(c, MARGIN_X, y_top, title.upper().replace("KW)", "kW)"), size=8.8, font=FONT_BOLD, color=OA_TEXT)
    rule_y = y_top + 6.5
    _draw_rule(c, rule_y, color=OA_RULE, width=0.65)
    return rule_y + 11.5


def _nice_chart_scale(max_val: float) -> tuple[float, list[float]]:
    if max_val <= 0:
        return 10.0, [0.0, 2.5, 5.0, 7.5, 10.0]
    padded = max_val * 1.12
    raw_step = padded / 4.0
    mag = 10 ** math.floor(math.log10(raw_step))
    norm = raw_step / mag
    if norm <= 1.0:
        nice_step = 1.0 * mag
    elif norm <= 2.0:
        nice_step = 2.0 * mag
    elif norm <= 2.5:
        nice_step = 2.5 * mag
    elif norm <= 5.0:
        nice_step = 5.0 * mag
    else:
        nice_step = 10.0 * mag
    n_steps = max(3, int(math.ceil(padded / nice_step)))
    if n_steps > 6:
        nice_step *= 2.0
        n_steps = max(3, int(math.ceil(padded / nice_step)))
    top = nice_step * n_steps
    ticks = [round(i * nice_step, 4) for i in range(n_steps + 1)]
    return top, ticks


def _fmt_tick(val: float) -> str:
    if abs(val - round(val)) < 1e-6:
        return f"{int(round(val))}"
    return f"{val:.1f}"


def _equiv_amps(kw: float, nominal_voltage: str | None, pf: float = 1.0) -> float | None:
    if not nominal_voltage:
        return None
    u = nominal_voltage.upper().replace(" ", "")
    eff_pf = pf if (pf and 0.2 <= pf <= 1.0) else 1.0
    if "480" in u:
        return (kw * 1000.0) / (math.sqrt(3.0) * 480.0 * eff_pf)
    if "208" in u:
        return (kw * 1000.0) / (math.sqrt(3.0) * 208.0 * eff_pf)
    if "600" in u:
        return (kw * 1000.0) / (math.sqrt(3.0) * 600.0 * eff_pf)
    if "240" in u and "3P" not in u:
        return (kw * 1000.0) / (240.0 * eff_pf)
    if u == "277V":
        return (kw * 1000.0) / (277.0 * eff_pf)
    if u == "120V":
        return (kw * 1000.0) / (120.0 * eff_pf)
    return None


def render_scope_pdf(company: CompanyConfig, output_path: Path | None = None) -> Path:
    out_file = output_path or (DEST / "shaffer-load-study-scope.pdf")
    out_file.parent.mkdir(parents=True, exist_ok=True)

    c = canvas.Canvas(
        str(out_file),
        pagesize=letter,
        pageCompression=1,
        invariant=1,
        lang="en-US",
    )
    c.setTitle("Electrical Load Study Scope Request | Shaffer Construction")
    c.setAuthor(company.legal_name)
    c.setSubject("Field load monitoring scope request sheet for engineers and facilities teams")

    y = _draw_oa_header(c, company)
    _draw_text(c, MARGIN_X, y + 8, "Electrical Load Study Scope Request", size=18.5, font=FONT_REG, color=OA_TEXT)
    _draw_text(
        c,
        MARGIN_X,
        y + 25,
        "Complete known project details and email with a marked single-line diagram or panel schedule if available.",
        size=8.8,
        font=FONT_REG,
        color=OA_MUTED,
    )

    def form_field(key: str, title: str, x: float, y_label: float, w: float, h: float = 21.0) -> None:
        _draw_text(c, x, y_label, title.upper(), size=7.2, font=FONT_REG, color=OA_LABEL, max_w=w)
        multi = h > 25.0
        box_y_bottom = PAGE_H - y_label - h - 4.5
        c.saveState()
        c.setFillColor(OA_SUBTLE_BG)
        c.setStrokeColor(HexColor("#c8cdd3"))
        c.setLineWidth(0.65)
        c.rect(x, box_y_bottom, w, h, stroke=1, fill=1)
        c.restoreState()
        c.acroForm.textfield(
            name=key,
            tooltip=title,
            x=x,
            y=box_y_bottom,
            width=w,
            height=h,
            borderWidth=0.65,
            borderStyle="solid",
            fillColor=OA_SUBTLE_BG,
            borderColor=OA_RULE,
            textColor=OA_TEXT,
            fontName=FONT_REG,
            fontSize=9.5,
            maxlen=int(w / 5.4) * (int((h - 4) / 11) if multi else 1),
            fieldFlags="multiline" if multi else "",
        )

    y_sec1 = _draw_oa_section_heading(c, 198, "Project & Site Contact")
    form_field("site", "Project Name & Site Address", MARGIN_X, y_sec1, CONTENT_W, 21)
    row2_y = y_sec1 + 40
    form_field("contact", "Contact Name & Company", MARGIN_X, row2_y, 200, 21)
    form_field("email", "Email Address", MARGIN_X + 210, row2_y, 185, 21)
    form_field("phone", "Phone Number", MARGIN_X + 405, row2_y, CONTENT_W - 405, 21)
    row3_y = row2_y + 40
    form_field("purpose", "Proposed Load Addition or Engineering Question (EV, HVAC, TI, Service Check)", MARGIN_X, row3_y, CONTENT_W, 21)

    y_sec2 = _draw_oa_section_heading(c, row3_y + 44, "Monitoring Scope & Equipment")
    form_field(
        "points",
        "Switchboard, Feeder, or Panel IDs, Nominal Voltage, Phase/Wire, Bus/Breaker Rating & Simultaneous Points",
        MARGIN_X,
        y_sec2,
        CONTENT_W,
        38,
    )
    row5_y = y_sec2 + 57
    form_field("duration", "Monitoring Duration (e.g. 30 Days)", MARGIN_X, row5_y, 168, 21)
    form_field("interval", "Demand Interval (e.g. 15-Min NEC)", MARGIN_X + 178, row5_y, 168, 21)
    form_field("deadline", "Target Report Delivery Date", MARGIN_X + 356, row5_y, CONTENT_W - 356, 21)
    row6_y = row5_y + 40
    form_field(
        "access",
        "Operating Hours, Scheduled Shutdowns, Seasonal Loads, Escort Rules & Site Access Contact",
        MARGIN_X,
        row6_y,
        CONTENT_W,
        36,
    )
    row7_y = row6_y + 55
    form_field(
        "output",
        "Deliverable Requirements (PDF Summary, 15-Minute CSV, Phase Amps, Voltage, Utility or AHJ Notes)",
        MARGIN_X,
        row7_y,
        CONTENT_W,
        36,
    )

    y_sec3 = _draw_oa_section_heading(c, row7_y + 56, "Submittal & Exclusions")
    left_col_w = CONTENT_W - 96
    _draw_text(
        c,
        MARGIN_X,
        y_sec3 + 2,
        "Save your completed PDF and email it to our office for scope confirmation, pricing, and scheduling:",
        size=8.8,
        font=FONT_REG,
        color=OA_TEXT,
        max_w=left_col_w,
    )
    _draw_link(c, MARGIN_X, y_sec3 + 17, company.email, f"mailto:{company.email}?subject={QUOTE_SUBJECT}", size=9.6, font=FONT_BOLD, color=OA_BRAND)
    _draw_link(c, MARGIN_X + 142, y_sec3 + 17, company.phone, f"tel:{company.phone_e164}", size=9.6, font=FONT_BOLD, color=OA_TEXT)
    _draw_link(c, MARGIN_X + 242, y_sec3 + 17, "Online Engineer Scope Guide", tracked("scope_sheet", "referral"), size=9.0, font=FONT_BOLD, color=OA_BRAND)

    scope_bullets = [
        "Standard NEC 220.87 studies record continuous 15-minute average demand for 30 days using calibrated AEMC PEL 103 or Hioki 3169-20 loggers.",
        "Field load monitoring excludes PE-stamped engineering calculations, arc-flash/short-circuit studies, permit fees, and equipment modifications.",
    ]
    by = y_sec3 + 34
    for b in scope_bullets:
        wrapped = _wrap_to_width(b, FONT_REG, 8.1, left_col_w - 10)
        for idx, ln in enumerate(wrapped):
            prefix = "\u2022 " if idx == 0 else "   "
            _draw_text(c, MARGIN_X, by, prefix + ln, size=8.1, font=FONT_REG, color=OA_MUTED)
            by += 10.8

    qr_size = 74.0
    qr_widget = qr.QrCodeWidget(tracked("scope_sheet", "qr"), barLevel="M", barFillColor=OA_TEXT)
    b_x0, b_y0, b_x1, b_y1 = qr_widget.getBounds()
    bw, bh = (b_x1 - b_x0), (b_y1 - b_y0)
    qr_drawing = Drawing(qr_size, qr_size, transform=[qr_size / bw, 0, 0, qr_size / bh, -b_x0 * (qr_size / bw), -b_y0 * (qr_size / bh)])
    qr_drawing.add(qr_widget)
    qr_x = RIGHT_X - qr_size
    qr_y_bottom = PAGE_H - (y_sec3 - 4) - qr_size
    renderPDF.draw(qr_drawing, c, qr_x, qr_y_bottom)
    c.linkURL(tracked("scope_sheet", "referral"), (qr_x, qr_y_bottom, qr_x + qr_size, qr_y_bottom + qr_size), relative=0, thickness=0)

    _draw_oa_footer(c, company, 1, 1)
    c.save()
    return out_file


def _group_daily_peaks(intervals: list[DemandInterval]) -> list[tuple[date, float, list[DemandInterval]]]:
    by_day: OrderedDict[date, list[DemandInterval]] = OrderedDict()
    for r in intervals:
        d = r.start.date()
        by_day.setdefault(d, []).append(r)
    result: list[tuple[date, float, list[DemandInterval]]] = []
    for d, grp in by_day.items():
        result.append((d, max(x.demand_kw for x in grp), grp))
    return result


def render_load_study_report_pdf(
    dataset: LoadStudyDataset,
    company: CompanyConfig,
    output_path: Path,
    metadata: ReportMetadata | None = None,
) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)

    voltage = (metadata.nominal_voltage if metadata and metadata.nominal_voltage else None) or dataset.nominal_voltage
    point_id = (metadata.point_id if metadata and metadata.point_id else None) or dataset.point_id
    issue_date = (metadata.issue_date if metadata and metadata.issue_date else None) or dataset.end_time.strftime("%m/%d/%Y")
    if metadata and metadata.report_number:
        report_no = metadata.report_number
    elif dataset.is_simulated:
        report_no = "LSR-SAMPLE"
    else:
        report_no = f"LSR-{dataset.end_time.strftime('%Y%m%d')}"

    if metadata and metadata.client_lines:
        client_lines = [ln for ln in metadata.client_lines if ln.strip()]
    elif dataset.is_simulated:
        client_lines = [
            "Sample Commercial Facility (Simulated)",
            "Los Angeles, CA",
        ]
    else:
        client_lines = [dataset.session_name or point_id]

    if metadata and metadata.project_title:
        project_title = metadata.project_title
    elif dataset.is_simulated:
        project_title = "30-Day NEC 220.87 Electrical Load Study (Simulated Example Dataset)"
    else:
        days_label = max(1, int(round(dataset.duration_days)))
        project_title = f"{days_label}-Day NEC 220.87 Electrical Load Monitoring Study - {point_id}"

    panel_amps = metadata.panel_rating_amps if metadata else None

    c = canvas.Canvas(
        str(output_path),
        pagesize=letter,
        pageCompression=1,
        invariant=1,
        lang="en-US",
    )
    doc_title = (
        "Simulated Electrical Load Study Report | Sample Data"
        if dataset.is_simulated
        else f"Electrical Load Study Report | {point_id}"
    )
    c.setTitle(doc_title)
    c.setAuthor(company.legal_name)
    c.setSubject("NEC 220.87 15-minute electrical demand monitoring report")

    y = _draw_oa_header(c, company)

    title_str = "Electrical Load Study Report"
    _draw_text(c, MARGIN_X, y + 10, title_str, size=19.0, font=FONT_REG, color=OA_TEXT)
    if dataset.is_simulated:
        badge_text = "SIMULATED SAMPLE DATA"
        bw = pdfmetrics.stringWidth(badge_text, FONT_BOLD, 7.6) + 14
        bx = RIGHT_X - bw
        by_top = y - 2
        c.setFillColor(OA_BRAND_TINT)
        c.setStrokeColor(OA_BRAND)
        c.setLineWidth(0.6)
        c.roundRect(bx, PAGE_H - by_top - 15, bw, 15, 2.5, stroke=1, fill=1)
        _draw_text(c, bx + bw / 2.0, by_top + 10.5, badge_text, size=7.6, font=FONT_BOLD, color=OA_BRAND, align="center")

    meta_y = y + 34
    _draw_text(c, MARGIN_X, meta_y, "SITE / CLIENT", size=7.4, font=FONT_REG, color=OA_LABEL)
    ly = meta_y + 12.5
    for ln in client_lines[:3]:
        _draw_text(c, MARGIN_X, ly, ln, size=9.0, font=FONT_REG, color=OA_TEXT, max_w=275)
        ly += 12.2

    ly += 4.0
    _draw_text(c, MARGIN_X, ly, "PROJECT & MONITORING POINT", size=7.4, font=FONT_REG, color=OA_LABEL)
    ly += 12.5
    for p_ln in _wrap_to_width(project_title, FONT_REG, 8.9, 288)[:2]:
        _draw_text(c, MARGIN_X, ly, p_ln, size=8.9, font=FONT_REG, color=OA_TEXT)
        ly += 11.6
    equip_parts = [f"Point: {point_id}"]
    if voltage:
        equip_parts.append(voltage)
    if dataset.wiring:
        equip_parts.append(dataset.wiring)
    if panel_amps:
        equip_parts.append(f"{panel_amps:g} A Rating")
    _draw_text(c, MARGIN_X, ly, "  |  ".join(equip_parts), size=8.5, font=FONT_REG, color=OA_MUTED, max_w=295)

    r_lbl_x = 342.0
    r_val_x = 414.0
    r_max_w = RIGHT_X - r_val_x
    window_str = f"{dataset.start_time.strftime('%m/%d/%Y')} - {dataset.end_time.strftime('%m/%d/%Y')} ({dataset.duration_days:.1f} d)"
    intvl_str = f"{dataset.interval_minutes}-min avg ({len(dataset.intervals):,} intervals)"
    right_rows = [
        ("REPORT", report_no),
        ("DATE", issue_date),
        ("WINDOW", window_str),
        ("RECORDER", dataset.recorder_label),
        ("INTERVAL", intvl_str),
    ]
    ry = meta_y + 2.0
    for k, v in right_rows:
        _draw_text(c, r_lbl_x, ry, k, size=7.4, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, r_val_x, ry, v, size=8.8, font=FONT_REG, color=OA_TEXT, max_w=r_max_w)
        ry += 14.0

    table_y = max(ly + 18.0, ry + 10.0)
    col_metric_x = MARGIN_X
    col_basis_x = MARGIN_X + 162.0
    col_notes_x = MARGIN_X + 328.0
    col_val_right = RIGHT_X

    _draw_text(c, col_metric_x, table_y, "DEMAND METRIC", size=7.4, font=FONT_REG, color=OA_LABEL)
    _draw_text(c, col_basis_x, table_y, "TIMESTAMP / BASIS", size=7.4, font=FONT_REG, color=OA_LABEL)
    _draw_text(c, col_notes_x, table_y, "OBSERVATION", size=7.4, font=FONT_REG, color=OA_LABEL)
    _draw_text(c, col_val_right, table_y, "MEASURED", size=7.4, font=FONT_REG, color=OA_LABEL, align="right")
    _draw_rule(c, table_y + 5.5, color=OA_RULE, width=0.65)

    pk = dataset.peak_interval
    pk_stamp = f"{pk.start.strftime('%m/%d/%Y %H:%M')} - {pk.end.strftime('%H:%M')}"
    pk_pf = pk.power_factor if pk.power_factor is not None else 1.0
    nec_amps = _equiv_amps(dataset.nec_220_87_kw, voltage, pk_pf)
    nec_note = "1.25 x peak 15-min kW (existing load baseline)"
    if nec_amps is not None and panel_amps:
        pct_panel = (nec_amps / panel_amps) * 100.0
        nec_note = f"~{nec_amps:.1f} A ({pct_panel:.1f}% of {panel_amps:g} A rating)"
    elif nec_amps is not None:
        pf_lbl = f"PF {pk_pf:.2f}" if pk.power_factor is not None else "PF 1.00"
        nec_note = f"~{nec_amps:.1f} A at {voltage} ({pf_lbl})"

    kw_fmt = ".1f" if dataset.is_simulated else ".2f"
    summary_rows: list[tuple[str, str, str, str, bool]] = [
        (
            "Peak 15-Minute Demand",
            pk_stamp,
            f"Peak kVA: {pk.apparent_kva:.2f} kVA" if pk.apparent_kva is not None else "Highest 15-min avg power",
            f"{dataset.peak_kw:{kw_fmt}} kW",
            False,
        ),
        (
            "Mean / Minimum 15-Min Demand",
            f"Load factor: {dataset.load_factor_pct:.1f}%",
            f"Total energy: {dataset.total_kwh:,.1f} kWh",
            f"{dataset.mean_kw:{kw_fmt}} / {dataset.min_kw:{kw_fmt}} kW",
            False,
        ),
    ]

    i1_max, i2_max, i3_max, in_max = dataset.max_phase_currents
    if dataset.has_phase_currents:
        amps_parts = []
        if i1_max is not None:
            amps_parts.append(f"A {i1_max:.1f}A")
        if i2_max is not None:
            amps_parts.append(f"B {i2_max:.1f}A")
        if i3_max is not None:
            amps_parts.append(f"C {i3_max:.1f}A")
        in_note = f"Neutral max: {in_max:.1f} A" if in_max is not None else (
            f"Peak S: {dataset.peak_kva:.2f} kVA" if dataset.peak_kva is not None else "15-min average phase amps"
        )
        summary_rows.append(
            (
                "Highest 15-Min Phase Currents",
                "15-min interval average",
                in_note,
                " / ".join(amps_parts),
                False,
            )
        )

    v_sum = dataset.voltage_summary
    cov_obs = (
        f"Native {int(round(dataset.native_interval_seconds / 60))}-min peak: {dataset.native_peak_kw:.2f} kW"
        if dataset.native_peak_kw is not None
        else ("0 missing intervals (simulated)" if dataset.is_simulated else f"{dataset.missing_intervals} missing intervals")
    )
    summary_rows.append(
        (
            "Data Coverage" + (" & Voltage" if v_sum else ""),
            v_sum or f"{len(dataset.intervals):,} of {dataset.expected_intervals:,} intervals",
            cov_obs,
            f"{dataset.coverage_pct:.1f}% ({len(dataset.intervals):,} pts)",
            False,
        )
    )

    row_y = table_y + 17.5
    for metric, basis, obs, val, is_bold in summary_rows:
        f_use = FONT_BOLD if is_bold else FONT_REG
        _draw_text(c, col_metric_x, row_y, metric, size=8.5, font=f_use, color=OA_TEXT, max_w=156)
        _draw_text(c, col_basis_x, row_y, basis, size=8.3, font=FONT_REG, color=OA_MUTED, max_w=160)
        _draw_text(c, col_notes_x, row_y, obs, size=8.3, font=FONT_REG, color=OA_MUTED, max_w=122)
        _draw_text(c, col_val_right, row_y, val, size=8.8, font=f_use, color=OA_TEXT, align="right")
        _draw_rule(c, row_y + 5.5, color=OA_ROW_RULE, width=0.5)
        row_y += 16.5

    dash_y = row_y - 4.0
    _draw_rule(c, dash_y, x0=MARGIN_X + 225, x1=RIGHT_X, color=OA_DASH, width=0.75, dash=(3, 2))
    nec_row_y = dash_y + 14.5
    _draw_text(c, MARGIN_X, nec_row_y, nec_note, size=8.3, font=FONT_REG, color=OA_MUTED, max_w=230)
    _draw_text(c, MARGIN_X + 232, nec_row_y, "NEC 220.87 EXISTING DEMAND (125%)", size=8.3, font=FONT_REG, color=OA_TEXT)
    _draw_text(
        c,
        RIGHT_X,
        nec_row_y,
        f"{dataset.nec_220_87_kw:{kw_fmt}} kW",
        size=11.5,
        font=FONT_BOLD,
        color=OA_TEXT,
        align="right",
    )

    daily = _group_daily_peaks(dataset.intervals)
    peak_day_date = pk.start.date()
    c1_head_y = nec_row_y + 22.0
    c1_plot_top = _draw_oa_section_heading(c, c1_head_y, "Daily Peak 15-Minute Demand (kW)") + 2.0
    c1_h = 108.0
    c1_bottom = c1_plot_top + c1_h
    plot_x0 = MARGIN_X + 28.0
    plot_w = RIGHT_X - plot_x0

    y_max, y_ticks = _nice_chart_scale(dataset.peak_kw)
    for tv in y_ticks:
        frac = tv / y_max if y_max > 0 else 0.0
        gy = c1_bottom - frac * c1_h
        _draw_rule(c, gy, x0=plot_x0, x1=RIGHT_X, color=OA_RULE if tv == 0 else OA_ROW_RULE, width=0.55)
        _draw_text(c, plot_x0 - 5.0, gy + 2.8, _fmt_tick(tv), size=7.5, font=FONT_REG, color=OA_MUTED, align="right")

    n_days = len(daily)
    step_w = plot_w / max(1, n_days)
    bar_w = min(22.0, max(2.5, step_w * 0.72))
    label_stride = 1 if n_days <= 10 else (2 if n_days <= 16 else (5 if n_days <= 35 else max(7, n_days // 6)))

    peak_day_idx = next((idx for idx, (d, _, _) in enumerate(daily) if d == peak_day_date), 0)
    for idx, (d, d_peak, _grp) in enumerate(daily):
        is_pk_day = d == peak_day_date
        bh = (d_peak / y_max) * c1_h if y_max > 0 else 0.0
        bx = plot_x0 + idx * step_w + (step_w - bar_w) / 2.0
        c.setFillColor(OA_TEXT if is_pk_day else OA_BRAND)
        c.rect(bx, PAGE_H - c1_bottom, bar_w, max(0.8, bh), stroke=0, fill=1)

        show_lbl = is_pk_day or idx == 0 or idx == n_days - 1 or (idx % label_stride == 0)
        if not is_pk_day and n_days > 10 and abs(idx - peak_day_idx) == 1:
            show_lbl = False
        if show_lbl:
            lbl = d.strftime("%m/%d")
            _draw_text(
                c,
                bx + bar_w / 2.0,
                c1_bottom + 11.0,
                lbl,
                size=7.3,
                font=FONT_BOLD if is_pk_day else FONT_REG,
                color=OA_TEXT if is_pk_day else OA_MUTED,
                align="center",
            )

    _draw_text(
        c,
        MARGIN_X,
        c1_bottom + 23.5,
        f"Peak day {peak_day_date.strftime('%m/%d/%Y')} highlighted in charcoal ({dataset.peak_kw:{kw_fmt}} kW); remaining {max(0, n_days - 1)} days shown in Shaffer blue.",
        size=7.9,
        font=FONT_REG,
        color=OA_MUTED,
    )

    # =========================================================================
    # Chart 2: Peak-Day 15-Minute Demand Profile (00:00 - 24:00)
    # =========================================================================
    c2_head_y = c1_bottom + 42.0
    c2_plot_top = _draw_oa_section_heading(
        c,
        c2_head_y,
        f"Peak-Day 15-Minute Demand Profile ({peak_day_date.strftime('%m/%d/%Y')}, kW)",
    ) + 2.0
    c2_h = 108.0
    c2_bottom = c2_plot_top + c2_h

    for tv in y_ticks:
        frac = tv / y_max if y_max > 0 else 0.0
        gy = c2_bottom - frac * c2_h
        _draw_rule(c, gy, x0=plot_x0, x1=RIGHT_X, color=OA_RULE if tv == 0 else OA_ROW_RULE, width=0.55)
        _draw_text(c, plot_x0 - 5.0, gy + 2.8, _fmt_tick(tv), size=7.5, font=FONT_REG, color=OA_MUTED, align="right")

    peak_day_rows = next((grp for d, _, grp in daily if d == peak_day_date), dataset.intervals[:96])
    pts_xy: list[tuple[float, float, DemandInterval]] = []
    for r in peak_day_rows:
        mins = r.start.hour * 60 + r.start.minute + (r.start.second / 60.0)
        px = plot_x0 + (mins / 1440.0) * plot_w
        py_top = c2_bottom - ((r.demand_kw / y_max) * c2_h if y_max > 0 else 0.0)
        pts_xy.append((px, py_top, r))

    if len(pts_xy) >= 2:
        area = c.beginPath()
        area.moveTo(pts_xy[0][0], PAGE_H - c2_bottom)
        for px, py_top, _ in pts_xy:
            area.lineTo(px, PAGE_H - py_top)
        area.lineTo(pts_xy[-1][0], PAGE_H - c2_bottom)
        area.close()
        c.setFillColor(OA_BRAND_TINT)
        c.drawPath(area, stroke=0, fill=1)

        curve = c.beginPath()
        curve.moveTo(pts_xy[0][0], PAGE_H - pts_xy[0][1])
        for px, py_top, _ in pts_xy[1:]:
            curve.lineTo(px, PAGE_H - py_top)
        c.setStrokeColor(OA_BRAND)
        c.setLineWidth(1.55)
        c.drawPath(curve, stroke=1, fill=0)

    pk_pt = max(pts_xy, key=lambda item: item[2].demand_kw)
    c.setFillColor(OA_TEXT)
    c.circle(pk_pt[0], PAGE_H - pk_pt[1], 3.0, stroke=0, fill=1)

    callout = f"Peak {pk_pt[2].demand_kw:{kw_fmt}} kW at {pk_pt[2].start.strftime('%H:%M')}"
    cw = pdfmetrics.stringWidth(callout, FONT_BOLD, 8.0)
    if pk_pt[0] + 8.0 + cw <= RIGHT_X:
        cx_lbl, c_align = pk_pt[0] + 7.0, "left"
    else:
        cx_lbl, c_align = pk_pt[0] - 7.0, "right"
    cy_lbl = max(c2_plot_top + 9.0, pk_pt[1] - 4.0)
    _draw_text(c, cx_lbl, cy_lbl, callout, size=8.0, font=FONT_BOLD, color=OA_TEXT, align=c_align)

    for hr in (0, 4, 8, 12, 16, 20, 24):
        hx = plot_x0 + (hr / 24.0) * plot_w
        h_align = "right" if hr == 24 else ("left" if hr == 0 else "center")
        _draw_text(c, hx, c2_bottom + 11.0, f"{hr:02d}:00", size=7.4, font=FONT_REG, color=OA_MUTED, align=h_align)

    _draw_text(
        c,
        MARGIN_X,
        c2_bottom + 23.5,
        f"Monitoring point {point_id}  |  {len(peak_day_rows)} intervals recorded on {peak_day_date.strftime('%m/%d/%Y')}  |  Local site time.",
        size=7.9,
        font=FONT_REG,
        color=OA_MUTED,
    )

    _draw_oa_footer(c, company, 1, 2)
    c.showPage()

    # =========================================================================
    # PAGE 2: Top 10 Peak Intervals, Instrument Verification, Assumptions, Exclusions
    # =========================================================================
    p2_y = _draw_oa_section_heading(c, 48.0, "Top 10 Peak 15-Minute Demand Intervals")

    top10 = sorted(dataset.intervals, key=lambda r: (-r.demand_kw, r.start))[:10]
    show_elec_cols = dataset.has_phase_currents or dataset.peak_kva is not None

    if show_elec_cols:
        c_rank = MARGIN_X
        c_date = MARGIN_X + 34.0
        c_win = MARGIN_X + 100.0
        c_kw_r = MARGIN_X + 244.0
        c_nec_r = MARGIN_X + 324.0
        c_kva_r = MARGIN_X + 404.0
        c_amps_r = RIGHT_X

        _draw_text(c, c_rank, p2_y, "RANK", size=7.3, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, c_date, p2_y, "DATE", size=7.3, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, c_win, p2_y, "INTERVAL", size=7.3, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, c_kw_r, p2_y, "DEMAND", size=7.3, font=FONT_REG, color=OA_LABEL, align="right")
        _draw_text(c, c_nec_r, p2_y, "125% NEC", size=7.3, font=FONT_REG, color=OA_LABEL, align="right")
        _draw_text(c, c_kva_r, p2_y, "kVA / PF", size=7.3, font=FONT_REG, color=OA_LABEL, align="right")
        _draw_text(c, c_amps_r, p2_y, "PHASE AMPS (A/B/C)", size=7.3, font=FONT_REG, color=OA_LABEL, align="right")
    else:
        c_rank = MARGIN_X
        c_date = MARGIN_X + 42.0
        c_win = MARGIN_X + 124.0
        c_pt = MARGIN_X + 228.0
        c_kw_r = MARGIN_X + 372.0
        c_nec_r = MARGIN_X + 458.0
        c_pct_r = RIGHT_X

        _draw_text(c, c_rank, p2_y, "RANK", size=7.3, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, c_date, p2_y, "DATE", size=7.3, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, c_win, p2_y, "INTERVAL", size=7.3, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, c_pt, p2_y, "POINT ID", size=7.3, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, c_kw_r, p2_y, "DEMAND", size=7.3, font=FONT_REG, color=OA_LABEL, align="right")
        _draw_text(c, c_nec_r, p2_y, "125% NEC", size=7.3, font=FONT_REG, color=OA_LABEL, align="right")
        _draw_text(c, c_pct_r, p2_y, "% OF PEAK", size=7.3, font=FONT_REG, color=OA_LABEL, align="right")

    _draw_rule(c, p2_y + 5.5, color=OA_RULE, width=0.65)
    ty = p2_y + 17.0
    for rank, item in enumerate(top10, start=1):
        f_row = FONT_BOLD if rank == 1 else FONT_REG
        win_lbl = f"{item.start.strftime('%H:%M')} - {item.end.strftime('%H:%M')}"
        _draw_text(c, c_rank, ty, f"#{rank}", size=8.4, font=f_row, color=OA_TEXT)
        _draw_text(c, c_date, ty, item.start.strftime("%m/%d/%Y"), size=8.4, font=f_row, color=OA_TEXT)
        _draw_text(c, c_win, ty, win_lbl, size=8.4, font=FONT_REG, color=OA_TEXT)
        _draw_text(c, c_kw_r, ty, f"{item.demand_kw:{kw_fmt}} kW", size=8.4, font=f_row, color=OA_TEXT, align="right")
        _draw_text(c, c_nec_r, ty, f"{item.demand_kw * 1.25:{kw_fmt}} kW", size=8.4, font=FONT_REG, color=OA_TEXT, align="right")

        if show_elec_cols:
            if item.apparent_kva is not None and item.power_factor is not None:
                kva_pf = f"{item.apparent_kva:.1f} / {item.power_factor:.2f}"
            elif item.apparent_kva is not None:
                kva_pf = f"{item.apparent_kva:.1f} kVA"
            else:
                kva_pf = "N/A"
            if item.i1_a is not None or item.i2_a is not None or item.i3_a is not None:
                a_s = f"{item.i1_a:.1f}" if item.i1_a is not None else "-"
                b_s = f"{item.i2_a:.1f}" if item.i2_a is not None else "-"
                c_s = f"{item.i3_a:.1f}" if item.i3_a is not None else "-"
                amps_s = f"{a_s} / {b_s} / {c_s} A"
            else:
                amps_s = "N/A"
            _draw_text(c, c_kva_r, ty, kva_pf, size=8.2, font=FONT_REG, color=OA_MUTED, align="right")
            _draw_text(c, c_amps_r, ty, amps_s, size=8.2, font=FONT_REG, color=OA_MUTED, align="right")
        else:
            pct = (item.demand_kw / dataset.peak_kw * 100.0) if dataset.peak_kw > 0 else 0.0
            _draw_text(c, c_pt, ty, point_id, size=8.3, font=FONT_REG, color=OA_MUTED)
            _draw_text(c, c_pct_r, ty, f"{pct:.1f}%", size=8.3, font=FONT_REG, color=OA_MUTED, align="right")

        _draw_rule(c, ty + 5.2, color=OA_ROW_RULE, width=0.5)
        ty += 15.6

    # Instrument & Recording Verification section
    vy = _draw_oa_section_heading(c, ty + 14.0, "Instrument & Recording Verification")
    native_desc = (
        f"{int(round(dataset.native_interval_seconds / 60))}-min readings rolled to 15-min blocks"
        if dataset.native_interval_seconds < 900
        else f"Native {dataset.interval_minutes}-min demand intervals"
    )
    if dataset.partial_intervals_skipped:
        unit_w = "block" if dataset.partial_intervals_skipped == 1 else "blocks"
        native_desc += f" ({dataset.partial_intervals_skipped} partial {unit_w} skipped)"

    wiring_volt = "  |  ".join(
        [p for p in (dataset.wiring, voltage, dataset.frequency_hz) if p]
    ) or "Not specified in export"
    ev_summary = "; ".join(dataset.events[:2]) if dataset.events else (
        f"{dataset.start_time.strftime('%m/%d/%Y %H:%M')} start to {dataset.end_time.strftime('%m/%d/%Y %H:%M')} end"
    )

    ver_pairs = [
        ("INSTRUMENT", dataset.recorder_label),
        ("SYSTEM & VOLTAGE", wiring_volt),
        ("SENSORS & SCALING", dataset.sensor_details or ("Simulated 15-min profile" if dataset.is_simulated else "Direct CT / voltage leads")),
        ("INTERVAL METHOD", native_desc),
        ("SESSION LOG", ev_summary),
        ("SOURCE FILE", dataset.source_filename or "sample-load-study-15min.csv"),
    ]
    col_w = (CONTENT_W - 20.0) / 2.0
    for idx, (k, v) in enumerate(ver_pairs):
        cx = MARGIN_X if idx % 2 == 0 else MARGIN_X + col_w + 20.0
        cy = vy + (idx // 2) * 26.0
        _draw_text(c, cx, cy, k, size=7.2, font=FONT_REG, color=OA_LABEL)
        _draw_text(c, cx, cy + 11.5, v, size=8.4, font=FONT_REG, color=OA_TEXT, max_w=col_w)

    cur_y = vy + 3 * 26.0 + 10.0

    # Simulated sample disclaimer & download links (only for the public sample report)
    if dataset.is_simulated:
        box_h = 46.0
        c.setFillColor(OA_SUBTLE_BG)
        c.setStrokeColor(OA_RULE)
        c.setLineWidth(0.65)
        c.roundRect(MARGIN_X, PAGE_H - cur_y - box_h, CONTENT_W, box_h, 3.0, stroke=1, fill=1)
        _draw_text(c, MARGIN_X + 12.0, cur_y + 13.0, "SIMULATED EXAMPLE DATASET - DO NOT USE FOR PERMITTING OR DESIGN", size=8.0, font=FONT_BOLD, color=OA_BRAND)
        _draw_text(
            c,
            MARGIN_X + 12.0,
            cur_y + 25.5,
            "This fictional 30-day profile matches sample-load-study-15min.csv to demonstrate Shaffer Construction's report format.",
            size=8.1,
            font=FONT_REG,
            color=OA_TEXT,
        )
        _draw_link(c, MARGIN_X + 12.0, cur_y + 38.0, "Download sample-load-study-15min.csv", "https://shaffercon.com/resources/sample-load-study-15min.csv", size=8.2, font=FONT_BOLD, color=OA_BRAND)
        _draw_link(c, MARGIN_X + 204.0, cur_y + 38.0, "Plan a 30-day load study scope", tracked("sample_report", "referral"), size=8.2, font=FONT_BOLD, color=OA_BRAND)
        _draw_link(c, MARGIN_X + 372.0, cur_y + 38.0, "shaffercon.com", company.website_url, size=8.2, font=FONT_BOLD, color=OA_TEXT)
        cur_y += box_h + 16.0

    # ASSUMPTIONS (tight single-spaced bullets per OfficeAdmin quote PDF rules)
    ay = _draw_oa_section_heading(c, cur_y, "Assumptions")
    assumptions = [
        "Recorded demand figures represent 15-minute average real power (kW) per NEC 220.87 for determining existing load on an energized service or feeder.",
        "The 125% NEC 220.87 baseline equals 1.25 times the highest recorded 15-minute average demand during the monitoring period before adding new load.",
        "Timestamps reflect local site time from the recorder clock verified at installation and removal.",
    ]
    if dataset.native_interval_seconds < 900:
        assumptions.insert(
            1,
            f"Native {int(round(dataset.native_interval_seconds / 60))}-minute logger intervals were averaged into complete 15-minute clock windows; partial installation and removal edge windows were excluded.",
        )
    if metadata and metadata.extra_assumptions:
        assumptions.extend([a for a in metadata.extra_assumptions if a.strip()])

    for item in assumptions:
        lines = _wrap_to_width(item, FONT_REG, 8.4, CONTENT_W - 12.0)
        for i_ln, ln in enumerate(lines):
            pfx = "\u2022 " if i_ln == 0 else "   "
            _draw_text(c, MARGIN_X, ay, pfx + ln, size=8.4, font=FONT_REG, color=OA_TEXT)
            ay += 11.4
        ay += 1.5

    # EXCLUSIONS (tight single-spaced bullets per OfficeAdmin quote PDF rules)
    ey = _draw_oa_section_heading(c, ay + 10.0, "Exclusions")
    exclusions = [
        "Field monitoring report documents measured demand over the stated window only and excludes PE-stamped load calculations, arc-flash or coordination studies, and AHJ or utility approval.",
        "Unoperated seasonal HVAC loads, future tenant equipment, or abnormal switching configurations outside the recording dates must be evaluated separately by the Engineer of Record.",
        "Any electrical repairs, breaker trip testing, or physical modifications to existing distribution equipment are excluded.",
    ]
    for item in exclusions:
        lines = _wrap_to_width(item, FONT_REG, 8.4, CONTENT_W - 12.0)
        for i_ln, ln in enumerate(lines):
            pfx = "\u2022 " if i_ln == 0 else "   "
            _draw_text(c, MARGIN_X, ey, pfx + ln, size=8.4, font=FONT_REG, color=OA_TEXT)
            ey += 11.4
        ey += 1.5

    _draw_oa_footer(c, company, 2, 2)
    c.save()
    return output_path


# ---------------------------------------------------------------------------
# Public regeneration & CLI entry point
# ---------------------------------------------------------------------------

def regenerate_public_resources(dest_dir: Path = DEST) -> dict[str, Path]:
    company = load_company_config()
    vcf_path = write_vcard(company, dest_dir)
    sim_dataset = generate_simulated_csv(dest_dir)
    scope_path = render_scope_pdf(company, dest_dir / "shaffer-load-study-scope.pdf")
    sample_pdf_path = render_load_study_report_pdf(
        sim_dataset,
        company,
        dest_dir / "sample-load-study-report.pdf",
        metadata=ReportMetadata(
            report_number="LSR-SAMPLE",
            issue_date="07/01/2026",
            client_lines=["Sample Commercial Facility (Simulated)", "Los Angeles, CA"],
            project_title="30-Day NEC 220.87 Electrical Load Study (Simulated Example Dataset)",
            point_id="SAMPLE-MAIN-01",
            nominal_voltage="480Y/277V",
        ),
    )
    return {
        "vcard": vcf_path,
        "csv": dest_dir / "sample-load-study-15min.csv",
        "scope_pdf": scope_path,
        "sample_report_pdf": sample_pdf_path,
    }


def build_arg_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Generate OfficeAdmin-styled Shaffer Construction load study PDFs from AEMC PEL 103 or Hioki 3169-20 recorder exports."
    )
    p.add_argument("--input", "-i", type=Path, help="Path to AEMC PEL 103 (.xlsx/.csv/.tsv), Hioki 3169-20 (.csv), or normalized 15-min CSV.")
    p.add_argument("--output-pdf", "-o", type=Path, help="Output PDF path (defaults to <input-stem>-load-study-report.pdf).")
    p.add_argument("--output-csv", type=Path, help="Optional output path for normalized 15-minute demand CSV.")
    p.add_argument("--recorder", default="auto", choices=["auto", "pel103", "pel", "aemc", "hioki", "3169-20", "normalized"], help="Recorder format (default: auto).")
    p.add_argument("--circuit", default="auto", help="Hioki 3169-20 circuit selector: auto, 1, 2, 3, 4, or sum (default: auto).")
    p.add_argument("--client", action="append", default=[], help="Client / site address line(s) for the OfficeAdmin header block (repeatable).")
    p.add_argument("--address", help="Site street/city address line appended under client.")
    p.add_argument("--project", help="Project / study title line.")
    p.add_argument("--point-id", help="Monitored panel, feeder, or service point identifier (e.g. PANEL-3HA).")
    p.add_argument("--voltage", help="Nominal system voltage override (e.g. 480Y/277V or 208Y/120V).")
    p.add_argument("--panel-rating", type=float, help="Optional bus or breaker rating in Amps for percent capacity note.")
    p.add_argument("--report-id", help="Report reference number (default: LSR-YYYYMMDD).")
    p.add_argument("--date", help="Report issue date (MM/DD/YYYY; defaults to recording end date).")
    p.add_argument("--note", action="append", default=[], help="Additional assumption bullet(s) to include on Page 2.")
    p.add_argument("--scope-only", type=Path, help="Render only the 1-page fillable OfficeAdmin scope sheet to this PDF path.")
    return p


def main(argv: list[str] | None = None) -> int:
    args = build_arg_parser().parse_args(argv)
    company = load_company_config()

    if args.scope_only:
        out = render_scope_pdf(company, args.scope_only)
        print(f"Wrote scope sheet PDF: {out}")
        return 0

    if not args.input:
        outputs = regenerate_public_resources(DEST)
        for label, path in outputs.items():
            print(f"Wrote {label}: {path}")
        return 0

    dataset = load_recorder_file(
        args.input,
        recorder=args.recorder,
        point_id=args.point_id,
        nominal_voltage=args.voltage,
        circuit=args.circuit,
        rollup_15min=True,
    )

    out_pdf = args.output_pdf or args.input.with_name(f"{args.input.stem}-load-study-report.pdf")
    client_lines = list(args.client)
    if args.address:
        client_lines.append(args.address)

    meta = ReportMetadata(
        report_number=args.report_id or f"LSR-{dataset.end_time.strftime('%Y%m%d')}",
        issue_date=args.date or dataset.end_time.strftime("%m/%d/%Y"),
        client_lines=client_lines,
        project_title=args.project or "",
        point_id=dataset.point_id,
        nominal_voltage=dataset.nominal_voltage,
        panel_rating_amps=args.panel_rating,
        extra_assumptions=args.note or None,
    )
    render_load_study_report_pdf(dataset, company, out_pdf, metadata=meta)
    print(
        f"Wrote {dataset.recorder_make_model} report: {out_pdf} "
        f"({len(dataset.intervals)} intervals, peak {dataset.peak_kw:.2f} kW, "
        f"125% NEC 220.87 {dataset.nec_220_87_kw:.2f} kW)"
    )

    if args.output_csv:
        write_normalized_csv(dataset, args.output_csv, minimal_public_schema=False)
        print(f"Wrote normalized 15-minute CSV: {args.output_csv}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
