# 工作导航页面规范

## 1. Concept & Vision

一个简洁高效的企业内部系统导航页面，采用卡片式布局，分类清晰，视觉层次分明。整体风格现代专业，以深蓝色为主色调体现企业稳重感，配合渐变背景和微光效果营造科技感。

## 2. Design Language

**Aesthetic Direction**: 企业级科技风格，深色主题配合渐变背景，卡片带有毛玻璃效果

**Color Palette**:
- Primary: #1e3a5f (深海蓝)
- Secondary: #2d5a87 (天际蓝)
- Accent: #4facfe (科技蓝)
- Background: linear-gradient(135deg, #0f1c2e 0%, #1a365d 100%)
- Card Background: rgba(255, 255, 255, 0.08)
- Text Primary: #ffffff
- Text Secondary: #a0aec0
- Border: rgba(255, 255, 255, 0.1)

**Typography**:
- 标题: "Noto Sans SC", sans-serif, font-weight: 700
- 正文: "Noto Sans SC", sans-serif, font-weight: 400
- 图标字体: Remix Icon

**Motion Philosophy**:
- 卡片悬停: scale(1.02), box-shadow增强, 150ms ease-out
- 链接悬停: 背景色渐变滑入, 200ms
- 页面加载: 卡片依次淡入上移, stagger 80ms

## 3. Layout & Structure

**页面结构**:
1. 顶部标题区 - 带公司/项目标识，简洁大气
2. 导航卡片区 - 响应式网格布局，4列/3列/2列/1列自适应
3. 底部版权区 - 简洁的footer

**分类布局**:
- 开发工具 (禅道)
- 网络与VPN
- 城发OA系统
- 集团OA系统
- 信访系统
- 接诉即办
- 在线文档

## 4. Features & Interactions

**核心功能**:
- 点击卡片直接跳转对应URL
- 新窗口打开链接 (target="_blank")
- 悬停显示高亮效果
- 移动端友好的触摸反馈

**交互细节**:
- hover: 卡片轻微上浮 + 发光边框
- active: 轻微下沉反馈
- focus: 清晰的焦点轮廓

## 5. Component Inventory

**Header**:
- 大标题 + 副标题
- 装饰性图标

**Category Card**:
- 分类标题 + 图标
- 子链接列表
- 悬停发光边框

**Link Item**:
- 链接名称 + 环境标签(生产/测试)
- 右侧箭头图标
- 完整URL跳转

## 6. Technical Approach

- 纯HTML + CSS + 少量JS
- CSS Grid实现响应式布局
- CSS变量管理主题色
- Google Fonts加载中文字体
- Remix Icon图标库
