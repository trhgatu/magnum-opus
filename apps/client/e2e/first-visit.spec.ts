import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("takes a new user from registration to Today and the mobile menu", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 360, height: 800 });
  const username = "new" + Date.now();
  const email = username + ".a-long-address-for-mobile-layout@example.com";
  const password = "FirstVisit123!";
  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Tên hiển thị").fill(username);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByLabel("Nhập lại mật khẩu").fill(password);
  await page.getByRole("button", { name: "Tạo tài khoản" }).click();
  await expect(page).toHaveURL(/\/login\?registered=1$/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  const emailField = page.getByRole("main").getByText(email, { exact: true });
  await expect(emailField).toBeVisible();
  expect(
    await emailField.evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Mở Hôm nay" })
    .click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(
    page.getByText(/Bạn có thể bắt đầu bằng vài dòng nhật ký/),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Viết trang hôm nay" }),
  ).toHaveAttribute("href", "/journal/new");
  await expect(
    page.getByRole("link", { name: "Tạo thói quen" }),
  ).toHaveAttribute("href", "/habits/new");
  const menu = page.getByRole("button", { name: "Mở điều hướng" });
  const dialog = page.getByRole("dialog");
  await menu.click();
  await expect(dialog.getByRole("link", { name: "Hôm nay" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await dialog.getByRole("link", { name: "Nhật ký" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/journal$/);
  for (const path of [
    "today",
    "journal",
    "memories",
    "timeline",
    "habits",
    "routines",
    "projects",
    "chronicle",
    "garden",
    "settings",
    "me",
  ]) {
    await page.goto("/" + path);
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }).first(),
    ).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect.soft(results.violations, path).toEqual([]);
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      )
      .toBeLessThanOrEqual(360);
    if (path === "chronicle") {
      await expect(
        page.getByRole("button", { name: "Chọn tháng" }),
      ).toBeInViewport({ ratio: 1 });
    }
  }
});
