"""Regenerate the public scope sheet, simulated report and contact card from the site's business data.

From the repository root, run python scripts/generate_load_study_resources.py.
Requires reportlab, fonttools[woff], qrcode and Pillow. The PDF has local,
fillable fields only. There is no automatic form submission or analytics code.
"""
import csv
from datetime import datetime, timedelta, timezone
from io import BytesIO
import json
from random import Random
from pathlib import Path
import re
import sqlite3
import textwrap

import qrcode
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib import TTFont as WebFont
from reportlab.lib.colors import Color, HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "site/public"
DEST = PUBLIC / "resources"
DEST.mkdir(exist_ok=True)
db = sqlite3.connect(f"file:{ROOT / 'database/data/site.db'}?mode=ro", uri=True)
db.row_factory = sqlite3.Row
info = db.execute("SELECT * FROM site_config LIMIT 1").fetchone()
db.close()
phone = info["phone"]
phone_e164 = "+1" + re.sub(r"\D", "", phone)
email = info["email"]
url = "https://shaffercon.com/electrical-load-studies/for-engineers/"
subject = "Electrical%20load%20study%20quote"


def tracked(source, medium):
    return f"{url}?utm_source={source}&utm_medium={medium}&utm_campaign=load_studies"


def vcard():
    # ASCII-only, folded to the vCard 3.0 limit, with CRLF line endings.
    organization = "Shaffer Construction\\, Inc."
    fields = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "N:Shaffer Construction - Load Studies;;;;",
        "FN:Shaffer Construction - Load Studies",
        "ORG:" + organization + ";Electrical Load Studies",
        "X-ABShowAs:COMPANY",
        "TEL;TYPE=WORK,VOICE:" + phone_e164,
        "EMAIL;TYPE=INTERNET,WORK:" + email,
        "URL;TYPE=WORK:" + tracked("contact_card", "referral"),
        "ADR;TYPE=WORK:;;{address_street};{address_city};{address_state};{address_zip};USA".format(**dict(info)),
        "NOTE:Los Angeles electrical load monitoring. CSLB #994593. Ask about 30-day studies and PDF and CSV reporting.",
        "END:VCARD",
    ]
    lines = [line for field in fields for line in textwrap.wrap(
        field, width=74, subsequent_indent=" ", break_on_hyphens=False, drop_whitespace=False)]
    (DEST / "shaffer-load-studies.vcf").write_bytes(("\r\n".join(lines) + "\r\n").encode("ascii"))


def blend(a, b, amount):
    return Color(*[x * amount + y * (1 - amount) for x, y in zip(a.rgb(), b.rgb())])


def simulated_data():
    """One complete 30-day example with a single, known peak and no real site data."""
    template = json.loads((ROOT / "site/app/electrical-load-studies/example-day.json").read_text())
    assert len(template) == 96
    start = datetime(2026, 6, 1, tzinfo=timezone(timedelta(hours=-7)))
    rng = Random(994593)
    days = []
    with (DEST / "sample-load-study-15min.csv").open("w", newline="", encoding="ascii") as dest:
        writer = csv.writer(dest, lineterminator="\n")
        writer.writerow(["interval_start_local", "point_id", "interval_minutes", "demand_kw", "data_type"])
        for day in range(30):
            date = start + timedelta(days=day)
            factor = rng.uniform(.35, .52) if date.weekday() > 4 else rng.uniform(.78, .96)
            values = []
            for n, v in enumerate(template):
                kW = v if date.day == 17 else round(max(12, v * factor) + rng.uniform(-2, 2), 1)
                stamp = date + timedelta(minutes=n * 15)
                writer.writerow([stamp.isoformat(timespec="minutes"), "SAMPLE-MAIN-01", 15, f"{kW:.1f}", "SIMULATED"])
                values.append(kW)
            days.append(values)
    return days


