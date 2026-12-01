#!/usr/bin/env node
import { main } from './lib/cli.mjs';

try {
  process.exitCode = main();
} catch (e) {
  console.error(`error: ${e.message}`);
  process.exitCode = 1;
}
