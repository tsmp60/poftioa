// This file is intentionally a small wrapper so npm run preview serves ./dist.
process.env.POFTIOA_ROOT = 'dist';
await import('./dev-server.mjs');