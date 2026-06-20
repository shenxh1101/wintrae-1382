# @ecom/return-progress-sdk

电商客服系统退换货进度查询组件 SDK。快速为客服工作台、订单详情页嵌入退换货进度卡片，支持进度查询、原因选择、凭证上传、多语言、催处理等完整能力。

## ✨ 功能特性

- **初始化 & 订单绑定**：简单两步即可接入
- **进度展示**：6 节点时间线（申请→审核→寄回→收货→退款→完成），一目了然
- **状态追踪**：待审核/审核通过/拒绝/寄回中/已收货/处理中/已完成/已取消
- **物流轨迹**：支持快递公司、单号复制、轨迹展开/收起、最新节点高亮
- **退款进度**：三步式节点，显示金额与到账渠道
- **原因选择**：支持一级/二级原因，可配置是否强制上传图片、填写备注
- **凭证上传**：支持数量限制、大小限制、格式校验、自定义上传处理
- **多语言**：内置 中文/English/日本語，支持自定义文案
- **敏感金额隐藏**：一键隐藏所有金额显示
- **催处理 & 取消申请**：支持冷却时间、最大次数限制
- **单号复制**：订单号、退换货单号、快递单号、地址一键复制
- **事件回调**：点击/提交/取消/催促/上传/展开/切语言等 14 种事件回传
- **主题定制**：CSS 变量 + 配置式主题，适配宿主系统视觉
- **零依赖**：纯原生 JS 实现，兼容所有现代浏览器与框架

## 📦 安装

```bash
npm install @ecom/return-progress-sdk
# 或
yarn add @ecom/return-progress-sdk
# 或
pnpm add @ecom/return-progress-sdk
```

CDN 方式：

```html
<link rel="stylesheet" href="https://cdn.example.com/dist/style.css">
<script src="https://cdn.example.com/dist/index.umd.js"></script>
```

## 🚀 快速开始

```ts
import { ReturnProgressSDK } from '@ecom/return-progress-sdk';
import '@ecom/return-progress-sdk/dist/style.css';

// 1. 初始化 SDK
const sdk = new ReturnProgressSDK();

sdk.init({
  locale: 'zh-CN',
  hideAmount: false,
  currency: 'CNY',

  // 事件回调（所有用户行为都通过这里回传）
  onEvent: (type, data) => {
    console.log(`[SDK Event] ${type}`, data);
  },

  // 拉取进度（异步场景，返回 Promise）
  fetchProgress: async (orderId) => {
    const res = await fetch(`/api/return/progress?orderId=${orderId}`);
    return res.json();
  },

  // 提交申请
  submitReturn: async (data) => {
    await fetch('/api/return/submit', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // 自定义上传（默认转 base64，可改为上传至 OSS/CDN）
  upload: {
    maxCount: 6,
    maxSize: 5,
    uploadHandler: async (file) => {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const { id, url } = await res.json();
      return { id, url, name: file.name, size: file.size };
    }
  },

  // 催促配置
  urge: {
    enabled: true,
    cooldownMinutes: 5,
    maxTimes: 3
  }
});

// 2. 渲染进度卡片（订单页/客服工作台）
sdk.render({
  container: '#return-progress-card',
  order: {
    orderId: 'ORD10086',
    orderNo: '2024062000010086',
    returnType: 'return',
    products: [
      {
        id: 'SKU001',
        name: '纯棉短袖T恤',
        image: '/img/t-shirt.jpg',
        spec: '白色 / L',
        quantity: 1,
        price: 99.0
      }
    ],
    totalAmount: 298.0,
    refundAmount: 298.0,
    createdAt: '2024-06-20T10:30:00+08:00'
  }
});
```

## 🌐 场景二：新建退换货申请

```ts
sdk.render({
  container: '#return-submit',
  order: orderData,
  showSubmitPanel: true,   // 显示原因/备注/上传表单
  progress: undefined      // 无进度时自动进入申请模式
});
```

## 📚 API 参考

### `init(config: SDKConfig): void`

初始化 SDK，全局只需调用一次。

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `locale` | `'zh-CN' \| 'en-US' \| 'ja-JP'` | `'zh-CN'` | 语言 |
| `customLocales` | `Partial<Record<Locale, Record<string, string>>>` | - | 自定义文案覆盖 |
| `hideAmount` | `boolean` | `false` | 隐藏敏感金额 |
| `currency` | `string` | `'CNY'` | 货币代码（ISO 4217） |
| `reasons` | `ReturnReason[]` | 内置 8 种 | 退换货原因配置 |
| `upload` | `UploadOptions` | - | 图片上传配置 |
| `urge` | `URGEConfig` | - | 催处理配置 |
| `theme` | `Partial<ThemeConfig>` | - | 主题定制 |
| `fetchProgress` | `(orderId) => Promise<ReturnProgress>` | - | 进度查询接口 |
| `submitReturn` | `(data) => Promise<void>` | - | 提交申请接口 |
| `cancelReturn` | `(orderId, reason?) => Promise<void>` | - | 取消申请接口 |
| `onEvent` | `SDKEventCallback` | - | 全局事件回调 |

