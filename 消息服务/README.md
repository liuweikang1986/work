# 企业消息发送系统

企业OA与IM即时通讯及邮箱集成的消息发送系统。

## 功能特性

### 1. 消息发送功能
- **IM消息发送**: 支持批量向授权用户发送IM消息和附件
- **邮件发送**: 支持批量向授权用户发送邮件和附件
- **组织机构过滤**: 只能显示组织机构中已授权的用户
- **发送记录展示**: 实时显示接收人姓名、接收时间、发送状态、阅读状态

### 2. 消息台账功能
- 展示所有发送记录
- 支持按类型(邮件/IM)筛选
- 支持按内容搜索
- 显示序号、内容、类型、发送时间、接收人数、附件数量等信息

### 3. 消息详情功能
- 查看消息完整信息
- 查看所有接收人及状态
- 查看并下载附件
- 只读模式，不可编辑

## 技术栈

- React 18
- React Router 6
- Ant Design 5
- Axios
- Vite

## 安装依赖

```bash
npm install
```

## 启动开发服务器

```bash
npm run dev
```

## 构建生产版本

```bash
npm run build
```

## 目录结构

```
src/
├── api/                    # API接口定义
│   ├── index.js            # Axios配置
│   ├── organization.js    # 组织机构接口
│   └── message.js         # 消息接口
├── components/             # 公共组件
│   └── MainLayout.jsx     # 主布局
├── pages/                  # 页面组件
│   ├── MessageSend.jsx    # 消息发送页面
│   ├── MessageLedger.jsx  # 消息台账页面
│   └── MessageDetail.jsx  # 消息详情页面
├── services/               # 业务逻辑
│   ├── mockDataService.js # 模拟数据服务
│   └── messageService.js  # 消息发送服务
├── App.jsx                # 应用根组件
├── main.jsx               # 入口文件
└── index.css              # 全局样式
```

## 接口对接说明

当前项目使用了模拟数据进行演示，对接真实API时需要：

1. 修改 `src/api/index.js` 中的 `baseURL`
2. 实现以下后端接口：
   - `GET /api/organization/tree` - 获取组织机构树
   - `GET /api/organization/users?orgId=xxx` - 获取已授权用户列表
   - `POST /api/message/im/send` - 发送IM消息
   - `POST /api/message/email/send` - 发送邮件
   - `POST /api/message/upload` - 文件上传
   - `GET /api/message/ledger` - 获取消息台账列表
   - `GET /api/message/detail/:id` - 获取消息详情

## 接口数据格式

### 发送IM消息
```json
{
  "receivers": ["u1", "u2"],
  "content": "消息内容",
  "attachments": [
    {
      "fileName": "文件名",
      "fileUrl": "文件URL",
      "fileSize": 1024
    }
  ]
}
```

### 发送邮件
```json
{
  "receivers": ["u1", "u2"],
  "subject": "邮件主题",
  "content": "邮件内容",
  "attachments": [...]
}
```

## 注意事项

1. 当前使用模拟数据，实际部署时需要对接真实后端API
2. 文件上传功能需要配置后端文件存储
3. 建议在生产环境中使用HTTPS
4. 需要配置跨域策略
