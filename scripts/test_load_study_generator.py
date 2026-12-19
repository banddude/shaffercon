"""Unit and integration tests for Shaffer Construction dual-recorder load study generator."""
from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest
import zipfile

try:
    from pypdf import PdfReader  # type: ignore
except ImportError:
    import base64
    import re
    import zlib

    class _FallbackPage:
        def __init__(self, text: str) -> None:
            self._text = text

        def extract_text(self) -> str:
            return self._text

    class PdfReader:  # type: ignore
        """Minimal stdlib ReportLab PDF inspector used when pypdf is not installed locally."""

        def __init__(self, path: str) -> None:
            raw = Path(path).read_bytes()
            page_count = len(re.findall(rb"/Type\s*/Page\b(?!s)", raw))
            chunks: list[str] = []
            for m in re.finditer(rb"stream[\r\n]+(.*?)[\r\n]*endstream", raw, re.DOTALL):
                blob = m.group(1).strip()
                dec_bytes = blob
                if blob.endswith(b"~>"):
                    try:
                        dec_bytes = base64.a85decode(blob[:-2], foldspaces=True)
                    except ValueError:
                        dec_bytes = blob
                try:
                    dec = zlib.decompress(dec_bytes).decode("latin-1", errors="ignore")
                except zlib.error:
                    dec = dec_bytes.decode("latin-1", errors="ignore")
                for lit in re.findall(r"\((?:\\.|[^\\)])*\)", dec):
                    s = (
                        lit[1:-1]
                        .replace(r"\(", "(")
                        .replace(r"\)", ")")
                        .replace(r"\\", "\\")
                    )
                    chunks.append(s)
            combined = "\n".join(chunks)
            self.pages = [_FallbackPage(combined) for _ in range(max(page_count, 1))]
            self._fields = {
                m.group(1).decode("latin-1"): True
                for m in re.finditer(rb"/T\s*\(([^)]+)\)", raw)
            }

        def get_fields(self) -> dict[str, bool]:
            return dict(self._fields)

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from generate_load_study_resources import (  # noqa: E402
    load_company_config,
    main as cli_main,
    regenerate_public_resources,
    render_load_study_report_pdf,
    render_scope_pdf,
)
from load_study_recorders import (  # noqa: E402
    load_recorder_file,
    write_normalized_csv,
)


def _build_minimal_pel103_xlsx(target: Path) -> None:
    """Create a realistic stdlib-only AEMC PEL 103 .xlsx archive (Configuration + Summary + Event Log)."""
    content_types = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>"""
    root_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"""
    workbook = """<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Configuration" sheetId="1" r:id="rId1"/>
    <sheet name="Summary" sheetId="2" r:id="rId2"/>
    <sheet name="Event Log" sheetId="3" r:id="rId3"/>
  </sheets>
</workbook>"""
    wb_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