### `render(options: RenderOptions): void`

渲染退换货卡片。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `container` | `HTMLElement \| string` | 挂载容器，支持选择器字符串 |
| `order` | `OrderInfo` | 订单信息（必填） |
| `progress` | `ReturnProgress` | 进度数据，不传且未配置 fetchProgress 时进入申请模式 |
| `showSubmitPanel` | `boolean` | 是否强制显示申请表单 |
| `mode` | `'card' \| 'full'` | 显示模式（预留） |

### `bindOrder(order, progress?): void`

预先绑定订单数据，稍后 `render` 时无需重复传入。

### `setLocale(locale: Locale): void`

动态切换语言，触发重新渲染。

### `updateProgress(progress: ReturnProgress): void`

更新进度数据并重新渲染（用于轮询或 WebSocket 推送）。

### `destroy(): void`

销毁组件，清理 DOM 与事件监听。

### `show() / hide(): void`

显示/隐藏组件（不销毁）。

### `on(handler): () => void`

注册事件监听，返回取消函数。

## 🎯 事件类型（SDKEventType）

| 事件 | 触发时机 |
| --- | --- |
| `ready` | SDK 初始化完成 |
| `click` | 用户点击任意可交互元素（含 `element` 字段标识） |
| `submit` | 提交退换货申请 |
| `cancel` | 取消申请 |
| `urge` | 催处理 |
| `copyTrackingNo` | 复制快递单号 |
| `copyReturnOrderNo` | 复制退换货单号 |
| `uploadImage` | 上传图片成功 |
| `removeImage` | 删除已上传图片 |
| `expand` | 展开折叠区域 |
| `collapse` | 收起折叠区域 |
| `changeLanguage` | 切换语言 |
| `error` | 发生错误（含 `code`、`message`、`stack`） |

事件数据结构：

```ts
interface SDKEventData {
  orderId?: string;      // 关联订单
  element?: string;      // 触发元素标识
  value?: unknown;       // 相关数据（如复制的单号）
  timestamp: number;     // 发生时间戳
}
```

## 🎨 主题定制

通过 CSS 变量或配置对象修改：

```ts
sdk.init({
  theme: {
    primaryColor: '#ff6b35',      // 品牌主色
    successColor: '#00b894',
    dangerColor: '#d63031',
    warningColor: '#fdcb6e',
    borderRadius: '12px'
  }
});
```

或直接覆盖 CSS 变量：

```css
:root {
  --rp-primary: #ff6b35;
  --rp-success: #00b894;
  --rp-radius: 12px;
}
```

## 🌍 自定义文案

```ts
sdk.init({
  customLocales: {
    'zh-CN': {
      'card.title': '我的退换货',
      'actions.urge': '加急处理！',
      'upload.hint': '请上传清晰的实物照片，最多 {{maxCount}} 张哦~'
    }
  }
});
```

## 📋 退换货原因配置

支持一级/二级原因、是否必须上传图片、是否必须填写说明：

```ts
sdk.init({
  reasons: [
    {
      value: 'quality',
      label: '商品质量问题',
      requiredImages: true,
      subReasons: [
        { value: 'q1', label: '做工瑕疵' },
        { value: 'q2', label: '面料问题' }
      ]
    },
    { value: 'not_want', label: '不想要了' },
    { value: 'other', label: '其他原因', requiredRemark: true }
  ]
});
```

## 🖼️ 目录结构

```
.
├── src/
│   ├── index.ts              # 入口，导出所有 API
│   ├── sdk.ts                # SDK 核心类
│   ├── types.ts              # 完整 TypeScript 类型定义
│   ├── i18n.ts               # 国际化模块（内置 3 语言）
│   ├── event.ts              # 事件管理系统
│   ├── theme.ts              # 主题配置与应用
│   ├── utils.ts              # 工具函数（DOM、复制、校验等）
│   ├── styles.css            # 全部样式（CSS 变量可定制）
│   └── components/
│       ├── card.ts           # 主卡片组件
│       ├── progress-timeline.ts  # 进度时间线
│       ├── refund-steps.ts       # 退款节点步骤条
│       ├── logistics.ts          # 物流轨迹
│       ├── reason-selector.ts    # 原因选择器
│       ├── image-upload.ts       # 图片上传
│       ├── collapse.ts           # 折叠面板
│       ├── lang-switcher.ts      # 语言切换
│       ├── modal.ts              # 确认弹窗
│       └── toast.ts              # 轻量提示
├── examples/
│   ├── mock.ts               # 模拟数据
│   └── demo.html             # 完整可运行 Demo
├── package.json
├── tsconfig.json
├── rollup.config.js          # UMD / ESM / CJS 三格式输出
└── README.md
```

## 🔧 开发

```bash
# 安装依赖
npm install

# 启动开发示例（需要先启动 http-server，或直接在浏览器打开 examples/demo.html）
npm run dev & npm run serve

# 构建发布包（输出 UMD / ESM / CJS + 类型声明）
npm run build
```

## 📄 License

MIT © 2024
