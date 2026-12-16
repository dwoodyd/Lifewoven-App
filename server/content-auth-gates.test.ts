import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";

const mocks = vi.hoisted(() => ({
  auth: {
    loading: false,
    isAuthenticated: false,
    user: null as null | { id: number; membershipTier: string },
  },
  storeAccess: undefined as undefined | { level: string },
  products: [] as Array<{ slug: string; isIncluded: boolean }>,
  sanitize: vi.fn((html: string) => html),
}));
vi.mock("../client/src/_core/hooks/useAuth", () => ({ useAuth: () => mocks.auth }));
vi.mock("../client/src/components/Nav", () => ({ default: () => null }));
vi.mock("../client/src/contexts/AdminPreviewContext", () => ({
  useAdminPreview: () => ({ previewAsUser: false, togglePreview: vi.fn() }),
}));
vi.mock("dompurify", () => ({ default: { sanitize: mocks.sanitize } }));
vi.mock("../client/src/lib/secureDownload", () => ({ redeemAndOpenDownload: vi.fn() }));
vi.mock("../client/src/lib/trpc", () => ({
  trpc: {
    store: {
      getAccess: { useQuery: () => ({ data: mocks.storeAccess }) },
      getProducts: { useQuery: () => ({ data: mocks.products }) },
    },
    paypalOrders: {
      getMyOrders: { useQuery: () => ({ data: [] }) },
      reissueDownload: { useMutation: () => ({ mutateAsync: vi.fn() }) },
    },
    system: { trackEvent: { useMutation: () => ({ mutate: vi.fn() }) } },
  },
}));

import ArticleReader, { type ArticleData } from "../client/src/components/ArticleReader";
import CourseDetail from "../client/src/pages/CourseDetail";
import { LIBRARY_ARTICLES } from "../client/src/data/libraryArticles";
import { BTW_ARTICLES } from "../client/src/data/btwArticles";
import {
  alignmentFundamentals,
  alignmentCurrent,
  identityInMotion,
  meaningFoundation,
} from "../client/src/data/courseData";

const article: ArticleData = {
  slug: "private-method",
  title: "Public article title",
  subtitle: "Public article subtitle",
  backHref: "/library",
  backLabel: "Back to Library",
  summary: "UNSAFE SUMMARY PRACTICE",
  sections: [
    { heading: "PRIVATE FIRST HEADING", body: "PRIVATE FIRST BODY", quote: "PRIVATE QUOTE", list: ["PRIVATE PRACTICE"], note: "PRIVATE NOTE" },
    { heading: "PRIVATE SECOND HEADING", body: "PRIVATE SECOND BODY" },
    { heading: "PRIVATE THIRD HEADING", body: "PRIVATE THIRD BODY" },
  ],
  coda: "PRIVATE CODA",
};
const courses = [alignmentFundamentals, alignmentCurrent, identityInMotion, meaningFoundation];

function render(child: ReactNode, path: string) {
  return renderToStaticMarkup(createElement(Router, { ssrPath: path, children: child }));
}
function renderArticle(data: ArticleData = article, path = "/library/private-method?from=state&next=%2Fstory%3Fx%3D1&tag=a+b&tag=c") {
  return render(createElement(ArticleReader, { article: data }), path);
}
function expectSignInLinks(html: string, path: string) {
  const returnTo = encodeURIComponent(path);
  expect(html).toContain(`href="/login?returnTo=${returnTo}"`);
  expect(html).toContain(`href="/signup?returnTo=${returnTo}"`);
  expect(html).toContain("Sign in to practice");
  expect(html).toContain("Create your private space");
  expect(html).toContain('href="/legal/terms"');
  expect(html).toContain('href="/legal/privacy"');
  expect(html).toContain("Manus");
}
function signIn(tier = "explorer") {
  mocks.auth.isAuthenticated = true;
  mocks.auth.user = { id: 1, membershipTier: tier };
}
function expectNoLessonInteriors(html: string) {
  expect(html).not.toContain(">Teaching</p>");
  expect(html).not.toContain("Reflection Questions</p>");
  expect(html).not.toContain("Journal Prompt</p>");
  expect(html).not.toContain("</svg>Daily Practice</p>");
  expect(mocks.sanitize).not.toHaveBeenCalled();
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.loading = false;
  mocks.auth.isAuthenticated = false;
  mocks.auth.user = null;
  mocks.storeAccess = undefined;
  mocks.products = [];
});

