import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
test("catálogo completo, busca e orçamento por teclado", async ({ page }) => {
  await page.goto("/")
  const audit = async () =>
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations.filter((v) =>
        ["critical", "serious"].includes(v.impact ?? ""),
      ),
    ).toEqual([])
  await audit()
  await page.locator("#site-search").fill("broca")
  await page.getByRole("button", { name: "Ver catálogo completo" }).click()
  const cards = page.locator(".catalog-grid article")
  await expect(cards).toHaveCount(24)
  await audit()
  await page.locator(".product-strip").getByText("Brocas").click()
  await expect(cards).toHaveCount(7)
  await page.locator(".product-strip").getByText("Ferramentas").click()
  await expect(cards).toHaveCount(24)
  await page.locator("#site-search").fill("xyz")
  await page.getByText("Limpar filtros", { exact: true }).click()
  await expect(cards).toHaveCount(24)
  await cards.first().locator(".product-title").click()
  await audit()
  const open = page.getByRole("button", { name: "Solicitar orçamento" })
  await open.click()
  await audit()
  const dialog = page.getByRole("dialog")
  await expect(
    dialog.getByRole("button", { name: "Fechar formulário" }),
  ).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(
    dialog.getByRole("button", { name: "Enviar solicitação" }),
  ).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(open).toBeFocused()
})
test("orçamento local, WhatsApp e retorno ao catálogo filtrado", async ({
  page,
}) => {
  await page.goto("/")
  await page.locator(".product-strip").getByText("Brocas").click()
  const whatsapp = page.getByRole("link", { name: /WhatsApp/ })
  await expect(whatsapp).toHaveAttribute("href", /categoria%20Brocas/)
  const title = page.locator(".catalog-grid .product-title").first()
  const name = await title.innerText()
  await title.click()
  expect(
    new URL((await whatsapp.getAttribute("href"))!).searchParams.get("text"),
  ).toContain(name)
  await page.getByLabel("Diminuir quantidade").click()
  await expect(page.locator(".quantity strong")).toHaveText("1")
  await page.getByText("Solicitar orçamento", { exact: true }).click()
  await expect(page.getByLabel("Peças de interesse")).toHaveValue(name)
  await page.getByText("Enviar solicitação").click()
  await expect(page.getByText("Informe o nome da empresa.")).toBeVisible()
  await page.getByLabel("Nome da empresa").fill("Marcenaria Exemplo")
  await page.getByLabel("Celular").fill("123456789")
  await page.getByText("Enviar solicitação").click()
  await expect(page.getByText("Informe um telefone válido.")).toBeVisible()
  await page.getByLabel("Celular").fill("11 9999-9999")
  await page.getByText("Enviar solicitação").click()
  await expect(page.getByRole("status")).toContainText("O protótipo validou")
  await page.getByRole("button", { name: "Fechar", exact: true }).click()
  await page.getByText("Voltar ao catálogo").click()
  await page.getByRole("button", { name: "Voltar ao topo" }).click()
  await expect(page.locator(".catalog-grid article")).toHaveCount(7)
})

test("zoom respeita os limites e restaura o tamanho inicial", async ({
  page,
}) => {
  await page.goto("/")
  const more = page.getByRole("button", { name: "Aumentar zoom" })
  const less = page.getByRole("button", { name: "Diminuir zoom" })
  for (let i = 0; i < 2; i++) await more.click()
  await expect(more).toBeDisabled()
  for (let i = 0; i < 4; i++) await less.click()
  await expect(less).toBeDisabled()
  await page.getByRole("button", { name: /Zoom atual: 80%/ }).click()
  await expect(
    page.getByRole("button", { name: /Zoom atual: 100%/ }),
  ).toBeVisible()
})

for (const width of [320, 375, 768, 1051, 1440])
  test(`cabeçalho ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    const menu = page.getByRole("button", { name: "Abrir menu" })
    if (width <= 1050) {
      await menu.click()
      await expect(page.locator("#mobile-nav")).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(menu).toBeFocused()
    }
    await expect(
      page.getByRole("button", { name: "Aumentar zoom" }),
    ).toBeInViewport()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  })
