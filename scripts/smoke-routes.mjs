import http from "node:http";
import { spawn } from "node:child_process";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
        res.on("error", reject);
      })
      .on("error", reject);
  });
}

async function run() {
  console.log("Starting production server for smoke testing...");
  const server = spawn("pnpm", ["start"], { stdio: ["ignore", "pipe", "pipe"], shell: true });

  let serverOutput = "";
  server.stdout.on("data", (d) => {
    serverOutput += d.toString();
  });
  server.stderr.on("data", (d) => {
    serverOutput += d.toString();
  });

  // Wait for server to boot up
  let started = false;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await request("http://localhost:3000/api/health");
      if (res.status === 200) {
        started = true;
        break;
      }
    } catch {}
    await sleep(1000);
  }

  if (!started) {
    console.error("❌ Smoke test failed: Server did not start within 30 seconds.\nServer output:\n", serverOutput);
    server.kill();
    process.exit(1);
  }

  console.log("✅ Server started. Testing routes...");

  const locales = ["en", "sw"];
  const paths = [
    "/account/store",
    "/account/store/dashboard",
    "/account/store/products",
    "/account/store/products/new",
    "/account/store/products/prod-1/renew",
    "/account/store/orders",
    "/account/store/orders?tab=needs_verification",
    "/account/store/orders?tab=awaiting_payment",
    "/account/store/orders?tab=in_progress",
    "/account/store/orders?tab=delivered",
    "/account/store/orders?tab=cancelled_expired",
    "/account/store/shipping",
    "/account/store/payments",
    "/account/store/payments?tab=verified",
    "/account/store/payments?tab=instructions",
    "/account/store/settings",
    "/dev/seller/dashboard",
    "/dev/seller/orders",
    "/dev/seller/payments",
    "/dev/seller/products",
    "/dev/seller/shipping",
    "/dev/seller/settings",
  ];

  let hasError = false;

  for (const locale of locales) {
    for (const p of paths) {
      const url = `http://localhost:3000/${locale}${p}`;
      try {
        const res = await request(url);
        console.log(`GET ${url} -> status ${res.status}`);
        if (res.status !== 200 && res.status !== 307 && res.status !== 308 && res.status !== 302) {
          console.error(`❌ Unexpected status ${res.status} for ${url}`);
          hasError = true;
        }
        // Extract all href attributes and check for undefined
        const hrefRegex = /\bhref\s*=\s*(["'])(.*?)\1/gi;
        let match;
        while ((match = hrefRegex.exec(res.body)) !== null) {
          const hrefVal = match[2];
          if (hrefVal.includes("undefined")) {
            console.error(`❌ Found 'undefined' in href attribute: "${hrefVal}" at ${url}`);
            hasError = true;
          }
        }

        if (res.body.includes("MISSING_MESSAGE")) {
          console.error(`❌ Found 'MISSING_MESSAGE' in body of ${url}`);
          hasError = true;
        }
      } catch (err) {
        console.error(`❌ Error requesting ${url}:`, err.message);
        hasError = true;
      }
    }
  }

  server.kill();
  await sleep(1000);

  console.log("Server output captured:\n", serverOutput);

  if (serverOutput.includes("MISSING_MESSAGE")) {
    console.error("❌ Server output contained MISSING_MESSAGE.");
    process.exit(1);
  }

  if (hasError) {
    console.error("❌ Smoke test failed due to route errors.");
    process.exit(1);
  } else {
    console.log("✅ Smoke tests passed successfully across all routes and locales.");
    process.exit(0);
  }
}

run().catch((err) => {
  console.error("Fatal smoke test error:", err);
  process.exit(1);
});
