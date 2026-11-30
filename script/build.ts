import { build as esbuild, type BuildOptions, type PluginBuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile } from "fs/promises";
import { execSync } from "child_process";
import path from "path";

const BUNDLED_DEPENDENCIES = [
  "cors",
  "express",
  "express-rate-limit",
  "jsonwebtoken",
  "multer",
  "nodemailer",
  "zod",
];

async function buildAll(): Promise<void> {
  await rm("dist", { recursive: true, force: true });
  execSync("npx prisma generate", { stdio: "inherit" });

  await viteBuild();

  const pkg = JSON.parse(await readFile("package.json", "utf-8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const externals = [
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ].filter((dep) => !BUNDLED_DEPENDENCIES.includes(dep));
  for (const dep of ["vite", "@vitejs/plugin-react"]) {
    if (!externals.includes(dep)) externals.push(dep);
  }

  const serverDir = path.resolve(process.cwd(), "server");
  const externalViteFiles = {
    name: "external-vite-files",
    setup(build: PluginBuild) {
      build.onResolve({ filter: /^\.\/vite$/ }, (args) =>
        args.importer.startsWith(serverDir) ? { external: true } : undefined
      );
      build.onResolve({ filter: /vite\.config/ }, () => ({ external: true }));
    },
  };

  const serverBundle: BuildOptions = {
    platform: "node",
    bundle: true,
    format: "cjs",
    minify: true,
    external: externals,
    logLevel: "info",
    plugins: [externalViteFiles],
  };

  await esbuild({
    ...serverBundle,
    entryPoints: ["server/server.ts"],
    outfile: "dist/index.cjs",
    define: { "process.env.NODE_ENV": '"production"' },
  });

  await esbuild({
    ...serverBundle,
    entryPoints: ["server/serverless.ts"],
    outfile: "dist/serverless.cjs",
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env.SERVERLESS": '"1"',
    },
  });
}

buildAll().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
