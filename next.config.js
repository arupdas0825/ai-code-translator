const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const example = ext => readFileSync(join(__dirname, 'examples', 'summary.' + ext), 'utf8')
module.exports = {
  reactStrictMode: true,
  output: 'export',
  basePath: process.env.SITE_BASE_PATH || '',
  env: {
    NEXT_PUBLIC_EXAMPLE_RS: example('rs'),
    NEXT_PUBLIC_EXAMPLE_CPP: example('cpp'),
    NEXT_PUBLIC_EXAMPLE_R: example('R')
  }
}
