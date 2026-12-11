import { expect, test } from "@playwright/test";

test("โหลดรายการสนามแบดมินตันจาก Web-owned mock", async ({ page }) => {
    await page.goto("/week5");

    await page.getByRole("button", {
        name: "โหลดข้อมูลจำลอง"
    }).click();

    const result = page.locator("#catalog-result");

    await expect(result).toContainText("สนามแบดมินตัน 1");
    await expect(result).toContainText("สนามแบดมินตัน 2");

    await expect(result).toContainText("15000");
    await expect(result).toContainText("20000");

    await expect(result).toContainText("ว่าง");
    await expect(result).toContainText("ไม่ว่าง");
});