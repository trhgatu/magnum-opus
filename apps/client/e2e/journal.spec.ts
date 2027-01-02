import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin.e2e@example.com";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "AdminE2EPassword123!";

const login = async (page: import("@playwright/test").Page) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/me$/);
};

// saveState mặc định là "saved" ngay từ khi mount (entry rỗng vừa tạo vốn đã
// đồng bộ với server), nên getByText("Đã lưu") có thể khớp NGAY LẬP TỨC sau
// khi fill(), trước khi autosave debounce (800ms) kịp chạy — không thực sự
// xác nhận bản vừa gõ đã được lưu. Đợi qua khỏi debounce trước khi kiểm tra
// để tránh false positive.
const waitForAutosave = async (target: import("@playwright/test").Page) => {
  await target.waitForTimeout(1000);
  await expect(target.getByText("Đã lưu", { exact: true })).toBeVisible({
    timeout: 10_000,
  });
};

// Nút "Thêm tâm trạng" / "Thay đổi" chỉ đổi state phía client (onClick, không
// phải link hay form). Ngay sau page.reload(), HTML từ server đã có nút nhưng
// React có thể chưa hydrate xong — click lúc đó bị nuốt, editor không mở và
// bước chọn mood treo tới hết timeout. Bấm lại cho tới khi editor thật sự mở.
const openMoodEditor = async (
  target: import("@playwright/test").Page,
  trigger: "Thêm tâm trạng" | "Thay đổi",
) => {
  const save = target.getByRole("button", { name: "Lưu tâm trạng" });
  await expect(async () => {
    if (!(await save.isVisible())) {
      await target.getByRole("button", { name: trigger }).click({
        timeout: 2_000,
      });
    }
    await expect(save).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
};

test("captures a private draft without replacing the current page", async ({
  page,
}) => {
  await login(page);
  await page.setViewportSize({ width: 375, height: 750 });
  const trigger = page.getByRole("button", { name: "Ghi nhanh" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const box = page.getByRole("dialog", { name: "Ghi nhanh" });
  const input = box.getByLabel("Nội dung ghi nhanh");
  await input.fill("   ");
  await expect(
    box.getByRole("button", { name: "Lưu bản nháp" }),
  ).toBeDisabled();
  await input.fill("Đang soạn");
  page.once("dialog", (d) => d.dismiss());
  await page.keyboard.press("Escape");
  await expect(input).toHaveValue("Đang soạn");
  page.once("dialog", (d) => d.accept());
  await box.getByRole("button", { name: "Hủy" }).click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(input).toHaveValue("");
  const content = "Ghi nhanh " + Date.now() + "\nDòng hai";
  await input.fill(content);
  await box.getByRole("button", { name: "Lưu bản nháp" }).click();
  await expect(page.getByText("Đã lưu bản nháp.")).toBeVisible();
  await expect(page).toHaveURL(/\/me$/);
  await expect(trigger).toBeFocused();
  await page.getByRole("link", { name: "Mở bài", exact: true }).click();
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    content,
  );
});
test("finds and opens a private untitled draft from another screen", async ({
  page,
}) => {
  await login(page);
  const term = "Mưa đầu mùa " + Date.now();
  await page.getByRole("button", { name: "Ghi nhanh" }).click();
  await page.getByLabel("Nội dung ghi nhanh").fill(term + "\nDòng thứ hai");
  await page.getByRole("button", { name: "Lưu bản nháp" }).click();
  await expect(page.getByText("Đã lưu bản nháp.")).toBeVisible();
  await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
  const box = page.getByRole("dialog", { name: "Tìm kiếm" });
  await box.getByLabel("Từ khóa").fill("  " + term.toUpperCase() + " ");
  await box.getByRole("button", { name: "Tìm", exact: true }).click();
  await expect(box.locator("strong")).toHaveText(term);
  expect(page.url()).not.toContain(String(term.split(" ").at(-1)));
  await box.getByRole("button", { name: /Nhật ký · Tạo ngày/ }).click();
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    term + "\nDòng thứ hai",
  );
});
test("preserves an unfinished habit while capturing a note", async ({
  page,
}) => {
  await login(page);
  await page.goto("/habits/new");
  const name = page.getByLabel("Tên thói quen");
  await name.fill("Đọc sách");
  await page.getByRole("button", { name: "Ghi nhanh" }).click();
  await page.getByLabel("Nội dung ghi nhanh").fill("Ý tưởng giữa chừng");
  await page
    .getByRole("dialog", { name: "Ghi nhanh" })
    .getByRole("button", { name: "Lưu bản nháp" })
    .click();
  await expect(page.getByText("Đã lưu bản nháp.")).toBeVisible();
  await expect(page).toHaveURL(/\/habits\/new$/);
  await expect(name).toHaveValue("Đọc sách");
});
test("completes the private Journal lifecycle through the BFF", async ({
  page,
}) => {
  const title = "Journal browser flow " + Date.now();
  const content = "## Khoảnh khắc\n\nMột điều được giữ lại từ browser E2E.";
  const browserRequests: string[] = [];
  page.on("request", (request) => browserRequests.push(request.url()));

  await login(page);
  // Đi thẳng bằng URL thay vì bấm link nav: link "Journal" nằm trong nhóm
  // "Phản chiếu" (context-navigation.tsx dùng <details>), chỉ tự mở khi
  // pathname hiện tại đã thuộc nhóm đó — ở /me nó đang đóng.
  await page.goto("/journal");
  await expect(
    page.getByRole("heading", { name: "Nhật ký", exact: true }),
  ).toBeVisible();

  await page.getByRole("link", { name: /^Viết trang (mới|hôm nay)$/ }).click();
  await expect(page).toHaveURL(/\/journal\/new$/);

  await page.getByLabel("Tiêu đề").fill(title);
  await page.getByLabel("Nội dung", { exact: true }).fill(content);
  await waitForAutosave(page);
  await expect(page).toHaveURL(/\/journal\/[0-9a-f-]+$/);

  await page.reload();
  await expect(page.getByLabel("Tiêu đề")).toHaveValue(title);
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    content,
  );

  await openMoodEditor(page, "Thêm tâm trạng");
  await page.getByRole("button", { name: "Bình yên" }).click();
  await page.getByRole("button", { name: "Cường độ 3" }).click();
  await page
    .getByLabel("Ghi chú ngắn")
    .fill("Bình yên sau khi cơn mưa đi qua.");
  await page.getByRole("button", { name: "Lưu tâm trạng" }).click();
  await expect(page.getByText("Cường độ 3/5")).toBeVisible({
    timeout: 10_000,
  });
  await expect(
    page.getByText("Bình yên sau khi cơn mưa đi qua."),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByText("Bình yên sau khi cơn mưa đi qua."),
  ).toBeVisible();
  await openMoodEditor(page, "Thay đổi");
  await page.getByRole("button", { name: "Hy vọng" }).click();
  await page.getByRole("button", { name: "Cường độ 4" }).click();
  await page.getByRole("button", { name: "Lưu tâm trạng" }).click();
  await expect(page.getByText("Cường độ 4/5")).toBeVisible();

  await page.getByRole("button", { name: "Xem trước" }).click();
  await expect(
    page.getByRole("heading", { name: "Khoảnh khắc" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Viết", exact: true }).click();

  await page.getByRole("button", { name: "Niêm phong", exact: true }).click();
  await expect(page.getByText(`Đã niêm phong "${title}"`)).toBeVisible();
  await expect(page.getByLabel("Bản xem trước nội dung")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Thay đổi" }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "Mở lại", exact: true }).click();
  await expect(page.getByText(`Đã mở lại "${title}"`)).toBeVisible();
  await expect(page.getByLabel("Nội dung", { exact: true })).toBeEditable();

  await page.getByRole("button", { name: "Thay đổi" }).click();
  await page.getByRole("button", { name: "Loại bỏ tâm trạng" }).click();
  await page.getByRole("button", { name: "Loại bỏ", exact: true }).click();
  await expect(
    page.getByText("Trang này chưa lưu lại trạng thái cảm xúc."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Thêm tâm trạng" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByText("Trang này chưa lưu lại trạng thái cảm xúc."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Thêm tâm trạng" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Đưa vào Thùng rác" }).click();
  await expect(page.getByText(`Đã đưa "${title}" vào Thùng rác`)).toBeVisible();
  // Trash không rời trang — ở lại đúng entry, chỉ đổi sang chế độ đọc kèm
  // nút "Khôi phục" ngay trên toolbar (giống hệt cách Seal/Reopen hoạt động).
  await expect(page).toHaveURL(/\/journal\/[0-9a-f-]+$/);
  await page.getByRole("button", { name: "Khôi phục" }).click();
  await expect(page.getByText(`Đã khôi phục "${title}"`)).toBeVisible();
  await page.getByRole("button", { name: "Nhật ký", exact: true }).click();

  await page.getByLabel("Tìm trong nhật ký").fill(title);
  await page.getByRole("button", { name: "Tìm", exact: true }).click();
  // getByText(title) trần có thể khớp luôn vào toast "Đã khôi phục ..."/"Đã
  // đưa ... vào Thùng rác" vẫn còn hiện trên màn hình từ bước trước — dùng
  // getByRole("link") để chỉ khớp đúng thẻ kết quả tìm kiếm.
  await expect(page.getByRole("link", { name: title })).toBeVisible();

  expect(
    browserRequests.some((url) => url.startsWith("http://127.0.0.1:3101")),
  ).toBe(false);
});

test("supports Journal search, reset and state filters", async ({ page }) => {
  const missingEntry = `missing-entry-${Date.now()}`;

  await login(page);
  await page.goto("/journal");

  // JournalSearch dùng next/form (submit thật), không còn debounce tự tìm
  // khi gõ — phải submit rõ ràng thì URL mới đổi.
  await page.getByLabel("Tìm trong nhật ký").fill(missingEntry);
  await page.getByRole("button", { name: "Tìm", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`search=${missingEntry}`));
  await expect(
    page.getByRole("heading", { name: "Chưa có trang phù hợp" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Xóa tìm kiếm và bộ lọc" }),
  ).toBeVisible();

  // "Xóa từ khóa tìm kiếm" là <Link> (role link), không phải button.
  await page.getByRole("link", { name: "Xóa từ khóa tìm kiếm" }).click();
  await expect(page).toHaveURL(/\/journal$/);

  await page.getByRole("link", { name: "Thùng rác", exact: true }).click();
  await expect(page).toHaveURL(/\/journal\?state=TRASHED$/);
  await expect(
    page.getByRole("heading", { name: "Nhật ký trong Thùng rác" }),
  ).toBeVisible();
});

test("recovers an explicit concurrent-edit conflict without losing local work", async ({
  page,
  context,
}) => {
  const title = `Concurrent reflection ${Date.now()}`;
  const remoteContent = "Nội dung được lưu từ cửa sổ thứ hai.";
  const localContent = "Nội dung được giữ lại từ cửa sổ đầu tiên.";

  await login(page);
  await page.goto("/journal");
  await page.getByRole("link", { name: /^Viết trang (mới|hôm nay)$/ }).click();
  await page.getByLabel("Tiêu đề").fill(title);
  await waitForAutosave(page);

  const secondPage = await context.newPage();
  await secondPage.goto(page.url());
  await secondPage.getByLabel("Nội dung", { exact: true }).fill(remoteContent);
  await waitForAutosave(secondPage);

  await page.getByLabel("Nội dung", { exact: true }).fill(localContent);
  await expect(
    page.getByRole("heading", { name: "Trang đã được thay đổi ở nơi khác" }),
  ).toBeVisible({ timeout: 10_000 });
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    localContent,
  );

  await page.getByRole("button", { name: "Ghi nội dung đang gõ" }).click();
  await expect(page.getByText("Đã lưu", { exact: true })).toBeVisible({
    timeout: 10_000,
  });
  await page.waitForTimeout(1000);
  await page.reload();
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    localContent,
  );

  await secondPage.close();
});

test("guards unsaved navigation and supports editor shortcuts", async ({
  page,
}) => {
  await login(page);
  await page.goto("/journal");
  await page.getByRole("link", { name: /^Viết trang (mới|hôm nay)$/ }).click();

  await page
    .getByLabel("Nội dung", { exact: true })
    .fill("Một thay đổi chưa kịp autosave.");
  await expect(page.getByRole("button", { name: "Lưu ngay" })).toBeEnabled();

  // Link "Hồ sơ cá nhân" nằm trong account menu, phải mở dropdown trước
  // (cùng pattern đã dùng ở auth.spec.ts).
  await page.getByLabel(/^Mở menu tài khoản của /).click();
  await page.getByRole("link", { name: "Hồ sơ" }).click();
  // Hộp thoại của app hỏi trước khi rời trang; chọn ở lại.
  const leave = page.getByRole("alertdialog", { name: "Bỏ phần đang viết?" });
  // Hộp thoại tải lười; e2e chạy next dev nên lần đầu có thể chậm.
  await expect(leave).toContainText("Nội dung chưa được lưu", {
    timeout: 10_000,
  });
  await leave.getByRole("button", { name: "Tiếp tục sửa" }).click();
  await expect(leave).toBeHidden();
  await expect(page).toHaveURL(/\/journal\/(new|[0-9a-f-]+)$/);

  await page.keyboard.press("Control+s");
  await expect(page.getByText("Đã lưu", { exact: true })).toBeVisible({
    timeout: 10_000,
  });
  await expect(page).toHaveURL(/\/journal\/[0-9a-f-]+$/);
  await page.keyboard.press("Control+Shift+p");
  await expect(page.getByLabel("Bản xem trước nội dung")).toBeVisible();
  await page.keyboard.press("Control+Shift+f");
  await expect(page.locator("article")).toHaveClass(/fixed/);
  await page.keyboard.press("Escape");
  await expect(page.locator("article")).not.toHaveClass(/fixed/);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Nhật ký" })).toBeVisible();
  await expect(page.getByLabel("Tiêu đề")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("keeps the draft when the browser cannot reach the Server Action", async ({
  page,
}) => {
  const localContent = "Nội dung được giữ trong lúc mất kết nối.";

  await login(page);
  await page.goto("/journal");
  await page.getByRole("link", { name: /^Viết trang (mới|hôm nay)$/ }).click();

  await page.route("**/journal/**", async (route) => {
    const request = route.request();
    if (request.method() === "POST" && request.headers()["next-action"]) {
      await route.abort("internetdisconnected");
      return;
    }
    await route.continue();
  });

  await page.getByLabel("Nội dung", { exact: true }).fill(localContent);
  await expect(page.getByText(/kiểm tra kết nối rồi thử lại/)).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    localContent,
  );

  await page.unroute("**/journal/**");
  await page.getByRole("button", { name: "Thử lưu lại" }).click();
  await expect(page.getByText("Đã lưu", { exact: true })).toBeVisible({
    timeout: 10_000,
  });
});

test("preserves local work when another tab moves the entry to Trash", async ({
  page,
  context,
}) => {
  const title = `Remote trash ${Date.now()}`;
  const localContent = "Phần đang gõ chưa được phép biến mất.";

  await login(page);
  await page.goto("/journal");
  await page.getByRole("link", { name: /^Viết trang (mới|hôm nay)$/ }).click();
  await page.getByLabel("Tiêu đề").fill(title);
  await waitForAutosave(page);

  const secondPage = await context.newPage();
  await secondPage.goto(page.url());
  await secondPage.getByRole("button", { name: "Đưa vào Thùng rác" }).click();
  await expect(
    secondPage.getByRole("button", { name: "Khôi phục" }),
  ).toBeVisible();

  await page.getByLabel("Nội dung", { exact: true }).fill(localContent);
  await expect(
    page.getByRole("heading", { name: "Trang đã được thay đổi ở nơi khác" }),
  ).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Ghi nội dung đang gõ" }).click();

  await expect(
    page.getByRole("heading", {
      name: "Trang đã đổi trạng thái ở nơi khác",
    }),
  ).toBeVisible();
  await expect(page.getByText(localContent)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sao chép nội dung" }),
  ).toBeVisible();

  await secondPage.close();
});

test("preserves local work when another tab permanently deletes the entry", async ({
  page,
  context,
}) => {
  const title = `Remote delete ${Date.now()}`;
  const localContent = "Bản local sau khi entry đã bị xóa.";

  await login(page);
  await page.goto("/journal");
  await page.getByRole("link", { name: /^Viết trang (mới|hôm nay)$/ }).click();
  await page.getByLabel("Tiêu đề").fill(title);
  await waitForAutosave(page);

  const secondPage = await context.newPage();
  await secondPage.goto(page.url());
  // Trash không rời trang nữa — vẫn đang ở đúng entry, không cần bấm lại
  // vào link trong danh sách như trước.
  await secondPage.getByRole("button", { name: "Đưa vào Thùng rác" }).click();
  await secondPage.getByRole("button", { name: "Xóa vĩnh viễn" }).click();
  await secondPage
    .getByRole("button", { name: "Xóa vĩnh viễn" })
    .last()
    .click();
  await expect(secondPage).toHaveURL(/\/journal\?state=TRASHED$/);

  await page.getByLabel("Nội dung", { exact: true }).fill(localContent);
  await expect(
    page.getByRole("heading", {
      name: "Trang không còn tồn tại trên server",
    }),
  ).toBeVisible({ timeout: 10_000 });
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    localContent,
  );
  await expect(
    page.getByRole("button", { name: "Sao chép nội dung" }),
  ).toBeVisible();

  await secondPage.close();
});

for (const width of [1280, 360]) {
  test(
    "X01 keeps one private journal from Project to Timeline at " + width,
    async ({ page, request }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height: 800 });
      await login(page);
      await page.goto("/projects/new");
      const project = page.getByLabel("Tên Project");
      const key = "Mưa đầu mùa " + Date.now();
      await project.fill(key);
      const trigger = page.getByRole("button", { name: "Ghi nhanh" });
      await trigger.focus();
      await page.keyboard.press("Enter");
      const note = key + "\nDòng thứ hai";
      await page.getByLabel("Nội dung ghi nhanh").fill(note);
      await page.getByRole("button", { name: "Lưu bản nháp" }).click();
      const link = page.getByRole("link", { name: "Mở bài", exact: true });
      await expect(link).toHaveAttribute("href", /^\/journal\/[0-9a-f-]+$/);
      const path = await link.getAttribute("href");
      await expect(project).toHaveValue(key);
      await expect(trigger).toBeFocused();
      await page.goto("/today");
      await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
      const box = page.getByRole("dialog", { name: "Tìm kiếm" });
      await box.getByLabel("Từ khóa").fill("  " + key.toUpperCase() + " ");
      await box.getByRole("button", { name: "Tìm", exact: true }).click();
      await expect(box.locator("strong")).toHaveText([key]);
      await box.getByRole("button", { name: /Nhật ký · Tạo ngày/ }).click();
      await expect(page).toHaveURL(path!);
      const content = page.getByLabel("Nội dung", { exact: true });
      await expect(content).toHaveValue(note);
      await page.getByLabel("Tiêu đề").fill(key);
      await content.fill(note + "\nViết tiếp");
      await waitForAutosave(page);
      await page.getByRole("button", { name: "Xem trước" }).click();
      await page
        .getByRole("button", { name: "Niêm phong", exact: true })
        .click();
      await expect(page.getByLabel("Bản xem trước nội dung")).toContainText(
        "Viết tiếp",
      );
      await page.goto("/timeline");
      const marker = page.getByRole("link", { name: "Mở nhật ký: " + key });
      await expect(async () => {
        await page.reload();
        await expect(marker).toHaveAttribute("href", path!, { timeout: 1500 });
      }).toPass({ timeout: 15000 });
      await marker.click();
      await expect(page).toHaveURL(path!);
      const api = "http://127.0.0.1:3101";
      const username = "other_" + Date.now();
      const data = {
        username,
        email: username + "@example.com",
        password: "OtherE2EPassword123!",
      };
      expect(
        (await request.post(api + "/auth/register", { data })).ok(),
      ).toBeTruthy();
      const loginB = await request.post(api + "/auth/login", {
        data: { email: data.email, password: data.password },
      });
      expect(loginB.ok()).toBeTruthy();
      const found = await request.get(api + "/journal/entries", {
        headers: {
          Authorization: "Bearer " + (await loginB.json()).accessToken,
        },
        params: { search: key },
      });
      expect(found.ok()).toBeTruthy();
      expect(await found.json()).toMatchObject({
        data: [],
        meta: { totalItems: 0 },
      });
    },
  );
}
