import { COMPANY_SHARE_IMAGE } from "@/app/config";
interface LocalBusinessSchemaProps {
  name?: string;
  description?: string;
  address?: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
  };
  telephone?: string;
  priceRange?: string;
}

// Root-level authority structured data for Shaffer Construction.
// Emits an @graph with Organization + LocalBusiness (Electrician + GeneralContractor)
// + WebSite so every page carries full entity/authority signals for LLM/AI search.
export function LocalBusinessSchema({
  name = "Shaffer Construction, Inc.",
  description = "Los Angeles electrical and general contractor providing electrical load studies, EV charging, commercial and residential electrical work, LED retrofits and facilities service. CSLB #994593.",
  address = {
    streetAddress: "325 N Larchmont Blvd #202",
    addressLocality: "Los Angeles",
    addressRegion: "CA",
    postalCode: "90004",
  },
  telephone = "+1-323-642-8509",
  priceRange = "$$",
}: LocalBusinessSchemaProps = {}) {
  const siteUrl = "https://shaffercon.com";
  const logo = `${siteUrl}/images/shaffer-logo-mini.png`;
  const image = COMPANY_SHARE_IMAGE.url;

  const postalAddress = {
    "@type": "PostalAddress",
    streetAddress: address.streetAddress,
    addressLocality: address.addressLocality,
    addressRegion: address.addressRegion,
    postalCode: address.postalCode,
    addressCountry: "US",
  };

  const geo = {
    "@type": "GeoCoordinates",
    latitude: 34.0736,
    longitude: -118.3215,
  };

  const sameAs = [
    "https://www.facebook.com/shaffercon",
    "https://www.instagram.com/shafferconstructioninc",
    "https://www.linkedin.com/company/shaffer-construction",
    "https://www.youtube.com/@shaffercon",
    "https://www.yelp.com/biz/shaffer-construction-los-angeles",
    "https://maps.google.com/?cid=10835714058578151631",
    "https://www.buildzoom.com/contractor/shaffer-construction-inc-ca",
    "https://www.houzz.com/pro/mike-shaffer52/__public",
    "https://nextdoor.com/page/shaffer-construction-inc-los-angeles-ca/",
    "https://www.bbb.org/us/ca/los-angeles/profile/electrician/shaffer-construction-inc-1216-907071",
    "https://cleanenergyconnection.org/contractor/shaffer-construction-inc",
    "https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/LicenseDetail.aspx?LicNum=994593",
  ];

  const openingHoursSpecification = [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "17:00",
    },
  ];

  const areaServed = [
    "Los Angeles County", "Orange County", "Ventura County", "San Bernardino County",
    "Riverside County", "San Diego County", "Santa Barbara County", "Kern County",
    "San Luis Obispo County", "Fresno County", "Santa Clara County", "Sacramento County",
    "Los Angeles", "Culver City", "Santa Monica", "Beverly Hills", "West Hollywood",
    "Hollywood", "Pasadena", "Altadena", "Burbank", "Glendale", "Long Beach",
    "Pacific Palisades", "Malibu", "Venice", "Brentwood", "Silver Lake",
    "Echo Park", "Los Feliz", "Sherman Oaks", "Studio City", "Encino",
    "Palm Springs", "Temecula", "Murrieta", "Lancaster", "Palmdale", "Victorville",
    "San Luis Obispo", "Bakersfield", "Fresno", "San Francisco Bay Area",
    "San Jose", "Sacramento", "California",
  ].map((n) => ({
    "@type": n === "California" ? "State" : n.endsWith("County") ? "AdministrativeArea" : "Place",
    name: n,
  }));

  const organization = {
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name,
    legalName: "Shaffer Construction, Inc.",
    alternateName: "Shaffer Construction",
    url: siteUrl,
    logo: { "@type": "ImageObject", url: logo, width: 171, height: 180 },
    image,
    description,
    telephone,
    email: "hello@shaffercon.com",
    foundingDate: "2011",
    founder: {
      "@type": "Person",
      name: "Mike Shaffer",
      jobTitle: "Owner & Licensed Contractor",
      worksFor: { "@id": `${siteUrl}/#organization` },
    },
    address: postalAddress,
    sameAs,
    identifier: [
      {
        "@type": "PropertyValue",
        propertyID: "CSLB License",
        name: "California Contractors State License Board",
        value: "994593",
      },
      {
        "@type": "PropertyValue",
        propertyID: "DIR Registration",
        name: "California Department of Industrial Relations",
        value: "1000065014",
      },
    ],
    knowsAbout: [
      "Electrical contracting",
      "EV charging station installation",
      "Level 2 EV chargers",
      "DC fast chargers",
      "Residential electrical",
      "Commercial electrical",
      "Electrical load studies",
      "NEC 220.87 30-day electrical load studies",
      "Zinsco and Federal Pacific panel replacement",
      "LED retrofit",
      "Facilities maintenance",
      "Altadena fire rebuild",
      "Pasadena fire rebuild",
      "Panel upgrades",
      "NEC compliance",
    ],
  };

  const localBusiness = {
    "@type": ["LocalBusiness", "Electrician", "GeneralContractor"],
    "@id": `${siteUrl}/#localbusiness`,
    name,
    description,
    url: siteUrl,
    telephone,
    email: "hello@shaffercon.com",
    priceRange,
    image,
    logo,
    address: postalAddress,
    geo,
    openingHoursSpecification,
    areaServed,
    sameAs,
    parentOrganization: { "@id": `${siteUrl}/#organization` },
    founder: { "@type": "Person", name: "Mike Shaffer" },
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "license",
      name: "California Contractors State License Board (CSLB) License #994593 (Class A General Engineering, Class B General Building, Class C-10 Electrical)",
      recognizedBy: {
        "@type": "GovernmentOrganization",
        name: "California Contractors State License Board",
        url: "https://www.cslb.ca.gov/",
      },
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Electrical & General Contracting Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Residential EV Charger Installation",
            description:
              "Level 2 home EV charger installation including permits, panel upgrades, and load studies across Los Angeles.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Commercial EV Charger Installation",
            description:
              "Level 2 and DC fast charging infrastructure for businesses, fleets, and multi-site operators statewide.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Altadena & Pasadena Fire Rebuilds",
            description:
              "Licensed electrical and general contracting for post-fire rebuilds in Altadena and Pasadena.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Electrical Load Studies",
            url: `${siteUrl}/electrical-load-studies/`,
            description:
              "Field monitoring of service, feeder and panel demand, including 30-day studies with PDF reports and CSV data.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "LED Retrofit",
            description:
              "Energy-efficient LED lighting upgrades with utility rebate handling.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Statewide Facilities Maintenance",
            description:
              "Multi-site electrical maintenance and repair service throughout California.",
          },
        },
      ],
    },
  };

  const website = {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: "Shaffer Construction",
    publisher: { "@id": `${siteUrl}/#organization` },
    inLanguage: "en-US",
  };

  const schema = {
    "@context": "https://schema.org",
    "@graph": [organization, localBusiness, website],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function ServiceSchema({
  serviceName,
  serviceType,
  description,
  location,
}: {
  serviceName: string;
  serviceType: string;
  description: string;
  location: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: `${serviceType} ${serviceName}`,
    name: `${serviceType} ${serviceName} in ${location}`,
    description,
    provider: {
      "@type": ["LocalBusiness", "Electrician", "GeneralContractor"],
      "@id": "https://shaffercon.com/#localbusiness",
      name: "Shaffer Construction",
      telephone: "+1-323-642-8509",
      email: "hello@shaffercon.com",
      url: "https://shaffercon.com",
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        streetAddress: "325 N Larchmont Blvd #202",
        addressLocality: "Los Angeles",
        addressRegion: "CA",
        postalCode: "90004",
        addressCountry: "US",
      },
      identifier: {
        "@type": "PropertyValue",
        propertyID: "CSLB License",
        value: "994593",
      },
    },
    areaServed: {
      "@type": "City",
      name: location,
      containedInPlace: { "@type": "State", name: "California" },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function BreadcrumbSchema({ items }: { items: Array<{ name: string; url: string }> }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `https://shaffercon.com${item.url}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
