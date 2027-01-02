import { randomUUID } from "node:crypto";
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

// Các ca nghiệm thu Daily Experience cần server thật. Lỗi nguồn dữ liệu và
// mất phản hồi được giả lập riêng trong today-browser/today.spec.ts.
const API = "http://127.0.0.1:3101";
const PASSWORD = "DailyE2EPassword123!";

async function createAccount(request: APIRequestContext) {
  const username = "daily_" + randomUUID().slice(0, 12);
  const email = `${username}@example.com`;
  const registered = await request.post(API + "/auth/register", {
    data: { username, email, password: PASSWORD },
  });
  expect(registered.ok()).toBeTruthy();
  const session = await request.post(API + "/auth/login", {
    data: { email, password: PASSWORD },
  });
  expect(session.ok()).toBeTruthy();
  const headers = {
    Authorization: "Bearer " + (await session.json()).accessToken,
  };
  return {
    email,
    async send(method: "POST" | "PATCH", path: string, data?: object) {
      const response = await request.fetch(API + path, {
        method,
        headers,
        data,
      });
      expect(response.ok(), `${method} ${path}`).toBeTruthy();
      return response.json();
    },
    async entries() {
      const response = await request.get(API + "/journal/entries", {
        headers,
        params: { limit: 50 },
      });
      expect(response.ok()).toBeTruthy();
      return (await response.json()).data as {
        id: string;
        content: string;
        state: string;
      }[];
    },
  };
}

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/me$/);
}

const captureButton = (page: Page) =>
  page.getByRole("button", { name: "Ghi nhanh" });
const captureInput = (page: Page) => page.getByLabel("Nội dung ghi nhanh");

