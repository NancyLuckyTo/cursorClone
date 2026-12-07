import { test, expect } from "@playwright/test";

/**
 * Playwright E2E Smoke Tests
 * 
 * 这些测试验证应用在真实浏览器中能正常启动和渲染。
 * 完整的业务流程 E2E 测试（如 Clerk 登录、Convex 数据操作）
 * 需要配置完整的环境变量后再补充。
 */

test.describe("首页加载 (Smoke Test)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("页面能正常加载且 body 有内容", async ({ page }) => {
    await page.waitForLoadState("networkidle");

    const body = page.locator("body");
    await expect(body).toBeVisible();
    
    // body 应该有实际渲染的内容（不是空白页或错误页）
    const bodyText = await body.innerText();
    expect(bodyText.length).toBeGreaterThan(0);
  });

  test("HTML 根元素和 body 都存在且可见", async ({ page }) => {
    await page.waitForLoadState("domcontentloaded");

    await expect(page.locator("html")).toBeVisible();
    await expect(page.locator("body")).toBeVisible();
    
    // body 不应是空的
    const bodyHTML = await page.locator("body").innerHTML();
    expect(bodyHTML.trim().length).toBeGreaterThan(5);
  });

  test("无致命 JavaScript 错误", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    page.on("pageerror", (err) => {
      errors.push(`PageError: ${err.message}`);
    });

    await page.reload();
    await page.waitForLoadState("networkidle");

    // 允许非致命警告（如 Clerk env missing 等），但不能有崩溃级错误
    const criticalErrors = errors.filter(
      (e) =>
        !e.includes("Clerk") &&
        !e.includes("Missing PublishableKey") &&
        !e.includes("Expected string, received boolean") &&
        !e.includes("DeprecationWarning")
    );
    expect(criticalErrors.length).toBe(0);
  });
});

test.describe("开发服务器健康检查", () => {
  test("应用返回 200 状态码", async ({ request }) => {
    const response = await request.get("/");
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
  });
});
