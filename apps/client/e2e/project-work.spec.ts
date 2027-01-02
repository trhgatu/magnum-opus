import { expect, type Page, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin.e2e@example.com";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "AdminE2EPassword123!";

const login = async (page: Page) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/me$/);
};

test("keeps the draft and protects the latest work item across two tabs", async ({
  page,
  context,
}) => {
  test.setTimeout(90000);
  await login(page);
  await page.goto("/projects/new");
  await page.getByLabel("Tên Project").fill("Work audit " + Date.now());
  await page.getByRole("button", { name: "Tạo Project" }).click();
  await expect(page).toHaveURL(/\/projects\/[0-9a-f-]+$/);
  await page.getByLabel("Tên công việc mới").fill("First draft");
  await page.getByRole("button", { name: "Thêm", exact: true }).click();
  const card = (tab: Page) =>
    tab
      .getByRole("tabpanel")
      .getByRole("article")
      .filter({ hasText: "First draft" });
  await expect(card(page)).toBeVisible();
  const second = await context.newPage();
  await second.goto(page.url());
  const title = (tab: Page) =>
    tab.getByRole("dialog").getByLabel("Tên công việc");
  const save = (tab: Page) =>
    tab.getByRole("button", { name: "Lưu thay đổi" }).click();
  for (const tab of [page, second]) {
    await card(tab).getByRole("button", { name: "Sửa" }).click();
    await title(tab).fill(tab === page ? "Saved title" : "Unsaved draft");
  }
  await save(page);
  await expect(page.getByText("Saved title", { exact: true })).toBeVisible();
  await save(second);
  await expect(second.getByRole("dialog").getByRole("alert")).toContainText(
    "sao chép phần chưa lưu",
  );
  await expect(title(second)).toHaveValue("Unsaved draft");
  await second.reload();
  await expect(second.getByText("Saved title", { exact: true })).toBeVisible();
  await second
    .getByRole("tabpanel")
    .getByRole("article")
    .filter({ hasText: "Saved title" })
    .getByRole("button", { name: "Sửa" })
    .click();
  await title(second).fill("Reconciled title");
  await save(second);
  await expect(
    second.getByText("Reconciled title", { exact: true }),
  ).toBeVisible();
  await second.getByRole("button", { name: "Nguồn hoạt động" }).click();
  const sources = second.getByRole("dialog");
  await expect(sources.getByText(/Cần kết nối GitHub/)).toBeVisible();
  await expect(sources.getByText(/Kết nối WakaTime ở Cài đặt/)).toBeVisible();
  await second.keyboard.press("Escape");
  await expect(sources).toBeHidden();
  const todo = second.getByRole("list", { name: "Cần làm", exact: true });
  const active = second.getByRole("list", { name: "Đang làm", exact: true });
  await second.getByLabel("Tên công việc mới").fill("Second task");
  await second.getByRole("button", { name: "Thêm", exact: true }).click();
  await second.getByRole("button", { name: "Đưa Second task lên" }).click();
  await expect(todo.getByRole("article").first()).toContainText("Second task");
  await page.reload();
  await expect(
    page
      .getByRole("list", { name: "Cần làm", exact: true })
      .getByRole("article")
      .first(),
  ).toContainText("Second task");
  await todo
    .getByRole("listitem")
    .first()
    .dragTo(active, {
      targetPosition: { x: 60, y: 30 },
      steps: 12,
    });
  await expect(active).toContainText("Second task");
  await expect(
    todo.getByRole("button", { name: "Đưa Reconciled title lên" }),
  ).toBeDisabled();
  await expect(
    todo.getByRole("button", { name: "Đưa Reconciled title xuống" }),
  ).toBeDisabled();
  await second.reload();
  await expect(active).toContainText("Second task");
  await expect(todo).toContainText("Reconciled title");
});

test("opens Today and Garden on a narrow screen", async ({ page }) => {
  test.setTimeout(90000);
  await login(page);
  const habit = "Garden " + Date.now();
  await page.goto("/habits/new");
  await page.getByLabel("Tên thói quen").fill(habit);
  await page.getByRole("button", { name: "Tạo thói quen" }).click();
  await expect(page).toHaveURL(/\/habits\/[0-9a-f-]+$/);
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/today");
  await expect(page.locator("#today-heading")).toBeVisible();
  await expect(page.locator("#today-crucible")).toBeVisible();
  await expect(page.locator("#today-reflection")).toBeVisible();
  const tree = page.getByRole("button", { name: habit, exact: true });
  await expect(async () => {
    await page.goto("/garden");
    await expect(tree).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 20000 });
  await expect(page.locator("main canvas")).toBeVisible({ timeout: 15000 });
  await expect(page.locator("main canvas")).toHaveAttribute(
    "data-engine",
    /three/i,
  );
  await tree.click();
  await expect(tree).toHaveAttribute("aria-pressed", "true");
  const canvas = page.locator("main canvas");
  const toggle = page.locator("[data-immersive-toggle]");
  await toggle.click();
  await expect(canvas).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(canvas).toBeFocused();
  await toggle.click();
  await expect(toggle).toBeFocused();
  await expect(tree).toHaveAttribute("aria-pressed", "true");
  // Exercise the viewport fallback even in browsers with native fullscreen.
  await page.evaluate(() =>
    Object.defineProperty(document, "fullscreenEnabled", {
      value: false,
      configurable: true,
    }),
  );
  await page.getByLabel("Mùa trong vườn").press("f");
  await expect(page.getByLabel("Mùa trong vườn")).toBeVisible();
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  });
  await page.keyboard.press("f");
  await expect(
    page.getByRole("button", { name: "Thoát toàn màn hình" }),
  ).toBeVisible();
  await expect(page.getByLabel("Mùa trong vườn")).toBeHidden();
  await expect(canvas).toHaveCSS("height", "844px");
  await canvas.press("Escape");
  await expect(page.getByLabel("Mùa trong vườn")).toBeVisible();
  await expect(tree).toHaveAttribute("aria-pressed", "true");
  await page.locator("main canvas").press("Escape");
  await expect(tree).toHaveAttribute("aria-pressed", "false");
  // Date navigation rebuilds the WebGL scene on CI's software renderer.
  const expectGarden = expect.configure({ timeout: 15000 });
  await page.getByLabel("Xem khu vườn tại ngày").fill("2020-01-01");
  await expectGarden(page).toHaveURL("/garden?at=2020-01-01");
  const today = page.getByRole("link", { name: "Về hôm nay" });
  await expectGarden(today).toBeVisible();
  await expectGarden(tree).toHaveCount(0);
  await today.click();
  await expectGarden(page).toHaveURL("/garden");
  await expectGarden(tree).toBeVisible();
  expect(errors).toEqual([]);
});
