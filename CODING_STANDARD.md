# 代码开发规范

## 一、技术规范

### 1.1 核心技术栈

| 技术 | 版本要求 | 用途 |
|------|----------|------|
| Next.js | latest (App Router) | 框架 |
| TypeScript | 5.x | 类型 |
| Tailwind CSS | 3.x | 样式 |
| framer-motion | 11.x | 动画 |
| Zustand | 4.x | 状态 |
| dayjs | 1.x | 时间 |

### 1.2 推荐工具库

| 场景 | 推荐库 | 避免 |
|------|--------|------|
| 日期处理 | dayjs | moment.js |
| 状态管理 | zustand | redux (过重) |
| 动画 | framer-motion | 自己写 animation |
| Canvas 操作 | 原生 Canvas 2D API | fabric.js (过重) |
| 类名拼接 | clsx / tailwind-merge | 手动字符串拼接 |
| ID 生成 | nanoid | 自己写随机 ID |

### 1.3 禁止事项

- ❌ 禁止使用 `as any` 类型断言
- ❌ 禁止使用 `@ts-ignore`
- ❌ 禁止提交空 catch 块
- ❌ 禁止删除测试来"修复"失败
- ❌ 禁止引入不必要的依赖

---

## 二、项目结构

```
src/
├── app/                      # Next.js App Router
│   ├── page.tsx              # 首页/生成页
│   ├── layout.tsx           # 根布局
│   └── globals.css          # 全局样式
│
├── components/              # 组件
│   ├── SnowCanvas/          # 雪花渲染相关
│   │   ├── SnowCanvas.tsx   # Canvas 组件
│   │   └── index.ts
│   │
│   ├── ui/                  # 通用 UI 组件
│   │   ├── Button.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── SeedInfo.tsx
│   │   └── index.ts
│   │
│   └── index.ts             # 组件导出
│
├── lib/                     # 工具函数
│   ├── seed.ts              # 时间 → seed
│   ├── random.ts            # 伪随机序列
│   ├── snow-generator.ts    # 雪花生成算法
│   ├── share.ts             # 分享链接
│   ├── download.ts          # PNG 导出
│   └── index.ts
│
├── store/                   # 状态管理
│   └── snow-store.ts        # Zustand store
│
├── types/                   # 类型定义
│   └── snow.ts              # 雪花相关类型
│
└── constants/              # 常量
    └── colors.ts            # 颜色配置
```

---

## 三、组件规范

### 3.1 命名规则

| 类型 | 规则 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `SnowCanvas.tsx` |
| 工具函数 | camelCase | `generateSeed()` |
| 常量 | UPPER_SNAKE | `DEFAULT_RADIUS` |
| 类型/接口 | PascalCase | `SnowflakeParams` |
| Store | camelCase | `useSnowStore` |

### 3.2 组件结构

```tsx
// 1. React imports
import { useState, useEffect } from 'react';

// 2. External imports
import { motion } from 'framer-motion';

// 3. Internal imports
import { useSnowStore } from '@/store/snow-store';
import { Button } from '@/components/ui';

// 4. Types (如果有)
interface Props {
  onComplete?: () => void;
}

// 5. Component
export function SnowCanvas({ onComplete }: Props) {
  // hooks
  const seed = useSnowStore((s) => s.seed);
  
  // render
  return (
    <div>
      {/* ... */}
    </div>
  );
}
```

### 3.3 Props 定义

- 使用 TypeScript interface 定义 Props
- 非必需 prop 加 `?`
- 组件必须导出 Props 类型供外部使用

---

## 四、样式规范

### 4.1 Tailwind 使用

```tsx
// ✅ 推荐：组合类名
<div className="flex items-center justify-center gap-4">

// ❌ 避免：内联样式
<div style={{ display: 'flex', gap: '16px' }}>
```

### 4.2 响应式

```tsx
// 移动优先
<div className="w-full md:w-96 lg:w-[500px]">
```

### 4.3 动画类

使用 framer-motion 替代 CSS animation：

```tsx
// ✅ 推荐
<motion.div
  initial={{ opacity: 0, scale: 0.8 }}
  animate={{ opacity: 1, scale: 1 }}
  transition={{ duration: 0.5, ease: 'easeOut' }}
/>

// ❌ 避免：复杂的 CSS keyframes
```

---

## 五、状态管理

### 5.1 Zustand 使用

```typescript
// store/snow-store.ts
import { create } from 'zustand';

interface SnowState {
  seed: number | null;
  isGenerating: boolean;
  progress: number;
  // actions
  setSeed: (seed: number) => void;
  setProgress: (progress: number) => void;
  // ...
}

export const useSnowStore = create<SnowState>((set) => ({
  seed: null,
  isGenerating: false,
  progress: 0,
  
  setSeed: (seed) => set({ seed }),
  setProgress: (progress) => set({ progress }),
  // ...
}));
```

### 5.2 原则

- 最小化状态：只在 store 存跨组件共享的状态
- 组件本地状态用 `useState`
- 避免 store 过于复杂

---

## 六、雪花算法规范

### 6.1 核心原则

1. **确定性**：同一 seed 必须产生完全相同的结果
2. **6-对称**：雪花有 6 个对称分支
3. **参数化**：所有视觉参数由 seed 派生

### 6.2 随机数

使用 **Mulberry32** 作为伪随机生成器（不是 Math.random）：

```typescript
// lib/random.ts
export function mulberry32(seed: number) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
```

### 6.3 渲染

- 使用 Canvas 2D API
- 保持 60fps 流畅度
- 支持高 DPI (devicePixelRatio)

---

## 七、Git 提交规范

### 7.1 提交信息格式

```
<type>(<scope>): <subject>

<body>
```

### 7.2 Type 规范

| type | 用途 |
|------|------|
| feat | 新功能 |
| fix | Bug 修复 |
| refactor | 重构 |
| style | 样式调整 |
| docs | 文档 |
| chore | 构建/工具 |

### 7.3 示例

```
feat(snow): 添加雪花生成算法

- 实现 6-分支径向对称
- 添加伪随机序列生成器
- 支持参数化配置
```

---

## 八、代码审查检查点

- [ ] 无类型错误 (`npm run lint`)
- [ ] 无 console.log (除调试外)
- [ ] 组件有适当注释（复杂逻辑）
- [ ] 无硬编码配置（放入 constants/）
- [ ] 响应式适配移动端
- [ ] 动画流畅（无卡顿）
