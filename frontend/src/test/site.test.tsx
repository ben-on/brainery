import { afterEach, describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  within,
  waitFor,
  fireEvent,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Layout from "../layouts/Layout";
import Curriculum from "../pages/Curriculum";
import Gym from "../pages/Gym";
import ChallengePlayer from "../features/ChallengePlayer";
import Forms from "../pages/Forms";
import Home from "../pages/Home";
import Public from "../pages/Public";
import WhoWeAre, { FounderCard } from "../pages/WhoWeAre";
import {
  SiteConfigProvider,
  emptyConfig,
  parseSiteConfig,
} from "../config/SiteConfig";
import { brainGymChallenges, checkAnswer } from "../services/content";

afterEach(() => vi.unstubAllGlobals());
function wrap(node: React.ReactNode) {
  return render(<MemoryRouter>{node}</MemoryRouter>);
}
function configured(node: React.ReactNode, config: unknown = emptyConfig) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => config })),
  );
  return wrap(<SiteConfigProvider>{node}</SiteConfigProvider>);
}
describe("standalone frontend", () => {
  it("welcomes learners without grade-based groups on the home and program pages", () => {
    const home = wrap(<Home />);
    expect(screen.getByText("All ages welcome")).toBeVisible();
    expect(document.body.textContent).not.toMatch(/Junior|Senior|Grades 7/);
    expect(
      screen.getByRole("link", { name: "Get to know Brainery" }),
    ).toHaveAttribute("href", "/who-we-are");
    home.unmount();
    wrap(<Public kind="program" />);
    expect(
      screen.getByText("One journey. Many starting points."),
    ).toBeVisible();
    expect(document.body.textContent).toContain("college freshers");
    expect(document.body.textContent).not.toMatch(/Junior|Senior|Grades 7/);
  });
  it("introduces the real founders, their portraits and the academy story", () => {
    wrap(<WhoWeAre />);
    expect(
      screen.getAllByRole("article", {
        name: /Co-founder & Founding Engineer profile:/,
      }),
    ).toHaveLength(2);
    expect(
      screen.getByRole("img", { name: "Portrait of Beniyam Bezabih" }),
    ).toHaveAttribute("src", "/Beniyam_bezabih_Picture.jpg");
    expect(
      screen.getByRole("img", { name: "Portrait of Bahailu Belachew" }),
    ).toHaveAttribute("src", "/Bahailu_Belachew_Picture.jpg");
    expect(
      screen.queryByText(/Professional summary coming soon/),
    ).not.toBeInTheDocument();
    expect(screen.getByText("AddisCoder staff member, 2024.")).toBeVisible();
    expect(screen.getByText("AddisCoder staff member, 2026.")).toBeVisible();
    expect(
      screen.getByText("Former LLM trainer at Turing, micro1 and Reveloo."),
    ).toBeVisible();
    expect(screen.getByText("Why we created Brainery")).toBeVisible();
    expect(
      screen.getByText("Keep thinking in a world of instant answers."),
    ).toBeVisible();
    expect(screen.getByText("Learn to think together, too.")).toBeVisible();
    expect(screen.getByText("Why train your thinking?")).toBeVisible();
  });
  it("welcomes an international audience while retaining the founders' teaching history", () => {
    const about = wrap(<Public kind="about" />);
    expect(
      screen.getByText("Built for curious minds around the globe."),
    ).toBeVisible();
    expect(document.body.textContent).not.toContain("based in Ethiopia");
    expect(document.body.textContent).toContain("AddisCoder");
    about.unmount();
    window.scrollTo = vi.fn();
    wrap(<Layout />);
    expect(
      screen.getByText("Made for curious minds, everywhere."),
    ).toBeVisible();
    expect(
      screen.queryByText("Made for curious minds in Ethiopia."),
    ).not.toBeInTheDocument();
  });
  it("supports founder portraits and a fallback when an image is unavailable", () => {
    wrap(
      <FounderCard
        profile={{
          id: "example",
          name: "Example Name",
          role: "Co-founder",
          image: "/team/example.jpg",
          summary: "Example professional summary.",
        }}
      />,
    );
    const portrait = screen.getByRole("img", {
      name: "Portrait of Example Name",
    });
    expect(portrait).toHaveAttribute("src", "/team/example.jpg");
    fireEvent.error(portrait);
    expect(
      screen.getByRole("img", { name: "Co-founder portrait placeholder" }),
    ).toBeVisible();
  });
  it("lets learners apply for themselves and keeps guardian guidance for children", async () => {
    configured(<Forms kind="apply" />);
    expect(
      await screen.findByText(
        /Complete the external application form for yourself or your child/,
      ),
    ).toBeVisible();
    expect(
      screen.getByText(
        /When applying for a child, use parent or guardian contact details/,
      ),
    ).toBeVisible();
  });
  it("provides mobile navigation without an administrator link", async () => {
    window.scrollTo = vi.fn();
    wrap(<Layout />);
    const toggle = screen.getByRole("button", { name: "Open navigation" });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      within(
        screen.getByRole("navigation", { name: "Main navigation" }),
      ).getByRole("link", { name: "Curriculum" }),
    ).toHaveAttribute("href", "/curriculum");
    expect(
      screen.queryByRole("link", { name: "Admin" }),
    ).not.toBeInTheDocument();
  });
  it("renders all six curriculum modules without network access", async () => {
    const network = vi.fn(() => {
      throw Error("Offline");
    });
    vi.stubGlobal("fetch", network);
    wrap(<Curriculum />);
    expect(screen.getAllByRole("group")).toHaveLength(6);
    expect(screen.getByText("Algorithms without code")).toBeVisible();
    await userEvent.click(
      screen.getByText("Logical Reasoning & Computational Thinking"),
    );
    expect(screen.getByText("Algorithms without code")).not.toBeVisible();
    expect(network).not.toHaveBeenCalled();
  });
  it("verifies the six original practice answers locally", () => {
    const expected = ["Mixed", "33", "10", "6", "12", "A"];
    expect(brainGymChallenges).toHaveLength(6);
    brainGymChallenges.forEach((challenge, i) => {
      expect(
        checkAnswer(challenge, `  ${expected[i].toUpperCase()} `).correct,
      ).toBe(true);
      expect(checkAnswer(challenge, "incorrect answer").correct).toBe(false);
    });
  });
  it("keeps explanations hidden until checking and supports hints and next", async () => {
    const challenge = brainGymChallenges.find(
      (c) => c.title === "A growing pattern",
    )!;
    const next = vi.fn();
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    wrap(<ChallengePlayer challenge={challenge} next={next} />);
    expect(screen.queryByText(challenge.explanation)).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "A little hint" }),
    );
    expect(screen.getByText(challenge.hint)).toBeVisible();
    await userEvent.type(screen.getByRole("textbox"), "32");
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "A chance to rethink.",
    );
    await userEvent.clear(screen.getByRole("textbox"));
    await userEvent.type(screen.getByRole("textbox"), "33");
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("status")).toHaveTextContent("You’ve got it!");
    await userEvent.click(
      screen.getByRole("button", { name: "Next challenge" }),
    );
    expect(next).toHaveBeenCalledOnce();
    expect(network).not.toHaveBeenCalled();
  });
  it("supports multiple-choice challenges and category filtering", async () => {
    wrap(<Gym />);
    await userEvent.click(screen.getByRole("radio", { name: "C Mixed" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("status")).toHaveTextContent("You’ve got it!");
    await userEvent.click(
      screen.getByRole("button", { name: "Pattern recognition" }),
    );
    expect(
      screen.getByRole("heading", { name: "A growing pattern" }),
    ).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("loads an editable application link and opens it safely", async () => {
    configured(<Forms kind="apply" />, {
      ...emptyConfig,
      applicationFormUrl: "https://forms.gle/example-application",
    });
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    const link = await screen.findByRole("link", {
      name: "Open application form",
    });
    expect(link).toHaveAttribute(
      "href",
      "https://forms.gle/example-application",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
  it("loads inquiry links and contact information from the same file", async () => {
    configured(<Forms kind="contact" />, {
      ...emptyConfig,
      contactFormUrl: "https://docs.google.com/forms/d/e/example/viewform",
      contactEmail: "hello@example.test",
      contactLocation: "Ethiopia",
    });
    expect(
      await screen.findByRole("link", { name: "Open inquiry form" }),
    ).toHaveAttribute(
      "href",
      "https://docs.google.com/forms/d/e/example/viewform",
    );
    expect(
      screen.getByRole("link", { name: "hello@example.test" }),
    ).toHaveAttribute("href", "mailto:hello@example.test");
  });
  it("shows honest availability when no form is configured", async () => {
    configured(<Forms kind="apply" />);
    expect(
      await screen.findByText("Applications will open here soon."),
    ).toBeVisible();
    expect(
      screen.queryByRole("link", { name: "Open application form" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Submit application" }),
    ).not.toBeInTheDocument();
  });
  it("recovers from a missing configuration file", async () => {
    const fetch = vi
      .fn()
      .mockRejectedValueOnce(Error("Unavailable"))
      .mockResolvedValue({ ok: true, json: async () => emptyConfig });
    vi.stubGlobal("fetch", fetch);
    wrap(
      <SiteConfigProvider>
        <Forms kind="contact" />
      </SiteConfigProvider>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Contact options are temporarily unavailable",
    );
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() =>
      expect(
        screen.getByText("Our inquiry form is not available yet."),
      ).toBeVisible(),
    );
  });
  it("rejects executable, credential-bearing or malformed form configuration", () => {
    expect(() =>
      parseSiteConfig({
        ...emptyConfig,
        applicationFormUrl: "javascript:alert(1)",
      }),
    ).toThrow();
    expect(() =>
      parseSiteConfig({
        ...emptyConfig,
        contactFormUrl: "https://user:password@example.test/form",
      }),
    ).toThrow();
    expect(() =>
      parseSiteConfig({ ...emptyConfig, contactEmail: 42 }),
    ).toThrow();
    expect(parseSiteConfig(emptyConfig)).toEqual(emptyConfig);
  });
});
