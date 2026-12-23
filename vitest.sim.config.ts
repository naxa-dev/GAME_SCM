import { defineConfig } from 'vitest/config';
// Balance simulations: npx vitest run -c vitest.sim.config.ts [file]
export default defineConfig({ test: { include: ['tests/sim/**/*.sim.ts'], exclude: ['.claude/**', '**/node_modules/**'], testTimeout: 3_600_000 } });
