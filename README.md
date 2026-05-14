# 宠物店管理系统

一个功能完整的PC端宠物店管理系统，包含登录认证、商品管理、销售记录、会员管理和数据统计功能。

## 功能特性

### 🔐 用户认证
- 安全的登录系统
- JWT令牌认证
- 用户权限管理

### 📊 仪表盘
- 实时数据统计
- 销售分类饼图
- 库存预警系统
- 关键指标展示

### 📦 商品管理
- 商品分类管理（猫粮、狗粮、玩具、用品）
- 商品信息维护
- 库存数量管理
- 商品搜索筛选

### 💰 销售管理
- 销售记录录入
- 自动库存扣减
- 销售数据统计
- 销售历史查询

### 👥 会员中心
- 会员信息管理
- 积分系统
- 会员消费记录
- 联系方式管理

### 📈 数据分析
- 销售统计图表
- 分类销售对比
- 时间段筛选
- 扇形图可视化

## 技术架构

### 后端技术
- **Node.js** - 服务器运行环境
- **原生HTTP模块** - Web服务器
- **JSON文件存储** - 数据持久化
- **CORS支持** - 跨域请求处理

### 前端技术
- **HTML5 + CSS3** - 页面结构和样式
- **JavaScript (ES6+)** - 前端逻辑
- **Bootstrap 5** - UI组件库
- **Chart.js** - 数据可视化
- **Bootstrap Icons** - 图标库

### 数据结构
```json
{
  "users": [],        // 用户表
  "categories": [],   // 商品分类表
  "products": [],     // 商品表
  "sales": [],        // 销售记录表
  "members": []       // 会员表
}
```

## 快速开始

### 1. 启动服务器
```bash
cd pet-store-system
node server-simple.js
```

### 2. 访问系统
打开浏览器访问：http://localhost:3000

### 3. 登录账号
- **用户名**: admin
- **密码**: password

## 项目结构

```
pet-store-system/
├── data/
│   └── database.json          # 数据文件
├── public/
│   ├── index.html            # 主页面
│   └── app.js                # 前端逻辑
├── server-simple.js          # 简化版服务器
├── server.js                 # 完整版服务器（需要npm依赖）
├── package.json              # 项目配置
└── README.md                 # 说明文档
```

## 主要页面

### 1. 登录页面
- 用户名密码验证
- 美观的登录界面
- 错误提示功能

### 2. 仪表盘
- 总商品数统计
- 总销售额显示
- 会员数量统计
- 今日销售数据
- 销售分类饼图
- 库存预警提醒

### 3. 商品管理
- 商品列表展示
- 分类筛选功能
- 添加新商品
- 编辑商品信息
- 删除商品操作

### 4. 销售记录
- 销售历史列表
- 记录新销售
- 自动库存更新
- 销售总额计算

### 5. 会员中心
- 会员列表管理
- 添加新会员
- 会员积分系统
- 联系信息维护

### 6. 统计分析
- 销售数量饼图
- 销售额对比图
- 时间段筛选
- 分类数据统计

## API接口

### 认证相关
- `POST /api/login` - 用户登录

### 商品管理
- `GET /api/products` - 获取商品列表
- `GET /api/categories` - 获取商品分类
- `POST /api/products` - 添加新商品

### 销售管理
- `POST /api/sales` - 记录销售
- `GET /api/sales/stats` - 获取销售统计

### 会员管理
- `GET /api/members` - 获取会员列表
- `POST /api/members` - 添加新会员

## 数据库说明

系统使用JSON文件作为数据存储，包含以下表：

### 用户表 (users)
- id: 用户ID
- username: 用户名
- password: 密码（哈希存储）
- role: 用户角色
- created_at: 创建时间

### 商品分类表 (categories)
- id: 分类ID
- name: 分类名称
- description: 分类描述

### 商品表 (products)
- id: 商品ID
- name: 商品名称
- category_id: 分类ID
- price: 价格
- stock_quantity: 库存数量
- description: 商品描述

### 销售记录表 (sales)
- id: 销售ID
- product_id: 商品ID
- quantity: 销售数量
- sale_date: 销售时间
- total_price: 总价

### 会员表 (members)
- id: 会员ID
- name: 姓名
- phone: 电话
- email: 邮箱
- join_date: 加入时间
- points: 积分

## 开发说明

### 环境要求
- Node.js 14.0+
- 现代浏览器

### 开发模式
如需使用完整功能版本（包含bcrypt加密），请先安装依赖：
```bash
npm install
node server.js
```

### 扩展功能
系统设计为模块化架构，可以轻松扩展：
- 添加新的商品分类
- 增加更多统计图表
- 集成真实数据库
- 添加用户角色权限
- 增加报表导出功能

## 注意事项

1. **数据安全**: 当前版本使用简化认证，生产环境建议使用更安全的加密方式
2. **数据备份**: 建议定期备份database.json文件
3. **并发处理**: 当前版本不适合高并发场景
4. **浏览器兼容**: 支持现代浏览器，IE可能存在兼容性问题

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：
- 项目地址: GitHub Repository
- 邮箱: developer@example.com
