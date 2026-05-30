import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 本项目位于非 ASCII 路径(新建文件夹)。Turbopack 在为该路径生成资源标识时会 panic
  // (Rust 端按字节切片中文字符),因此 dev/build 暂用 Webpack(见 package.json 的 --webpack)。
  // 若日后将项目迁移到纯英文路径,可移除 --webpack 改回默认 Turbopack。

  // 固定工作区根:避免因上层目录存在 package-lock.json 而把根错误推断到用户主目录。
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
