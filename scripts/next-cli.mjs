import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const nextBin = require.resolve('next/dist/bin/next');
const args = process.argv.slice(2);
const subcommand = args[0];

const env = { ...process.env };
const finalArgs = [...args];

function canLoadWindowsNativeSwc() {
  if (process.platform !== 'win32' || process.arch !== 'x64') {
    return true;
  }
  try {
    require('@next/swc-win32-x64-msvc');
    return true;
  } catch {
    return false;
  }
}

if (!canLoadWindowsNativeSwc()) {
  try {
    const wasmPkgPath = require.resolve('@next/swc-wasm-nodejs/package.json');
    if (!env.NEXT_TEST_WASM_DIR) {
      env.NEXT_TEST_WASM_DIR = path.dirname(wasmPkgPath);
    }
    const usesBundlerFlag =
      finalArgs.includes('--webpack') || finalArgs.includes('--turbopack');
    if ((subcommand === 'dev' || subcommand === 'build') && !usesBundlerFlag) {
      finalArgs.push('--webpack');
    }
  } catch {
    // Let Next.js report the native SWC error normally if WASM package is absent.
  }
}

const child = spawn(process.execPath, [nextBin, ...finalArgs], {
  stdio: 'inherit',
  env,
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
