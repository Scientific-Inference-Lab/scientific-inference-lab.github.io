import { getPersonProfileUrls, site } from './data/lab';
import type { loadContent } from './content';
import type { Publication } from './data/publications';

type Content = Awaited<ReturnType<typeof loadContent>>;
export type PageKind = 'home' | 'research' | 'publications' | 'teaching' | 'people' | 'profile' | 'contact' | 'news';

// Google Analytics 4 configuration for the production host.
export const analytics = { id: 'G-H8EZQ381WH', hostname: new URL(site.url).hostname } as const;

const url = (path: string) => new URL(path, site.url).href;
const ids = {
  website: url('/#website'),
  lab: url('/#organization'),
  university: url('/#university'),
  school: url('/#school'),
  // Kept stable: the course sites reference it. It resolves to #pi on /people/.
  pi: url('/people/#pi'),
};

// The visible address is one comma-separated line; structured data splits it
// and fails the build if the recorded format changes.
function postalAddress(pi: Content['pi']) {
  const match = /^(.+), ([^,]+-si), ([^,]+-do) (\d{5}), Republic of Korea$/.exec(pi.address);
  if (!match) throw new Error(`Unrecognised address format: ${pi.address}`);
  const [, street, locality, region, postalCode] = match;
  return { '@type': 'PostalAddress', streetAddress: `${pi.office}, ${street}`, addressLocality: locality, addressRegion: region, postalCode, addressCountry: 'KR' };
}

const doi = (publication: Publication) => publication.bibtex?.match(/\bdoi\s*=\s*\{([^}]+)\}/i)?.[1]?.replace(/\\_/g, '_');

// only a bibliographic date is a publication date. A canonical date
// is used as is; a CV presentation month is never emitted, and falls back to
// an explicit canonical BibTeX year when one exists.
function publicationDate(publication: Publication) {
  if (publication.status !== 'published') return undefined;
  if (publication.publishedOnline) return publication.publishedOnline;
  if (publication.dateType === 'publication') return publication.date;
  return publication.bibtex?.match(/\byear\s*=\s*\{?(\d{4})\}?/i)?.[1];
}

function article(publication: Publication, pi: Content['pi']) {
  const identifier = doi(publication);
  const published = publicationDate(publication);
  const bookChapter = publication.type === 'Book chapter';
  return {
    '@type': bookChapter ? 'Chapter' : 'ScholarlyArticle',
    '@id': url(`/publications/#${publication.id}`),
    headline: publication.title,
    name: publication.title,
    author: publication.authors.map(name => name === pi.name ? { '@id': ids.pi } : { '@type': 'Person', name }),
    isPartOf: { '@type': bookChapter ? 'Book' : publication.category === 'journal' ? 'Periodical' : 'CreativeWork', name: publication.venueName, alternateName: publication.venue },
    ...(published ? { datePublished: published } : {}),
    url: publication.url,
    ...(identifier ? { sameAs: `https://doi.org/${identifier}` } : {}),
  };
}

// schema.org puts `instructor` on CourseInstance, not Course; the instance
// carries no term because the page states none.
function course(entry: Content['courses'][number]) {
  return {
    '@type': 'Course',
    '@id': url(`/teaching/#${entry.id}`),
    name: entry.title,
    alternateName: entry.koreanTitle,
    description: entry.description,
    inLanguage: 'ko',
    url: entry.url,
    provider: { '@id': ids.university },
    hasCourseInstance: { '@type': 'CourseInstance', instructor: { '@id': ids.pi } },
  };
}

