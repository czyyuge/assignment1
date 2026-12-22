import { askQuestion, noMoreQuestions } from './askQuestion.js'
import { runCli } from './cli.js'
import { createProducts } from './products.js'

async function main () {
  try {
    await runCli({ products: createProducts(), ask: askQuestion })
  } finally {
    noMoreQuestions()
  }
}

main()
