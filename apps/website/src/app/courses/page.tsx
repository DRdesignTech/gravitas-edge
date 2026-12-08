'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import { goBackInApp, useCanGoBack } from '@/lib/navigation';
import { scrollToAnchor } from '@/lib/scroll';
import {
  COURSE_FORMATS,
  COURSE_LEVELS,
  COURSE_PROVIDERS,
  COURSE_SECTIONS,
  COURSES_CATALOG,
  CatalogCourse,
  CourseCategory,
  CourseFormat,
  CourseLevel,
  CourseProvider,
  CourseSectionMeta,
} from '@/data/courses-catalog';
import {
  HiAcademicCap,
  HiArrowLeft,
  HiArrowPath,
  HiArrowTopRightOnSquare,
  HiBanknotes,
  HiClock,
  HiCloud,
  HiCog6Tooth,
  HiCpuChip,
  HiGlobeAlt,
  HiMagnifyingGlass,
  HiMegaphone,
  HiShieldCheck,
  HiSparkles,
  HiTrophy,
} from 'react-icons/hi2';

const LEVEL_BADGE_STYLES: Record<CourseLevel, string> = {
  'Early Career': 'border-sky-400/40 bg-sky-950/80 text-sky-200',
  Management: 'border-emerald-400/40 bg-emerald-950/80 text-emerald-200',
  Leadership: 'border-[#F0C27B]/50 bg-[#061B36]/85 text-[#F0C27B]',
  Executive: 'border-[#F0C27B]/65 bg-[#D6952F] text-[#061B36]',
};

const SECTION_ICONS: Record<CourseCategory, typeof HiTrophy> = {
  'Leadership & Strategy': HiTrophy,
  'AI, Data & Engineering': HiCpuChip,
  'Finance, FinTech & Risk': HiBanknotes,
  'Product & Operations': HiCog6Tooth,
  'Cloud & Cybersecurity': HiCloud,
  'Growth, Sales & People': HiMegaphone,
};

const POPULAR_SEARCHES = [
  'Generative AI',
  'Executive Strategy',
  'Private Equity',
  'AWS Architect',
  'Supply Chain',
  'People Analytics',
];

const FEATURED_PARTNERS = [
  'Coursera',
  'edX',
  'Microsoft Learn',
  'Wharton',
  'Yale University',
  'INSEAD',
  'DeepLearning.AI',
  'Google Cloud',
  'AWS',
];

