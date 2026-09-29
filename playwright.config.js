import { defineConfig } from '@playwright/test';
const port=Number(process.env.INTERLUDE_TEST_PORT || 25431);
export default defineConfig({ testDir:'./tests/browser', workers:1, retries:0, timeout:45000, expect:{timeout:8000}, use:{baseURL:`http://127.0.0.1:${port}`,browserName:'chromium',trace:'retain-on-failure'}, webServer:{command:'node server.js',url:`http://127.0.0.1:${port}`,env:{PORT:String(port),INTERLUDE_STRICT_PORT:'1'},reuseExistingServer:false,timeout:30000} });
