# 变量表编辑器 (Variable Table Editor)

受西门子 TIA Portal 启发的简化变量表编辑器，基于 React + TypeScript 构建。

## 功能

- **表格管理**：展示变量列表（Index, Name, Data Type, Default Value, Comment）
- **数据操作**：支持添加行、删除行、编辑单元格
- **数据校验**：
  - 变量名非空且唯一（不区分大小写）
  - BOOL 类型默认值校验（TRUE/FALSE）
  - INT 类型默认值校验（32 位有符号整数范围）
- **类型联动**：切换数据类型时自动更新默认值

## 技术栈

| 技术 | 用途 |
|------|------|
| React 18 | UI 框架 |
| TypeScript | 类型安全 |
| Vite | 构建工具 |
| Ant Design 5 | UI 组件库 |
| Zustand | 状态管理 |
| Vitest | 单元测试 |

## 项目结构

```
xmz/
├── index.html                  # HTML 入口
├── package.json                # 依赖与脚本
├── tsconfig.json               # TypeScript 配置
├── vite.config.ts              # Vite 配置
├── vitest.config.ts            # Vitest 配置
├── README.md                   # 项目说明
└── src/
    ├── main.tsx                # 应用入口
    ├── App.tsx                 # 根组件
    ├── App.css                 # 全局样式
    ├── types/
    │   └── variable.ts         # Variable 类型定义 + 常量
    ├── store/
    │   └── useVariableStore.ts # Zustand 状态管理
    ├── components/
    │   └── VariableTable.tsx   # 变量表格组件（核心）
    ├── utils/
    │   └── validation.ts       # 校验逻辑（纯函数）
    └── __tests__/
        ├── setup.ts            # 测试环境配置
        └── validation.test.ts  # 校验逻辑单元测试
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 运行测试
npm test

# 构建生产版本
npm run build
```

## 验收条件 (Acceptance Criteria)

| AC | 描述 | 状态 |
|----|------|------|
| AC1 | 空表格展示，Index 列只读自增 | ✅ |
| AC2 | 点击 Add Row 添加空行 | ✅ |
| AC3 | 选中行后 Delete Row 删除并重排 Index | ✅ |
| AC4 | 编辑名称：非空 + 唯一性校验 | ✅ |
| AC5 | 双击选择数据类型，切换时联动更新默认值 | ✅ |
| AC6 | BOOL 默认值校验：仅接受 TRUE/FALSE | ✅ |
| AC7 | INT 默认值校验：整数范围 -2147483648 ~ 2147483647 | ✅ |
| AC8 | 注释自由输入，可为空 | ✅ |