// One JSON-LD graph per page. It restates facts that the site already shows
// (no telephone number, no names absent from the pages).
export function structuredData(kind: PageKind, page: { path: string; title: string; description: string }, content: Content, image?: string) {
  const { pi, programs, publications, courses, recognition } = content;
  // The prospective-student card is a page placeholder, not a person.
  const members = content.members.filter(member => !member.placeholder);
  const memberRef = (id: string) => ({ '@id': url(`/people/#member-${id}`) });
  const profilePath = '/people/yongkyung-oh/';
  const topics = programs.map(program => program.title);
  const sourceCode = kind === 'publications' ? publications.flatMap(publication => publication.codeUrl ? [{
    '@type': 'SoftwareSourceCode',
    '@id': publication.codeUrl,
    codeRepository: publication.codeUrl,
    isBasedOn: { '@id': url(`/publications/#${publication.id}`) },
  }] : []) : [];
  const pageTypes: Record<PageKind, string> = { home: 'WebPage', research: 'WebPage', publications: 'CollectionPage', teaching: 'CollectionPage', people: 'CollectionPage', profile: 'ProfilePage', contact: 'ContactPage', news: 'CollectionPage' };
  const webpage = {
    '@type': pageTypes[kind],
    '@id': url(`${page.path}#webpage`),
    url: url(page.path),
    name: page.title,
    description: page.description,
    inLanguage: 'en',
    isPartOf: { '@id': ids.website },
    about: { '@id': kind === 'profile' ? ids.pi : ids.lab },
    ...(kind === 'profile' ? { mainEntity: { '@id': ids.pi } } : {}),
    ...(kind === 'people' ? { mainEntity: { '@type': 'ItemList', numberOfItems: members.length + 1, itemListElement: [ids.pi, ...members.map(member => url(`/people/#member-${member.id}`))].map((id, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@id': id } })) } } : {}),
    ...(kind === 'teaching' ? { mainEntity: { '@type': 'ItemList', numberOfItems: courses.length, itemListElement: courses.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, item: course(entry) })) } } : {}),
    ...(kind === 'publications' ? { mainEntity: { '@type': 'ItemList', numberOfItems: publications.length, itemListElement: publications.map((publication, index) => ({ '@type': 'ListItem', position: index + 1, item: article(publication, pi) })) } } : {}),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': ids.website, url: url('/'), name: site.name, description: site.description, inLanguage: 'en', publisher: { '@id': ids.lab } },
      {
        '@type': 'ResearchOrganization',
        '@id': ids.lab,
        name: site.name,
        url: url('/'),
        description: site.scope,
        foundingDate: site.founded,
        email: pi.email,
        address: postalAddress(pi),
        knowsAbout: topics,
        founder: { '@id': ids.pi },
        member: [{ '@id': ids.pi }, ...members.map(member => memberRef(member.id))],
        parentOrganization: { '@id': ids.school },
      },
      { '@type': 'Organization', '@id': ids.school, name: site.school, parentOrganization: { '@id': ids.university } },
      { '@type': 'CollegeOrUniversity', '@id': ids.university, name: site.institution, url: site.universityUrl },
      {
        '@type': 'Person',
        '@id': ids.pi,
        name: pi.name,
        url: url(profilePath),
        jobTitle: pi.role,
        description: pi.shortBio,
        email: `mailto:${pi.email}`,
        worksFor: [{ '@id': ids.lab }, { '@id': ids.university }],
        affiliation: { '@id': ids.school },
        alumniOf: [...new Set(pi.education.map(entry => entry.where))].map(name => ({ '@type': 'CollegeOrUniversity', name })),
        award: recognition.filter(item => !('scheduled' in item && item.scheduled))
          .map(item => `${item.title}, ${item.organizer}, ${item.month} ${item.year}`),
        knowsAbout: topics,
        sameAs: getPersonProfileUrls(),
        ...(image ? { image } : {}),
      },
      ...members.map(member => ({
        '@type': 'Person',
        '@id': url(`/people/#member-${member.id}`),
        name: member.name,
        jobTitle: member.role,
        memberOf: { '@id': ids.lab },
        ...(member.summary ? { description: member.summary } : {}),
        ...(member.links ? { sameAs: Object.values(member.links).filter(Boolean) } : {}),
      })),
      ...sourceCode,
      webpage,
    ],
  };
}

// Serialise for a <script type="application/ld+json"> body without allowing "</script>".
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
