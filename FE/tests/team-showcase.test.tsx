import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "@/app/page";
import seedMembers from "../../BE/data/members.seed.json";
import seedProjects from "../../BE/data/projects.seed.json";

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("S3–S7 + #10 + #11: Team Website UI component tests", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("S3 + S4 + S7(loading) + #11: shows Hero/CTA, loading skeletons, then renders all 4 member cards and team projects", async () => {
    let resolveMembers!: (res: Response) => void;
    const pendingMembers = new Promise<Response>((resolve) => {
      resolveMembers = resolve;
    });

    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.startsWith("/api/projects")) {
        return Promise.resolve(mockJsonResponse({ data: seedProjects }));
      }
      return pendingMembers;
    });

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
    resolveMembers(mockJsonResponse({ data: seedMembers }));

    // S4: All 4 role cards rendered
    for (const role of ["PM", "BA", "FE", "BE"] as const) {
      expect(await screen.findByTestId(`member-card-${role}`)).toBeInTheDocument();
    }

    // #11: Highlight team project tp-01 rendered
    expect(await screen.findByTestId("team-project-tp-01")).toBeInTheDocument();
  });

  it("S6: filters members by role (All, PM, BA, FE, BE) with active state", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input) => {
        const url = String(input);
        if (url.startsWith("/api/projects")) {
          return mockJsonResponse({ data: seedProjects });
        }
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

    await user.click(allBtn);
    expect(await screen.findByTestId("member-card-PM")).toBeInTheDocument();
    expect(screen.getByTestId("member-card-BE")).toBeInTheDocument();
  });

  it("S5: opens member detail modal with experience, highlight projects, and contact links, then closes", async () => {
    const user = userEvent.setup();
    const beMember = seedMembers.find((m) => m.role === "BE")!;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.startsWith("/api/projects")) {
        return mockJsonResponse({ data: seedProjects });
      }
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

    await user.click(modal.getByRole("button", { name: /Đóng hồ sơ chi tiết/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("S7(error): shows friendly error message and recovers when user clicks Thử lại", async () => {
    const user = userEvent.setup();
    let memberCalls = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.startsWith("/api/projects")) {
        return mockJsonResponse({ data: seedProjects });
      }
      memberCalls += 1;
      if (memberCalls === 1) {
        return mockJsonResponse(
          { error: { code: "INTERNAL_ERROR", message: "Máy chủ tạm gián đoạn." } },
          500,
        );
      }
      return mockJsonResponse({ data: seedMembers }, 200);
    });

    render(<HomePage />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Không thể tải danh sách thành viên/i);
    expect(alert).toHaveTextContent(/Máy chủ tạm gián đoạn/i);

    await user.click(screen.getByRole("button", { name: /Thử lại/i }));
    expect(await screen.findByTestId("member-card-PM")).toBeInTheDocument();
    expect(screen.getByTestId("member-card-BE")).toBeInTheDocument();
  });

  it("#10: submits contact form and shows confirmation receipt", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.startsWith("/api/projects")) {
        return mockJsonResponse({ data: seedProjects });
      }
      if (url.startsWith("/api/contact") && init?.method === "POST") {
        return mockJsonResponse(
          {
            data: {
              id: "msg-test1234",
              senderName: "Khách Hàng A",
              senderEmail: "client@example.com",
              recipientRole: "TEAM",
              subject: "Tư vấn sản phẩm",
              message: "Chúng tôi cần tư vấn xây dựng website giới thiệu doanh nghiệp.",
              createdAt: "2026-11-30T14:00:00.000Z",
            },
          },
          201,
        );
      }
      return mockJsonResponse({ data: seedMembers });
    });

    render(<HomePage />);
    await screen.findByTestId("member-card-PM");

    await user.type(screen.getByLabelText(/Họ và tên/i), "Khách Hàng A");
    await user.type(screen.getByLabelText(/Email liên hệ/i), "client@example.com");
    await user.type(screen.getByLabelText(/Tiêu đề/i), "Tư vấn sản phẩm");
    await user.type(
      screen.getByLabelText(/Nội dung tin nhắn/i),
      "Chúng tôi cần tư vấn xây dựng website giới thiệu doanh nghiệp.",
    );
    await user.click(screen.getByRole("button", { name: /Gửi tin nhắn/i }));

    expect(
      await screen.findByText(/Đã gửi tin nhắn thành công/i),
    ).toBeInTheDocument();
    expect(screen.getByText("msg-test1234")).toBeInTheDocument();
  });
});
