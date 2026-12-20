---
name: "miniprogram-scaffold"
description: "Scaffolds WeChat Mini Program page tetrads (js/json/wxml/wxss) and project skeletons. Invoke when user asks to create a new mini program page, initialize a project, or add page templates."
---

# 微信小程序脚手架 Skill

快速生成微信小程序的页面四件套和项目骨架，遵循本项目已验证的规范和避坑经验。

## 核心原则（必须遵守）

1. **WXML 模板 `{{ }}` 内用单引号**：永远写 `{{item.status === 'pending'}}`，禁止 `\"` 转义或裸双引号
2. **禁止 WXML 调用 JS 方法**：`{{price.toFixed(2)}}` ❌，必须在 JS 中预处理为 `priceText: "¥" + price.toFixed(2)` 再下发
3. **金额/状态/时间等展示字段统一 JS 预处理**，WXML 只做纯展示
4. **页面 onShow 必须做登录态 + 角色校验**，角色不符用 `wx.reLaunch` 纠正路由
5. **请求封装**统一用 `utils/request.js` 的 `request()`，Mock 开关 `USE_MOCK`

## 操作流程

### 场景 A：初始化整个项目骨架

当用户说"创建一个小程序项目"时：

```
需要创建的文件清单：
  app.js / app.json / app.wxss
  project.config.json / sitemap.json
  utils/request.js / utils/store.js
  pages/<pageName>/ 下每个页面的四件套 (js/json/wxml/wxss)
```

### 场景 B：新增单个页面

当用户说"新建一个 XX 页面"时：

```bash
mkdir -p pages/<pageName>
```

然后一次性写入四件套，同时**记得更新 app.json 的 pages 数组**注册路由。

## 页面四件套模板

### <pageName>.js 模板

```javascript
const app = getApp()
const { request } = require("../../utils/request.js")
const storeMod = require("../../utils/store.js")   // 按需引入

Page({
  data: {
    // 页面初始数据，所有展示型字段必须在这里预处理好
  },

  onShow() {
    // ① 登录态校验
    if (!app.getCurrentUser()) { wx.reLaunch({ url: "/pages/login/login" }); return }
    // ② 角色校验（admin 页 / user 页分流）
    if (app.getCurrentUser().role === "admin") {
      wx.reLaunch({ url: "/pages/admin/admin" }); return
    }
    // ③ 加载数据
    this.loadData()
  },

  async loadData() {
    const res = await request({ url: "/接口路径" })
    if (res.success) {
      // ★ 关键：在 .map() 里预处理所有展示字段
      const data = res.data.map(item => ({
        ...item,
        priceText: storeMod.formatPrice(item.price),
        statusText: STATUS_MAP[item.status]
      }))
      this.setData({ data })
    }
  }
})
```

### <pageName>.wxml 模板

```xml
<view class="wrap">
  <view wx:if="{{data.length > 0}}">
    <!-- 循环中直接用预处理好的字段，不要做计算 -->
    <view wx:for="{{data}}" wx:key="id" class="card">
      <text>{{item.name}}</text>
      <text class="text-price">{{item.priceText}}</text>  <!-- ✅ 用预处理字段 -->
    </view>
  </view>
  <view wx:else class="empty-wrap">
    <view class="empty-icon">📋</view>
    <view class="empty-text">暂无数据</view>
  </view>
</view>
```

### <pageName>.wxss 模板

```css
.wrap { padding: 20rpx; padding-bottom: 40rpx; }
.empty-wrap { display: flex; flex-direction: column; align-items: center; padding-top: 200rpx; }
.empty-icon { font-size: 120rpx; opacity: 0.5; }
.empty-text { color: #999; margin-top: 20rpx; }
```

### <pageName>.json 模板

```json
{ "navigationBarTitleText": "页面标题" }
```

## 通用展示字段映射表

| 原始数据 | JS 预处理字段 | WXML 使用 |
|---|---|---|
| `price: 38.00` | `priceText: "¥38.00"` | `{{item.priceText}}` |
| `subtotal: price * qty` | `subtotalText: "¥XX.XX"` | `{{item.subtotalText}}` |
| `status: "pending"` | `statusText: "待处理"` | `{{item.statusText}}` |
| 时间戳或 Date | `createTime: "2026-12-10 17:00"` | `{{item.createTime}}` |
| 布尔 `active: true` | 直接用 | `wx:if="{{item.active}}"` |

## WXML `{{ }}` 内正确写法速查

| 场景 | 写法 |
|---|---|
| 字符串比较 | `{{item.type === 'normal'}}` — 单引号 |
| 空值判断 | `{{item.remark}}` / `wx:if="{{item.remark}}"` |
| 数值比较 | `{{count > 0}}` |
| 三元表达式 | `{{a ? 'yes' : 'no'}}` — 引号用单引号 |
| 数组长度 | `{{items.length}}` |
| 对象属性 | `{{obj.field}}` |

## 本项目接口约定（Mock 模式已就绪）

| 接口路径 | 方法 | 说明 |
|---|---|---|
| `/auth/login` | POST | 登录，body: `{username, password}` |
| `/food/list` | GET | 菜品列表 |
| `/food/categories` | GET | 菜品分类 |
| `/order/create` | POST | 下单，body: `{items, tableNo, remark}` |
| `/order/list` | GET | 订单列表（admin 返回全部，user 只返回自己的） |
| `/order/updateStatus` | POST | 更新订单状态，body: `{orderNo, status}` |

统一响应结构：`{ success: boolean, data: any, msg: string }`

后端接入时只需改 `utils/request.js` 顶部 `USE_MOCK = false` 并在 `app.js` 填 `baseUrl`。

## 注意事项

- 创建页面后**必须**同步更新 `app.json` 的 `pages` 数组注册路由
- 如果页面要加入 tabBar，还需更新 `app.json` 的 `tabBar.list`
- `wx:key` 在 `wx:for` 循环中必须填写，推荐用唯一 id
- emoji 在 WXML 中直接写即可（🍽️🛒📋）
- 禁用 ES6 高级语法（可选链、空值合并等），某些基础库版本不支持
