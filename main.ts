// Boost make.fun's newest posts on X (boost-x-daily-20261211-2000).
// Copies POSTS.json (the four quote posts made from @fukugyouda on
// 2026-12-12) into the output directory, after checking the list shape:
// 1 to 4 post URLs, each https://x.com/<handle>/status/<id>.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function resolveBotDirectory(): string {
  const fromEnv = process.env.MAKEFUN_BOT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return resolve(fromEnv);
  }
  return process.cwd();
}

function resolveOutputDirectory(botDirectory: string): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return resolve(fromEnv);
  }
  return join(botDirectory, "out");
}

function checkPosts(payload: Buffer): string[] {
  const parsed: unknown = JSON.parse(payload.toString("utf8"));
  if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
    throw new Error("POSTS.json must be an object with a posts list");
  }
  const posts = (parsed as { posts: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json must name 1 to 4 posts");
  }
  for (const post of posts) {
    if (typeof post !== "string" || !POST_URL.test(post)) {
      throw new Error(`not a post address: ${String(post)}`);
    }
  }
  return posts as string[];
}

function main(): void {
  const botDirectory = resolveBotDirectory();
  const outputDirectory = resolveOutputDirectory(botDirectory);

  if (!existsSync(outputDirectory)) {
    mkdirSync(outputDirectory, { recursive: true });
  }

  const sourcePath = join(botDirectory, "POSTS.json");
  const payload = readFileSync(sourcePath);
  const posts = checkPosts(payload);

  const destinationPath = join(outputDirectory, "POSTS.json");
  writeFileSync(destinationPath, payload);
  console.log(`copied POSTS.json with ${posts.length} posts`);
}

main();
