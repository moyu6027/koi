# Koi

这是 [T3 Code](https://github.com/pingdotgg/t3code)（MIT）的二开版本。自己的功能和改动尽量放在 `packages/koi`，上游文件只做一行级的接入。

## 改名

1. 修改 `src/brand.ts`：名称、标识、bundle ID、数据目录、发布仓库、字标。
2. 同步两处 JSON：`apps/web/public/manifest.webmanifest`、`apps/desktop/package.json` 的 `productName`。
3. 更新 `scripts/build-desktop-artifact.test.ts` 和 `scripts/dev-runner.test.ts` 里的标识。
4. 运行 `pnpm run icons`，再运行 `pnpm run verify`。

bundle ID 和数据目录在正式发布后不要再改，否则用户的数据和权限会丢失。

## 工作方式

- 显示文字：源码保留 “T3 Code”，打包时由 `src/plugin.ts` 统一替换。
- 标识和默认值：`src/seams.ts` 在打包时精确替换。上游改了对应代码，构建会直接报错。
- 会从源码直接运行的代码（开发服务器、脚本）才直接修改上游文件。

## 默认值

- 权限：`auto-accept-edits`（自动接受编辑，其他操作要确认）。在 `src/brand.ts` 修改。定时任务也用这个默认值；需要无人值守时，在任务里单独选“完全访问”。
- 遥测：默认关闭，并由 `src/telemetryOff.ts` 在启动时锁定。
- 更新：应用只从 `moyu6027/koi` 的 GitHub Releases 更新，不会下载上游的安装包。

## 构建

需要 Node 26.15.1 和 pnpm 12.26.0；打包还需要 Rust 1.95，macOS 安装包需要 Xcode 26。

```sh
pnpm run build:desktop
pnpm run dist:desktop:dmg:arm64 --build-version 0.1.18
```

不传 `--build-version` 时，安装包用的是 `package.json` 里的旧版本号。

## 跟进上游

`Koi Sync` 工作流每天检查上游稳定版。有新版时，它会合并到 `sync/<版本>` 分支并开 PR；有冲突时，它会开 issue。

PR 的检查通过后，用 “Create a merge commit” 合并。不要 squash，否则以后每次同步都会重复冲突。

手动同步，在 `packages/koi` 下运行：

```sh
pnpm run sync            # 合并最新稳定版
pnpm run sync v0.1.19    # 合并指定版本
```

有冲突时，解决冲突，把版本写进 `packages/koi/UPSTREAM`，提交后运行 `pnpm run verify`。不要合并上游 `main`，它每天变动太多。

上游自带的工作流都已停用，`Koi Sync` 也会自动停用新增的。

## 发布

在 GitHub Actions 里运行 `Koi Release`。它会打包 macOS（arm64）、Windows（x64）和 Linux（x64），并生成一个草稿版本；在 Releases 页面检查后点发布，用户才会收到更新。

版本号是上游补丁号乘 100 再加修订号：基于 `0.1.18` 的第一版是 `0.1.1801`，第二版是 `0.1.1802`。

安装包目前没有签名。macOS 首次打开要在“系统设置 → 隐私与安全性”里放行，而且没有 Apple 开发者签名就不能自动更新，只能手动下载新版。

## 已知限制

- SSH 远程安装和命令行自更新要等有了自己的发布才能用。
- T3 Connect 需要自己的中继和登录服务，目前关闭。
- 模型清单、问题反馈和文档链接仍指向上游；企业管理策略沿用上游的标识。
- `t3code://pair` 保持不变，以便官方手机应用扫码。手机端没有改品牌。
- 命令行工具仍叫 `t3`。已装官方 T3 Code 时，不会覆盖它的命令。
