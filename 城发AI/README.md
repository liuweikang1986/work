# 费用明细系统

基于 React + TypeScript + Tailwind CSS 开发的费用明细管理界面。

## 功能特性

- 📊 费用明细展示
- 🍴 饮食费用分类
- ✅ 审批状态管理
- 📱 响应式设计
- 🎨 现代化 UI

## 技术栈

- React 18
- TypeScript
- Tailwind CSS
- Vite

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
src/
  ├── components/
  │   ├── ExpenseDetail.tsx    # 费用明细主组件
  │   └── ExpenseTable.tsx     # 费用表格组件
  ├── types.ts                 # TypeScript 类型定义
  ├── App.tsx                  # 应用入口
  ├── main.tsx                 # React 入口
  └── index.css                # 全局样式
```

## 功能说明

### 费用明细

- 支持按日期分组展示费用
- 显示商户名称、金额、税额等信息
- 多种审批状态：审核通过、轻微问题、待审核、审核拒绝
- 超标金额提醒

### 操作功能

- 查看发票
- 查看水单
- 人工审批
- 查看查询要求

## 自定义开发

可以根据实际需求修改以下文件：

- `src/types.ts` - 修改数据结构
- `src/components/ExpenseDetail.tsx` - 添加更多功能
- `src/components/ExpenseTable.tsx` - 自定义表格显示