</Relationships>"""

    def make_sheet(rows: list[list[str]]) -> str:
        xml_rows = []
        for r_idx, row in enumerate(rows, start=1):
            cells = []
            for c_idx, val in enumerate(row):
                col = ""
                n = c_idx + 1
                while n > 0:
                    n, rem = divmod(n - 1, 26)
                    col = chr(65 + rem) + col
                esc = (
                    str(val)
                    .replace("&", "&amp;")
                    .replace("<", "&lt;")
                    .replace(">", "&gt;")
                )
                cells.append(f'<c r="{col}{r_idx}" t="inlineStr"><is><t>{esc}</t></is></c>')
            xml_rows.append(f'<row r="{r_idx}">{"".join(cells)}</row>')
        return (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            f'<sheetData>{"".join(xml_rows)}</sheetData></worksheet>'
        )

    config_rows = [
        ["Session Configuration"],
        ["PEL model", "PEL103"],
        ["PEL serial number", "164866UJH"],
        ["Session name", "Panel K2 Anaheim"],
        ["Electrical hook-up", "3-phase 4-wire Y"],
        ["Aggregation period", "5 min"],
        ["Nominal frequency", "60 Hz"],
        ["Current sensor I1", "MA193/MA194"],
        ["Line flexible sensor range", "2,000 A"],
    ]

    summary_rows = [
        ["Summary"],
        ["Date", "Time", "V1-N (5m)", "V2-N (5m)", "V3-N (5m)", "V1-2 (5m)", "I1 (5m)", "I2 (5m)", "I3 (5m)", "IN (5m)", "PT+ (W Load) (5m)", "ST+ (VA Load) (5m)", "PFT+ (Load) (5m)"],
        ["", "", "V", "V", "V", "V", "A", "A", "A", "A", "W", "VA", ""],
        ["10/27/2026", "7:30:00 AM", "121.0", "120.8", "121.2", "209.5", "40.0", "38.0", "42.0", "12.0", "14000", "15000", "0.93"],
        ["10/27/2026", "7:35:00 AM", "121.1", "120.9", "121.0", "209.6", "50.0", "48.0", "52.0", "14.0", "18000", "19000", "0.95"],
        ["10/27/2026", "7:40:00 AM", "121.2", "121.0", "121.1", "209.8", "60.0", "58.0", "62.0", "16.0", "20000", "21000", "0.95"],
        ["10/27/2026", "7:45:00 AM", "121.0", "120.7", "121.0", "209.4", "55.0", "50.0", "58.0", "15.0", "19000", "20000", "0.95"],
        ["10/27/2026", "7:50:00 AM", "120.9", "120.8", "120.9", "209.3", "30.0", "28.0", "32.0", "9.0", "10000", "11000", "0.91"],
        ["10/27/2026", "7:55:00 AM", "121.0", "121.0", "121.1", "209.5", "33.0", "31.0", "35.0", "10.0", "11000", "12000", "0.92"],
        ["10/27/2026", "8:00:00 AM", "121.1", "120.9", "121.0", "209.6", "36.0", "34.0", "38.0", "11.0", "12000", "13000", "0.92"],
        ["10/27/2026", "8:05:00 AM", "- - -", "# # #", "- - -", "- - -", "- - -", "- - -", "- - -", "- - -", "- - -", "- - -", "- - -"],
    ]
    event_rows = [
        ["Event Log"],
        ["Date", "Time", "Event"],
        ["10/27/2026", "7:25:00 AM", "Start of recording"],
    ]

    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", root_rels)
        zf.writestr("xl/workbook.xml", workbook)
        zf.writestr("xl/_rels/workbook.xml.rels", wb_rels)
        zf.writestr("xl/worksheets/sheet1.xml", make_sheet(config_rows))
        zf.writestr("xl/worksheets/sheet2.xml", make_sheet(summary_rows))
        zf.writestr("xl/worksheets/sheet3.xml", make_sheet(event_rows))


class LoadStudyGeneratorTests(unittest.TestCase):
    def test_aemc_pel103_xlsx_5min_rollup_and_pdf(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            xlsx_path = tmp_dir / "pel103_test.xlsx"
            _build_minimal_pel103_xlsx(xlsx_path)

            ds = load_recorder_file(xlsx_path)
            self.assertEqual(ds.recorder_type, "aemc_pel103")
            self.assertEqual(ds.serial_number, "164866UJH")
            self.assertEqual(ds.nominal_voltage, "208Y/120V")
            self.assertEqual(ds.interval_minutes, 15)
            self.assertEqual(len(ds.intervals), 2)
            self.assertEqual(ds.partial_intervals_skipped, 1)
            self.assertAlmostEqual(ds.peak_kw, 19.0, places=3)
            self.assertAlmostEqual(ds.nec_220_87_kw, 23.75, places=3)
            self.assertAlmostEqual(ds.native_peak_kw or 0.0, 20.0, places=3)

            pdf_out = tmp_dir / "pel_report.pdf"
            csv_out = tmp_dir / "pel_15min.csv"
            rc = cli_main(
                [
                    "--input",
                    str(xlsx_path),
                    "--output-pdf",
                    str(pdf_out),
                    "--output-csv",
                    str(csv_out),
                    "--client",
                    "Acies Engineering",
                    "--panel-rating",
                    "225",
                ]
            )
            self.assertEqual(rc, 0)
            reader = PdfReader(str(pdf_out))
            self.assertEqual(len(reader.pages), 2)
            full_text = "\n".join(page.extract_text() or "" for page in reader.pages)
            self.assertIn("Shaffer Construction", full_text)
            self.assertIn("LICENSE #994593", full_text)
            self.assertIn("AEMC PEL 103 (SN 164866UJH)", full_text)
            self.assertIn("23.75 kW", full_text)
            self.assertIn("ASSUMPTIONS", full_text)
            self.assertIn("EXCLUSIONS", full_text)
            self.assertNotIn("\u2014", full_text)
            self.assertTrue(csv_out.is_file())

    def test_aemc_pel103_csv_delimited_export(self) -> None:
        csv_text = "\n".join(
            [
                "Date,Time,V1-N (15m),V2-N (15m),V3-N (15m),I1 (15m),I2 (15m),I3 (15m),PT+ (W Load) (15m),ST+ (VA Load) (15m)",
                ",,V,V,V,A,A,A,W,VA",
                "11/01/2026,00:15:00,277.4,278.0,277.1,52.0,50.0,51.0,41500,43200",
                "11/01/2026,00:30:00,277.8,278.1,277.5,64.0,62.0,63.0,51200,53000",
            ]
        )
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "pel_summary.csv"
            p.write_text(csv_text, encoding="utf-8")
            ds = load_recorder_file(p)
            self.assertEqual(ds.recorder_type, "aemc_pel103")
            self.assertEqual(ds.nominal_voltage, "480Y/277V")
            self.assertEqual(len(ds.intervals), 2)
            self.assertAlmostEqual(ds.peak_kw, 51.2, places=2)

    def test_hioki_3169_20_pccard_sentinels_stop_flush_and_multicircuit(self) -> None:
        hioki_csv = "\n".join(
            [
                '"HIOKI 3169-20","Clamp On Power HiTester"',
                '"SERIAL","130533160"',
                '"CIRCUIT","1, 2"',
                '"WIRING","3P4W"',
                '"FREQUENCY","60Hz"',
                '"INTERVAL","15min"',
                '"U RANGE","300V"',
                '"I RANGE","500A, 500A"',
                '"VT(PT)","1.00"',
                '"CT","1.00, 1.00"',
                "2026/09/15,11:38:01,START",
                "DATE,TIME,ETIME,STATUS,U1_AVE[V],U2_AVE[V],U3_AVE[V],I1_AVE[A]_1,I2_AVE[A]_1,I3_AVE[A]_1,P_DEM[W]_1,S_DEM[VA]_1,PF_DEM_1,P_DEM[W]_2,S_DEM[VA]_2",
                "2026/09/15,11:38:01,00000:00:00,00000000,+2.7910E+02,+2.8010E+02,+2.7890E+02,+8.1000E+01,+7.9000E+01,+8.0000E+01,+000000E+99,+000000E+99,+000000E+99,+000000E+99,+000000E+99",
                "2026/09/15,11:53:01,00000:15:00,00000000,+2.7940E+02,+2.8020E+02,+2.7910E+02,+8.4000E+01,+8.2000E+01,+8.3000E+01,+4.6000E+04,+6.4500E+04,+7.1318E-01,+1.2000E+04,+1.5000E+04",
                "2026/09/15,12:08:01,00000:30:00,00000000,+2.7980E+02,+2.8050E+02,+2.7950E+02,+9.8820E+01,+9.5400E+01,+9.8420E+01,+5.8030E+04,+8.1650E+04,+7.1072E-01,+1.4000E+04,+1.7000E+04",
                "2026/09/15,12:17:00,00000:38:59,00000000,+2.7950E+02,+2.8000E+02,+2.7920E+02,+7.0000E+01,+6.8000E+01,+6.9000E+01,+3.9000E+04,+5.2000E+04,+7.5000E-01,+1.0000E+04,+1.2000E+04",
                "2026/09/15,12:17:00,STOP",
            ]
        )
        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            p = tmp_dir / "1399 S Roxbury Panel 3HA.CSV"
            p.write_text(hioki_csv, encoding="ascii")

            ds1 = load_recorder_file(p)
            self.assertEqual(ds1.recorder_type, "hioki_3169_20")
            self.assertEqual(ds1.serial_number, "130533160")
            self.assertEqual(ds1.point_id, "PANEL-3HA")
            self.assertEqual(ds1.nominal_voltage, "480Y/277V")
            self.assertEqual(len(ds1.intervals), 2)
            self.assertEqual(ds1.partial_intervals_skipped, 1)
            self.assertAlmostEqual(ds1.min_kw, 46.0, places=2)
            self.assertAlmostEqual(ds1.peak_kw, 58.03, places=2)
            self.assertAlmostEqual(ds1.nec_220_87_kw, 72.5375, places=3)
            self.assertEqual(ds1.max_phase_currents[:3], (98.82, 95.4, 98.42))

            ds_sum = load_recorder_file(p, circuit="sum")
            self.assertAlmostEqual(ds_sum.peak_kw, 72.03, places=2)

            pdf_out = tmp_dir / "hioki_report.pdf"
            company = load_company_config()
            render_load_study_report_pdf(ds1, company, pdf_out)
            reader = PdfReader(str(pdf_out))
            self.assertEqual(len(reader.pages), 2)
            txt = "\n".join(pg.extract_text() or "" for pg in reader.pages)
            self.assertIn("Hioki 3169-20 (SN 130533160)", txt)
            self.assertIn("58.03 kW", txt)
            self.assertIn("72.54 kW", txt)
            self.assertNotIn("\u2014", txt)

    def test_public_resources_and_fillable_scope_acroform(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            outputs = regenerate_public_resources(tmp_dir)
            for path in outputs.values():
                self.assertTrue(path.is_file() and path.stat().st_size > 200)

            scope_reader = PdfReader(str(outputs["scope_pdf"]))
            self.assertEqual(len(scope_reader.pages), 1)
            fields = scope_reader.get_fields() or {}
            expected_fields = {
                "site",
                "contact",
                "email",
                "phone",
                "purpose",
                "points",
                "duration",
                "interval",
                "deadline",
                "access",
                "output",
            }
            self.assertTrue(expected_fields.issubset(set(fields.keys())))

            sample_reader = PdfReader(str(outputs["sample_report_pdf"]))
            self.assertEqual(len(sample_reader.pages), 2)
            for reader in (scope_reader, sample_reader):
                txt = "\n".join(pg.extract_text() or "" for pg in reader.pages)
                self.assertIn("Shaffer Construction", txt)
                self.assertIn("LICENSE #994593", txt)
                self.assertNotIn("\u2014", txt)

            ds = load_recorder_file(outputs["csv"])
            self.assertEqual(len(ds.intervals), 2880)
            self.assertAlmostEqual(ds.peak_kw, 86.0, places=1)
            rt_csv = tmp_dir / "roundtrip.csv"
            write_normalized_csv(ds, rt_csv, minimal_public_schema=True)
            self.assertEqual(outputs["csv"].read_text(), rt_csv.read_text())


if __name__ == "__main__":
    unittest.main()