for (const width of [1280, 360]) {
  test.describe("at " + width, () => {
    test.use({ viewport: { width, height: 800 } });
    test.setTimeout(90_000);

    test("weekly reflection opens the sealed source and keeps the selected day", async ({
      page,
      request,
    }) => {
      const owner = await createAccount(request);
      const entry = await owner.send("POST", "/journal/entries", {
        title: "Nhìn lại một ngày",
        content: "Trang riêng tư",
      });
      await owner.send("PATCH", "/journal/entries/" + entry.id + "/seal", {
        expectedRevision: entry.revision,
      });
      await owner.send("POST", "/memories", {
        title: "Kỷ niệm mùa hè",
        content: "Thử nghiệm",
        occurredOn: "2018-01-01",
        occurredOnPrecision: "YEAR",
      });
      await login(page, owner.email);
      await page.goto("/today");
      await page.getByRole("link", { name: "Nhìn lại tuần" }).click();
      await expect(page).toHaveURL(/chronicle\/weeks\/\d{4}-\d{2}-\d{2}\?day=/);
      const weeklyUrl = page.url();
      const days = page.getByRole("navigation", { name: "Chọn ngày" });
      await expect(days.getByRole("button")).toHaveCount(7);
      await expect(page.getByText("1 đã lưu", { exact: true })).toBeVisible();
      await expect(
        page.getByText("Đã lưu · Năm 2018", { exact: false }).first(),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await page
        .locator("ol")
        .getByRole("link", { name: /Nhìn lại một ngày/ })
        .click();
      await expect(page).toHaveURL("/journal/" + entry.id);
      await page.goBack();
      await expect(page).toHaveURL(weeklyUrl);
      await expect(days.locator("[aria-pressed=true]")).toHaveAttribute(
        "aria-current",
        "date",
      );
      await page.getByRole("link", { name: "Tuần trước" }).click();
      await expect(
        page.getByText("Tuần này chưa có ghi nhận nào."),
      ).toBeVisible();
      await days.getByRole("button").first().click();
      await expect(days.getByRole("button").first()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await page.getByRole("link", { name: "Tuần này", exact: true }).click();
      await expect(page).toHaveURL(weeklyUrl);
      await page.getByRole("link", { name: /^Tháng \d+$/ }).click();
      await expect(page).toHaveURL(/\/chronicle\/\d{4}\/\d{1,2}$/);
      await page.getByRole("link", { name: "Nhìn lại tuần" }).click();
      await expect(page).toHaveURL(weeklyUrl);
    });
    test("T01 separates a new account, a rest day and a finished day", async ({
      page,
      request,
    }) => {
      const owner = await createAccount(request);
      await login(page, owner.email);
      await page.goto("/today");
      await expect(
        page.getByText("Chưa có thói quen nào đang rèn."),
      ).toBeVisible();
      const create = page.getByRole("link", { name: "Tạo thói quen" });
      await expect(create).toBeVisible();

      // Tài khoản mới dùng UTC; ISO weekday của ngày mai là 1..7.
      const tomorrow = (new Date().getUTCDay() % 7) + 1;
      await owner.send("POST", "/habits", {
        title: "Chạy bộ",
        type: "BUILD",
        frequencyType: "WEEKLY",
        frequencyDays: [tomorrow],
      });
      await page.reload();
      await expect(
        page.getByText("Hôm nay không có lịch nào. Một ngày để thở."),
      ).toBeVisible();
      await expect(create).toHaveCount(0);

      await owner.send("POST", "/habits", {
        title: "Thiền",
        type: "BUILD",
        frequencyType: "DAILY",
      });
      await page.reload();
      const ring = page.getByRole("button", { name: "Ghi dấu Thiền" });
      await ring.click();
      await expect(page.getByText("1 / 1 đã ghi dấu")).toBeVisible();
      await page.reload();
      await expect(page.getByText(/đã ghi dấu hết/)).toBeVisible();
      await ring.click();
      await expect(page.getByText("0 / 1 đã ghi dấu")).toBeVisible();
    });

    test("T05 opens the newest entry of the day and never creates a third", async ({
      page,
      request,
    }) => {
      const owner = await createAccount(request);
      const first = await owner.send("POST", "/journal/entries", {
        title: "Bài một",
        content: "Sáng",
      });
      const second = await owner.send("POST", "/journal/entries", {
        title: "Bài hai",
        content: "Chiều",
      });
      await owner.send("PATCH", `/journal/entries/${second.id}/seal`, {
        expectedRevision: second.revision,
      });
      await login(page, owner.email);
      await page.goto("/today");
      const open = page.getByRole("link", { name: "Mở trang hôm nay" });
      await open.click();
      await expect(page).toHaveURL("/journal/" + second.id);
      await expect(page.getByLabel("Bản xem trước nội dung")).toContainText(
        "Chiều",
      );
      await page.getByRole("button", { name: "Đưa vào Thùng rác" }).click();
      await expect(
        page.getByRole("button", { name: "Khôi phục" }),
      ).toBeVisible();

      await page.goto("/today");
      await expect(open).toHaveAttribute("href", "/journal/" + first.id);
      await open.click();
      await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
        "Sáng",
      );
      expect((await owner.entries()).map((entry) => entry.id)).toEqual([
        first.id,
      ]);
    });

    test("Q01 Q02 adds one capture beside today's entry and discards cleanly", async ({
      page,
      request,
    }) => {
      const owner = await createAccount(request);
      const existing = await owner.send("POST", "/journal/entries", {
        content: "Bài cũ",
      });
      await login(page, owner.email);
      await page.goto("/projects");
      await captureButton(page).click();
      const input = captureInput(page);
      const save = page.getByRole("button", { name: "Lưu bản nháp" });
      await input.fill(" \n ");
      await expect(save).toBeDisabled();
      await input.fill("Bỏ đi");
      page.once("dialog", (dialog) => dialog.dismiss());
      await page.keyboard.press("Escape");
      await expect(input).toHaveValue("Bỏ đi");
      page.once("dialog", (dialog) => dialog.accept());
      await page.keyboard.press("Escape");
      await expect(input).toBeHidden();
      expect(await owner.entries()).toHaveLength(1);

      await captureButton(page).click();
      await input.fill("Dòng một\nDòng hai");
      await save.click();
      const link = page.getByRole("link", { name: "Mở bài", exact: true });
      await expect(link).toBeVisible();
      await expect(page).toHaveURL("/projects");
      const entries = await owner.entries();
      expect(entries).toHaveLength(2);
      expect(entries).toContainEqual(
        expect.objectContaining({ id: existing.id, content: "Bài cũ" }),
      );
      const added = entries.find((entry) => entry.id !== existing.id)!;
      expect(added).toMatchObject({
        content: "Dòng một\nDòng hai",
        state: "DRAFT",
      });
      await expect(link).toHaveAttribute("href", "/journal/" + added.id);
    });

    test("Q04 keeps an offline capture unsent and away from the next account", async ({
      page,
      context,
      request,
    }) => {
      const owner = await createAccount(request);
      const other = await createAccount(request);
      const secret = "Riêng của A " + Date.now();
      await login(page, owner.email);
      await page.goto("/today");
      await captureButton(page).click();
      await captureInput(page).fill(secret);
      await context.setOffline(true);
      await page.getByRole("button", { name: "Lưu bản nháp" }).click();
      await expect(page.getByText(/Chưa xác nhận được/)).toBeVisible();
      await expect(page.getByText("Đã lưu bản nháp.")).toHaveCount(0);
      await context.setOffline(false);
      // Chờ đủ lâu để một lần tự gửi lại, nếu có, kịp tới server.
      await page.waitForTimeout(2000);
      expect(await owner.entries()).toHaveLength(0);

      page.once("dialog", (dialog) => dialog.accept());
      await page.getByRole("button", { name: "Hủy" }).click();
      await page.getByLabel(/^Mở menu tài khoản của /).click();
      await page.getByRole("button", { name: "Đăng xuất" }).click();
      await expect(page).toHaveURL(/\/$/);
      await login(page, other.email);

      await captureButton(page).click();
      await expect(captureInput(page)).toHaveValue("");
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
      const box = page.getByRole("dialog", { name: "Tìm kiếm" });
      await box.getByLabel("Từ khóa").fill(secret);
      await box.getByLabel("Từ khóa").press("Enter");
      await expect(box.getByText("Không tìm thấy kết quả.")).toBeVisible();
      await page.keyboard.press("Escape");
      for (let step = 0; step < 3; step++) {
        await page.goBack();
        await expect(page.locator("body")).not.toContainText(secret);
      }
      expect(await owner.entries()).toHaveLength(0);
      expect(await other.entries()).toHaveLength(0);
    });

    test("Q05 returns focus and scroll position and keeps a single dialog", async ({
      page,
      request,
    }) => {
      const owner = await createAccount(request);
      for (let index = 0; index < 20; index++)
        await owner.send("POST", "/habits", {
          title: "Thói quen " + index,
          type: "BUILD",
          frequencyType: "DAILY",
        });
      await login(page, owner.email);
      await page.goto("/habits");
      await expect(
        page.getByText("Thói quen 0", { exact: true }),
      ).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 600));
      const trigger = captureButton(page);
      await trigger.evaluate((el) => el.focus({ preventScroll: true }));
      const before = await page.evaluate(() => window.scrollY);
      expect(before).toBeGreaterThan(300);
      await page.keyboard.press("Enter");
      await captureInput(page).fill("Giữa danh sách");
      await page.keyboard.press("Control+k");
      await expect(page.locator("dialog[open]")).toHaveCount(1);
      await expect(captureInput(page)).toBeFocused();
      await page.getByRole("button", { name: "Lưu bản nháp" }).click();
      await expect(page.getByText("Đã lưu bản nháp.")).toBeVisible();
      await expect(trigger).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(before);
    });

    test("S01 finds only the owner's live records", async ({
      page,
      request,
    }) => {
      const owner = await createAccount(request);
      const other = await createAccount(request);
      const content = "Cơn mưa đầu mùa";
      await owner.send("POST", "/journal/entries", { title: "Nháp", content });
      const sealed = await owner.send("POST", "/journal/entries", {
        title: "Đã đóng",
        content,
      });
      await owner.send("PATCH", `/journal/entries/${sealed.id}/seal`, {
        expectedRevision: sealed.revision,
      });
      const trashed = await owner.send("POST", "/journal/entries", {
        title: "Đã bỏ",
        content,
      });
      await owner.send("PATCH", `/journal/entries/${trashed.id}/trash`, {
        expectedRevision: trashed.revision,
      });
      await owner.send("POST", "/memories", { title: "Ký ức mưa", content });
      await other.send("POST", "/journal/entries", {
        title: "Của người khác",
        content,
      });
      await login(page, owner.email);
      await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
      const box = page.getByRole("dialog", { name: "Tìm kiếm" });
      await box.getByLabel("Từ khóa").fill(" MƯA đầu mùa ");
      await box.getByLabel("Từ khóa").press("Enter");
      await expect(box.getByRole("status")).toContainText("Nhật ký (2)");
      await expect(box.getByRole("status")).toContainText("Ký ức (1)");
      expect((await box.locator("strong").allTextContents()).sort()).toEqual(
        ["Nháp", "Đã đóng", "Ký ức mưa"].sort(),
      );
    });
  });
}
