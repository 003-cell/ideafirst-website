#!/usr/bin/env node
// 자동화 로직 자체 테스트:  npm test
import { runSelfTests } from '../tests/selftest-core.mjs';

const results = runSelfTests();
let failed = 0;
for (const r of results) {
  if (r.ok) console.log(`  ✓ ${r.name}`);
  else { failed++; console.error(`  ✗ ${r.name}\n      ${r.detail}`); }
}
console.log(`\n${results.length - failed}/${results.length} 통과`);
process.exit(failed ? 1 : 0);