function AggregatorCourseCard({ course }: { course: CatalogCourse }) {
  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E9E5DC] bg-white font-sans shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#D6952F]/70 hover:shadow-card-hover dark:border-[#1E3557] dark:bg-[#0E2340]">
      <div>
        {/* 16:9 Course Cover Image with Aggregator Overlay Badges */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#061B36]">
          <img
            src={course.image}
            alt={course.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#061B36]/90 via-[#061B36]/25 to-[#061B36]/35"
          />

          {/* Top Row: Provider + Seniority Level */}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#061B36]/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
              <HiGlobeAlt className="h-3 w-3 text-[#F0C27B]" />
              <span>{course.provider}</span>
            </span>

            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md ${LEVEL_BADGE_STYLES[course.level]}`}
            >
              {course.level}
            </span>
          </div>

          {/* Bottom Scrim: Partner University / Organization + Featured Marker */}
          <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
            <p className="min-w-0 truncate text-xs font-bold text-white drop-shadow-sm">
              {course.partner}
            </p>
            {course.featured && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D6952F] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#061B36]">
                <HiSparkles className="h-3 w-3" />
                <span>Top Pick</span>
              </span>
            )}
          </div>
        </div>

        {/* Course Body */}
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#5B6479] dark:text-slate-400">
            <span className="uppercase tracking-[0.06em] text-[#C8842D] dark:text-[#F0C27B]">
              {course.format}
            </span>
            <span className="inline-flex items-center gap-1">
              <HiClock className="h-3.5 w-3.5 text-[#D6952F]" />
              <span>{course.duration}</span>
            </span>
          </div>

          <h3 className="mt-2 font-sans text-base sm:text-[17px] font-bold leading-snug tracking-tight text-[#061B36] group-hover:text-[#9C6424] dark:text-white dark:group-hover:text-[#F0C27B] transition-colors">
            {course.title}
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5B6479] dark:text-slate-300">
            {course.description}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {course.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-[#E9E5DC] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* External Provider Action Footer */}
      <div className="border-t border-[#E9E5DC]/80 bg-[#FAF8F5]/70 px-5 py-3.5 dark:border-[#1E3557] dark:bg-[#081B33]/60">
        <a
          href={course.courseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#061B36] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#F0C27B] shadow-2xs transition hover:bg-[#0D2B52] dark:bg-[#D6952F] dark:text-[#061B36] dark:hover:bg-[#E5A944] no-underline"
        >
          <span>Go to {course.provider} Course</span>
          <HiArrowTopRightOnSquare className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </article>
  );
}

function SectionTrackBlock({
  meta,
  courses,
  shaded,
}: {
  meta: CourseSectionMeta;
  courses: CatalogCourse[];
  shaded: boolean;
}) {
  if (courses.length === 0) return null;
  const Icon = SECTION_ICONS[meta.category];

  return (
    <section
      id={`track-${meta.slug}`}
      className={`border-t border-[#E9E5DC] dark:border-[#1E3557] ${
        shaded ? 'bg-[#F8F6F0] dark:bg-[#08172E]' : 'bg-[#FEFDF9] dark:bg-[#06142A]'
      }`}
    >
      <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#061B36] text-[#F0C27B] shadow-sm dark:bg-[#152E50]">
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C8842D] dark:text-[#F0C27B]">
                {meta.eyebrow}
              </p>
              <h2 className="mt-0.5 font-sans text-xl sm:text-2xl font-bold tracking-tight text-[#061B36] dark:text-white">
                {meta.category}
              </h2>
              <p className="mt-1 text-sm text-[#5B6479] dark:text-slate-300">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="rounded-full border border-[#E9E5DC] bg-white px-3 py-1 text-xs font-bold text-[#061B36] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-[#F0C27B]">
              {courses.length} {courses.length === 1 ? 'Course' : 'Courses'}
            </span>
            <a
              href={meta.exploreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/45 bg-white px-3.5 py-1 text-xs font-bold text-[#9C6424] hover:bg-[#FFF3D9] dark:bg-[#0E2340] dark:text-[#F0C27B] dark:hover:bg-[#152E50] no-underline transition-colors"
            >
              <span>Browse More on Coursera</span>
              <HiArrowTopRightOnSquare className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <AggregatorCourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function CoursesPage() {
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'ALL'>('ALL');
  const [selectedProvider, setSelectedProvider] = useState<CourseProvider | 'ALL'>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | 'ALL'>('ALL');
  const [selectedFormat, setSelectedFormat] = useState<CourseFormat | 'ALL'>('ALL');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: COURSES_CATALOG.length };
    for (const c of COURSES_CATALOG) {
      counts[c.category] = (counts[c.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COURSES_CATALOG.filter((c) => {
      if (selectedCategory !== 'ALL' && c.category !== selectedCategory) return false;
      if (selectedProvider !== 'ALL' && c.provider !== selectedProvider) return false;
      if (selectedLevel !== 'ALL' && c.level !== selectedLevel) return false;
      if (selectedFormat !== 'ALL' && c.format !== selectedFormat) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.partner.toLowerCase().includes(q) ||
        c.provider.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [search, selectedCategory, selectedProvider, selectedLevel, selectedFormat]);

  const featuredCourses = useMemo(() => COURSES_CATALOG.filter((c) => c.featured), []);

  const visibleSections = useMemo(() => {
    return COURSE_SECTIONS.map((meta) => ({
      meta,
      courses: filteredCourses.filter((c) => c.category === meta.category),
    })).filter((section) => section.courses.length > 0);
  }, [filteredCourses]);

  const hasFilters =
    search.trim() !== '' ||
    selectedCategory !== 'ALL' ||
    selectedProvider !== 'ALL' ||
    selectedLevel !== 'ALL' ||
    selectedFormat !== 'ALL';

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('ALL');
    setSelectedProvider('ALL');
    setSelectedLevel('ALL');
    setSelectedFormat('ALL');
  };

  return (
    <div className="min-h-screen bg-[#FEFDF9] font-sans text-[#1A2236] dark:bg-[#06142A] dark:text-[#EAEFFB]">
      {/* 1. AGGREGATOR HERO & PARTNER DIRECTORY BAR */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061B36] via-[#092244] to-[#0A2645] pb-8 pt-6 text-white sm:pb-10 sm:pt-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#D6952F]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs tone="dark" items={[{ label: 'Home', href: '/' }, { label: 'Courses' }]} />

            <button
              type="button"
              onClick={() => goBackInApp(router, '/')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-[#F0C27B] hover:border-[#F0C27B]/50 hover:bg-white/[0.12] hover:text-white transition-colors cursor-pointer"
            >
              <HiArrowLeft className="h-3.5 w-3.5" />
              <span>{hasPrevPage ? 'Back' : 'Back to Home'}</span>
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C27B]/40 bg-[#F0C27B]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F0C27B]">
                <HiAcademicCap className="h-3.5 w-3.5" />
                <span>Third-Party Course Aggregator</span>
              </span>

              <h1 className="mt-3 font-sans text-2xl font-bold leading-[1.18] tracking-[-0.02em] text-white sm:text-3xl lg:text-[2.45rem]">
                Compare Top Career Courses Across Global Platforms
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#C9D3EA]">
                Discover programs from Coursera, edX, Microsoft Learn, and leading universities
                organized section-by-section across every seniority band. Pick any course to study
                directly on the official provider website.
              </p>

              {/* Popular Topics Bar (Classic Aggregator Shortcut Pattern) */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#AEB9D6]">
                  Trending:
                </span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSearch(search === term ? '' : term)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      search.toLowerCase() === term.toLowerCase()
                        ? 'border-[#F0C27B] bg-[#D6952F] text-[#061B36]'
                        : 'border-white/15 bg-white/[0.06] text-[#E2E8F0] hover:border-[#F0C27B]/60 hover:text-white'
                    }`}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Hero Metrics Grid */}
            <div className="grid grid-cols-3 gap-2.5 lg:col-span-4">
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5 text-center backdrop-blur-md">
                <p className="text-xl sm:text-2xl font-extrabold text-[#F0C27B] leading-none">
                  {COURSES_CATALOG.length}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#C9D3EA]">
                  Curated Courses
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5 text-center backdrop-blur-md">
                <p className="text-xl sm:text-2xl font-extrabold text-[#F0C27B] leading-none">
                  {COURSE_SECTIONS.length}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#C9D3EA]">
                  Tracks
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5 text-center backdrop-blur-md">
                <p className="text-xl sm:text-2xl font-extrabold text-[#F0C27B] leading-none">
                  {COURSE_PROVIDERS.length}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#C9D3EA]">
                  Platforms
                </p>
              </div>
            </div>
          </div>

          {/* Partner Institutions & Platforms Strip */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#F0C27B]">
              Featured Providers &amp; Partners:
            </span>
            {FEATURED_PARTNERS.map((partner) => (
              <button
                key={partner}
                type="button"
                onClick={() => setSearch(partner)}
                className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#F0C27B]/50 hover:text-[#F0C27B] transition-colors cursor-pointer"
              >
                {partner}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FILTER CONTROLS & SECTION JUMP NAVIGATOR */}
      <div className="border-b border-[#E9E5DC] bg-white/95 backdrop-blur-md dark:border-[#1E3557] dark:bg-[#08172E]/95">
        <div className="mx-auto max-w-[1240px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="grid gap-2.5 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-4">
              <HiMagnifyingGlass
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9AC0]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, university, skill..."
                aria-label="Search courses"
                className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] py-2.5 pl-10 pr-3 text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] transition focus:border-[#D6952F] focus:bg-white focus:outline-none dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value as CourseProvider | 'ALL')}
                aria-label="Filter by provider"
                className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#061B36] outline-none transition focus:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white"
              >
                <option value="ALL">All Providers</option>
                {COURSE_PROVIDERS.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as CourseLevel | 'ALL')}
                aria-label="Filter by seniority level"
                className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#061B36] outline-none transition focus:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white"
              >
                <option value="ALL">All Levels</option>
                {COURSE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value as CourseFormat | 'ALL')}
                aria-label="Filter by format"
                className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#061B36] outline-none transition focus:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white"
              >
                <option value="ALL">All Formats</option>
                {COURSE_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2 md:col-span-2 md:justify-end">
              <span className="text-xs font-semibold text-[#5B6479] dark:text-slate-400">
                {filteredCourses.length} / {COURSES_CATALOG.length} courses
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D6952F]/40 px-2.5 py-1.5 text-xs font-bold text-[#9C6424] hover:bg-[#FFF3D9] dark:text-[#F0C27B] dark:hover:bg-[#D6952F]/15 cursor-pointer"
                >
                  <HiArrowPath className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Section Navigation Pills (Isolate track OR jump directly to section when viewing all) */}
          <div className="mt-3.5 flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto sm:overflow-visible pb-0.5 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'border-[#D6952F] bg-[#061B36] text-[#F0C27B]'
                  : 'border-[#E9E5DC] bg-[#FAF8F5] text-[#5B6479] hover:border-[#D6952F]/60 hover:text-[#061B36] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-slate-300'
              }`}
            >
              <HiSparkles className="h-3.5 w-3.5" />
              <span>All Sections ({categoryCounts.ALL})</span>
            </button>

            {COURSE_SECTIONS.map((sec) => {
              const active = selectedCategory === sec.category;
              return (
                <button
                  key={sec.slug}
                  type="button"
                  onClick={() => setSelectedCategory(active ? 'ALL' : sec.category)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-[#D6952F] bg-[#061B36] text-[#F0C27B]'
                      : 'border-[#E9E5DC] bg-[#FAF8F5] text-[#5B6479] hover:border-[#D6952F]/60 hover:text-[#061B36] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-slate-300'
                  }`}
                >
                  {sec.category} ({categoryCounts[sec.category] || 0})
                </button>
              );
            })}

            {!hasFilters && (
              <div className="hidden xl:flex items-center gap-1.5 ml-auto text-[11px] text-[#5B6479] dark:text-slate-400">
                <span className="font-bold uppercase tracking-wider">Jump to:</span>
                {COURSE_SECTIONS.map((sec) => (
                  <button
                    key={`jump-${sec.slug}`}
                    type="button"
                    onClick={() => scrollToAnchor(`track-${sec.slug}`)}
                    className="rounded-md px-2 py-0.5 font-semibold text-[#9C6424] hover:bg-[#FFF3D9] dark:text-[#F0C27B] dark:hover:bg-white/10 cursor-pointer"
                  >
                    {sec.category.split('&')[0].trim()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. FEATURED / EDITOR'S TOP PICKS SECTION (Shown in full section-wise mode) */}
      {!hasFilters && featuredCourses.length > 0 && (
        <section className="bg-[#FEFDF9] dark:bg-[#06142A]">
          <div className="mx-auto max-w-[1240px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C8842D] dark:text-[#F0C27B]">
                  Editor&apos;s Spotlight
                </p>
                <h2 className="mt-0.5 font-sans text-xl sm:text-2xl font-bold tracking-tight text-[#061B36] dark:text-white">
                  Most Popular Executive &amp; AI Programs
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/40 bg-[#FFF8EB] px-3 py-1 text-xs font-bold text-[#9C6424] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiSparkles className="h-3.5 w-3.5" />
                <span>Curated Cross-Industry Picks</span>
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredCourses.map((course) => (
                <AggregatorCourseCard key={`feat-${course.id}`} course={course} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. SECTION-WISE CATEGORY CHAPTERS */}
      {visibleSections.length === 0 ? (
        <section className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E9E5DC] bg-white p-10 text-center shadow-card dark:border-[#1E3557] dark:bg-[#0E2340]">
            <HiAcademicCap className="mx-auto h-10 w-10 text-[#D6952F]" />
            <h2 className="mt-3 text-lg font-bold text-[#061B36] dark:text-white">
              No matching courses found
            </h2>
            <p className="mt-1 text-sm text-[#5B6479] dark:text-slate-400">
              Clear your filters to browse all {COURSES_CATALOG.length} courses across{' '}
              {COURSE_SECTIONS.length} career tracks.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] px-5 py-2.5 text-xs font-bold text-[#F0C27B] hover:bg-[#0D2B52] dark:bg-[#D6952F] dark:text-[#061B36] cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        </section>
      ) : (
        visibleSections.map((section, idx) => (
          <SectionTrackBlock
            key={section.meta.slug}
            meta={section.meta}
            courses={section.courses}
            shaded={idx % 2 === 0}
          />
        ))
      )}

      {/* 5. EXTERNAL PLATFORMS DIRECTORY & TRANSPARENT DISCLOSURE */}
      <section className="border-t border-[#E9E5DC] bg-white dark:border-[#1E3557] dark:bg-[#08172E]">
        <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mb-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C8842D] dark:text-[#F0C27B]">
              External Learning Partners
            </p>
            <h2 className="mt-0.5 font-sans text-lg sm:text-xl font-bold text-[#061B36] dark:text-white">
              Where You Complete Your Enrollment
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                name: 'Coursera',
                detail:
                  'University specializations and career certificates from Wharton, Yale, INSEAD, Google, DeepLearning.AI, and AWS.',
                url: 'https://www.coursera.org/?source=Gravitas+Edge+Consulting',
              },
              {
                name: 'edX',
                detail:
                  'Technical, quantitative finance, and open-source cloud-native credentials backed by MITx, ColumbiaX, and Linux Foundation.',
                url: 'https://www.edx.org/',
              },
              {
                name: 'Microsoft Learn',
                detail:
                  'Role-based official Azure architecture, governance, and enterprise security certification paths directly from Microsoft.',
                url: 'https://learn.microsoft.com/en-us/training/',
              },
            ].map((plat) => (
              <a
                key={plat.name}
                href={plat.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-[#FAF8F5] p-5 transition hover:border-[#D6952F] hover:bg-white dark:border-[#1E3557] dark:bg-[#0E2340] dark:hover:bg-[#132C4E] no-underline"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-[#061B36] group-hover:text-[#9C6424] dark:text-white dark:group-hover:text-[#F0C27B]">
                      {plat.name}
                    </span>
                    <HiArrowTopRightOnSquare className="h-4 w-4 text-[#D6952F]" />
                  </div>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5B6479] dark:text-slate-300">
                    {plat.detail}
                  </p>
                </div>
                <span className="mt-3 text-xs font-bold text-[#9C6424] dark:text-[#F0C27B]">
                  Visit {plat.name} Website →
                </span>
              </a>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#E9E5DC] bg-[#FAF8F5] p-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B]">
                <HiShieldCheck className="h-5 w-5" />
              </span>
              <p className="text-xs sm:text-sm leading-relaxed text-[#5B6479] dark:text-slate-300">
                <strong className="text-[#061B36] dark:text-white">
                  External Provider Disclosure:
                </strong>{' '}
                Course links take you straight to third-party learning websites. Tuition fees,
                schedules, certificates, and refunds are governed by each provider; Gravitas Edge
                may earn an affiliate commission on qualifying enrollments. Courses do not guarantee
                interviews or employment.
              </p>
            </div>

            <Link
              href="/opportunities?freePreview=true"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D6952F] bg-[#FFF8EB] px-4 py-2.5 text-xs font-bold text-[#061B36] hover:bg-[#FDEBC8] dark:bg-[#D6952F]/15 dark:text-[#F0C27B] no-underline"
            >
              <span>Explore Free Preview Roles →</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
