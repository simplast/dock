## Why

每次切换开发任务时，用户需要在 Finder 中导航找到项目目录、选择编辑器打开，这是一个被低估的摩擦点。尤其当用户只是想快速查看项目配置（如测试环境地址、线上地址、账号密码）时，启动完整编辑器显得过重。当前 Dock 作为项目启动板已经解决了"一键打开"的问题，但每张卡片只能绑定一种打开方式，且不携带项目关键信息，也不支持批量导入。

## What Changes

- 为项目卡片增加元数据字段：测试环境地址、线上环境地址、账号、密码，可在卡片上快速查看和复制
- 每张卡片支持多种启动方式（Cursor / VS Code / Finder / Terminal），点击主按钮使用默认方式，快捷方式可切换
- 支持自动扫描指定目录（默认 `~/company`，可配置）下的 Git 项目，一键批量生成卡片
- 卡片 UI 扩展以展示元数据和多启动按钮

## Capabilities

### New Capabilities
- `card-metadata`: 项目卡片的元数据字段定义、存储和快速查看/复制
- `multi-launch`: 单张卡片支持多种编辑器/工具的快速启动切换
- `auto-scan`: 扫描本地目录自动发现项目并批量生成卡片

### Modified Capabilities
- `project-shortcuts`: 卡片数据结构扩展（增加 metadata、多启动目标）
- `lane-board`: 卡片 UI 扩展以展示元数据和多启动按钮
- `minimal-ui`: 保持效率工具定位的 UI 扩展

## Impact

- 类型定义：`ProjectCard` 类型增加 `metadata` 字段和多启动相关字段
- 存储：board schema version 升级到 v4，需迁移逻辑扩展
- UI 组件：`ProjectCard`、`CardFormModal`、`SettingsPanel` 需要较大改动
- 新增：目录扫描功能需要新模块（纯前端，使用 File System Access API 或手动选择目录）
- 新增：元数据展示/复制交互
