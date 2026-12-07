import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    // 使用 jsdom 模拟浏览器环境
    environment: "jsdom",
    // setup 文件路径
    setupFiles: ["./src/test/setup.ts"],
    // 测试文件匹配模式（只收集 src/test 下的 vitest 测试）
    include: ["src/test/**/*.{test,spec}.{ts,tsx}"],
    // 排除 playwright e2e 测试，避免工具链串扰
    exclude: ["**/e2e/**", "**/node_modules/**", ".next/**"],
    globals: true,
    // 覆盖率配置（可选，有需要再开）
    // coverage: {
    //   provider: "v8",
    //   reporter: ["text", "json", "html"],
    //   include: ["src/**/*.{ts,tsx}"],
    //   exclude: ["src/**/*.d.ts", "src/app/**", "src/**/*.stories.*"],
    // },
  },
});
