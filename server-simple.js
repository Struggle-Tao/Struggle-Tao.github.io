const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;

// 简单的密码哈希（仅用于演示）
const simpleHash = (password) => {
    return password.split('').reduce((hash, char) => {
        return ((hash << 5) - hash) + char.charCodeAt(0);
    }, 0).toString();
};

// 数据库操作函数
const readDatabase = () => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data', 'database.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('读取数据库失败:', error);
    return { users: [], categories: [], products: [], sales: [], members: [] };
  }
};

const writeDatabase = (data) => {
  try {
    fs.writeFileSync(path.join(__dirname, 'data', 'database.json'), JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('写入数据库失败:', error);
    return false;
  }
};

// 设置CORS头
const setCORSHeaders = (res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
};

// 发送JSON响应
const sendJSON = (res, data, statusCode = 200) => {
    setCORSHeaders(res);
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
};

// 发送文件
const sendFile = (res, filePath) => {
    const ext = path.extname(filePath);
    const contentType = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json'
    }[ext] || 'text/plain';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('File not found');
            return;
        }
        setCORSHeaders(res);
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
};

// 解析POST数据
const parsePostData = (req) => {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });
    });
};

// 简单的JWT-like token验证
const verifyToken = (req) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    return token === 'pet-store-admin-token'; // 简化的token验证
};

