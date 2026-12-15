import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { test, expect, type Page } from "@playwright/test";

const id = "cf6c2238-afa3-4bc6-9fe5-46729fb25591";
const habit = { id, title: "Thiền", description: null };
const dateIn = (timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
function fixture() {
  const failures = new Set<string>();
  const writes: string[] = [];
  const state = {
    captures: [] as { captureId: string; content: string }[],
    owner: id,
    timeZone: "UTC",
    checked: false,
    dropResponse: false,
    failures,
    writes,
  };
  const server = createServer((req, res) => {
    const path = new URL(req.url!, "http://localhost").pathname;
    const send = (data: unknown, status = 200) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    if (failures.has(path)) return send({ message: "Unavailable" }, 503);
    const { timeZone, checked } = state;
    const day = { timeZone, date: dateIn(timeZone) };
    switch (path) {
      case "/auth/login":
        return send({
          accessToken:
            "fixture." +
            Buffer.from(
              JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
            ).toString("base64url") +
            ".fixture",
          refreshToken: "test",
        });
      case "/users/me":
        return send({
          id: state.owner,
          email: "today@example.com",
          username: "today",
          timeZone,
        });
      case "/forge/today":
        return send({
          ...day,
          emptyReason: null,
          standaloneHabits: [],
          routines: ["Sáng", "Tối"].map((title) => ({
            id: title,
            title,
            habits: [{ ...habit, checkedIn: checked }],
          })),
        });
      case "/habits/overview":
        return send({
          ...day,
          habits: [
            {
              ...habit,
              type: "BUILD",
              frequencyType: "DAILY",
              frequencyDays: [],
              routines: [],
              dueToday: true,
              checkedInToday: checked,
              currentStreak: Number(checked),
              lastSevenDays: [],
              nextDueOn: null,
            },
          ],
        });
      case "/habits/" + id + "/check-ins/today":
        if (req.method === "GET") return send({ ...day, checkedIn: checked });
        writes.push(req.method!);
        state.checked = req.method === "PUT";
        if (state.dropResponse) {
          res.destroy();
          return;
        }
        return send({});
      case "/projects/focus":
        return send({
          project: {
            id,
            title: "Sổ tay",
            currentCycle: {
              startedAt: new Date().toISOString(),
              cycleNumber: 1,
              intendedOutcome: "Viết",
            },
          },
        });
      case "/projects/" + id + "/activity":
        return send({ currentCycle: null });
      case "/journal/entries":
        if (req.method === "POST") {
          let body = "";
          req.setEncoding("utf8");
          req.on("data", (chunk: string) => {
            body += chunk;
          });
          req.on("end", () => {
            const data = JSON.parse(body) as {
              captureId: string;
              content: string;
            };
            state.captures.push(data);
            if (state.dropResponse) {
              res.destroy();
              return;
            }
            send({ id, content: data.content }, 201);
          });
          return;
        }
        return send({
          data: [
            {
              id,
              title: "Trang đã viết",
              content: "Buổi sáng",
              createdAt: new Date().toISOString(),
            },
          ],
        });
      case "/memories":
        return send({ data: [] });
      case "/reflection/on-this-day":
        return send({ items: [] });
      default:
        return send({}, 404);
    }
  });
  return { server, state };
}

const scenario = test.extend<{ api: ReturnType<typeof fixture>["state"] }>({
  api: async ({}, runTest) => {
    const { state, server } = fixture();
    await new Promise<void>((resolve, reject) =>
      server.once("error", reject).listen(3102, "127.0.0.1", resolve),
    );
    try {
      await runTest(state);
    } finally {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
    }
  },
});
async function openToday(page: Page) {
  await page.goto("/login?next=/today");
  await page.getByLabel("Email").fill("today@example.com");
  await page.getByLabel("Mật khẩu", { exact: true }).fill("TestToday123!");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/today$/);
}
const ring = (page: Page) =>
  page.getByRole("button", { name: "Ghi dấu Thiền" });
