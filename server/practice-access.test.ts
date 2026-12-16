import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement, lazy, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import PracticeAccessBoundary from "../client/src/components/PracticeAccessBoundary";
import { moduleIntroductions, type PracticeIntroduction } from "../client/src/data/practiceAccess";

const auth = vi.hoisted(() => ({ loading: false, isAuthenticated: false }));
vi.mock("../client/src/_core/hooks/useAuth", () => ({ useAuth: () => auth }));
vi.mock("../client/src/components/Nav", () => ({ default: () => createElement("header", null, "Lifewoven") }));

function render(introduction: PracticeIntroduction = moduleIntroductions.state, child: ReactNode = createElement("section", null, "PRIVATE BLUEPRINT"), path = "/state?practice=return") {
  return renderToStaticMarkup(createElement(Router, {
    ssrPath: path,
    children: createElement(PracticeAccessBoundary, { introduction, children: child }),
  }));
}

beforeEach(() => { auth.loading = false; auth.isAuthenticated = false; });

describe("private practice authentication boundary", () => {
  for (const [slug, introduction] of Object.entries(moduleIntroductions)) {
    it(`shows only public orientation, legal context, and return-aware CTAs for /${slug}`, () => {
      const html = render(introduction, undefined, `/${slug}?practice=return`);
      expect(html).toContain(`>${introduction.name}</h1>`);
      expect(html).toContain(introduction.definition);
      expect(html).toContain(introduction.teaser);
      expect(html).toContain("Sign in to practice");
      expect(html).toContain("Create your private space");
      expect(html).toContain(`/login?returnTo=%2F${slug}%3Fpractice%3Dreturn`);
      expect(html).toContain(`/signup?returnTo=%2F${slug}%3Fpractice%3Dreturn`);
      expect(html).toContain("/legal/terms");
      expect(html).toContain("/legal/privacy");
      expect(html).toContain("Manus");
      expect(html).not.toContain("PRIVATE BLUEPRINT");
      expect(html).not.toContain("<textarea");
      expect(html).not.toContain("<blockquote");
      expect(html).not.toContain("<ul");
    });
  }

  it("does not invoke a private child or its lazy loader for guests", () => {
    const loader = vi.fn(async () => ({ default: () => createElement("div", null, "PRIVATE BLUEPRINT") }));
    render(moduleIntroductions.state, createElement(lazy(loader)));
    expect(loader).not.toHaveBeenCalled();
  });

  it("does not flash either tools or a login prompt while the session is unresolved", () => {
    auth.loading = true;
    auth.isAuthenticated = true;
    const child = vi.fn(() => createElement("div", null, "PRIVATE BLUEPRINT"));
    const html = render(moduleIntroductions.state, createElement(child));
    expect(html).toContain('role="status"');
    expect(html).not.toContain("PRIVATE BLUEPRINT");
    expect(html).not.toContain("Sign in to practice");
    expect(child).not.toHaveBeenCalled();
  });

  it("mounts the original private children for authenticated members without a new plan gate", () => {
    auth.isAuthenticated = true;
    const child = vi.fn(() => createElement("section", { "data-original": true }, "PRIVATE BLUEPRINT"));
    const html = render(moduleIntroductions.state, createElement(child));
    expect(child).toHaveBeenCalled();
    expect(html).toContain("PRIVATE BLUEPRINT");
    expect(html).toContain('data-original="true"');
    expect(html).not.toContain("Sign in to practice");
  });
});
