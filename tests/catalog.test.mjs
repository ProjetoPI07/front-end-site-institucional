import test from "node:test"
import assert from "node:assert/strict"
import { filterProducts, products, categories } from "../src/catalog.ts"
test("catálogo aprovado e busca combinada", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, 24)
  assert.deepEqual(categories, [...new Set(products.map((p) => p.category))])
  assert.equal(filterProducts("Brocas", " BROCA ").length, 7)
  assert.equal(filterProducts("Fresas", "broca").length, 0)
  assert.equal(filterProducts("", "35 mm").length, 1)
})