scenario(
  "journal and habit controls survive optional outages",
  async ({ page, api }) => {
    for (const path of [
      "/memories",
      "/reflection/on-this-day",
      "/projects/" + id + "/activity",
    ])
      api.failures.add(path);
    await openToday(page);
    await expect(
      page.getByRole("link", { name: "Mở trang hôm nay" }),
    ).toHaveAttribute("href", "/journal/" + id);
    for (const name of ["ký ức", "Ngày này năm xưa", "hoạt động"])
      await expect(
        page.getByRole("button", { name: "Thử lại " + name }),
      ).toBeVisible();
    await expect(ring(page)).toBeVisible();
    api.failures.clear();
    await page.getByRole("button", { name: "Thử lại ký ức" }).click();
    await expect(page.getByText("Chưa có ký ức nào.")).toBeVisible();
    await expect(page.getByRole("button", { name: /Thử lại/ })).toHaveCount(0);
  },
);
scenario(
  "distinguishes failed reads from an empty day",
  async ({ page, api }) => {
    api.failures.add("/journal/entries");
    api.failures.add("/projects/focus");
    await openToday(page);
    await expect(ring(page)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Viết trang hôm nay" }),
    ).toHaveAttribute("href", "/journal/new");
    await expect(
      page.getByRole("button", { name: "Thử lại Crucible" }),
    ).toBeVisible();
    api.failures.clear();
    api.failures.add("/habits/overview");
    await page.getByRole("button", { name: "Thử lại nhật ký" }).click();
    await expect(
      page.getByRole("link", { name: "Mở trang hôm nay" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Thử lại Nhịp hôm nay" }),
    ).toBeVisible();
    await expect(page.getByText(/tạo một thói quen/)).toHaveCount(0);
  },
);
scenario(
  "shares one check-in across both routines and rolls back failures",
  async ({ page, api }) => {
    await openToday(page);
    await expect(ring(page)).toHaveCount(1);
    await expect(page.getByText("0 / 1 đã ghi dấu")).toBeVisible();
    api.failures.add("/habits/" + id + "/check-ins/today");
    await ring(page).click();
    await expect(
      page.getByRole("region", { name: "Nhịp hôm nay" }).getByRole("alert"),
    ).toBeVisible();
    await expect(ring(page)).toBeEnabled();
    await expect(ring(page)).toHaveAttribute("aria-pressed", "false");
    api.failures.clear();
    await ring(page).click();
    await expect(page.getByText("1 / 1 đã ghi dấu")).toBeVisible();
    await expect(page.getByText("Xong", { exact: true })).toHaveCount(2);
    await ring(page).click();
    await expect(page.getByText("0 / 1 đã ghi dấu")).toBeVisible();
    await expect(page.getByText("Bước 1 / 1")).toHaveCount(2);
    expect(api.writes).toEqual(["PUT", "DELETE"]);
  },
);
scenario(
  "reconciles a lost response without repeating the write",
  async ({ page, api }) => {
    api.dropResponse = true;
    await openToday(page);
    await ring(page).click();
    await expect(page.getByText("1 / 1 đã ghi dấu")).toBeVisible();
    await expect(page.getByText("Xong", { exact: true })).toHaveCount(2);
    await expect(ring(page)).toHaveAttribute("aria-pressed", "true");
    expect(api.writes).toEqual(["PUT"]);
  },
);
scenario(
  "rejects a stale schedule and requires a fresh click",
  async ({ page, api }) => {
    await openToday(page);
    await expect(ring(page)).toBeVisible();
    api.timeZone =
      dateIn("Pacific/Kiritimati") === dateIn("UTC")
        ? "Pacific/Pago_Pago"
        : "Pacific/Kiritimati";
    await ring(page).click();
    await expect(page.getByText(/Ngày hoặc múi giờ đã thay đổi/)).toBeVisible();
    expect(api.writes).toEqual([]);
    await ring(page).click();
    await expect(page.getByText("1 / 1 đã ghi dấu")).toBeVisible();
    expect(api.writes).toEqual(["PUT"]);
  },
);

scenario(
  "retries a lost quick capture with the same key and rotates it for new notes",
  async ({ page, api }) => {
    await openToday(page);
    const trigger = page.getByRole("button", { name: "Ghi nhanh" });
    const input = page.getByLabel("Nội dung ghi nhanh");
    const content = "Giữ lại\n  dòng hai";
    const submit = async () => {
      await trigger.click();
      await input.fill(content);
      await page.getByRole("button", { name: "Lưu bản nháp" }).click();
    };
    api.dropResponse = true;
    await submit();
    await expect(page.getByText(/Chưa xác nhận được/)).toBeVisible();
    await expect(input).toHaveValue(content);
    expect(api.captures).toHaveLength(1);
    api.dropResponse = false;
    await page.getByRole("button", { name: "Thử lại", exact: true }).click();
    await expect(page.getByText("Đã lưu bản nháp.")).toBeVisible();
    expect(api.captures[1]).toEqual(api.captures[0]);
    await submit();
    await expect(page.getByText("Đã lưu bản nháp.")).toBeVisible();
    expect(api.captures).toHaveLength(3);
    expect(api.captures[2].captureId).not.toBe(api.captures[0].captureId);
  },
);
scenario(
  "does not submit a capture after switching accounts",
  async ({ page, api }) => {
    await openToday(page);
    await page.getByRole("button", { name: "Ghi nhanh" }).click();
    await page.getByLabel("Nội dung ghi nhanh").fill("Riêng tư");
    const reloaded = page.waitForEvent("load");
    api.owner = randomUUID();
    await page.getByRole("button", { name: "Lưu bản nháp" }).click();
    await expect(page.getByRole("dialog", { name: "Ghi nhanh" })).toHaveCount(
      0,
    );
    await reloaded;
    await expect(ring(page)).toBeVisible();
    await page.getByRole("button", { name: "Ghi nhanh" }).click();
    await expect(page.getByLabel("Nội dung ghi nhanh")).toHaveValue("");
    expect(api.captures).toHaveLength(0);
  },
);