// 路由处理
const routes = {
    // 登录
    'POST:/api/login': async (req, res) => {
        try {
            const { username, password } = await parsePostData(req);
            const db = readDatabase();
            const user = db.users.find(u => u.username === username);

            if (!user || simpleHash(password) !== user.password) {
                sendJSON(res, { error: '用户名或密码错误' }, 401);
                return;
            }

            // 简化的token生成
            const token = 'pet-store-admin-token';
            sendJSON(res, { 
                token, 
                user: { id: user.id, username: user.username, role: user.role } 
            });
        } catch (error) {
            sendJSON(res, { error: '登录失败' }, 500);
        }
    },

    // 获取分类
    'GET:/api/categories': (req, res) => {
        const db = readDatabase();
        sendJSON(res, db.categories);
    },

    // 添加分类
    'POST:/api/categories': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        parsePostData(req).then(body => {
            const db = readDatabase();
            const newCategory = {
                id: db.categories.length + 1,
                ...body
            };
            db.categories.push(newCategory);
            
            if (writeDatabase(db)) {
                sendJSON(res, newCategory);
            } else {
                sendJSON(res, { error: '添加分类失败' }, 500);
            }
        }).catch(error => {
            sendJSON(res, { error: '添加分类失败' }, 500);
        });
    },

    // 更新分类
    'PUT:/api/categories/:id': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        const urlObj = url.parse(req.url, true);
        const categoryId = parseInt(urlObj.pathname.split('/').pop());

        parsePostData(req).then(body => {
            const db = readDatabase();
            const categoryIndex = db.categories.findIndex(c => c.id === categoryId);
            
            if (categoryIndex === -1) {
                sendJSON(res, { error: '分类不存在' }, 404);
                return;
            }
            
            // 更新分类信息
            db.categories[categoryIndex] = { ...db.categories[categoryIndex], ...body };
            
            if (writeDatabase(db)) {
                sendJSON(res, db.categories[categoryIndex]);
            } else {
                sendJSON(res, { error: '更新分类失败' }, 500);
            }
        }).catch(error => {
            sendJSON(res, { error: '更新分类失败' }, 500);
        });
    },

    // 删除分类
    'DELETE:/api/categories/:id': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        const urlObj = url.parse(req.url, true);
        const categoryId = parseInt(urlObj.pathname.split('/').pop());

        const db = readDatabase();
        const categoryIndex = db.categories.findIndex(c => c.id === categoryId);
        
        if (categoryIndex === -1) {
            sendJSON(res, { error: '分类不存在' }, 404);
            return;
        }
        
        // 检查是否有商品使用此分类
        const productCount = db.products.filter(p => p.category_id === categoryId).length;
        if (productCount > 0) {
            sendJSON(res, { error: `无法删除分类，还有 ${productCount} 个商品使用此分类` }, 400);
            return;
        }
        
        // 删除分类
        db.categories.splice(categoryIndex, 1);
        
        if (writeDatabase(db)) {
            sendJSON(res, { message: '分类删除成功' });
        } else {
            sendJSON(res, { error: '删除分类失败' }, 500);
        }
    },

    // 获取商品
    'GET:/api/products': (req, res) => {
        const db = readDatabase();
        const urlObj = url.parse(req.url, true);
        const { category_id } = urlObj.query;
        let products = db.products;
        
        if (category_id) {
            products = products.filter(p => p.category_id == category_id);
        }
        
        sendJSON(res, products);
    },

    // 添加商品
    'POST:/api/products': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        parsePostData(req).then(body => {
            const db = readDatabase();
            const newProduct = {
                id: db.products.length + 1,
                ...body
            };
            db.products.push(newProduct);
            
            if (writeDatabase(db)) {
                sendJSON(res, newProduct);
            } else {
                sendJSON(res, { error: '添加商品失败' }, 500);
            }
        }).catch(error => {
            sendJSON(res, { error: '添加商品失败' }, 500);
        });
    },

    // 更新商品
    'PUT:/api/products/:id': (req, res) => {
        console.log('收到商品更新请求');
        
        if (!verifyToken(req)) {
            console.log('未授权请求');
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        const urlObj = url.parse(req.url, true);
        const productId = parseInt(urlObj.pathname.split('/').pop());
        console.log('商品ID:', productId);

        parsePostData(req).then(body => {
            console.log('接收到的数据:', body);
            
            const db = readDatabase();
            const productIndex = db.products.findIndex(p => p.id === productId);
            console.log('商品索引:', productIndex);
            
            if (productIndex === -1) {
                console.log('商品不存在');
                sendJSON(res, { error: '商品不存在' }, 404);
                return;
            }
            
            // 更新商品信息
            db.products[productIndex] = { ...db.products[productIndex], ...body };
            console.log('更新后的商品:', db.products[productIndex]);
            
            if (writeDatabase(db)) {
                console.log('数据库写入成功');
                sendJSON(res, db.products[productIndex]);
            } else {
                console.log('数据库写入失败');
                sendJSON(res, { error: '更新商品失败' }, 500);
            }
        }).catch(error => {
            console.log('解析数据失败:', error);
            sendJSON(res, { error: '更新商品失败: ' + error.message }, 500);
        });
    },

    // 删除商品
    'DELETE:/api/products/:id': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        const urlObj = url.parse(req.url, true);
        const productId = parseInt(urlObj.pathname.split('/').pop());

        const db = readDatabase();
        const productIndex = db.products.findIndex(p => p.id === productId);
        
        if (productIndex === -1) {
            sendJSON(res, { error: '商品不存在' }, 404);
            return;
        }
        
        // 删除商品
        db.products.splice(productIndex, 1);
        
        if (writeDatabase(db)) {
            sendJSON(res, { message: '商品删除成功' });
        } else {
            sendJSON(res, { error: '删除商品失败' }, 500);
        }
    },

    // 记录销售
    'POST:/api/sales': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        parsePostData(req).then(body => {
            const db = readDatabase();
            const { product_id, quantity, order_number, payment_method, member_id } = body;
            
            const product = db.products.find(p => p.id === product_id);
            if (!product) {
                sendJSON(res, { error: '商品不存在' }, 404);
                return;
            }
            
            if (product.stock_quantity < quantity) {
                sendJSON(res, { error: '库存不足' }, 400);
                return;
            }
            
            // 更新库存
            product.stock_quantity -= quantity;
            
            // 添加销售记录
            const newSale = {
                id: db.sales.length + 1,
                product_id,
                quantity,
                order_number: order_number || null,
                payment_method: payment_method || '现金',
                member_id: member_id || null,
                sale_date: new Date().toISOString(),
                total_price: product.price * quantity
            };
            db.sales.push(newSale);
            
            // 更新会员积分
            if (member_id) {
                const member = db.members.find(m => m.id === member_id);
                if (member) {
                    const points = Math.floor(product.price * quantity); // 1元=1积分
                    member.points = (member.points || 0) + points;
                }
            }
            
            if (writeDatabase(db)) {
                sendJSON(res, newSale);
            } else {
                sendJSON(res, { error: '记录销售失败' }, 500);
            }
        }).catch(error => {
            sendJSON(res, { error: '记录销售失败' }, 500);
        });
    },

    // 获取所有销售记录
    'GET:/api/sales': (req, res) => {
        const db = readDatabase();
        const urlObj = url.parse(req.url, true);
        const { start_date, end_date } = urlObj.query;
        
        let sales = [...db.sales].reverse(); // 按时间倒序显示
        
        if (start_date) {
            sales = sales.filter(s => new Date(s.sale_date) >= new Date(start_date));
        }
        
        if (end_date) {
            sales = sales.filter(s => new Date(s.sale_date) <= new Date(end_date));
        }
        
        // 添加商品名称信息
        const salesWithProductNames = sales.map(sale => {
            const product = db.products.find(p => p.id === sale.product_id);
            return {
                ...sale,
                product_name: product ? product.name : '未知商品'
            };
        });
        sendJSON(res, salesWithProductNames);
    },

    // 获取单个销售记录
    'GET:/api/sales/:id': (req, res) => {
        const urlObj = url.parse(req.url, true);
        const saleId = parseInt(urlObj.pathname.split('/').pop());
        
        const db = readDatabase();
        const sale = db.sales.find(s => s.id === saleId);
        
        if (!sale) {
            sendJSON(res, { error: '销售记录不存在' }, 404);
            return;
        }
        
        // 添加商品名称信息
        const product = db.products.find(p => p.id === sale.product_id);
        const saleWithProductName = {
            ...sale,
            product_name: product ? product.name : '未知商品'
        };
        
        sendJSON(res, saleWithProductName);
    },

    // 获取会员
    'GET:/api/members': (req, res) => {
        const db = readDatabase();
        sendJSON(res, db.members);
    },

    // 添加会员
    'POST:/api/members': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        parsePostData(req).then(body => {
            const db = readDatabase();
            const newMember = {
                id: db.members.length + 1,
                ...body,
                join_date: new Date().toISOString(),
                points: body.points || 0
            };
            db.members.push(newMember);
            
            if (writeDatabase(db)) {
                sendJSON(res, newMember);
            } else {
                sendJSON(res, { error: '添加会员失败' }, 500);
            }
        }).catch(error => {
            sendJSON(res, { error: '添加会员失败' }, 500);
        });
    },

    // 更新会员
    'PUT:/api/members/:id': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        const urlObj = url.parse(req.url, true);
        const memberId = parseInt(urlObj.pathname.split('/').pop());

        parsePostData(req).then(body => {
            const db = readDatabase();
            const memberIndex = db.members.findIndex(m => m.id === memberId);
            
            if (memberIndex === -1) {
                sendJSON(res, { error: '会员不存在' }, 404);
                return;
            }
            
            // 更新会员信息
            db.members[memberIndex] = { ...db.members[memberIndex], ...body };
            
            if (writeDatabase(db)) {
                sendJSON(res, db.members[memberIndex]);
            } else {
                sendJSON(res, { error: '更新会员失败' }, 500);
            }
        }).catch(error => {
            sendJSON(res, { error: '更新会员失败' }, 500);
        });
    },

    // 删除会员
    'DELETE:/api/members/:id': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        const urlObj = url.parse(req.url, true);
        const memberId = parseInt(urlObj.pathname.split('/').pop());

        const db = readDatabase();
        const memberIndex = db.members.findIndex(m => m.id === memberId);
        
        if (memberIndex === -1) {
            sendJSON(res, { error: '会员不存在' }, 404);
            return;
        }
        
        // 删除会员
        db.members.splice(memberIndex, 1);
        
        if (writeDatabase(db)) {
            sendJSON(res, { message: '会员删除成功' });
        } else {
            sendJSON(res, { error: '删除会员失败' }, 500);
        }
    },

    // 添加用户
    'POST:/api/users': (req, res) => {
        if (!verifyToken(req)) {
            sendJSON(res, { error: '未授权' }, 401);
            return;
        }

        parsePostData(req).then(body => {
            const db = readDatabase();
            const newUser = {
                id: db.users.length + 1,
                username: body.username,
                password: simpleHash(body.password),
                role: body.role,
                created_at: new Date().toISOString()
            };
            db.users.push(newUser);
            
            if (writeDatabase(db)) {
                sendJSON(res, { id: newUser.id, username: newUser.username, role: newUser.role });
            } else {
                sendJSON(res, { error: '添加用户失败' }, 500);
            }
        }).catch(error => {
            sendJSON(res, { error: '添加用户失败' }, 500);
        });
    }
};

