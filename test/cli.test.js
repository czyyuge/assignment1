import { describe, expect, it } from 'vitest'
import { runCli } from '../src/cli.js'
import { createProducts, findProduct } from '../src/products.js'

function createAsk (answers) {
  let calls = 0

  return {
    ask: async () => {
      calls += 1
      return answers.shift()
    },
    getCalls: () => calls
  }
}

function createLog () {
  const messages = []

  return {
    log: (message) => messages.push(message),
    getMessages: () => messages
  }
}

describe('runCli', () => {
  it('adds multiple products, displays the running totals, and checks out', async () => {
    const products = createProducts()
    const { ask, getCalls } = createAsk(['1', '2', '2', '1', 'checkout'])
    const { log, getMessages } = createLog()

    await runCli({ products, ask, log })

    const output = getMessages().join('\n')

    expect(getCalls()).toBe(5)
    expect(output).toContain('Apple')
    expect(output).toContain('10 available')
    expect(output).toContain('Cart total: 7.00')
    expect(output).toContain('Cart total: 9.25')
    expect(output).toContain('Checkout complete. Total: 9.25')
    expect(findProduct(products, '1').quantityAvailable).toBe(8)
    expect(findProduct(products, '2').quantityAvailable).toBe(4)
    expect(findProduct(products, '3').quantityAvailable).toBe(8)
  })

  it('reports an unknown product id and continues the loop', async () => {
    const products = createProducts()
    const { ask, getCalls } = createAsk(['999', '1', '1', 'quit'])
    const { log, getMessages } = createLog()

    await runCli({ products, ask, log })

    const output = getMessages().join('\n')

    expect(output).toContain('does not exist')
    expect(output).toContain('Cart total: 3.50')
    expect(output).toContain('Goodbye!')
    expect(getCalls()).toBe(4)
    expect(findProduct(products, '1').quantityAvailable).toBe(10)
  })

  it('reports invalid quantities and continues the loop', async () => {
    const products = createProducts()
    const { ask, getCalls } = createAsk(['1', 'abc', '1', '100', 'quit'])
    const { log, getMessages } = createLog()

    await runCli({ products, ask, log })

    const output = getMessages().join('\n')

    expect(output).toContain('positive whole number')
    expect(output).toContain('Only 10 of Apple available')
    expect(getCalls()).toBe(5)
    expect(findProduct(products, '1').quantityAvailable).toBe(10)
  })

  it('reports an empty-cart checkout and keeps the session open', async () => {
    const products = createProducts()
    const { ask, getCalls } = createAsk(['checkout', 'quit'])
    const { log, getMessages } = createLog()

    await runCli({ products, ask, log })

    const output = getMessages().join('\n')

    expect(output).toContain('Cart is empty')
    expect(output).toContain('Goodbye!')
    expect(getCalls()).toBe(2)
  })

  it('stops without changing stock when the user quits', async () => {
    const products = createProducts()
    const { ask, getCalls } = createAsk(['1', '2', '  QUIT  '])
    const { log } = createLog()

    await runCli({ products, ask, log })

    expect(getCalls()).toBe(3)
    expect(findProduct(products, '1').quantityAvailable).toBe(10)
  })
})
