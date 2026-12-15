# Shaffer Construction

[shaffercon.com](https://shaffercon.com/) is the website for Shaffer Construction, Inc., a Los Angeles electrical and general contractor, CSLB #994593.

## Electrical load monitoring resources

Engineers, contractors and facilities teams can use the [field monitoring guide](https://shaffercon.com/electrical-load-studies/for-engineers/?utm_source=github&utm_medium=referral&utm_campaign=load_studies) to specify a main, feeder or panel study. The guide includes a one-page fillable scope sheet, office contact card and a request for pricing you can copy into a bid package.

### Sample data for testing a spreadsheet

The [example report and CSV](https://shaffercon.com/electrical-load-studies/for-engineers/#example) use **simulated data**. There are no customer records in this example. It cannot establish site capacity or support a permit application.

The [CSV file](site/public/resources/sample-load-study-15min.csv) includes 2,880 consecutive quarter-hour intervals for one fictional main, from June 1 through June 30, 2026, in Los Angeles. For a quick import check, the largest value is 86 kW in the interval beginning June 17 at 14:30 Pacific time.

| Column | Meaning |
| --- | --- |
| `interval_start_local` | ISO 8601 start of the interval, including its UTC offset |
| `point_id` | Identifier of the monitored equipment |
| `interval_minutes` | Duration in minutes |
| `demand_kw` | Average real power during the interval in kilowatts |
| `data_type` | `SIMULATED` on every row |

For a real project, [request an electrical load study](https://shaffercon.com/contact-us/?service=load-study&utm_source=github&utm_medium=referral&utm_campaign=load_studies). Keep customer drawings, addresses and contact information out of public issues.

## Building the website

The Next.js application generates static pages. Install the project dependencies in `site/` with `npm ci`, then run `npm run dev` for local development or `npm run build` to produce `site/out/`.

To regenerate the public monitoring files, see [the resource generator](scripts/generate_load_study_resources.py). The sample graph on the site and in the PDF both use [the same fictional day](site/app/electrical-load-studies/example-day.json).