// 创建服务器
const server = http.createServer((req, res) => {
    const method = req.method;
    const urlObj = url.parse(req.url, true);
    const pathname = urlObj.pathname;
    const routeKey = `${method}:${pathname}`;

    console.log(`收到请求: ${method} ${pathname}`);
    console.log(`路由键: ${routeKey}`);
    console.log(`可用路由: ${Object.keys(routes)}`);

    // 处理OPTIONS请求（CORS预检）
    if (method === 'OPTIONS') {
        setCORSHeaders(res);
        res.writeHead(200);
        res.end();
        return;
    }

    // 检查精确路由匹配
    if (routes[routeKey]) {
        routes[routeKey](req, res);
        return;
    }

    // 检查参数路由匹配
    for (const route in routes) {
        const routeParts = route.split(':');
        if (routeParts.length >= 2) {
            const routeMethod = routeParts[0];
            const routePath = routeParts.slice(1).join(':'); // 重新组合路径部分
            
            if (routeMethod === method) {
                // 将路由路径转换为正则表达式
                const regexPath = routePath.replace(/:([^/]+)/g, '([^/]+)');
                const regex = new RegExp(`^${regexPath}$`);
                const match = pathname.match(regex);
                
                console.log(`尝试匹配路由: ${route}, 方法: ${routeMethod}, 路径: ${routePath}, 正则: ${regex}, 匹配: ${match}`);
                
                if (match) {
                    console.log(`路由匹配成功: ${route}`);
                    // 将匹配的路由键设置为实际的路由
                    req.routeKey = route;
                    routes[route](req, res);
                    return;
                }
            }
        }
    }

    // 静态文件服务
    if (pathname === '/') {
        sendFile(res, path.join(__dirname, 'public', 'index.html'));
        return;
    }

    const filePath = path.join(__dirname, 'public', pathname);
    fs.exists(filePath, (exists) => {
        if (exists) {
            sendFile(res, filePath);
        } else {
            setCORSHeaders(res);
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Not found' }));
        }
    });
});

// 生成趋势数据
function generateTrendData(sales, period) {
    const trendData = [];
    const groupedData = {};
    
    sales.forEach(sale => {
        const date = new Date(sale.sale_date);
        let key;
        
        if (period === 'day') {
            key = date.toISOString().split('T')[0];
        } else if (period === 'week') {
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            key = weekStart.toISOString().split('T')[0];
        } else if (period === 'month') {
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }
        
        if (!groupedData[key]) {
            groupedData[key] = {
                date: key,
                revenue: 0,
                orders: 0
            };
        }
        
        groupedData[key].revenue += sale.total_price;
        groupedData[key].orders += 1;
    });
    
    return Object.values(groupedData).sort((a, b) => a.date.localeCompare(b.date));
}

// 启动服务器
server.listen(PORT, () => {
    console.log(`宠物店管理系统运行在 http://localhost:${PORT}`);
    console.log('默认登录账号: admin / password');
});