describe("article section authentication gate", () => {
  it("shows only the public header, safe introduction and return-aware auth CTAs for guests", () => {
    const html = renderArticle();
    expect(html).toContain(article.title);
    expect(html).toContain(article.subtitle);
    expect(html).toContain("This library piece is part of Lifewoven");
    expectSignInLinks(html, "/library/private-method?from=state&next=%2Fstory%3Fx%3D1&tag=a+b&tag=c");
    expect(html).not.toContain("PRIVATE");
    expect(html).not.toContain("UNSAFE SUMMARY PRACTICE");
    expect(html).not.toContain("Download PDF");
    expect(html).not.toContain("/pricing");
    expect(html).not.toContain("Preview —");
  });

  it.each([0, 1, 2])("withholds short article bodies and coda too (%i sections)", count => {
    const html = renderArticle({ ...article, sections: article.sections.slice(0, count) });
    expect(html).not.toContain("PRIVATE");
    expect(html).not.toContain("Download PDF");
    expect(html).toContain("Sign in to practice");
  });

  it.each([false, true])("never flashes sections or guest CTAs during auth loading (cached session: %s)", cachedSession => {
    if (cachedSession) signIn("oracle");
    mocks.auth.loading = true;
    mocks.storeAccess = { level: "library" };
    const html = renderArticle();
    expect(html).toContain('role="status"');
    expect(html).not.toContain("PRIVATE");
    expect(html).not.toContain("returnTo=");
    expect(html).not.toContain("Download PDF");
  });

  it("does not trust cached library entitlement after sign-out", () => {
    mocks.storeAccess = { level: "library" };
    expect(renderArticle()).not.toContain("PRIVATE");
  });

  it.each([...LIBRARY_ARTICLES, ...BTW_ARTICLES].map(data => [data.slug, data] as const))(
    "does not render any guest article sections for %s",
    (_slug, data) => {
      const html = renderArticle(data, `${data.backHref}/${data.slug}`);
      expect(html).not.toContain('<section class="mb-8">');
      expect(html).not.toContain("<ul");
      expect(html).not.toContain("<blockquote");
      expect(html).not.toContain("Download PDF");
      expect(html).toContain("Sign in to practice");
    },
  );

  it("keeps the existing signed-in Explorer two-section preview and Seeker invitation", () => {
    signIn();
    const html = renderArticle();
    expect(html).toContain("PRIVATE FIRST BODY");
    expect(html).toContain("PRIVATE PRACTICE");
    expect(html).toContain("PRIVATE SECOND BODY");
    expect(html).not.toContain("PRIVATE THIRD BODY");
    expect(html).not.toContain("PRIVATE CODA");
    expect(html).toContain("Preview — 2 of 3 sections");
    expect(html).toContain('href="/pricing?tier=seeker"');
    expect(html).not.toContain("Download PDF");
    expect(html).not.toContain("returnTo=");
  });

  it.each(["seeker", "oracle", "library purchase"])("preserves full signed-in article access for %s", tier => {
    signIn(tier === "library purchase" ? "explorer" : tier);
    if (tier === "library purchase") mocks.storeAccess = { level: "library" };
    const html = renderArticle();
    expect(html).toContain("PRIVATE FIRST BODY");
    expect(html).toContain("PRIVATE SECOND BODY");
    expect(html).toContain("PRIVATE THIRD BODY");
    expect(html).toContain("PRIVATE CODA");
    expect(html).toContain("Download PDF");
    expect(html).not.toContain("returnTo=");
    expect(html).not.toContain("Continue Reading");
  });

  it("preserves complete short-article access for signed-in Explorers", () => {
    signIn();
    const html = renderArticle({ ...article, sections: article.sections.slice(0, 2) });
    expect(html).toContain("PRIVATE FIRST BODY");
    expect(html).toContain("PRIVATE SECOND BODY");
    expect(html).toContain("PRIVATE CODA");
    expect(html).toContain("Download PDF");
  });
});

describe("course lesson authentication gate", () => {
  it.each(courses)("keeps public overview, outline and short excerpt but no lesson interiors for $id", course => {
    const path = `/course/${course.id}?source=library&next=%2Fstate%3Fx%3D1`;
    const html = render(createElement(CourseDetail), path);
    expect(html).toContain(course.title);
    expect(html).toContain("Course Overview");
    expect(html).toContain("From Lesson 1.1");
    expect(html).toContain("<blockquote");
    expect(html).toContain(course.weeks[0].lessons[0].title);
    expectSignInLinks(html, path);
    expectNoLessonInteriors(html);
    expect(html).not.toContain(course.weeks[0].lessons[0].reflections[0]);
    expect(html).not.toContain(course.weeks[0].lessons[0].journalPrompt);
    expect(html).not.toContain(course.weeks[0].lessons[0].dailyPractice);
  });

  it.each([false, true])("withholds interiors and guest CTAs while auth loads (cached session: %s)", cachedSession => {
    if (cachedSession) signIn("oracle");
    mocks.auth.loading = true;
    const html = render(createElement(CourseDetail), "/course/alignment-fundamentals");
    expect(html).toContain('role="status"');
    expect(html).not.toContain("returnTo=");
    expectNoLessonInteriors(html);
  });

  it.each(courses)("mounts every lesson for an authenticated Explorer without a new paid gate: $id", course => {
    signIn();
    const html = render(createElement(CourseDetail), `/course/${course.id}`);
    const lessons = course.weeks.flatMap(week => week.lessons);
    expect(mocks.sanitize.mock.calls.length).toBe(lessons.reduce((total, lesson) => total + lesson.teaching.split("\n\n").length, 0));
    expect((html.match(/>Teaching<\/p>/g) ?? []).length).toBe(lessons.length);
    expect((html.match(/Journal Prompt<\/p>/g) ?? []).length).toBe(lessons.length);
    expect((html.match(/Reflection Questions<\/p>/g) ?? []).length).toBe(lessons.length);
    expect((html.match(/<\/svg>Daily Practice<\/p>/g) ?? []).length).toBe(lessons.filter(lesson => lesson.dailyPractice).length);
    expect(html).not.toContain("returnTo=");
    expect(html).not.toContain("Download Course PDF");
  });

  it("retains the membership-included download and signed-in lesson behavior", () => {
    signIn("oracle");
    mocks.products = [{ slug: "alignment-fundamentals", isIncluded: true }];
    const html = render(createElement(CourseDetail), "/course/alignment-fundamentals");
    expect(html).toContain("Included with Oracle");
    expect(html).toContain("Download Course PDF");
    expect(html).toContain(">Teaching</p>");
    expect(html).not.toContain("returnTo=");
  });
});
