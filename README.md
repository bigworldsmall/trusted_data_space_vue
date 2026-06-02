# Trusted Data Space (可信数据空间)

基于 Vue 3 + TypeScript + Vite 构建的现代化可信数据空间管理系统。该平台旨在提供数据资产的全生命周期管理、安全交易市场、基于区块链的存证以及科研项目管理等核心能力。

## 🌟 核心特性

- **📊 控制台概览**: 提供数据资产、交易趋势、存证状态的多维度数据可视化展示。
- **🛒 数据市场**: 丰富的数据资产分类展示，支持快速搜索、筛选及详情查看。
- **📁 资产仓库**: 个人资产管理中心，包含资产注册、发布及状态跟踪。
- **📜 交易订单**: 完整的订单生命周期管理，涵盖购买、出售及支付状态。
- **🔗 区块链存证**: 基于区块链技术的数据指纹存证，确保数据可追溯与防篡改。
- **🔬 科研项目**: 支持数据驱动的科研项目创建、成员协作及数据授权。
- **⚙️ 系统管理**: 基于角色的访问控制 (RBAC)，支持用户、角色及系统配置管理。

## 🛠️ 技术栈

- **前端框架**: [Vue 3](https://v3.vuejs.org/) (Composition API + `<script setup>`)
- **构建工具**: [Vite](https://vitejs.dev/)
- **编程语言**: [TypeScript](https://www.typescriptlang.org/)
- **UI 组件库**: [Element Plus](https://element-plus.org/)
- **状态管理**: [Pinia](https://pinia.vuejs.org/)
- **路由管理**: [Vue Router 4](https://router.vuejs.org/)
- **图表展示**: [ECharts](https://echarts.apache.org/) & [Vue-ECharts](https://github.com/ecomfe/vue-echarts)
- **图标库**: [Lucide Vue Next](https://lucide.dev/) & [Element Plus Icons](https://element-plus.org/zh-CN/component/icon.html)
- **网络请求**: [Axios](https://axios-http.com/)

## 📂 项目结构

```text
src/
├── api/          # 接口定义 (用户、资产、订单、区块链等)
├── assets/       # 静态资源
├── components/   # 公共组件
├── layout/       # 页面布局 (侧边栏、顶部导航)
├── router/       # 路由配置及权限拦截
├── store/        # Pinia 状态管理
├── utils/        # 工具函数 (请求封装、格式化等)
└── views/        # 业务页面
    ├── dashboard/ # 控制台
    ├── market/    # 数据市场
    ├── assets/    # 我的资产
    ├── orders/    # 交易订单
    ├── evidence/  # 区块链存证
    ├── projects/  # 科研项目
    └── system/    # 系统管理
```

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/your-repo/trusted_data_space_vue.git
cd trusted_data_space_vue
```

### 2. 安装依赖

```bash
npm install
```

### 3. 本地开发

```bash
npm run dev
```

### 4. 项目构建

```bash
npm run build
```

### 5. 预览产物

```bash
npm run preview
```

## 📝 约定与规范

- **命名规范**: 文件名建议使用小写字母及中划线 (kebab-case)，组件名使用大驼峰 (PascalCase)。
- **类型安全**: 严格使用 TypeScript 定义 API 返回值及组件 Props 接口。
- **样式方案**: 优先使用 CSS 变量进行主题定制，局部样式使用 `scoped` 声明。

## 📄 授权协议

本项目采用 [MIT License](LICENSE) 授权。
