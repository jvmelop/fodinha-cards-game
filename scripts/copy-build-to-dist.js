/* eslint-disable @typescript-eslint/no-var-requires */

const fs = require('fs')
const path = require('path')

const src = path.resolve(process.cwd(), 'build')
const dest = path.resolve(process.cwd(), 'dist', 'build')

if (!fs.existsSync(src)) {
  console.error('Client build not found. Run `npm run build` first.')
  process.exit(1)
}

function copyRecursive(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true })
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name)
    const dstPath = path.join(dstDir, entry.name)
    if (entry.isDirectory()) copyRecursive(srcPath, dstPath)
    else fs.copyFileSync(srcPath, dstPath)
  }
}

try {
  copyRecursive(src, dest)
  console.log('Copied client build ->', dest)
} catch (err) {
  console.error(err)
  process.exit(1)
}
