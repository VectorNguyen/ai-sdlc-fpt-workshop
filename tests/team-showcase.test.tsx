import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "@/app/page";
import seedMembers from "../data/members.seed.json";

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("S3–S7: Team Website UI component tests", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("S3 + S4 + S7(loading): shows Hero/CTA, loading skeletons, then renders all 4 member cards", async () => {
    let resolveFetch!: (res: Response) => void;
    const pendingFetch = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });

    vi.spyOn(globalThis, "fetch").mockImplementationOnce(() => pendingFetch);

    render(<HomePage />);

    // S3: Hero & CTA visible immediately
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Vector Core Team/i,
    );
    expect(screen.getByRole("link", { name: /Xem hồ sơ đội ngũ/i })).toHaveAttribute(
      "href",
      "#team-members",
    );

    // S7: Loading skeleton visible while API is pending
    expect(
      screen.getByRole("status", { name: /Đang tải danh sách thành viên/i }),
    ).toBeInTheDocument();

    // Resolve API with 4 members
    resolveFetch(mockJsonResponse({ data: seedMembers }));

    // S4: All 4 role cards rendered with name, role, bio, skills
    for (const role of ["PM", "BA", "FE", "BE"] as const) {
      expect(await screen.findByTestId(`member-card-${role}`)).toBeInTheDocument();
    }
    expect(screen.getByText("Nguyễn Minh Quân")).toBeInTheDocument();
    expect(screen.getByText("Trần Thảo Vy")).toBeInTheDocument();
    expect(screen.getByText("Lê Hoàng Nam")).toBeInTheDocument();
    expect(screen.getByText("Phạm Đức Anh")).toBeInTheDocument();
  });

  it("S6: filters members by role (All, PM, BA, FE, BE) with active state", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input) => {
        const url = String(input);
        if (url.includes("role=FE")) {
          return mockJsonResponse({
            data: seedMembers.filter((m) => m.role === "FE"),
          });
        }
        return mockJsonResponse({ data: seedMembers });
      });

    render(<HomePage />);
    await screen.findByTestId("member-card-PM");

    const allBtn = screen.getByRole("button", { name: "All" });
    const feBtn = screen.getByRole("button", { name: "FE" });
    expect(allBtn).toHaveAttribute("aria-pressed", "true");

    await user.click(feBtn);

    await waitFor(() => {
      expect(feBtn).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByTestId("member-card-FE")).toBeInTheDocument();
      expect(screen.queryByTestId("member-card-PM")).not.toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/members?role=FE",
      expect.objectContaining({ method: "GET" }),
    );

    // Switch back to All
    await user.click(allBtn);
    expect(await screen.findByTestId("member-card-PM")).toBeInTheDocument();
    expect(screen.getByTestId("member-card-BE")).toBeInTheDocument();
  });

  it("S5: opens member detail modal with experience, highlight projects, and contact links, then closes", async () => {
    const user = userEvent.setup();
    const beMember = seedMembers.find((m) => m.role === "BE")!;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith(`/api/members/${beMember.id}`)) {
        return mockJsonResponse({ data: beMember });
      }
      return mockJsonResponse({ data: seedMembers });
    });

    render(<HomePage />);
    const beCard = await screen.findByTestId("member-card-BE");
    await user.click(beCard);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    const modal = within(dialog);
    expect(await modal.findByText(beMember.experience)).toBeInTheDocument();
    expect(
      modal.getByText(beMember.highlightProjects[0]!.name),
    ).toBeInTheDocument();
    expect(modal.getByRole("link", { name: /Email/i })).toHaveAttribute(
      "href",
      `mailto:${beMember.links.email}`,
    );
    expect(modal.getByRole("link", { name: /LinkedIn/i })).toHaveAttribute(
      "href",
      beMember.links.linkedin,
    );
    expect(modal.getByRole("link", { name: /GitHub/i })).toHaveAttribute(
      "href",
      beMember.links.github,
    );

    // Close modal via close button
    await user.click(screen.getByRole("button", { name: /Đóng hồ sơ chi tiết/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("S7(error): shows friendly error message and recovers when user clicks Thử lại", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        mockJsonResponse(
          { error: { code: "INTERNAL_ERROR", message: "Máy chủ tạm gián đoạn." } },
          500,
        ),
      )
      .mockResolvedValueOnce(mockJsonResponse({ data: seedMembers }, 200));

    render(<HomePage />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Không thể tải danh sách thành viên/i);
    expect(alert).toHaveTextContent(/Máy chủ tạm gián đoạn/i);

    await user.click(screen.getByRole("button", { name: /Thử lại/i }));
    expect(await screen.findByTestId("member-card-PM")).toBeInTheDocument();
    expect(screen.getByTestId("member-card-BE")).toBeInTheDocument();
  });
});
