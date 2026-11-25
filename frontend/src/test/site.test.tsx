import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Layout from "../layouts/Layout";
import Curriculum from "../pages/Curriculum";
import ChallengePlayer from "../features/ChallengePlayer";
import Forms, { applicationSchema } from "../pages/Forms";
import { ErrorState } from "../components/ui";
function wrap(node: React.ReactNode) {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}
describe("public experience", () => {
  it("makes mobile navigation accessible", async () => {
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
  });
  it("requires parent contact, consent and a grade-appropriate track", () => {
    const a = {
      parent_name: "Parent",
      email: "parent@example.com",
      phone: "+251911000000",
      grade: 8,
      track: "Junior",
      experience: "",
      comments: "",
      consent: true,
      website: "",
    };
    expect(applicationSchema.safeParse(a).success).toBe(true);
    expect(applicationSchema.safeParse({ ...a, consent: false }).success).toBe(
      false,
    );
    expect(applicationSchema.safeParse({ ...a, track: "Senior" }).success).toBe(
      false,
    );
  });
  it("shows useful field validation before submitting", async () => {
    wrap(<Forms kind="contact" />);
    await userEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Please enter your name.")).toBeVisible();
    expect(
      screen.getByText("Please write at least 10 characters."),
    ).toBeVisible();
  });
  it("shows loading and expands curriculum topics", async () => {
    let resolve!: (v: unknown) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise((r) => (resolve = r))),
    );
    wrap(<Curriculum />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    resolve({
      ok: true,
      json: async () => [
        {
          id: 1,
          title: "Logical Reasoning",
          objective: "Understand problems",
          skills: "Deduction",
          exercise: "A maze",
          outcome: "Explain reasoning",
          topics: ["Pattern recognition"],
        },
      ],
    });
    expect(await screen.findByText("Pattern recognition")).toBeVisible();
    await userEvent.click(screen.getByText("Logical Reasoning"));
    expect(screen.getByText("Pattern recognition")).not.toBeVisible();
  });
  it("checks a challenge without showing a solution beforehand", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          correct: true,
          explanation: "The differences grow by two.",
        }),
      })),
    );
    const next = vi.fn();
    wrap(
      <ChallengePlayer
        challenge={{
          id: 2,
          title: "Pattern",
          category: "Patterns",
          difficulty: "Warm-up",
          statement: "What comes next?",
          hint: "Look at gaps.",
          options: [],
          published: true,
        }}
        next={next}
      />,
    );
    expect(
      screen.queryByText("The differences grow by two."),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "A little hint" }),
    );
    expect(screen.getByText("Look at gaps.")).toBeVisible();
    await userEvent.type(screen.getByRole("textbox"), "33");
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("You’ve got it!")).toBeVisible();
    await userEvent.click(
      screen.getByRole("button", { name: "Next challenge" }),
    );
    expect(next).toHaveBeenCalledOnce();
  });
  it("offers retry after a connection error", async () => {
    const retry = vi.fn();
    wrap(
      <ErrorState error={new Error("Connection unavailable")} retry={retry} />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Connection unavailable",
    );
    await userEvent.click(screen.getByText("Try again"));
    expect(retry).toHaveBeenCalledOnce();
  });
  it("renders curriculum network errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("Database is unavailable");
      }),
    );
    wrap(<Curriculum />);
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Database is unavailable",
      ),
    );
  });
});