def render_pdf(sample=None):
    css = (ROOT / "site/app/globals.css").read_text().split("/* Dark mode")[0]
    palette = {k: HexColor(v) for k, v in re.findall(r"--(\w+): (#[a-f0-9]+)", css)}
    primary, paper, text = [palette[name] for name in ("primary", "background", "text")]
    ink = blend(primary, text, .29)
    blue = blend(primary, text, .80)
    muted = blend(ink, paper, .80)
    line = blend(ink, paper, .46)
    pale = blend(primary, paper, .05)

    for name, weight in [("Barlow", None), ("Manrope", 500), ("ManropeBold", 750)]:
        path = "manrope-latin.woff2" if weight else "barlow-condensed-bold-latin.woff2"
        font = WebFont(PUBLIC / "fonts" / path)
        if weight:
            font = instantiateVariableFont(font, {"wght": weight})
            for record in font["name"].names:
                if record.nameID == 6:
                    record.string = name.encode(record.getEncoding())
        font.recalcTimestamp = False
        font.flavor = None
        stream = BytesIO()
        font.save(stream)
        stream.seek(0)
        pdfmetrics.registerFont(TTFont(name, stream))
    filename = "sample-load-study-report.pdf" if sample else "shaffer-load-study-scope.pdf"
    c = canvas.Canvas(str(DEST / filename), pagesize=letter,
                      pageCompression=1, invariant=1, lang="en-US")
    c.setTitle("Electrical load study | Request for quote")
    c.setAuthor("Shaffer Construction, Inc.")
    c.setSubject("Field monitoring scope sheet for engineers and facilities teams in Los Angeles")
    width, height = letter
    left, right = 38, width - 38

    def label(x, y, string, size=10, face="Manrope", color=ink, end=None):
        extent = pdfmetrics.stringWidth(string, face, size)
        assert x + extent <= (end or right) + .1, string
        c.setFillColor(color)
        c.setFont(face, size)
        c.drawString(x, height - y, string)

    def link(x, y, string, target, size=10, color=blue):
        label(x, y, string, size, "ManropeBold", color)
        w = pdfmetrics.stringWidth(string, "ManropeBold", size)
        c.linkURL(target, (x, height - y - 3, x + w, height - y + size + 2), relative=0, thickness=0)

    def section(y, numeral, title):
        label(left, y, numeral, 17, "Barlow", blue)
        label(left + 25, y, title, 17, "Barlow")
        x = left + 38 + pdfmetrics.stringWidth(title, "Barlow", 17)
        c.setStrokeColor(blend(ink, paper, .22))
        c.setLineWidth(.6)
        c.line(x, height - y + 5, right, height - y + 5)

    def field(key, title, x, y, w, h=23):
        label(x, y, title, 9.8, "ManropeBold", end=x + w)
        multi = h > 25
        c.acroForm.textfield(name=key, tooltip=title, x=x, y=height - y - h - 6,
                             width=w, height=h, borderWidth=.65, borderStyle="solid",
                             fillColor=pale, borderColor=line, textColor=ink,
                             fontName="Helvetica", fontSize=10,
                             maxlen=int(w / 5.6) * (int((h - 4) / 12) if multi else 1),
                             fieldFlags="multiline" if multi else "")

    c.drawImage(ImageReader(str(PUBLIC / "images/services/shaffer-440.webp")),
                left - 3, height - 69, 143, 47.8, mask="auto")
    label(362, 40, "LOS ANGELES    /    CSLB #994593    /    C-10", 9.2, "ManropeBold", blue)
    link(362, 57, phone, "tel:" + phone_e164, 9.4, ink)
    link(446, 57, email, f"mailto:{email}?subject={subject}", 9.4, ink)
    c.setFillColor(ink)
    c.rect(0, height - 150, width, 67, stroke=0, fill=1)
    label(left, 113, "ELECTRICAL LOAD STUDY", 29, "Barlow", paper)
    if sample:
        c.setTitle("Simulated electrical load study | Sample data")
        c.setSubject("Example demand report with a matching 30-day CSV file")
        label(456, 112, "SIMULATED DATA", 11, "ManropeBold", paper)
        label(left, 135, "One sample service main   /   June 1–30, 2026   /   Pacific time (UTC–07)", 11, color=paper)
        peaks = [max(day) for day in sample]
        peak = max(peaks)
        day = peaks.index(peak)
        interval = sample[day].index(peak)
        assert (day, interval, peak) == (16, 58, 86)
        values = [value for row in sample for value in row]
        columns = [
            ("HIGHEST 15-MINUTE DEMAND", f"{peak} kW", "June 17 at 14:30"),
            ("MEAN DEMAND", f"{sum(values) / len(values):.1f} kW", "All intervals"),
            ("INTERVALS", f"{len(values):,}", "30 complete days"),
        ]
        for index, (title, value, caption) in enumerate(columns):
            x = left + index * 188
            label(x, 180, title, 9, "ManropeBold", muted)
            label(x, 212, value, 30, "Barlow", blue)
            label(x, 230, caption, 10, color=muted)
        section(269, "01", "DAILY PEAK DEMAND  /  kW")
        section(466, "02", "JUNE 17 DEMAND PROFILE  /  kW")
        x0 = left + 29
        chart_width = right - x0
        for baseline in [398, 590]:
            for tick in [0, 25, 50, 75, 100]:
                y = baseline - tick
                c.setStrokeColor(blend(ink, paper, .18))
                c.setLineWidth(.6)
                c.line(x0, height - y, right, height - y)
                label(left, y + 3, str(tick), 8.5, color=muted)
        step = chart_width / len(peaks)
        for i, v in enumerate(peaks):
            c.setFillColor(ink if i == day else blend(primary, paper, .76))
            c.rect(x0 + (i + .12) * step, height - 398, step * .76, v, fill=1, stroke=0)
            if (i + 1) % 5 == 0 or i in [0, day]:
                label(x0 + (i + .18) * step, 413, str(i + 1), 9, "ManropeBold" if i == day else "Manrope")
        label(left, 433, "June 17 had the highest interval demand. The simulated weekends show lighter use.", 10, color=muted)
        path = c.beginPath()
        for i, value in enumerate(sample[day]):
            x = x0 + chart_width * i / 96
            if i == 0:
                path.moveTo(x, height - 590 + value)
            else:
                path.lineTo(x, height - 590 + value)
        c.setStrokeColor(blue)
        c.setLineWidth(1.75)
        c.drawPath(path)
        peak_x = x0 + chart_width * interval / 96
        c.setFillColor(ink)
        c.circle(peak_x, height - 590 + peak, 3.4, stroke=0, fill=1)
        label(peak_x + 10, 505, "86 kW at 14:30", 9.5, "ManropeBold")
        for hour in [0, 6, 12, 18, 24]:
            x = x0 + chart_width * hour / 24
            label(x - (27 if hour == 24 else 6), 605, f"{hour:02}:00", 9, color=muted)
        label(left, 628, "Each timestamp marks the start of a 15-minute interval. The CSV lists average real power in kW.", 10, color=muted)
        label(left, 644, "Monitoring point SAMPLE-MAIN-01  /  96 readings per day  /  No missing intervals", 10, color=muted)
        c.setFillColor(pale)
        c.rect(left, height - 729, right - left, 65, stroke=0, fill=1)
        label(left + 14, 684, "SIMULATED EXAMPLE ONLY", 10, "ManropeBold", blue)
        label(left + 14, 702, "This fictional dataset cannot establish available capacity. Do not use it for design, permits or", 10)
        label(left + 14, 717, "utility review. Confirm the actual measurements and report format before scheduling.", 10)
        link(left, 756, "Download the sample CSV", "https://shaffercon.com/resources/sample-load-study-15min.csv", 10.5)
        link(224, 756, "Plan a monitoring scope", tracked("sample_report", "referral"), 10.5)
        link(454, 756, "shaffercon.com", "https://shaffercon.com/", 10.5)
        c.save()
        return

    label(445, 112, "REQUEST FOR QUOTE", 11, "ManropeBold", paper)
    label(left, 135, "Fill in what you know. Attach a marked one-line diagram or review comments if available.", 11, color=paper)

    section(180, "01", "PROJECT & CONTACT")
    field("site", "Project name and site address", left, 201, 536)
    field("contact", "Name and company", left, 249, 205)
    field("email", "Email", 255, 249, 190)
    field("phone", "Phone", 457, 249, 117)
    field("purpose", "Proposed change or question the study needs to answer", left, 297, 536)

    section(358, "02", "MONITORING PLAN")
    field("points", "Main, feeder or panel IDs, voltage, phase, rating and any simultaneous readings", left, 380, 536, 44)
    field("duration", "Monitoring duration", left, 449, 165)
    field("interval", "Demand interval", 215, 449, 155)
    field("deadline", "Report needed by", 382, 449, 192)
    label(left, 494, "A typical request is 30 days at 15-minute intervals. Allow extra time for setup, removal and reporting.", 9.6, color=muted)
    field("access", "Operating shifts, shutdowns, seasonal loads, site contact and access restrictions", left, 516, 536, 44)
    field("output", "Required units, time zone, PDF or CSV details and other reviewer requirements", left, 585, 536, 44)
    section(667, "03", "SEND YOUR REQUEST")
    label(left, 687, "Save a copy and email it to our office for pricing and scheduling.", 10.6, color=ink)
    link(left, 709, email, f"mailto:{email}?subject={subject}", 12)
    link(185, 709, phone, "tel:" + phone_e164, 12)
    link(295, 709, "View the online scope guide", tracked("scope_sheet", "referral"), 10.4)
    qr = qrcode.QRCode(box_size=8, border=4, error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(tracked("scope_sheet", "qr"))
    qr.make(fit=True)
    qr_image = qr.make_image().convert("RGB")
    c.drawImage(ImageReader(qr_image), 490, height - 753, 84, 84)
    c.linkURL(tracked("scope_sheet", "referral"), (490, height-753, 574, height-669), thickness=0)
    label(left, 733, "Field monitoring excludes stamped calculations and permit approval. Confirm the", 9.4, color=muted)
    label(left, 746, "monitoring method with the engineer of record and reviewing authority.", 9.4, color=muted)
    label(left, 766, "SHAFFER CONSTRUCTION, INC.     /     SHAFFERCON.COM", 8.8, "ManropeBold", blue)
    c.save()


if __name__ == "__main__":
    vcard()
    render_pdf()
    render_pdf(simulated_data())
