# 美味订餐小程序

一个基于微信小程序原生框架开发的订餐系统前端工程，包含用户点餐端与商家管理端，通过角色自动分流到不同界面。

## 功能特性

### 用户端

- **登录认证**：账号密码登录，登录态写入本地缓存，管理员与普通用户自动分流
- **菜品浏览**：首页按分类（家常菜 / 主食 / 汤品）筛选菜品，展示价格与描述
- **菜品详情**：查看菜品介绍、价格及完整食材配方（含用量）
- **购物车**：加购、增减数量、删除、实时计算合计金额
- **提交订单**：填写桌号与备注，调用下单接口后可跳转订单列表
- **我的订单**：查看历史订单、菜品明细与小计金额
- **个人中心**：展示当前账号与角色，支持退出登录

### 管理端

- **订单看板**：按状态分类统计与筛选（待处理 / 制作中 / 已完成 / 已取消）
- **订单流转**：二次确认后将订单标记为下一状态
- **权限校验**：非管理员访问管理页会被重定向到用户首页

## 项目结构

```
├── app.js                      # 全局逻辑、Mock 数据初始化、登录态管理
├── app.json                    # 页面注册、窗口样式、tabBar 配置
├── app.wxss                    # 全局样式
├── project.config.json         # 微信开发者工具项目配置
├── sitemap.json                # 小程序索引配置
├── pages/
│   ├── login/                  # 登录页
│   ├── home/                   # 首页（菜品列表 + 分类筛选）
│   ├── food-detail/            # 菜品详情（食材配方）
│   ├── cart/                   # 购物车 + 下单
│   ├── my-orders/              # 我的订单
│   ├── admin/                  # 管理端订单看板
│   └── profile/                # 个人中心
└── utils/
    ├── request.js              # wx.request 封装，统一鉴权头与响应格式
    └── store.js                # 购物车本地存储工具
```

## 快速开始

1. 用微信开发者工具「导入项目」选择本目录
2. 在 `project.config.json` 中把 `appid` 替换为你自己的小程序 AppID（或使用测试号）
3. 修改 `app.js` 中的 `globalData.baseUrl`，指向你的后端服务地址（默认 `http://localhost:8080`）
4. 本地调试时需在开发者工具中勾选「不校验合法域名」
5. 启动后端服务后即可登录并走通完整流程

测试账号（见 `app.js` 中的 Mock 用户）：

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| admin | admin123 | 管理员 |
| user | user123 | 普通用户 |
| zhangsan | 123456 | 普通用户 |

## 后端接口约定

所有请求经 `utils/request.js` 统一处理，响应格式为 `{ success, data, msg }`，并自动携带 `Authorization`、`X-Username`、`X-Role` 请求头。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/auth/login` | 登录，返回用户信息与 token |
| GET | `/food/list` | 菜品列表 |
| GET | `/food/categories` | 菜品分类 |
| GET | `/food/detail` | 菜品详情（参数 `id`） |
| POST | `/order/create` | 创建订单 |
| GET | `/order/list` | 订单列表 |
| POST | `/order/updateStatus` | 更新订单状态（参数 `orderNo`、`status`） |

## 截图

| 首页 | 首页（分类） |
| --- | --- |
| ![首页](screenshot-home.jpg) | ![首页2](screenshot-home2.jpg) |

## 技术说明

- 原生微信小程序（WXML / WXSS / JS），未引入第三方框架，基础库 `3.0.0`
- 登录态、购物车、Mock 用户与菜品数据均存于 `wx.storage`
- `project.private.config.json` 属于本地私有配置，已在 `.gitignore` 中排除
