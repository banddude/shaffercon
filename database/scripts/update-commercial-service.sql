-- Source copy for the database-backed commercial landing page.
-- Applied to data/site.db. Existing slugs, section orders and links stay in place.
BEGIN;

UPDATE pages_all
SET meta_title = 'Commercial Electrician in Los Angeles | Shaffer Construction',
    meta_description = 'Los Angeles commercial electrician for tenant improvements, industrial equipment, load studies, panel upgrades and repairs. Request a project quote.'
WHERE id = 3794 AND slug = 'commercial-service';

UPDATE service_landing_pages
SET page_title = 'Commercial electrician in Los Angeles',
    hero_text = 'Opening a tenant space, adding production equipment or upgrading a panel? We plan and install power for offices, restaurants, warehouses and industrial facilities across Greater LA.'
WHERE id = 2 AND slug = 'commercial-service';

UPDATE service_landing_sections
SET heading = 'Tenant improvements',
    content = 'Start with the floor plan, equipment list and move-in date. We can price new circuits for a restaurant kitchen, office remodel or retail build-out and coordinate access with the building manager.'
WHERE id = 8 AND landing_page_id = 2;

UPDATE service_landing_sections
SET heading = 'Industrial equipment',
    content = 'For a new machine, compressor or refrigeration unit, send the equipment specifications and proposed location. We’ll review the feeder, power requirements and available installation windows around your shifts.'
WHERE id = 9 AND landing_page_id = 2;

UPDATE service_landing_sections
SET heading = 'Switchboards, feeders and panels',
    content = 'If the existing load is unclear, we can record demand at the points your engineer identifies. Compare the measured peaks with the proposed equipment before committing to a larger electrical service.'
WHERE id = 10 AND landing_page_id = 2;

UPDATE service_landing_sections
SET heading = 'Repairs and maintenance',
    content = 'Tell us which equipment or areas are affected, when the problem started and whether the business is operating. We coordinate troubleshooting, lighting repairs and code corrections with your site contact.'
WHERE id = 11 AND landing_page_id = 2;

UPDATE service_landing_sections
SET heading = 'When to measure demand',
    content = '<p>A new tenant may draw power from a shared switchboard and a dedicated feeder. A utility bill for the whole building may leave the feeder’s demand unknown. Ask the design team which points need readings and whether those readings must be simultaneous.</p><p>For an industrial site, a shutdown or a light production week can hide the busiest shift. Tell us about seasonal equipment and upcoming closures so we can plan a representative recording period with your engineer.</p>'
WHERE id = 12 AND landing_page_id = 2;

UPDATE service_landing_sections
SET heading = 'What to send for pricing',
    content = '<p>Start with the job address, proposed changes and target date. Include a one-line diagram, equipment schedule or plan check comment if available. For occupied buildings, let us know who controls access and when an outage could be scheduled. We’ll confirm the scope, permit responsibilities and next steps with you.</p>'
WHERE id = 13 AND landing_page_id = 2;

COMMIT;
