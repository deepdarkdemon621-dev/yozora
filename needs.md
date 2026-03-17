一、项目定位

这是一个基于本机时间生成**唯一雪花图案**的网页项目。
用户进入页面后，前端读取当前时间（毫秒精度），把它转换成 seed，再根据这个 seed 生成一朵"当下独一无二"的雪花。

当前阶段目标：

不做后端

重点完成生成、展示、进度、保存、分享

分享时效只在前端做限制

更偏创意展示型项目，而不是强业务型产品

---

二、核心目标

开发一个前端网页应用，根据用户访问时的本机时间生成一朵唯一的雪花图案，并支持：

生成过程显示进度条

生成结果可保存为 PNG 图片

可生成分享链接

分享链接在前端做时间限制提示

---

三、详细功能需求

### 3.1 首页 / 生成入口

- 用户打开网页后可直接看到项目主界面
- 页面展示项目说明："基于当前时间生成独一无二的雪花"
- 提供"开始生成"按钮
- 可选：首次进入自动开始生成

### 3.2 时间种子生成

- 前端读取用户当前设备时间（**精确到毫秒**）
- 使用时间戳生成本次生成的 seed
- 同一个 seed 必须始终生成相同结果
- seed 需要可用于分享和复现

### 3.3 雪花生成算法

#### 核心原理
雪花具有 **6-fold 六角对称性**，只需生成 1/6 扇区，其余镜像复制到 6 个方向。

#### Seed → 参数映射
```
输入: seed (Int64)
       ↓
伪随机序列生成器 (Mulberry32 / PCG)
       ↓
参数向量:
├── mainRadius: 主半径 [150-300] px
├── subBranchLayers: 子分支层数 [2-5]
├── branchAngle: 分支角度 [25°-45°]
├── segmentLength: 段长度 [8-20] px
├── thickness: 线宽 [1-4] px
├── complexity: 复杂度因子 [0.3-1.0]
├── startAngle: 起始旋转角度 [0°-60°]
└── backgroundColor: 背景色 (深色系)
└── snowColor: 雪花颜色 (白色系)
```

#### 递归分支生成逻辑
1. 从中心向外辐射绘制 6 个主分支
2. 每个主分支递归生成子分支
3. 分支可向左/右分叉，或继续延伸
4. 分叉概率由 complexity 参数控制
5. 镜像复制到 6 个方向形成完整雪花

#### 唯一性保证
- 毫秒级时间戳 seed，组合空间极大
- 连续参数（角度、长度）提供无限变化
- 理论组合数：数万种基础形态 + 连续变量 = 近乎无限

### 3.4 进度条

生成时展示阶段式进度条（纯 UX 设计，不绑定真实计算）：

1. 初始化时间种子
2. 生成雪花参数
3. 绘制分支结构
4. 渲染完成

**说明**：进度条更偏"用户体验型反馈"，每个阶段可固定耗时（如 300-500ms）。

### 3.5 结果展示

生成完成后页面展示：

- 完整雪花图案（Canvas 渲染）
- 生成时间
- seed 值

### 3.6 图片保存

- 保存格式：PNG
- 支持一键下载
- 文件名包含时间：`snowflake-20260317-203015.png`

### 3.7 分享功能

- 点击分享后，生成带参数的 URL
- 参数包含：`seed`、`expireAt`
- 别人打开链接后，前端根据 seed 重新生成同一朵雪花

### 3.8 分享时效限制

- 链接中包含 `expireAt`（时间戳）
- 前端打开链接时检查当前时间是否超过 expireAt
- 若超时，提示"该分享链接已过期"

**说明**：这只是前端体验限制，不能防止篡改。当前阶段接受这个限制。

---

四、非功能需求

### 4.1 性能

- 普通设备上可流畅生成
- 首次生成控制在 1-2 秒内
- 页面操作顺畅，无明显卡顿

### 4.2 适配

- 支持桌面端浏览器
- 支持移动端浏览器
- 页面响应式布局

### 4.3 视觉体验

- 生成过程有仪式感
- 雪花图案美观自然
- 结果页适合截图和分享

### 4.4 可维护性

- 生成逻辑与渲染逻辑分离
- 便于未来增加更多雪花样式

---

五、技术栈选取

### 核心技术栈

- **Next.js** - 应用框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式
- **Canvas 2D** - 雪花渲染
- **Zustand** - 状态管理
- **dayjs** - 时间处理

### 界面风格增强

- **framer-motion** - 页面过渡、按钮悬停、进度动画、结果展示动画
- **字体**：使用优雅的衬线字体（如 Playfair Display）或现代无衬线（如 Inter）+ 局部点缀

### 说明

- **Canvas 2D**：雪花是矢量图形，Canvas 2D 足够且性能更好
- **framer-motion**：实现"高级唯美"所需的丝滑动画，如：
  - 页面加载：雪花缓缓绽放效果
  - 进度条：平滑阶段过渡
  - 结果展示：渐入 + 轻微放大
  - 按钮：精致悬停反馈
