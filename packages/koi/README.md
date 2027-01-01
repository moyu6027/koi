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
- 更新：发布仓库是不存在的占位地址，所以不会从上游更新。发布时修改 `releaseRepository`，并在打包时设置 `T3CODE_DESKTOP_UPDATE_REPOSITORY=owner/repo`。

## 构建

需要 Node 26.15.1 和 pnpm 12.26.0；打包还需要 Rust 1.95，macOS 安装包需要 Xcode 26。

```sh
pnpm run build:desktop
pnpm run dist:desktop:dmg:arm64 --build-version 0.1.18
```

不传 `--build-version` 时，安装包用的是 `package.json` 里的旧版本号。

## 跟进上游

在 `packages/koi` 下运行：

```sh
pnpm run sync            # 合并最新稳定版
pnpm run sync v0.1.19    # 合并指定版本
```

有冲突时，解决并提交后运行 `pnpm run verify`。不要合并上游 `main`，它每天变动太多。

## 已知限制

- SSH 远程安装和命令行自更新要等有了自己的发布才能用。
- T3 Connect 需要自己的中继和登录服务，目前关闭。
- 模型清单、问题反馈和文档链接仍指向上游；企业管理策略沿用上游的标识。
- `t3code://pair` 保持不变，以便官方手机应用扫码。手机端没有改品牌。
- 命令行工具仍叫 `t3`。已装官方 T3 Code 时，不会覆盖它的命令。
