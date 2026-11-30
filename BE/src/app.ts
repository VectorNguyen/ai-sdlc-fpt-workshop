import http, { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import { ContactMessageInputSchema } from "./contracts/contact.js";
import {
  MEMBER_ROLES,
  MemberRoleSchema,
  MemberUpdateInputSchema,
} from "./contracts/member.js";
import {
  buildSessionCookie,
  createSessionToken,
  isAdminRequest,
  verifyAdminPassword,
} from "./middleware/admin-auth.js";
import { createContactRepository } from "./repositories/contact-repository.js";
import { createMemberRepository } from "./repositories/members-repository.js";
import { createProjectRepository } from "./repositories/projects-repository.js";

const LoginBodySchema = z.object({
  password: z.string().min(1, "Vui lòng nhập mật khẩu quản trị."),
});

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(payload);
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf-8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function applyCors(req: IncomingMessage, res: ServerResponse): void {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Accept");
  }
}

export function createBeServer(): http.Server {
  return http.createServer(async (req, res) => {
    applyCors(req, res);

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    const pathname = url.pathname;
    const method = req.method ?? "GET";

    try {
      // Health check
      if (method === "GET" && pathname === "/api/health") {
        sendJson(res, 200, { status: "ok", service: "team-website-be" });
        return;
      }

      // GET /api/members[?role=PM|BA|FE|BE]
      if (method === "GET" && pathname === "/api/members") {
        const roleParam = url.searchParams.get("role");
        let parsedRole: ReturnType<typeof MemberRoleSchema.safeParse> | undefined;
        if (roleParam !== null && roleParam.trim() !== "") {
          parsedRole = MemberRoleSchema.safeParse(roleParam.toUpperCase());
          if (!parsedRole.success) {
            sendJson(res, 400, {
              error: {
                code: "INVALID_ROLE",
                message: `Vai trò '${roleParam}' không hợp lệ. Chỉ chấp nhận: ${MEMBER_ROLES.join(", ")}.`,
              },
            });
            return;
          }
        }
        const members = await createMemberRepository().listMembers(parsedRole?.data);
        sendJson(res, 200, { data: members });
        return;
      }

      // GET & PUT /api/members/:id
      const memberMatch = /^\/api\/members\/([^/]+)$/.exec(pathname);
      if (memberMatch) {
        const memberId = decodeURIComponent(memberMatch[1] ?? "").trim();

        if (method === "GET") {
          const member = await createMemberRepository().getMemberById(memberId);
          if (!member) {
            sendJson(res, 404, {
              error: {
                code: "MEMBER_NOT_FOUND",
                message: `Không tìm thấy thành viên với mã '${memberId}'.`,
              },
            });
            return;
          }
          sendJson(res, 200, { data: member });
          return;
        }

        if (method === "PUT") {
          if (!isAdminRequest(req)) {
            sendJson(res, 401, {
              error: {
                code: "UNAUTHORIZED",
                message: "Cần đăng nhập Admin để cập nhật hồ sơ thành viên.",
              },
            });
            return;
          }

          let body: unknown;
          try {
            body = await readJsonBody(req);
          } catch {
            sendJson(res, 400, {
              error: {
                code: "INVALID_JSON",
                message: "Dữ liệu gửi lên không đúng định dạng JSON.",
              },
            });
            return;
          }

          const parsed = MemberUpdateInputSchema.safeParse(body);
          if (!parsed.success) {
            sendJson(res, 400, {
              error: {
                code: "VALIDATION_ERROR",
                message: parsed.error.issues[0]?.message ?? "Thông tin hồ sơ không hợp lệ.",
              },
            });
            return;
          }

          const updated = await createMemberRepository().updateMember(memberId, parsed.data);
          if (!updated) {
            sendJson(res, 404, {
              error: {
                code: "MEMBER_NOT_FOUND",
                message: `Không tìm thấy thành viên với mã '${memberId}'.`,
              },
            });
            return;
          }
          sendJson(res, 200, { data: updated });
          return;
        }
      }

      // GET /api/projects
      if (method === "GET" && pathname === "/api/projects") {
        const projects = await createProjectRepository().listProjects();
        sendJson(res, 200, { data: projects });
        return;
      }

      // GET & POST /api/contact
      if (pathname === "/api/contact") {
        if (method === "GET") {
          if (!isAdminRequest(req)) {
            sendJson(res, 401, {
              error: {
                code: "UNAUTHORIZED",
                message: "Cần đăng nhập quyền Admin để xem danh sách tin nhắn liên hệ.",
              },
            });
            return;
          }
          const messages = await createContactRepository().listMessages();
          sendJson(res, 200, { data: messages });
          return;
        }

        if (method === "POST") {
          let body: unknown;
          try {
            body = await readJsonBody(req);
          } catch {
            sendJson(res, 400, {
              error: {
                code: "INVALID_JSON",
                message: "Dữ liệu gửi lên không đúng định dạng JSON.",
              },
            });
            return;
          }

          const parsed = ContactMessageInputSchema.safeParse(body);
          if (!parsed.success) {
            sendJson(res, 400, {
              error: {
                code: "VALIDATION_ERROR",
                message: parsed.error.issues[0]?.message ?? "Dữ liệu liên hệ không hợp lệ.",
              },
            });
            return;
          }

          const created = await createContactRepository().saveMessage(parsed.data);
          sendJson(res, 201, { data: created });
          return;
        }
      }

      // Admin Auth routes
      if (method === "GET" && pathname === "/api/admin/session") {
        sendJson(res, 200, { authenticated: isAdminRequest(req) });
        return;
      }

      if (method === "POST" && pathname === "/api/admin/login") {
        let body: unknown;
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, {
            error: { code: "INVALID_JSON", message: "Dữ liệu không hợp lệ." },
          });
          return;
        }

        const parsed = LoginBodySchema.safeParse(body);
        if (!parsed.success) {
          sendJson(res, 400, {
            error: {
              code: "VALIDATION_ERROR",
              message: parsed.error.issues[0]?.message ?? "Thiếu mật khẩu.",
            },
          });
          return;
        }

        if (!verifyAdminPassword(parsed.data.password)) {
          sendJson(res, 401, {
            error: {
              code: "INVALID_CREDENTIALS",
              message: "Mật khẩu quản trị không chính xác.",
            },
          });
          return;
        }

        sendJson(
          res,
          200,
          { authenticated: true },
          { "Set-Cookie": buildSessionCookie(createSessionToken(), 60 * 60 * 8) },
        );
        return;
      }

      if (method === "POST" && pathname === "/api/admin/logout") {
        sendJson(
          res,
          200,
          { authenticated: false },
          { "Set-Cookie": buildSessionCookie("", 0) },
        );
        return;
      }

      sendJson(res, 404, {
        error: { code: "NOT_FOUND", message: `Endpoint '${method} ${pathname}' không tồn tại.` },
      });
    } catch (err) {
      console.error(`BE Error on ${method} ${pathname}:`, err);
      sendJson(res, 500, {
        error: {
          code: "INTERNAL_ERROR",
          message: "Máy chủ gặp sự cố nội bộ. Vui lòng thử lại sau.",
        },
      });
    }
  });
}