- 不需要 Three.js，简化技术栈

---

六、MVP 范围

### MVP 必做

- ✅ 毫秒时间 seed 生成
- ✅ 唯一性：seed → 参数 → 唯一雪花
- ✅ 6-分支径向对称算法
- ✅ 进度条（UX 型）
- ✅ PNG 保存（窗口尺寸）
- ✅ 分享链接 + 前端过期校验

### MVP 不做

- ❌ 用户系统
- ❌ 历史记录
- ❌ 数据库存储
- ❌ 真正安全的限时链接
- ❌ 云端图片存储
- ❌ 动态飘落效果（单朵雪花静态展示）
- ❌ 3D 效果

---

七、项目结构

```
src/
  app/
    page.tsx           # 首页/生成页
    share/page.tsx     # 分享页（可选，也可通过 query 参数控制）

  components/
    SnowCanvas/
      SnowflakeCanvas.tsx   # Canvas 渲染组件
    ui/
      ProgressBar.tsx       # 进度条
      ActionPanel.tsx       # 操作面板（生成/保存/分享）
      SeedInfo.tsx          # 显示 seed 信息

  lib/
    seed.ts             # 时间 → seed
    random.ts          # 伪随机序列生成器
    snow-generator.ts  # 雪花生成算法
    share.ts           # 分享链接生成/解析
    download.ts        # PNG 导出

  store/
    snow-store.ts       # Zustand 状态管理

  types/
    snow.ts            # 类型定义
```

---

八、模块拆分

### 1. 时间与 seed 模块

- 读取时间（毫秒）
- 生成 seed
- 保证可复现

### 2. 伪随机模块

- seed → 伪随机序列
- 提供 random() / randomRange() / randomInt()

### 3. 参数生成模块

- seed → 雪花参数向量
- 颜色、半径、角度、分支层数等

### 4. 渲染模块

- Canvas 2D 绘制
- 径向分支递归绘制
- 6-方向镜像复制

### 5. 进度模块

- 控制生成阶段
- 展示进度条

### 6. 分享模块

- 生成分享链接（seed + expireAt）
- 解析分享参数
- 校验过期时间

### 7. 下载模块

- Canvas → PNG 导出
- 触发下载

---

九、雪花生成算法详解

### 9.1 核心数据结构

```typescript
interface SnowflakeParams {
  seed: number;
  mainRadius: number;      // 150-300
  subBranchLayers: number; // 2-5
  branchAngle: number;      // 25°-45°
  segmentLength: number;    // 8-20
  thickness: number;       // 1-4
  complexity: number;       // 0.3-1.0
  startAngle: number;       // 0°-60°
  backgroundColor: string;
  snowColor: string;
}
```

### 9.2 绘制流程

```
1. seed → Mulberry32 → 伪随机序列
2. 伪随机序列 → 参数向量
3. 初始化 Canvas
4. 填充背景色
5. 移动到中心点
6. FOR i = 0 to 5:
   → 计算主分支角度 = startAngle + i * 60°
   → generateBranch(origin, angle, mainRadius, 0)
7. 渲染完成
```

### 9.3 分支递归函数

```typescript
function generateBranch(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  angle: number,
  length: number,
  depth: number,
  params: SnowflakeParams
) {
  if (depth > params.subBranchLayers || length < 5) return;
  
  // 绘制当前段
  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;
  
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  
  // 随机决定是否分叉
  if (random() < params.complexity * branchProbability[depth]) {
    // 左分支
    const leftAngle = angle - params.branchAngle * random();
    generateBranch(ctx, endX, endY, leftAngle, length * random(0.4, 0.7), depth + 1, params);
    
    // 右分支
    const rightAngle = angle + params.branchAngle * random();
    generateBranch(ctx, endX, endY, rightAngle, length * random(0.4, 0.7), depth + 1, params);
  }
  
  // 继续延伸
  if (random() > 0.3) {
    generateBranch(ctx, endX, endY, angle, length * random(0.6, 0.9), depth, params);
  }
}
```

---

十、最终需求描述

开发一个纯前端网页应用，系统根据用户设备当前时间（毫秒精度）生成一个可复现的 seed，并基于该 seed 渲染一朵唯一的雪花图案。雪花采用 6-分支径向对称算法，通过伪随机序列控制分支角度、长度、复杂度等参数，确保每朵雪花形态独特。生成过程中展示阶段式进度条，生成完成后支持将图案保存为 PNG 图片。系统支持生成带参数的分享链接，其他用户可通过链接复现同一朵雪花；链接有效期仅在前端进行校验，过期后提示失效。项目当前阶段不使用后端，重点实现视觉生成、交互体验与前端可分享能力。