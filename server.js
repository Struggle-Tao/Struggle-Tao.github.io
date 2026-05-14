const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'pet-store-secret-key';

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 数据库操作函数
const readDatabase = () => {
  const data = fs.readFileSync(path.join(__dirname, 'data', 'database.json'), 'utf8');
  return JSON.parse(data);
};

const writeDatabase = (data) => {
  fs.writeFileSync(path.join(__dirname, 'data', 'database.json'), JSON.stringify(data, null, 2));
};

// JWT验证中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// 登录路由
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const db = readDatabase();
    const user = db.users.find(u => u.username === username);

    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: '登录失败' });
  }
});

// 获取商品分类
app.get('/api/categories', (req, res) => {
  try {
    const db = readDatabase();
    res.json(db.categories);
  } catch (error) {
    res.status(500).json({ error: '获取分类失败' });
  }
});

// 获取商品列表
app.get('/api/products', (req, res) => {
  try {
    const db = readDatabase();
    const { category_id } = req.query;
    let products = db.products;
    
    if (category_id) {
      products = products.filter(p => p.category_id == category_id);
    }
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: '获取商品失败' });
  }
});

// 添加商品
app.post('/api/products', authenticateToken, (req, res) => {
  try {
    const db = readDatabase();
    const newProduct = {
      id: db.products.length + 1,
      ...req.body
    };
    db.products.push(newProduct);
    writeDatabase(db);
    res.json(newProduct);
  } catch (error) {
    res.status(500).json({ error: '添加商品失败' });
  }
});

// 更新商品库存
app.put('/api/products/:id', authenticateToken, (req, res) => {
  try {
    const db = readDatabase();
    const productId = parseInt(req.params.id);
    const productIndex = db.products.findIndex(p => p.id === productId);
    
    if (productIndex === -1) {
      return res.status(404).json({ error: '商品不存在' });
    }
    
    db.products[productIndex] = { ...db.products[productIndex], ...req.body };
    writeDatabase(db);
    res.json(db.products[productIndex]);
  } catch (error) {
    res.status(500).json({ error: '更新商品失败' });
  }
});

// 记录销售
app.post('/api/sales', authenticateToken, (req, res) => {
  try {
    const db = readDatabase();
    const { product_id, quantity } = req.body;
    
    const product = db.products.find(p => p.id === product_id);
    if (!product) {
      return res.status(404).json({ error: '商品不存在' });
    }
    
    if (product.stock_quantity < quantity) {
      return res.status(400).json({ error: '库存不足' });
    }
    
    // 更新库存
    product.stock_quantity -= quantity;
    
    // 添加销售记录
    const newSale = {
      id: db.sales.length + 1,
      product_id,
      quantity,
      sale_date: new Date().toISOString(),
      total_price: product.price * quantity
    };
    db.sales.push(newSale);
    
    writeDatabase(db);
    res.json(newSale);
  } catch (error) {
    res.status(500).json({ error: '记录销售失败' });
  }
});

// 获取销售统计
app.get('/api/sales/stats', (req, res) => {
  try {
    const db = readDatabase();
    const { start_date, end_date } = req.query;
    
    let sales = db.sales;
    
    if (start_date) {
      sales = sales.filter(s => new Date(s.sale_date) >= new Date(start_date));
    }
    
    if (end_date) {
      sales = sales.filter(s => new Date(s.sale_date) <= new Date(end_date));
    }
    
    // 按商品分类统计
    const categoryStats = {};
    sales.forEach(sale => {
      const product = db.products.find(p => p.id === sale.product_id);
      const category = db.categories.find(c => c.id === product.category_id);
      
      if (!categoryStats[category.name]) {
        categoryStats[category.name] = {
          name: category.name,
          quantity: 0,
          revenue: 0
        };
      }
      
      categoryStats[category.name].quantity += sale.quantity;
      categoryStats[category.name].revenue += sale.total_price;
    });
    
    res.json({
      totalSales: sales.length,
      totalRevenue: sales.reduce((sum, s) => sum + s.total_price, 0),
      categoryStats: Object.values(categoryStats)
    });
  } catch (error) {
    res.status(500).json({ error: '获取统计失败' });
  }
});

// 获取会员列表
app.get('/api/members', (req, res) => {
  try {
    const db = readDatabase();
    res.json(db.members);
  } catch (error) {
    res.status(500).json({ error: '获取会员失败' });
  }
});

// 添加会员
app.post('/api/members', authenticateToken, (req, res) => {
  try {
    const db = readDatabase();
    const newMember = {
      id: db.members.length + 1,
      ...req.body,
      join_date: new Date().toISOString(),
      points: 0
    };
    db.members.push(newMember);
    writeDatabase(db);
    res.json(newMember);
  } catch (error) {
    res.status(500).json({ error: '添加会员失败' });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`宠物店管理系统运行在 http://localhost:${PORT}`);
});
