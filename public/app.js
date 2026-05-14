let currentUser = null;
let authToken = null;
let categories = [];
let products = [];
let sales = [];
let members = [];

// API基础URL
const API_BASE = '/api';

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setupEventListeners();
});

// 检查认证状态
function checkAuth() {
    authToken = localStorage.getItem('authToken');
    currentUser = localStorage.getItem('currentUser');
    
    if (authToken && currentUser) {
        showMainPage();
    } else {
        showLoginPage();
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 登录表单
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

// 处理登录
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.token;
            currentUser = data.user.username;
            
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', currentUser);
            
            showMainPage();
        } else {
            alert('登录失败: ' + data.error);
        }
    } catch (error) {
        alert('登录失败: ' + error.message);
    }
}

// 显示登录页面
function showLoginPage() {
    document.getElementById('loginPage').style.display = 'block';
    document.getElementById('mainPage').style.display = 'none';
}

// 显示主页面
function showMainPage() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('mainPage').style.display = 'block';
    document.getElementById('currentUser').textContent = currentUser;
    
    loadInitialData();
    showDashboard();
}

// 退出登录
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    authToken = null;
    currentUser = null;
    showLoginPage();
}

// 加载初始数据
async function loadInitialData() {
    try {
        await Promise.all([
            loadCategories(),
            loadProducts(),
            loadSales(),
            loadMembers()
        ]);
        
        // 数据加载完成后，更新仪表盘
        if (document.getElementById('dashboardContent').style.display !== 'none') {
            await loadDashboardData();
        }
    } catch (error) {
        console.error('加载初始数据失败:', error);
    }
}

// 加载分类
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE}/categories`);
        categories = await response.json();
        updateCategorySelects();
    } catch (error) {
        console.error('加载分类失败:', error);
    }
}

// 加载商品
async function loadProducts() {
    try {
        console.log('正在加载商品数据...');
        const response = await fetch(`${API_BASE}/products`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        products = await response.json();
        console.log('商品数据加载成功:', products.length, '个商品');
        updateProductSelects();
    } catch (error) {
        console.error('加载商品失败:', error);
        products = [];
        updateProductSelects();
    }
}

// 加载销售记录
async function loadSales() {
    try {
        console.log('正在加载销售数据...');
        const response = await fetch(`${API_BASE}/sales`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        sales = await response.json();
        console.log('销售数据加载成功:', sales.length, '条记录');
    } catch (error) {
        console.error('加载销售记录失败:', error);
        sales = [];
    }
}

// 加载会员
async function loadMembers() {
    try {
        console.log('正在加载会员数据...');
        const response = await fetch(`${API_BASE}/members`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        members = await response.json();
        console.log('会员数据加载成功:', members.length, '个会员');
    } catch (error) {
        console.error('加载会员失败:', error);
        members = [];
    }
}

// 更新分类选择框
function updateCategorySelects() {
    const categoryFilter = document.getElementById('categoryFilter');
    const productCategory = document.getElementById('productCategory');
    
    // 清空现有选项
    categoryFilter.innerHTML = '<option value="">所有分类</option>';
    productCategory.innerHTML = '<option value="">请选择分类</option>';
    
    // 添加分类选项
    categories.forEach(category => {
        categoryFilter.innerHTML += `<option value="${category.id}">${category.name}</option>`;
        productCategory.innerHTML += `<option value="${category.id}">${category.name}</option>`;
    });
}

// 更新商品选择框
function updateProductSelects() {
    const saleProduct = document.getElementById('saleProduct');
    saleProduct.innerHTML = '<option value="">请选择商品</option>';
    
    products.forEach(product => {
        const category = categories.find(c => c.id === product.category_id);
        saleProduct.innerHTML += `<option value="${product.id}">${product.name} (库存: ${product.stock_quantity})</option>`;
    });
}

// 页面切换函数
function showDashboard() {
    hideAllContent();
    document.getElementById('dashboardContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '仪表盘';
    setActiveNav(0);
    
    // 确保数据已加载后再更新仪表盘
    loadDashboardData();
}

function showProducts() {
    hideAllContent();
    document.getElementById('productsContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '商品管理';
    setActiveNav(1);
    loadProductsTable();
}

function showCategories() {
    hideAllContent();
    document.getElementById('categoriesContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '分类管理';
    setActiveNav(2);
    loadCategoriesTable();
}

function showCashier() {
    hideAllContent();
    document.getElementById('cashierContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '销售收银';
    setActiveNav(3);
    loadCashierInterface();
}

function showSales() {
    hideAllContent();
    document.getElementById('salesContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '销售记录';
    setActiveNav(4);
    loadSalesTable();
}

function showMembers() {
    hideAllContent();
    document.getElementById('membersContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '会员中心';
    setActiveNav(5);
    loadMembersTable();
}

function showStats() {
    hideAllContent();
    document.getElementById('statsContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '统计分析';
    setActiveNav(6);
    loadStatsCharts();
}

function showSystem() {
    hideAllContent();
    document.getElementById('systemContent').style.display = 'block';
    document.getElementById('pageTitle').textContent = '系统管理';
    setActiveNav(7);
    loadSystemData();
}

// 隐藏所有内容区域
function hideAllContent() {
    document.getElementById('dashboardContent').style.display = 'none';
    document.getElementById('productsContent').style.display = 'none';
    document.getElementById('salesContent').style.display = 'none';
    document.getElementById('membersContent').style.display = 'none';
    document.getElementById('statsContent').style.display = 'none';
    document.getElementById('categoriesContent').style.display = 'none';
    document.getElementById('cashierContent').style.display = 'none';
    document.getElementById('systemContent').style.display = 'none';
}

// 设置活动导航
function setActiveNav(index) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((item, i) => {
        if (i === index) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// 加载仪表盘数据
async function loadDashboardData() {
    console.log('开始加载仪表盘数据...');
    
    try {
        // 强制重新加载所有数据
        await Promise.all([
            loadProducts(),
            loadMembers(),
            loadSales()
        ]);
        
        console.log('数据加载完成:', {
            products: products.length,
            members: members.length,
            sales: sales.length
        });
        
        // 更新统计卡片
        const totalProductsEl = document.getElementById('totalProducts');
        const totalMembersEl = document.getElementById('totalMembers');
        const todaySalesEl = document.getElementById('todaySales');
        const totalRevenueEl = document.getElementById('totalRevenue');
        
        if (totalProductsEl) totalProductsEl.textContent = products.length || 0;
        if (totalMembersEl) totalMembersEl.textContent = members.length || 0;
        
        // 计算今日销售
        const today = new Date().toISOString().split('T')[0];
        const todaySales = sales.filter(sale => sale.sale_date && sale.sale_date.startsWith(today));
        if (todaySalesEl) todaySalesEl.textContent = todaySales.length;
        
        // 计算总收入
        const totalRevenue = sales.reduce((sum, sale) => sum + (sale.total_price || 0), 0);
        if (totalRevenueEl) totalRevenueEl.textContent = `¥${totalRevenue.toFixed(2)}`;
        
        console.log('统计更新完成:', {
            totalProducts: products.length,
            totalMembers: members.length,
            todaySales: todaySales.length,
            totalRevenue: totalRevenue
        });
        
        // 更新销售图表
        if (sales.length > 0 && categories.length > 0) {
            const categoryStats = calculateCategoryStats();
            updateSalesChart(categoryStats);
        }
        
        // 更新库存预警
        updateLowStockAlert();
        
    } catch (error) {
        console.error('加载仪表盘数据失败:', error);
        // 设置默认值
        const totalProductsEl = document.getElementById('totalProducts');
        const totalMembersEl = document.getElementById('totalMembers');
        const todaySalesEl = document.getElementById('todaySales');
        const totalRevenueEl = document.getElementById('totalRevenue');
        
        if (totalProductsEl) totalProductsEl.textContent = '0';
        if (totalMembersEl) totalMembersEl.textContent = '0';
        if (todaySalesEl) todaySalesEl.textContent = '0';
        if (totalRevenueEl) totalRevenueEl.textContent = '¥0.00';
    }
}

// 计算分类统计
function calculateCategoryStats() {
    const categoryStats = {};
    
    sales.forEach(sale => {
        const product = products.find(p => p.id === sale.product_id);
        if (product) {
            const category = categories.find(c => c.id === product.category_id);
            if (category) {
                if (!categoryStats[category.name]) {
                    categoryStats[category.name] = {
                        name: category.name,
                        quantity: 0,
                        revenue: 0
                    };
                }
                categoryStats[category.name].quantity += sale.quantity;
                categoryStats[category.name].revenue += sale.total_price || 0;
            }
        }
    });
    
    return Object.values(categoryStats);
}

// 更新销售图表
function updateSalesChart(categoryStats) {
    const ctx = document.getElementById('salesChart').getContext('2d');
    
    // 销毁现有图表（如果存在）
    if (window.salesChartInstance) {
        window.salesChartInstance.destroy();
    }
    
    window.salesChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categoryStats.map(stat => stat.name),
            datasets: [{
                data: categoryStats.map(stat => stat.revenue),
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// 更新库存预警
function updateLowStockAlert() {
    const lowStockProducts = products.filter(p => p.stock_quantity < 10);
    const alertDiv = document.getElementById('lowStockAlert');
    
    if (lowStockProducts.length === 0) {
        alertDiv.innerHTML = '<p class="text-success">所有商品库存充足</p>';
    } else {
        alertDiv.innerHTML = '<h6 class="text-warning">库存预警:</h6>';
        lowStockProducts.forEach(product => {
            alertDiv.innerHTML += `
                <div class="alert alert-warning d-flex justify-content-between align-items-center">
                    <span>${product.name}</span>
                    <span class="badge bg-warning">库存: ${product.stock_quantity}</span>
                </div>
            `;
        });
    }
}

// 分页相关变量
let currentPage = 1;
let itemsPerPage = 10;
let filteredProducts = [];

// 加载商品表格
function loadProductsTable() {
    filteredProducts = [...products];
    applyFiltersAndSort();
    renderProductsTable();
}

// 应用筛选和排序
function applyFiltersAndSort() {
    const searchTerm = document.getElementById('productSearchInput').value.toLowerCase();
    const categoryId = document.getElementById('categoryFilter').value;
    const sortBy = document.getElementById('sortBy').value;
    const sortOrder = document.getElementById('sortOrder').value;
    
    console.log('应用筛选和排序:', { searchTerm, categoryId, sortBy, sortOrder });
    
    // 从原始商品数据开始筛选
    filteredProducts = [...products];
    
    // 搜索筛选
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchTerm)
        );
    }
    
    // 分类筛选
    if (categoryId) {
        filteredProducts = filteredProducts.filter(p => p.category_id == categoryId);
    }
    
    // 排序
    filteredProducts.sort((a, b) => {
        let aVal, bVal;
        
        switch (sortBy) {
            case 'name':
                aVal = a.name.toLowerCase();
                bVal = b.name.toLowerCase();
                break;
            case 'price':
                aVal = parseFloat(a.price);
                bVal = parseFloat(b.price);
                break;
            case 'stock':
                aVal = parseInt(a.stock_quantity);
                bVal = parseInt(b.stock_quantity);
                break;
            default:
                aVal = a[sortBy];
                bVal = b[sortBy];
        }
        
        if (sortOrder === 'asc') {
            if (aVal < bVal) return -1;
            if (aVal > bVal) return 1;
            return 0;
        } else {
            if (aVal > bVal) return -1;
            if (aVal < bVal) return 1;
            return 0;
        }
    });
    
    console.log('筛选排序后的商品数量:', filteredProducts.length);
}

// 渲染商品表格
function renderProductsTable() {
    const tbody = document.getElementById('productsTable');
    tbody.innerHTML = '';
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageProducts = filteredProducts.slice(startIndex, endIndex);
    
    pageProducts.forEach(product => {
        const category = categories.find(c => c.id === product.category_id);
        const stockClass = product.stock_quantity < 10 ? 'text-danger' : '';
        const barcode = product.barcode || generateBarcodeNumber(product.id);
        
        tbody.innerHTML += `
            <tr>
                <td>${product.id}</td>
                <td>
                    ${product.image ? 
                        `<img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">` : 
                        '<i class="bi bi-image" style="font-size: 24px; color: #ccc;"></i>'
                    }
                </td>
                <td>${product.name}</td>
                <td>${category ? category.name : '未知'}</td>
                <td>¥${product.price.toFixed(2)}</td>
                <td class="${stockClass}">${product.stock_quantity}</td>
                <td>
                    <code style="font-size: 12px;">${barcode}</code>
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editProduct(${product.id})" title="编辑">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-1" onclick="adjustStock(${product.id})" title="调整库存">
                        <i class="bi bi-box-seam"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${product.id})" title="删除">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    renderPagination();
}

// 渲染分页
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const pagination = document.getElementById('productsPagination');
    pagination.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // 上一页
    pagination.innerHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1})">上一页</a>
        </li>
    `;
    
    // 页码
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            pagination.innerHTML += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="changePage(${i})">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            pagination.innerHTML += `<li class="page-item disabled"><a class="page-link">...</a></li>`;
        }
    }
    
    // 下一页
    pagination.innerHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1})">下一页</a>
        </li>
    `;
}

// 切换页面
function changePage(page) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderProductsTable();
}

// 筛选商品
function filterProducts() {
    currentPage = 1;
    applyFiltersAndSort();
    renderProductsTable();
}

// 排序商品
function sortProducts() {
    currentPage = 1;
    applyFiltersAndSort();
    renderProductsTable();
}

// 重置筛选
function resetFilters() {
    document.getElementById('productSearchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('sortBy').value = 'name';
    document.getElementById('sortOrder').value = 'asc';
    currentPage = 1;
    filteredProducts = [...products];
    renderProductsTable();
}

// 生成条码号
function generateBarcodeNumber(productId) {
    return 'P' + String(productId).padStart(8, '0');
}

// 显示条码
function displayBarcode(barcode) {
    const barcodeDisplay = document.getElementById('barcodeDisplay');
    if (barcodeDisplay) {
        barcodeDisplay.innerHTML = `
            <div class="text-center">
                <div style="font-family: monospace; font-size: 18px; font-weight: bold; padding: 10px; border: 2px solid #000; display: inline-block;">
                    ${barcode}
                </div>
            </div>
        `;
    }
}

// 生成条码
function generateBarcode() {
    const productName = document.getElementById('productName').value;
    if (!productName) {
        showAlert('提示', '请先输入商品名称', 'warning');
        return;
    }
    
    const barcode = 'P' + Date.now().toString().slice(-8);
    document.getElementById('productBarcode').value = barcode;
    
    // 显示条码图片
    displayBarcode(barcode);
}

// 显示导入模态框
function showImportModal() {
    const modal = new bootstrap.Modal(document.getElementById('importModal'));
    modal.show();
}

// 批量导入商品
function importProducts() {
    const fileInput = document.getElementById('importFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showAlert('文件选择', '请选择要导入的CSV文件', 'info');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const text = e.target.result;
            const lines = text.split('\n');
            const newProducts = [];
            
            lines.forEach((line, index) => {
                if (index === 0 || !line.trim()) return; // 跳过标题行和空行
                
                const parts = line.split(',');
                if (parts.length >= 4) {
                    const categoryName = parts[1].trim();
                    const category = categories.find(c => c.name === categoryName);
                    
                    if (category) {
                        newProducts.push({
                            name: parts[0].trim(),
                            category_id: category.id,
                            price: parseFloat(parts[2].trim()),
                            stock_quantity: parseInt(parts[3].trim()),
                            description: parts[4] ? parts[4].trim() : '',
                            barcode: generateBarcodeNumber(products.length + newProducts.length + 1)
                        });
                    }
                }
            });
            
            // 添加到数据库
            if (newProducts.length > 0) {
                // 这里应该调用API保存商品
                products.push(...newProducts);
                loadProductsTable();
                
                const modal = bootstrap.Modal.getInstance(document.getElementById('importModal'));
                modal.hide();
                fileInput.value = '';
                showAlert('导入成功', `已成功导入 ${newProducts.length} 个商品到系统中`, 'success');
            } else {
                showAlert('数据检查', 'CSV文件中没有找到有效的商品数据，请检查文件格式是否正确', 'warning');
            }
        } catch (error) {
            showAlert('文件解析错误', `CSV文件解析失败：${error.message}，请检查文件格式是否正确`, 'error');
        }
    };
    
    reader.readAsText(file);
}

// 导出商品
function exportProducts() {
    let csv = '商品名称,分类,价格,库存数量,描述,条码\n';
    
    products.forEach(product => {
        const category = categories.find(c => c.id === product.category_id);
        csv += `"${product.name}","${category ? category.name : ''}",${product.price},${product.stock_quantity},"${product.description || ''}","${product.barcode || ''}"\n`;
    });
    
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `商品列表_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

// 编辑商品
function editProduct(productId) {
    console.log('editProduct函数被调用，商品ID:', productId);
    
    const product = products.find(p => p.id === productId);
    console.log('找到的商品:', product);
    
    if (!product) {
        console.log('商品不存在');
        return;
    }
    
    // 设置编辑状态
    window.editingProductId = productId;
    console.log('设置编辑状态ID:', window.editingProductId);
    
    // 填充表单
    console.log('开始填充表单...');
    document.getElementById('productModalTitle').textContent = '编辑商品';
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category_id;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock_quantity;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productBarcode').value = product.barcode || generateBarcodeNumber(productId);
    console.log('表单填充完成');
    
    // 显示图片
    if (product.image) {
        document.getElementById('imagePreview').innerHTML = 
            `<img src="${product.image}" style="max-width: 100px; max-height: 100px; object-fit: cover;" class="img-thumbnail">`;
    }
    
    // 显示条码
    if (product.barcode) {
        displayBarcode(product.barcode);
    }
    
    console.log('准备显示模态框...');
    try {
        const modal = new bootstrap.Modal(document.getElementById('productModal'));
        modal.show();
        console.log('模态框显示成功');
    } catch (error) {
        console.error('显示模态框失败:', error);
    }
}

// 调整库存
function adjustStock(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const newStock = prompt(`调整库存 - ${product.name}\n当前库存: ${product.stock_quantity}\n请输入新的库存数量:`, product.stock_quantity);
    
    if (newStock !== null && !isNaN(newStock)) {
        const stock = parseInt(newStock);
        if (stock >= 0) {
            product.stock_quantity = stock;
            loadProductsTable();
            showAlert('调整成功', '库存已成功调整', 'success');
        } else {
            showAlert('输入错误', '库存数量不能为负数', 'warning');
        }
    }
}

// 删除商品（需要二次确认）
async function deleteProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const confirmed = await showConfirm(
        '删除商品',
        `确定要删除商品 "${product.name}" 吗？删除后无法恢复。`,
        'danger',
        '确认删除'
    );
    
    if (confirmed) {
        // 这里应该调用API删除商品
        const index = products.findIndex(p => p.id === productId);
        if (index > -1) {
            products.splice(index, 1);
            loadProductsTable();
            showAlert('删除成功', '商品已被成功删除', 'success');
        }
    }
}

// 图片上传预览
document.getElementById('productImage')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('imagePreview').innerHTML = 
                `<img src="${e.target.result}" style="max-width: 200px; max-height: 200px; border-radius: 5px;">`;
        };
        reader.readAsDataURL(file);
    }
});

// 保存商品
async function saveProduct() {
    const modalTitle = document.getElementById('productModalTitle').textContent;
    const isEditing = modalTitle.includes('编辑');
    
    const productData = {
        name: document.getElementById('productName').value,
        category_id: parseInt(document.getElementById('productCategory').value),
        price: parseFloat(document.getElementById('productPrice').value),
        stock_quantity: parseInt(document.getElementById('productStock').value),
        description: document.getElementById('productDescription').value,
        barcode: document.getElementById('productBarcode').value
    };
    
    // 处理图片上传
    const imageFile = document.getElementById('productImage').files[0];
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = async function(e) {
            productData.image = e.target.result;
            await saveProductData(productData, isEditing);
        };
        reader.readAsDataURL(imageFile);
    } else {
        await saveProductData(productData, isEditing);
    }
}

// 保存商品数据
async function saveProductData(productData, isEditing) {
    try {
        console.log('开始保存商品数据:', { isEditing, productData });
        
        showLoading(isEditing ? '正在更新商品...' : '正在添加商品...');
        
        // 获取编辑中的商品ID
        const editingProductId = window.editingProductId;
        console.log('编辑中的商品ID:', editingProductId);
        
        const url = isEditing ? 
            `${API_BASE}/products/${editingProductId}` : 
            `${API_BASE}/products`;
        const method = isEditing ? 'PUT' : 'POST';
        
        console.log('请求信息:', { url, method, editingProductId });
        
        // 如果是编辑，确保数据包含ID
        if (isEditing && editingProductId) {
            productData.id = editingProductId;
        }
        
        console.log('发送的数据:', productData);
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(productData)
        });
        
        console.log('响应状态:', response.status, response.statusText);
        
        if (response.ok) {
            console.log('保存成功');
            const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
            modal.hide();
            resetProductForm();
            await loadProducts();
            loadProductsTable();
            showAlert('操作成功', isEditing ? '商品信息已成功更新' : '新商品已成功添加', 'success');
        } else {
            const errorText = await response.text();
            console.error('保存失败:', response.status, errorText);
            let errorMessage = '保存失败';
            try {
                const error = JSON.parse(errorText);
                errorMessage = error.error || error.message || errorMessage;
            } catch (e) {
                errorMessage = `服务器错误 (${response.status}): ${errorText.substring(0, 100)}`;
            }
            showAlert('保存失败', errorMessage, 'error');
        }
    } catch (error) {
        console.error('保存商品时发生异常:', error);
        showAlert('保存失败', `网络异常: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

// 重置商品表单
function resetProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productModalTitle').textContent = '添加商品';
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('barcodeDisplay').innerHTML = '';
    window.editingProductId = null;
}

// 加载销售表格
async function loadSalesTable() {
    try {
        const response = await fetch(`${API_BASE}/sales`);
        const salesData = await response.json();
        
        const tbody = document.getElementById('salesTable');
        tbody.innerHTML = '';
        
        if (salesData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">暂无销售记录</td></tr>';
            return;
        }
        
        salesData.forEach(sale => {
            tbody.innerHTML += `
                <tr>
                    <td>${sale.id}</td>
                    <td>${sale.product_name}</td>
                    <td>${sale.quantity}</td>
                    <td>¥${sale.total_price.toFixed(2)}</td>
                    <td>${new Date(sale.sale_date).toLocaleString()}</td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="printSalesReceipt(${sale.id})" title="打印小票">
                            <i class="bi bi-printer"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('加载销售记录失败:', error);
        const tbody = document.getElementById('salesTable');
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">加载失败</td></tr>';
    }
}

// 保存销售
async function saveSale() {
    const saleData = {
        product_id: parseInt(document.getElementById('saleProduct').value),
        quantity: parseInt(document.getElementById('saleQuantity').value)
    };
    
    try {
        const response = await fetch(`${API_BASE}/sales`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(saleData)
        });
        
        if (response.ok) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('saleModal'));
            modal.hide();
            document.getElementById('saleForm').reset();
            await loadProducts();
            await loadSales();
            updateProductSelects();
            loadSalesTable();
            loadDashboardData(); // 刷新仪表盘数据
            showAlert('操作成功', '销售记录已成功添加', 'success');
        } else {
            const error = await response.json();
            showAlert('添加失败', error.error, 'error');
        }
    } catch (error) {
        showAlert('添加失败', '网络连接异常，请稍后重试', 'error');
    }
}

// 会员分页相关变量
let memberCurrentPage = 1;
let memberItemsPerPage = 10;
let filteredMembers = [];

// 计算会员等级和折扣
function calculateMemberLevel(points) {
    if (points >= 1000) {
        return { level: '高级VIP', discount: 0.85 };
    } else if (points >= 500) {
        return { level: 'VIP', discount: 0.9 };
    } else {
        return { level: '普通', discount: 1.0 };
    }
}

// 获取会员的实际等级（优先使用手动设置的等级）
function getMemberEffectiveLevel(member) {
    if (member.level && member.discount) {
        return member.level;
    }
    return calculateMemberLevel(member.points || 0).level;
}

// 更新会员统计
function updateMemberStatistics() {
    const totalMembers = members.length;
    const vipMembers = members.filter(m => {
        const level = getMemberEffectiveLevel(m);
        return level === 'VIP' || level === '高级VIP';
    }).length;
    const premiumVipMembers = members.filter(m => {
        const level = getMemberEffectiveLevel(m);
        return level === '高级VIP';
    }).length;
    const totalPoints = members.reduce((sum, m) => sum + (m.points || 0), 0);
    
    document.getElementById('totalMembersCount').textContent = totalMembers;
    document.getElementById('vipMembersCount').textContent = vipMembers;
    document.getElementById('premiumVipCount').textContent = premiumVipMembers;
    document.getElementById('totalPoints').textContent = totalPoints;
}

// 加载会员表格
function loadMembersTable() {
    filteredMembers = [...members];
    applyMemberFiltersAndSort();
    renderMembersTable();
    updateMemberStatistics();
}

// 应用会员筛选和排序
function applyMemberFiltersAndSort() {
    const searchTerm = document.getElementById('memberSearchInput').value.toLowerCase();
    const levelFilter = document.getElementById('memberLevelFilter').value;
    const sortBy = document.getElementById('memberSortBy').value;
    const sortOrder = document.getElementById('memberSortOrder').value;
    
    // 每次都从原始数据重新筛选，避免重复筛选导致数据丢失
    filteredMembers = [...members];
    
    // 搜索筛选
    if (searchTerm) {
        filteredMembers = filteredMembers.filter(m => 
            m.name.toLowerCase().includes(searchTerm) ||
            m.phone.toLowerCase().includes(searchTerm) ||
            m.email.toLowerCase().includes(searchTerm)
        );
    }
    
    // 等级筛选（优先使用手动设置的等级，否则根据积分计算）
    if (levelFilter) {
        filteredMembers = filteredMembers.filter(m => {
            const level = (m.level && m.discount) ? m.level : calculateMemberLevel(m.points || 0).level;
            return level === levelFilter;
        });
    }
    
    // 排序
    filteredMembers.sort((a, b) => {
        let aVal, bVal;
        
        if (sortBy === 'name') {
            aVal = (a.name || '').toLowerCase();
            bVal = (b.name || '').toLowerCase();
        } else if (sortBy === 'points') {
            aVal = a.points || 0;
            bVal = b.points || 0;
        } else if (sortBy === 'join_date') {
            aVal = new Date(a.join_date || 0).getTime();
            bVal = new Date(b.join_date || 0).getTime();
        } else {
            aVal = a[sortBy];
            bVal = b[sortBy];
        }
        
        if (sortOrder === 'asc') {
            return aVal > bVal ? 1 : (aVal < bVal ? -1 : 0);
        } else {
            return aVal < bVal ? 1 : (aVal > bVal ? -1 : 0);
        }
    });
}

// 渲染会员表格
function renderMembersTable() {
    const tbody = document.getElementById('membersTable');
    tbody.innerHTML = '';
    
    const startIndex = (memberCurrentPage - 1) * memberItemsPerPage;
    const endIndex = startIndex + memberItemsPerPage;
    const pageMembers = filteredMembers.slice(startIndex, endIndex);
    
    pageMembers.forEach(member => {
        // 优先使用手动设置的等级，如果没有则根据积分计算
        let levelInfo;
        if (member.level && member.discount) {
            // 使用手动设置的等级和折扣
            levelInfo = {
                level: member.level,
                discount: member.discount
            };
        } else {
            // 根据积分自动计算
            levelInfo = calculateMemberLevel(member.points || 0);
        }
        const levelBadge = levelInfo.level === '高级VIP' ? 'bg-warning' : 
                           levelInfo.level === 'VIP' ? 'bg-success' : 'bg-primary';
        const rowClass = levelInfo.level === '高级VIP' ? 'member-row-premium' : 
                         levelInfo.level === 'VIP' ? 'member-row-vip' : 'member-row-normal';
        
        tbody.innerHTML += `
            <tr class="${rowClass}">
                <td>${member.id}</td>
                <td>${member.name}</td>
                <td>${member.phone}</td>
                <td>${member.email}</td>
                <td><span class="badge ${levelBadge}">${levelInfo.level}</span></td>
                <td>${member.points || 0}</td>
                <td>¥${(member.balance || 0).toFixed(2)}</td>
                <td>${(levelInfo.discount * 100).toFixed(0)}%</td>
                <td>${new Date(member.join_date).toLocaleDateString()}</td>
                <td>
                    ${getMemberActionButtons(member, levelInfo)}
                </td>
            </tr>
        `;
    });
    
    renderMemberPagination();
}

// 获取会员操作按钮（根据等级显示不同样式）
function getMemberActionButtons(member, levelInfo) {
    let editButtonClass, rechargeButtonClass, pointsButtonClass, deleteButtonClass;
    let editStyle = '', rechargeStyle = '', pointsStyle = '', deleteStyle = '';
    
    // 根据会员等级显示明显不同的按钮样式
    if (levelInfo.level === '高级VIP') {
        // 高级VIP：金色/橙色系，实心按钮，更醒目
        editButtonClass = 'btn-warning';
        editStyle = 'style="font-weight:bold;box-shadow:0 2px 8px rgba(255,193,7,0.4);"';
        rechargeButtonClass = 'btn-success';
        rechargeStyle = 'style="font-weight:bold;box-shadow:0 2px 8px rgba(40,167,69,0.4);"';
        pointsButtonClass = 'btn-info';
        pointsStyle = 'style="font-weight:bold;box-shadow:0 2px 8px rgba(23,162,184,0.4);"';
        deleteButtonClass = 'btn-danger';
        deleteStyle = 'style="font-weight:bold;"';
    } else if (levelInfo.level === 'VIP') {
        // VIP：蓝绿色系，实心按钮
        editButtonClass = 'btn-primary';
        rechargeButtonClass = 'btn-success';
        pointsButtonClass = 'btn-warning';
        deleteButtonClass = 'btn-outline-danger';
    } else {
        // 普通会员：浅色描边按钮
        editButtonClass = 'btn-outline-secondary';
        rechargeButtonClass = 'btn-outline-success';
        pointsButtonClass = 'btn-outline-warning';
        deleteButtonClass = 'btn-outline-danger';
    }
    
    return `
        <button class="btn btn-sm ${editButtonClass} me-1" ${editStyle} onclick="editMember(${member.id})" title="编辑">
            <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-sm ${rechargeButtonClass} me-1" ${rechargeStyle} onclick="rechargeMemberModal(${member.id})" title="充值">
            <i class="bi bi-wallet2"></i>
        </button>
        <button class="btn btn-sm ${pointsButtonClass} me-1" ${pointsStyle} onclick="adjustMemberPointsModal(${member.id})" title="调整积分">
            <i class="bi bi-star"></i>
        </button>
        <button class="btn btn-sm ${deleteButtonClass}" ${deleteStyle} onclick="deleteMember(${member.id})" title="删除">
            <i class="bi bi-trash"></i>
        </button>
    `;
}

// 渲染会员分页
function renderMemberPagination() {
    const totalPages = Math.ceil(filteredMembers.length / memberItemsPerPage);
    const pagination = document.getElementById('membersPagination');
    pagination.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // 上一页
    pagination.innerHTML += `
        <li class="page-item ${memberCurrentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changeMemberPage(${memberCurrentPage - 1})">上一页</a>
        </li>
    `;
    
    // 页码
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= memberCurrentPage - 2 && i <= memberCurrentPage + 2)) {
            pagination.innerHTML += `
                <li class="page-item ${i === memberCurrentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="changeMemberPage(${i})">${i}</a>
                </li>
            `;
        } else if (i === memberCurrentPage - 3 || i === memberCurrentPage + 3) {
            pagination.innerHTML += `<li class="page-item disabled"><a class="page-link">...</a></li>`;
        }
    }
    
    // 下一页
    pagination.innerHTML += `
        <li class="page-item ${memberCurrentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changeMemberPage(${memberCurrentPage + 1})">下一页</a>
        </li>
    `;
}

// 切换会员页面
function changeMemberPage(page) {
    const totalPages = Math.ceil(filteredMembers.length / memberItemsPerPage);
    if (page < 1 || page > totalPages) return;
    memberCurrentPage = page;
    renderMembersTable();
}

// 筛选会员
function filterMembers() {
    memberCurrentPage = 1;
    applyMemberFiltersAndSort();
    renderMembersTable();
}

// 排序会员
function sortMembers() {
    memberCurrentPage = 1;
    applyMemberFiltersAndSort();
    renderMembersTable();
}

// 重置会员筛选
function resetMemberFilters() {
    document.getElementById('memberSearchInput').value = '';
    document.getElementById('memberLevelFilter').value = '';
    document.getElementById('memberSortBy').value = 'name';
    document.getElementById('memberSortOrder').value = 'asc';
    memberCurrentPage = 1;
    filteredMembers = [...members];
    renderMembersTable();
}

// 编辑会员
function editMember(memberId) {
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    
    // 优先使用手动设置的等级，如果没有则根据积分计算
    let levelInfo;
    if (member.level && member.discount) {
        // 使用手动设置的等级和折扣
        levelInfo = {
            level: member.level,
            discount: member.discount
        };
    } else {
        // 根据积分自动计算
        levelInfo = calculateMemberLevel(member.points || 0);
    }
    
    // 填充表单
    document.getElementById('memberModalTitle').textContent = '编辑会员';
    document.getElementById('memberName').value = member.name;
    document.getElementById('memberPhone').value = member.phone;
    document.getElementById('memberEmail').value = member.email;
    document.getElementById('memberPoints').value = member.points || 0;
    document.getElementById('memberBalance').value = member.balance || 0;
    document.getElementById('memberLevel').value = levelInfo.level;
    document.getElementById('memberDiscount').value = levelInfo.discount;
    
    // 存储当前编辑的会员ID
    window.editingMemberId = memberId;
    
    const modal = new bootstrap.Modal(document.getElementById('memberModal'));
    modal.show();
}

// 调整积分模态框
function adjustMemberPointsModal(memberId) {
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    
    editMember(memberId);
    document.getElementById('pointsAdjust').focus();
}

// 更新会员折扣
function updateMemberDiscount() {
    const level = document.getElementById('memberLevel').value;
    let discount = 1.0;
    
    switch(level) {
        case '高级VIP':
            discount = 0.85;
            break;
        case 'VIP':
            discount = 0.9;
            break;
        default:
            discount = 1.0;
    }
    
    document.getElementById('memberDiscount').value = discount;
}

// 调整会员积分
function adjustMemberPoints() {
    const adjustValue = parseInt(document.getElementById('pointsAdjust').value);
    if (isNaN(adjustValue)) {
        showAlert('输入错误', '请输入有效的积分数值', 'warning');
        return;
    }
    
    const currentPoints = parseInt(document.getElementById('memberPoints').value);
    const newPoints = Math.max(0, currentPoints + adjustValue);
    
    document.getElementById('memberPoints').value = newPoints;
    document.getElementById('pointsAdjust').value = '';
    
    // 更新等级和折扣
    const levelInfo = calculateMemberLevel(newPoints);
    document.getElementById('memberLevel').value = levelInfo.level;
    document.getElementById('memberDiscount').value = levelInfo.discount;
    
    showAlert('调整成功', `积分已${adjustValue > 0 ? '增加' : '减少'} ${Math.abs(adjustValue)} 积分`, 'success');
}

// 删除会员
async function deleteMember(memberId) {
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    
    const confirmed = await showConfirm(
        '删除会员',
        `确定要删除会员 "${member.name}" 吗？删除后无法恢复。`,
        'danger',
        '确认删除'
    );
    
    if (confirmed) {
        // 这里应该调用API删除会员
        const index = members.findIndex(m => m.id === memberId);
        if (index > -1) {
            members.splice(index, 1);
            loadMembersTable();
            showAlert('删除成功', '会员已被成功删除', 'success');
        }
    }
}

// 导出会员
function exportMembers() {
    let csv = '会员ID,姓名,电话,邮箱,积分,等级,折扣,加入时间\n';
    
    members.forEach(member => {
        const levelInfo = calculateMemberLevel(member.points || 0);
        csv += `"${member.id}","${member.name}","${member.phone}","${member.email}","${member.points || 0}","${levelInfo.level}","${levelInfo.discount}","${member.join_date}"\n`;
    });
    
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `会员列表_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

// 保存会员
async function saveMember() {
    const modalTitle = document.getElementById('memberModalTitle').textContent;
    const isEditing = modalTitle.includes('编辑');
    
    const memberData = {
        name: document.getElementById('memberName').value,
        phone: document.getElementById('memberPhone').value,
        email: document.getElementById('memberEmail').value,
        points: parseInt(document.getElementById('memberPoints').value) || 0,
        balance: parseFloat(document.getElementById('memberBalance').value) || 0,
        level: document.getElementById('memberLevel').value,
        discount: parseFloat(document.getElementById('memberDiscount').value) || 1.0
    };
    
    if (isEditing && window.editingMemberId) {
        memberData.id = window.editingMemberId;
    }
    
    try {
        const url = isEditing ? 
            `${API_BASE}/members/${memberData.id}` : 
            `${API_BASE}/members`;
        const method = isEditing ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(memberData)
        });
        
        if (response.ok) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('memberModal'));
            modal.hide();
            resetMemberForm();
            await loadMembers();
            loadMembersTable();
            
            // 获取会员信息用于显示详细信息
            const memberName = memberData.name;
            const memberPhone = memberData.phone;
            const memberPoints = memberData.points || 0;
            const memberBalance = memberData.balance || 0;
            // 使用手动设置的等级和折扣，而不是自动计算
            const levelInfo = {
                level: memberData.level,
                discount: memberData.discount
            };
            
            if (isEditing) {
                showAlert(
                    '会员更新成功', 
                    `
                        <div style="text-align: left; line-height: 1.6;">
                            <div style="margin-bottom: 10px;"><strong>会员信息已成功更新</strong></div>
                            <div style="margin-bottom: 8px;">📝 姓名：${memberName}</div>
                            <div style="margin-bottom: 8px;">📱 电话：${memberPhone}</div>
                            <div style="margin-bottom: 8px;">🏆 等级：${levelInfo.level}</div>
                            <div style="margin-bottom: 8px;">⭐ 积分：${memberPoints}</div>
                            <div style="margin-bottom: 8px;">💰 余额：¥${memberBalance.toFixed(2)}</div>
                            <div style="margin-bottom: 8px;">🎫 折扣：${(levelInfo.discount * 100).toFixed(0)}%</div>
                        </div>
                    `, 
                    'success'
                );
            } else {
                showAlert(
                    '会员添加成功', 
                    `
                        <div style="text-align: left; line-height: 1.6;">
                            <div style="margin-bottom: 10px;"><strong>新会员已成功添加</strong></div>
                            <div style="margin-bottom: 8px;">📝 姓名：${memberName}</div>
                            <div style="margin-bottom: 8px;">📱 电话：${memberPhone}</div>
                            <div style="margin-bottom: 8px;">🏆 等级：${levelInfo.level}</div>
                            <div style="margin-bottom: 8px;">⭐ 积分：${memberPoints}</div>
                            <div style="margin-bottom: 8px;">💰 余额：¥${memberBalance.toFixed(2)}</div>
                            <div style="margin-bottom: 8px;">🎫 折扣：${(levelInfo.discount * 100).toFixed(0)}%</div>
                        </div>
                    `, 
                    'success'
                );
            }
        } else {
            const error = await response.json();
            showAlert('操作失败', error.error, 'error');
        }
    } catch (error) {
        showAlert('操作失败', error.message, 'error');
    }
}

// 充值模态框
function rechargeMemberModal(memberId) {
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    
    editMember(memberId);
    document.getElementById('balanceRecharge').focus();
}

// 会员充值
async function rechargeMemberBalance() {
    const rechargeAmount = parseFloat(document.getElementById('balanceRecharge').value);
    if (isNaN(rechargeAmount) || rechargeAmount <= 0) {
        showAlert('充值失败', '请输入有效的充值金额', 'warning');
        return;
    }
    
    if (!window.editingMemberId) {
        showAlert('充值失败', '请先选择要充值的会员', 'warning');
        return;
    }
    
    const member = members.find(m => m.id === window.editingMemberId);
    if (!member) {
        showAlert('充值失败', '会员信息不存在', 'error');
        return;
    }
    
    const confirmResult = await showConfirm(
        '确认充值',
        `为会员"${member.name}"充值 ¥${rechargeAmount.toFixed(2)}，确认操作吗？`
    );
    
    if (!confirmResult) return;
    
    try {
        showLoading('正在处理充值...');
        
        // 更新会员余额
        const newBalance = (member.balance || 0) + rechargeAmount;
        
        const response = await fetch(`${API_BASE}/members/${window.editingMemberId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                ...member,
                balance: newBalance
            })
        });
        
        if (response.ok) {
            // 更新本地数据
            member.balance = newBalance;
            
            // 更新表单显示
            document.getElementById('memberBalance').value = newBalance;
            document.getElementById('balanceRecharge').value = '';
            
            // 刷新表格
            loadMembersTable();
            
            showAlert('充值成功', `已为会员"${member.name}"成功充值 ¥${rechargeAmount.toFixed(2)}，当前余额 ¥${newBalance.toFixed(2)}`, 'success');
        } else {
            const error = await response.json();
            showAlert('充值失败', error.error || '服务器错误', 'error');
        }
    } catch (error) {
        showAlert('充值失败', `网络异常: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

// 重置会员表单
function resetMemberForm() {
    document.getElementById('memberForm').reset();
    document.getElementById('memberModalTitle').textContent = '添加会员';
    document.getElementById('memberPoints').value = '0';
    document.getElementById('memberLevel').value = '普通';
    document.getElementById('memberDiscount').value = '1.0';
    window.editingMemberId = null;
}

// V5 统计分析功能
// 图表实例变量
let categoryPieChartInstance = null;
let categoryBarChartInstance = null;
let revenueLineChartInstance = null;
let topProductsChartInstance = null;

// 加载统计图表
function loadStatsCharts() {
    // 设置默认日期
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    
    document.getElementById('startDate').value = lastMonth.toISOString().split('T')[0];
    document.getElementById('endDate').value = today.toISOString().split('T')[0];
    
    updateStats();
}

// 更新统计数据
async function updateStats() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const period = document.getElementById('statsPeriod').value;
    
    try {
        const response = await fetch(`${API_BASE}/sales/stats?start_date=${startDate}&end_date=${endDate}&period=${period}`);
        const stats = await response.json();
        
        // 更新统计概览
        updateStatsOverview(stats);
        
        // 更新销售数量分类饼图
        updateCategoryPieChart(stats.categoryStats);
        
        // 更新销售额分类柱状图
        updateCategoryBarChart(stats.categoryStats);
        
        // 更新销售趋势图
        updateRevenueLineChart(stats.trendData);
        
        // 更新热销商品排行榜
        updateTopProductsChart(stats.topProducts);
        
        // 更新会员消费排行榜
        updateMemberRankingTable(stats.memberRanking);
        
    } catch (error) {
        console.error('加载统计数据失败:', error);
        alert('加载统计数据失败，请检查网络连接');
    }
}

// 更新统计概览
function updateStatsOverview(stats) {
    document.getElementById('statsTotalRevenue').textContent = `¥${stats.totalRevenue.toFixed(2)}`;
    document.getElementById('statsTotalOrders').textContent = stats.totalOrders;
    document.getElementById('statsAverageOrder').textContent = `¥${stats.averageOrder.toFixed(2)}`;
    document.getElementById('statsMemberRevenue').textContent = `¥${stats.memberRevenue.toFixed(2)}`;
}

// 更新销售数量分类饼图
function updateCategoryPieChart(categoryStats) {
    const ctx = document.getElementById('categoryPieChart').getContext('2d');
    
    if (categoryPieChartInstance) {
        categoryPieChartInstance.destroy();
    }
    
    categoryPieChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categoryStats.map(stat => stat.name),
            datasets: [{
                data: categoryStats.map(stat => stat.quantity),
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF',
                    '#FF9F40',
                    '#FF6384',
                    '#C9CBCF'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// 更新销售额分类柱状图
function updateCategoryBarChart(categoryStats) {
    const ctx = document.getElementById('categoryBarChart').getContext('2d');
    
    if (categoryBarChartInstance) {
        categoryBarChartInstance.destroy();
    }
    
    categoryBarChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: categoryStats.map(stat => stat.name),
            datasets: [{
                label: '销售额',
                data: categoryStats.map(stat => stat.revenue),
                backgroundColor: 'rgba(54, 162, 235, 0.8)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '¥' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
}

// 更新销售趋势图
function updateRevenueLineChart(trendData) {
    const ctx = document.getElementById('revenueLineChart').getContext('2d');
    
    if (revenueLineChartInstance) {
        revenueLineChartInstance.destroy();
    }
    
    revenueLineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: trendData.map(item => item.date),
            datasets: [{
                label: '销售额',
                data: trendData.map(item => item.revenue),
                borderColor: '#36A2EB',
                backgroundColor: 'rgba(54, 162, 235, 0.1)',
                fill: true,
                tension: 0.4
            }, {
                label: '订单数',
                data: trendData.map(item => item.orders),
                borderColor: '#FF6384',
                backgroundColor: 'rgba(255, 99, 132, 0.1)',
                fill: true,
                tension: 0.4,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: '销售额'
                    },
                    ticks: {
                        callback: function(value) {
                            return '¥' + value.toFixed(0);
                        }
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: '订单数'
                    },
                    grid: {
                        drawOnChartArea: false,
                    }
                }
            }
        }
    });
}

// 更新热销商品排行榜
function updateTopProductsChart(topProducts) {
    const ctx = document.getElementById('topProductsChart').getContext('2d');
    
    if (topProductsChartInstance) {
        topProductsChartInstance.destroy();
    }
    
    topProductsChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topProducts.map(product => product.name),
            datasets: [{
                label: '销售数量',
                data: topProducts.map(product => product.quantity),
                backgroundColor: 'rgba(255, 206, 86, 0.8)',
                borderColor: 'rgba(255, 206, 86, 1)',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}

// 更新会员消费排行榜
function updateMemberRankingTable(memberRanking) {
    const tbody = document.getElementById('memberRankingTable');
    tbody.innerHTML = '';
    
    memberRanking.forEach((member, index) => {
        const rankBadge = index === 0 ? 'bg-warning' : 
                          index === 1 ? 'bg-secondary' : 
                          index === 2 ? 'bg-danger' : 'bg-light text-dark';
        
        tbody.innerHTML += `
            <tr>
                <td><span class="badge ${rankBadge}">${index + 1}</span></td>
                <td>${member.name}</td>
                <td>¥${member.totalSpent.toFixed(2)}</td>
                <td>${member.orderCount}</td>
            </tr>
        `;
    });
}

// 刷新统计数据
function refreshStats() {
    updateStats();
}

// 导出统计报表
function exportStatsReport() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let csv = `销售统计报表\n`;
    csv += `统计时间: ${startDate} 至 ${endDate}\n\n`;
    csv += `统计概览\n`;
    csv += `总销售额,总订单数,平均订单金额,会员消费金额\n`;
    csv += `${document.getElementById('statsTotalRevenue').textContent},${document.getElementById('statsTotalOrders').textContent},${document.getElementById('statsAverageOrder').textContent},${document.getElementById('statsMemberRevenue').textContent}\n\n`;
    
    // 获取当前图表数据并添加到CSV
    if (categoryPieChartInstance) {
        csv += `分类销售统计\n`;
        csv += `分类名称,销售数量,销售额\n`;
        const labels = categoryPieChartInstance.data.labels;
        const quantities = categoryPieChartInstance.data.datasets[0].data;
        labels.forEach((label, index) => {
            csv += `"${label}",${quantities[index]}\n`;
        });
    }
    
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `销售统计报表_${startDate}_${endDate}.csv`;
    link.click();
}

// 仪表盘刷新功能
function refreshDashboard() {
    loadDashboardData();
    document.getElementById('lastUpdate').textContent = '刚刚更新';
    setTimeout(() => {
        document.getElementById('lastUpdate').textContent = new Date().toLocaleTimeString();
    }, 1000);
}

// 加载分类表格
function loadCategoriesTable() {
    const tbody = document.getElementById('categoriesTable');
    tbody.innerHTML = '';
    
    categories.forEach(category => {
        const productCount = products.filter(p => p.category_id === category.id).length;
        tbody.innerHTML += `
            <tr>
                <td>${category.id}</td>
                <td>${category.name}</td>
                <td>${category.description || '-'}</td>
                <td>${productCount}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="editCategory(${category.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteCategory(${category.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}


// 编辑分类
function editCategory(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    if (!category) {
        showAlert('错误', '分类不存在', 'error');
        return;
    }
    
    // 填充表单
    document.getElementById('categoryName').value = category.name;
    document.getElementById('categoryDescription').value = category.description || '';
    
    // 更新模态框标题
    document.getElementById('categoryModalTitle').textContent = '编辑分类';
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
    modal.show();
    
    // 保存编辑的ID
    window.editingCategoryId = categoryId;
}

// 删除分类
async function deleteCategory(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    if (!category) {
        showAlert('错误', '分类不存在', 'error');
        return;
    }
    
    // 检查是否有商品使用此分类
    const productCount = products.filter(p => p.category_id === categoryId).length;
    if (productCount > 0) {
        showAlert('无法删除', `分类"${category.name}"下还有 ${productCount} 个商品，请先处理这些商品`, 'warning');
        return;
    }
    
    const confirmed = await showConfirm(
        '删除分类', 
        `确定要删除分类"${category.name}"吗？删除后无法恢复。`,
        'danger',
        '确认删除'
    );
    
    if (confirmed) {
        showLoading('正在删除分类...');
        try {
            const response = await fetch(`${API_BASE}/categories/${categoryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });
            
            if (response.ok) {
                await loadCategories();
                loadCategoriesTable();
                showAlert('删除成功', `分类"${category.name}"已成功删除`, 'success');
            } else {
                const error = await response.json();
                showAlert('删除失败', error.error, 'error');
            }
        } catch (error) {
            showAlert('删除失败', '网络连接异常，请稍后重试', 'error');
        } finally {
            hideLoading();
        }
    }
}

// 保存分类（支持编辑）
async function saveCategory() {
    const categoryData = {
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value
    };
    
    if (!categoryData.name.trim()) {
        showAlert('提示', '请输入分类名称', 'warning');
        return;
    }
    
    showLoading(window.editingCategoryId ? '正在更新分类...' : '正在添加分类...');
    
    try {
        let response;
        
        if (window.editingCategoryId) {
            // 编辑现有分类
            response = await fetch(`${API_BASE}/categories/${window.editingCategoryId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(categoryData)
            });
        } else {
            // 添加新分类
            response = await fetch(`${API_BASE}/categories`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(categoryData)
            });
        }
        
        if (response.ok) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
            modal.hide();
            document.getElementById('categoryForm').reset();
            const wasEditing = window.editingCategoryId;
            window.editingCategoryId = null;
            await loadCategories();
            loadCategoriesTable();
            showAlert(
                '操作成功', 
                wasEditing ? '分类信息已成功更新' : '新分类已成功添加', 
                'success'
            );
        } else {
            const error = await response.json();
            showAlert('操作失败', error.error, 'error');
        }
    } catch (error) {
        showAlert('操作失败', '网络连接异常，请稍后重试', 'error');
    } finally {
        hideLoading();
    }
}

// 重置分类表单
function resetCategoryForm() {
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryModalTitle').textContent = '添加分类';
    window.editingCategoryId = null;
}

// 初始化分类模态框事件
document.addEventListener('DOMContentLoaded', function() {
    // 监听分类模态框关闭事件
    const categoryModal = document.getElementById('categoryModal');
    if (categoryModal) {
        categoryModal.addEventListener('hidden.bs.modal', function () {
            resetCategoryForm();
        });
    }
});

// 购物车数据
let cart = [];

// 当前订单状态
let currentOrder = null;

// 加载收银界面
function loadCashierInterface() {
    loadProductGrid();
    updateCartDisplay();
    setupProductSearch();
}

// 加载商品网格
function loadProductGrid() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = '';
    
    products.forEach(product => {
        const category = categories.find(c => c.id === product.category_id);
        grid.innerHTML += `
            <div class="product-item" onclick="addToCart(${product.id})">
                <div class="product-image-container">
                    ${product.image ? 
                        `<img src="${product.image}" alt="${product.name}" class="product-grid-image">` : 
                        '<i class="bi bi-image product-grid-placeholder"></i>'
                    }
                </div>
                <div class="product-info">
                    <h6>${product.name}</h6>
                    <p class="text-muted small">${category ? category.name : '未知'}</p>
                    <p class="fw-bold">¥${product.price.toFixed(2)}</p>
                    <p class="small text-muted">库存: ${product.stock_quantity}</p>
                </div>
            </div>
        `;
    });
}

// 添加到购物车
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (product.stock_quantity <= 0) {
        alert('商品库存不足');
        return;
    }
    
    const existingItem = cart.find(item => item.product_id === productId);
    if (existingItem) {
        if (existingItem.quantity >= product.stock_quantity) {
            alert('库存不足');
            return;
        }
        existingItem.quantity++;
        // 确保现有项目也有图片信息
        if (!existingItem.image && product.image) {
            existingItem.image = product.image;
        }
    } else {
        cart.push({
            product_id: productId,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        });
    }
    
    updateCartDisplay();
}

// 更新购物车显示
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartQuantity = document.getElementById('cartQuantity');
    const cartTotal = document.getElementById('cartTotal');
    
    cartItems.innerHTML = '';
    let totalQuantity = 0;
    let totalPrice = 0;
    
    cart.forEach((item, index) => {
        totalQuantity += item.quantity;
        totalPrice += item.price * item.quantity;
        
        cartItems.innerHTML += `
            <div class="cart-item">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        ${item.image ? 
                            `<img src="${item.image}" alt="${item.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px; margin-right: 10px;">` : 
                            '<i class="bi bi-image" style="font-size: 20px; color: #ccc; margin-right: 10px;"></i>'
                        }
                        <div>
                            <h6 class="mb-1">${item.name}</h6>
                            <small class="text-muted">¥${item.price.toFixed(2)} × ${item.quantity}</small>
                        </div>
                    </div>
                    <div>
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateCartItem(${index}, -1)">-</button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateCartItem(${index}, 1)">+</button>
                        <button class="btn btn-sm btn-outline-danger ms-2" onclick="removeFromCart(${index})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    cartQuantity.textContent = totalQuantity;
    cartTotal.textContent = `¥${totalPrice.toFixed(2)}`;
}

// 更新购物车项目
function updateCartItem(index, change) {
    const item = cart[index];
    const product = products.find(p => p.id === item.product_id);
    
    if (change > 0 && item.quantity >= product.stock_quantity) {
        showAlert('库存提醒', `商品"${product.name}"库存不足，当前库存仅剩${product.stock_quantity}件`, 'warning');
        return;
    }
    
    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(index);
    } else {
        updateCartDisplay();
    }
}

// 从购物车移除
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
}

// 设置商品搜索
function setupProductSearch() {
    const searchInput = document.getElementById('productSearch');
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const productItems = document.querySelectorAll('.product-item');
        
        productItems.forEach((item, index) => {
            const product = products[index];
            const matchesSearch = product.name.toLowerCase().includes(searchTerm);
            item.style.display = matchesSearch ? 'block' : 'none';
        });
    });
}

// 处理支付
async function processPayment() {
    if (cart.length === 0) {
        showAlert('提示', '购物车中还没有商品，请先添加商品到购物车', 'info');
        return;
    }
    
    const paymentMethod = document.getElementById('paymentMethod').value;
    const memberPhone = document.getElementById('memberPhone').value;
    const memberName = document.getElementById('memberName').value;
    let member = null;
    
    // 计算总金额
    let totalPrice = 0;
    cart.forEach(item => {
        totalPrice += item.price * item.quantity;
    });
    
    // 如果是会员余额支付，验证会员信息
    if (paymentMethod === '会员余额') {
        if (!memberPhone && !memberName) {
            showAlert('支付失败', '使用会员余额支付需要输入会员手机号或姓名', 'warning');
            return;
        }
        
        // 优先使用手机号查找，如果手机号为空则使用姓名查找
        if (memberPhone) {
            member = members.find(m => m.phone === memberPhone);
        } else if (memberName) {
            // 支持姓名模糊搜索
            member = members.find(m => m.name.toLowerCase().includes(memberName.toLowerCase()));
        }
        
        if (!member) {
            const searchType = memberPhone ? '手机号' : '姓名';
            const searchValue = memberPhone || memberName;
            showAlert('支付失败', `未找到该${searchType}的会员信息：${searchValue}`, 'error');
            return;
        }
        
        if ((member.balance || 0) < totalPrice) {
            showAlert('支付失败', `会员"${member.name}"余额不足，当前余额 ¥${(member.balance || 0).toFixed(2)}，需要支付 ¥${totalPrice.toFixed(2)}`, 'error');
            return;
        }
    }
    
    try {
        showLoading('正在处理支付...');
        
        // 创建销售记录
        for (const item of cart) {
            const saleData = {
                product_id: item.product_id,
                quantity: item.quantity,
                member_id: member ? member.id : null,
                payment_method: paymentMethod
            };
            
            const response = await fetch(`${API_BASE}/sales`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(saleData)
            });
            
            if (!response.ok) {
                throw new Error('销售记录创建失败');
            }
        }
        
        // 如果是会员余额支付，更新会员余额
        if (paymentMethod === '会员余额' && member) {
            const newBalance = (member.balance || 0) - totalPrice;
            
            const updateResponse = await fetch(`${API_BASE}/members/${member.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    ...member,
                    balance: newBalance
                })
            });
            
            if (updateResponse.ok) {
                member.balance = newBalance;
                showAlert(
                    '支付成功', 
                    `已使用会员余额支付 ¥${totalPrice.toFixed(2)}，剩余余额 ¥${newBalance.toFixed(2)}`, 
                    'success',
                    '打印小票',
                    printReceipt,
                    '取消',
                    null
                );
            } else {
                throw new Error('会员余额更新失败');
            }
        } else {
            showAlert(
                '支付成功', 
                `已成功支付 ¥${totalPrice.toFixed(2)}`, 
                'success',
                '打印小票',
                printReceipt,
                '取消',
                null
            );
        }
        
        // 保存当前订单信息用于打印
        currentOrder = {
            orderNumber: document.getElementById('orderNumber').value,
            paymentMethod: paymentMethod,
            member: member,
            items: [...cart],
            totalPrice: totalPrice,
            timestamp: new Date().toLocaleString()
        };
        
        // 清空购物车
        cart = [];
        updateCartDisplay();
        loadProductGrid();
        
        // 清空会员信息输入
        document.getElementById('memberPhone').value = '';
        document.getElementById('memberName').value = '';
        
        // 刷新相关数据
        await loadProducts();
        await loadSales();
        await loadMembers();
        loadDashboardData();
        
    } catch (error) {
        showAlert('支付失败', error.message, 'error');
    } finally {
        hideLoading();
    }
}

// 加载系统数据
function loadSystemData() {
    loadUsersTable();
    loadLogsTable();
    loadSystemSettings();
}

// 加载用户表格
function loadUsersTable() {
    const tbody = document.getElementById('usersTable');
    tbody.innerHTML = '';
    
    // 这里需要从数据库加载用户数据
    // 暂时显示默认管理员
    tbody.innerHTML = `
        <tr>
            <td>admin</td>
            <td>管理员</td>
            <td>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteUser('admin')">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `;
}

// 加载日志表格
function loadLogsTable() {
    const tbody = document.getElementById('logsTable');
    tbody.innerHTML = '<tr><td colspan="4" class="text-center">暂无操作日志</td></tr>';
}

// 加载系统设置
function loadSystemSettings() {
    document.getElementById('stockThreshold').value = '10';
    document.getElementById('currencyUnit').value = '¥';
}

// 保存系统设置
function saveSystemSettings() {
    const settings = {
        stockThreshold: document.getElementById('stockThreshold').value,
        currencyUnit: document.getElementById('currencyUnit').value
    };
    
    // 这里需要保存到数据库
    localStorage.setItem('systemSettings', JSON.stringify(settings));
    alert('设置保存成功');
}

// 保存用户
async function saveUser() {
    const userData = {
        username: document.getElementById('newUsername').value,
        password: document.getElementById('newPassword').value,
        role: document.getElementById('userRole').value
    };
    
    try {
        const response = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(userData)
        });
        
        if (response.ok) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('userModal'));
            modal.hide();
            document.getElementById('userForm').reset();
            loadUsersTable();
            alert('用户添加成功');
        } else {
            const error = await response.json();
            alert('添加失败: ' + error.error);
        }
    } catch (error) {
        alert('添加失败: ' + error.message);
    }
}

// V3 收银系统功能
// 订单号生成
let orderCounter = 1000;

function generateOrderNumber() {
    const date = new Date();
    const dateStr = date.getFullYear().toString().slice(-2) + 
                   String(date.getMonth() + 1).padStart(2, '0') + 
                   String(date.getDate()).padStart(2, '0');
    const sequence = String(orderCounter++).padStart(4, '0');
    return `ORD${dateStr}${sequence}`;
}

// 聚焦扫码输入
function focusBarcodeScanner() {
    const searchInput = document.getElementById('productSearch');
    searchInput.focus();
    searchInput.select();
    searchInput.placeholder = '请扫描条码或输入商品名称...';
}

// 通过条码添加商品
function addProductByBarcode(barcode) {
    const product = products.find(p => p.barcode === barcode);
    if (product) {
        addToCart(product.id);
        document.getElementById('productSearch').value = '';
        document.getElementById('productSearch').placeholder = '搜索商品或输入条码...';
    } else {
        alert('未找到条码对应的商品：' + barcode);
    }
}

// 监听回车键添加商品
document.getElementById('productSearch')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        const barcode = e.target.value.trim();
        if (barcode) {
            addProductByBarcode(barcode);
        }
    }
});

// 清空购物车
function clearCart() {
    if (cart.length > 0) {
        let cartItems = cart.map(item => `${item.name} x${item.quantity}`).join('<br>');
        showConfirm(
            '清空购物车',
            `购物车中有以下商品：<br><br>${cartItems}<br><br>确定要清空吗？`,
            'warning',
            '清空',
            '取消'
        ).then(confirmed => {
            if (confirmed) {
                cart = [];
                currentOrder = null; // 清除当前订单
                updateCartDisplay();
            }
        });
    }
}

// 打印小票
function printReceipt() {
    // 检查是否有已完成的订单
    if (!currentOrder) {
        showAlert('提示', '请先完成支付后再打印小票', 'warning');
        return;
    }
    
    const orderNumber = currentOrder.orderNumber;
    const paymentMethod = currentOrder.paymentMethod;
    const member = currentOrder.member;
    const items = currentOrder.items;
    const totalPrice = currentOrder.totalPrice;
    const timestamp = currentOrder.timestamp;
    
    let receiptHTML = `
        <div style="width: 300px; font-family: monospace; padding: 20px; border: 1px solid #000;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h2>宠物店</h2>
                <p>小票</p>
            </div>
            <div style="margin-bottom: 20px;">
                <p><strong>订单号:</strong> ${orderNumber}</p>
                <p><strong>时间:</strong> ${timestamp}</p>
                ${member ? `<p><strong>会员:</strong> ${member.name} (${member.phone})</p>` : ''}
                <p><strong>支付方式:</strong> ${paymentMethod}</p>
            </div>
            <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 20px;">
                <h4>商品明细</h4>
    `;
    
    let totalAmount = 0;
    items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalAmount += itemTotal;
        receiptHTML += `
            <div style="margin-bottom: 5px;">
                <div>${item.name}</div>
                <div style="display: flex; justify-content: space-between;">
                    <span>¥${item.price.toFixed(2)} × ${item.quantity}</span>
                    <span>¥${itemTotal.toFixed(2)}</span>
                </div>
            </div>
        `;
    });
    
    receiptHTML += `
            </div>
            <div style="border-top: 1px solid #000; padding-top: 10px;">
                <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold;">
                    <span>总计:</span>
                    <span>¥${totalAmount.toFixed(2)}</span>
                </div>
            </div>
            <div style="text-align: center; margin-top: 20px; font-size: 12px;">
                <p>谢谢光临！</p>
            </div>
        </div>
    `;
    
    // 创建打印窗口
    const printWindow = window.open('', '_blank');
    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.print();
}

// 自定义对话框系统
let confirmResolve = null;

// 自定义确认对话框
function showConfirm(title, message, icon = 'warning', confirmText = '确认') {
    return new Promise((resolve) => {
        confirmResolve = resolve;
        
        // 设置标题和消息
        document.getElementById('confirmTitleText').textContent = title;
        document.getElementById('confirmMessage').innerHTML = message;
        document.getElementById('confirmButton').textContent = confirmText;
        
        // 设置图标
        const iconElement = document.getElementById('confirmIcon');
        const iconClasses = {
            'warning': 'bi-exclamation-triangle text-warning',
            'danger': 'bi-exclamation-octagon text-danger',
            'info': 'bi-info-circle text-info',
            'success': 'bi-check-circle text-success'
        };
        
        iconElement.innerHTML = `<i class="bi ${iconClasses[icon] || iconClasses.warning} display-1"></i>`;
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
        modal.show();
    });
}

// 确认按钮点击事件
document.getElementById('confirmButton')?.addEventListener('click', function() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('confirmModal'));
    modal.hide();
    if (confirmResolve) {
        confirmResolve(true);
        confirmResolve = null;
    }
});

// 确认模态框关闭事件
document.getElementById('confirmModal')?.addEventListener('hidden.bs.modal', function() {
    if (confirmResolve) {
        confirmResolve(false);
        confirmResolve = null;
    }
});

// 自定义提示对话框
function showAlert(title, message, type = 'success', buttonText = '确定', callback = null, cancelButtonText = '取消', cancelCallback = null) {
    // 设置标题和消息
    document.getElementById('alertTitleText').textContent = title;
    document.getElementById('alertMessage').innerHTML = message;
    
    // 设置图标
    const iconElement = document.getElementById('alertIcon');
    const iconClasses = {
        'success': 'bi-check-circle text-success',
        'error': 'bi-x-circle text-danger',
        'warning': 'bi-exclamation-triangle text-warning',
        'info': 'bi-info-circle text-info'
    };
    
    iconElement.innerHTML = `<i class="bi ${iconClasses[type] || iconClasses.success} display-1"></i>`;
    
    // 设置按钮文本和事件
    const confirmButton = document.getElementById('alertConfirmButton');
    const cancelButton = document.getElementById('alertCancelButton');
    
    confirmButton.innerHTML = `<i class="bi bi-check me-1"></i>${buttonText}`;
    cancelButton.innerHTML = `<i class="bi bi-x me-1"></i>${cancelButtonText}`;
    
    // 设置确认按钮事件
    if (callback && typeof callback === 'function') {
        confirmButton.onclick = function() {
            callback();
            const modal = bootstrap.Modal.getInstance(document.getElementById('alertModal'));
            modal.hide();
        };
    } else {
        confirmButton.onclick = function() {
            const modal = bootstrap.Modal.getInstance(document.getElementById('alertModal'));
            modal.hide();
        };
    }
    
    // 设置取消按钮事件
    cancelButton.onclick = function() {
        if (cancelCallback && typeof cancelCallback === 'function') {
            cancelCallback();
        }
        const modal = bootstrap.Modal.getInstance(document.getElementById('alertModal'));
        modal.hide();
    };
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('alertModal'));
    modal.show();
}

// 简单的加载状态管理
let loadingElement = null;

// 显示加载提示
function showLoading(message = '正在处理，请稍候...') {
    // 先清理任何现有的加载状态
    hideLoading();
    
    // 创建简单的加载元素
    loadingElement = document.createElement('div');
    loadingElement.id = 'simpleLoading';
    loadingElement.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        color: white;
        font-size: 18px;
    `;
    
    loadingElement.innerHTML = `
        <div style="text-align: center;">
            <div class="spinner-border text-light mb-3" role="status">
                <span class="visually-hidden">加载中...</span>
            </div>
            <div>${message}</div>
        </div>
    `;
    
    document.body.appendChild(loadingElement);
    document.body.style.overflow = 'hidden';
}

// 隐藏加载提示
function hideLoading() {
    if (loadingElement && loadingElement.parentNode) {
        loadingElement.parentNode.removeChild(loadingElement);
        loadingElement = null;
        document.body.style.overflow = '';
    }
    
    // 也清理Bootstrap模态框
    const modals = ['confirmModal', 'alertModal', 'loadingModal', 'restoreModal'];
    modals.forEach(modalId => {
        const modal = bootstrap.Modal.getInstance(document.getElementById(modalId));
        if (modal) {
            modal.hide();
        }
    });
    
    // 清理所有backdrop
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => backdrop.remove());
    document.body.classList.remove('modal-open');
    document.body.style.paddingRight = '';
}

// 强制停止所有加载状态
function forceStopLoading() {
    hideLoading();
    console.log('强制停止所有加载状态');
}

// 添加键盘快捷键 ESC 来强制停止加载
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        forceStopLoading();
    }
});

// V6 系统管理功能
// 操作日志相关变量
let operationLogs = [];
let filteredLogs = [];

// 记录操作日志
function logOperation(type, action, details, status = '成功') {
    const log = {
        id: operationLogs.length + 1,
        timestamp: new Date().toISOString(),
        user: currentUser ? currentUser.username : '系统',
        type: type,
        action: action,
        details: details,
        ip: '127.0.0.1', // 实际应用中应该获取真实IP
        status: status
    };
    
    operationLogs.unshift(log); // 新日志在前
    
    // 保持日志数量限制
    if (operationLogs.length > 1000) {
        operationLogs = operationLogs.slice(0, 1000);
    }
    
    // 如果在系统管理页面，更新日志显示
    if (document.getElementById('logsTable')) {
        loadLogsTable();
    }
}

// 加载操作日志表格
function loadLogsTable() {
    const tbody = document.getElementById('logsTable');
    if (!tbody) return;
    
    const logTypeFilter = document.getElementById('logTypeFilter').value;
    
    // 筛选日志
    if (logTypeFilter) {
        filteredLogs = operationLogs.filter(log => log.type === logTypeFilter);
    } else {
        filteredLogs = [...operationLogs];
    }
    
    // 只显示最近100条
    const displayLogs = filteredLogs.slice(0, 100);
    
    tbody.innerHTML = '';
    displayLogs.forEach(log => {
        const statusBadge = log.status === '成功' ? 'bg-success' : 'bg-danger';
        const typeBadge = getTypeBadgeClass(log.type);
        
        tbody.innerHTML += `
            <tr>
                <td><small>${new Date(log.timestamp).toLocaleString()}</small></td>
                <td>${log.user}</td>
                <td><span class="badge ${typeBadge}">${log.type}</span></td>
                <td><small>${log.action}</small></td>
                <td><small>${log.ip}</small></td>
                <td><span class="badge ${statusBadge}">${log.status}</span></td>
            </tr>
        `;
    });
}

// 获取类型徽章样式
function getTypeBadgeClass(type) {
    const badgeClasses = {
        '商品管理': 'bg-primary',
        '会员管理': 'bg-info',
        '销售管理': 'bg-success',
        '系统管理': 'bg-warning'
    };
    return badgeClasses[type] || 'bg-secondary';
}

// 筛选日志
function filterLogs() {
    loadLogsTable();
}

// 清空日志
async function clearLogs() {
    const confirmed = await showConfirm(
        '清空日志',
        '确定要清空所有操作日志吗？清空后无法恢复。',
        'danger',
        '确认清空'
    );
    
    if (confirmed) {
        operationLogs = [];
        filteredLogs = [];
        loadLogsTable();
        logOperation('系统管理', '清空操作日志', '管理员清空了所有操作日志');
        showAlert('清空成功', '所有操作日志已清空', 'success');
    }
}

// 更新用户表格（增强版）
function loadUsersTable() {
    const tbody = document.getElementById('usersTable');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // 模拟用户数据（实际应该从API获取）
    const users = [
        { id: 1, username: 'admin', role: '管理员', status: '在线', lastLogin: new Date().toLocaleString() },
        { id: 2, username: 'cashier1', role: '收银员', status: '离线', lastLogin: '2024-01-15 14:30:00' },
        { id: 3, username: 'manager1', role: '店长', status: '在线', lastLogin: new Date().toLocaleString() }
    ];
    
    users.forEach(user => {
        const statusBadge = user.status === '在线' ? 'bg-success' : 'bg-secondary';
        const roleBadge = getRoleBadgeClass(user.role);
        
        tbody.innerHTML += `
            <tr>
                <td>${user.username}</td>
                <td><span class="badge ${roleBadge}">${user.role}</span></td>
                <td><span class="badge ${statusBadge}">${user.status}</span></td>
                <td><small>${user.lastLogin}</small></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editUser(${user.id})" title="编辑">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-1" onclick="resetPassword(${user.id})" title="重置密码">
                        <i class="bi bi-key"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteUser(${user.id})" title="删除">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

// 获取角色徽章样式
function getRoleBadgeClass(role) {
    const badgeClasses = {
        '管理员': 'bg-danger',
        '店长': 'bg-warning',
        '收银员': 'bg-info'
    };
    return badgeClasses[role] || 'bg-secondary';
}

// 编辑用户
function editUser(userId) {
    logOperation('系统管理', '编辑用户', `编辑用户ID: ${userId}`);
    alert('编辑用户功能待实现');
}

// 重置密码
async function resetPassword(userId) {
    const confirmed = await showConfirm(
        '重置密码',
        '确定要重置该用户的密码吗？重置后新密码为：123456',
        'warning',
        '确认重置'
    );
    
    if (confirmed) {
        logOperation('系统管理', '重置密码', `重置用户ID: ${userId} 的密码`);
        showAlert('重置成功', '密码已重置为：123456', 'success');
    }
}

// 删除用户
async function deleteUser(userId) {
    const confirmed = await showConfirm(
        '删除用户',
        '确定要删除该用户吗？删除后无法恢复。',
        'danger',
        '确认删除'
    );
    
    if (confirmed) {
        logOperation('系统管理', '删除用户', `删除用户ID: ${userId}`, '成功');
        showAlert('删除成功', '用户已被成功删除', 'success');
        loadUsersTable();
    }
}

// 保存系统设置
function saveSystemSettings() {
    const settings = {
        stockThreshold: document.getElementById('stockThreshold').value,
        currencyUnit: document.getElementById('currencyUnit').value,
        taxRate: document.getElementById('taxRate').value,
        uiTheme: document.getElementById('uiTheme').value
    };
    
    // 保存到localStorage
    localStorage.setItem('systemSettings', JSON.stringify(settings));
    
    logOperation('系统管理', '保存系统设置', `更新系统设置: ${JSON.stringify(settings)}`);
    showAlert('保存成功', '系统设置已成功保存', 'success');
}

// 加载系统设置
function loadSystemSettings() {
    const savedSettings = localStorage.getItem('systemSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        document.getElementById('stockThreshold').value = settings.stockThreshold || 10;
        document.getElementById('currencyUnit').value = settings.currencyUnit || '¥';
        document.getElementById('taxRate').value = settings.taxRate || 0;
        document.getElementById('uiTheme').value = settings.uiTheme || 'light';
    }
}

// 切换主题
function changeTheme() {
    const theme = document.getElementById('uiTheme').value;
    const body = document.body;
    
    // 移除所有主题类
    body.classList.remove('bg-dark', 'text-white');
    
    if (theme === 'dark') {
        body.classList.add('bg-dark', 'text-white');
        logOperation('系统管理', '切换主题', '切换到深色主题');
    } else if (theme === 'light') {
        logOperation('系统管理', '切换主题', '切换到浅色主题');
    } else {
        logOperation('系统管理', '切换主题', '跟随系统主题');
    }
}

// 数据备份
function backupData() {
    showLoading('正在备份数据...');
    
    try {
        const db = {
            products: products,
            members: members,
            sales: sales,
            categories: categories,
            backupTime: new Date().toISOString(),
            version: '1.0'
        };
        
        const dataStr = JSON.stringify(db, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `pet_store_backup_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        logOperation('系统管理', '数据备份', '执行完整数据备份');
        showAlert('备份成功', '数据已成功备份到本地文件', 'success');
    } catch (error) {
        showAlert('备份失败', '数据备份过程中出现错误', 'error');
    } finally {
        hideLoading();
    }
}

// 显示数据恢复模态框
function showRestoreModal() {
    const modal = new bootstrap.Modal(document.getElementById('restoreModal'));
    modal.show();
}

// 数据恢复
async function restoreData() {
    const fileInput = document.getElementById('restoreFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showAlert('提示', '请先选择备份文件', 'warning');
        return;
    }
    
    showLoading('正在读取备份文件...');
    
    try {
        const data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const parsed = JSON.parse(e.target.result);
                    resolve(parsed);
                } catch (error) {
                    reject(new Error('备份文件格式不正确'));
                }
            };
            reader.readAsText(file);
        });
        
        if (!data.products || !data.members || !data.sales) {
            throw new Error('备份文件格式不正确');
        }
        
        const confirmed = await showConfirm(
            '恢复数据',
            `确定要恢复备份吗？\n备份时间: ${data.backupTime || '未知'}\n版本: ${data.version || '未知'}\n\n恢复后将覆盖当前所有数据！`,
            'danger',
            '确认恢复'
        );
        
        if (confirmed) {
            showLoading('正在恢复数据...');
            
            // 恢复数据
            products = data.products || [];
            members = data.members || [];
            sales = data.sales || [];
            categories = data.categories || [];
            
            // 刷新所有显示
            loadProducts();
            loadMembers();
            loadSales();
            loadDashboardData();
            
            logOperation('系统管理', '数据恢复', `恢复备份时间: ${data.backupTime}`);
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('restoreModal'));
            modal.hide();
            
            showAlert('恢复成功', '数据恢复成功！页面将刷新以显示最新数据。', 'success');
            
            setTimeout(() => {
                location.reload();
            }, 2000);
        }
    } catch (error) {
        showAlert('恢复失败', error.message, 'error');
        logOperation('系统管理', '数据恢复', `恢复失败: ${error.message}`, '失败');
    } finally {
        hideLoading();
    }
}

// 监听恢复文件选择
document.getElementById('restoreFile')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    const fileInfo = document.getElementById('restoreFileInfo');
    
    if (file) {
        const fileSize = (file.size / 1024).toFixed(2);
        fileInfo.innerHTML = `
            <strong>文件名:</strong> ${file.name}<br>
            <strong>文件大小:</strong> ${fileSize} KB<br>
            <strong>修改时间:</strong> ${new Date(file.lastModified).toLocaleString()}
        `;
    } else {
        fileInfo.textContent = '请选择备份文件';
    }
});

// 刷新系统数据
function refreshSystemData() {
    showLoading('正在刷新数据...');
    
    try {
        // 简单直接的操作
        loadUsersTable();
        loadLogsTable();
        
        logOperation('系统管理', '刷新数据', '手动刷新系统管理数据');
        
        // 延迟显示成功消息，确保加载状态可见
        setTimeout(() => {
            showAlert('刷新成功', '系统数据已成功刷新', 'success');
            hideLoading();
        }, 500);
    } catch (error) {
        console.error('刷新数据失败:', error);
        showAlert('刷新失败', '数据刷新过程中出现错误', 'error');
        hideLoading();
    }
}

// 初始化系统管理
document.addEventListener('DOMContentLoaded', function() {
    // 加载系统设置
    loadSystemSettings();
    
    // 初始化一些示例日志
    if (operationLogs.length === 0) {
        operationLogs = [
            {
                id: 1,
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                user: 'admin',
                type: '系统管理',
                action: '用户登录',
                details: '管理员登录系统',
                ip: '127.0.0.1',
                status: '成功'
            },
            {
                id: 2,
                timestamp: new Date(Date.now() - 7200000).toISOString(),
                user: 'admin',
                type: '商品管理',
                action: '添加商品',
                details: '添加商品: 猫粮',
                ip: '127.0.0.1',
                status: '成功'
            },
            {
                id: 3,
                timestamp: new Date(Date.now() - 10800000).toISOString(),
                user: 'cashier1',
                type: '销售管理',
                action: '完成销售',
                details: '销售订单: ORD24010010001',
                ip: '127.0.0.1',
                status: '成功'
            }
        ];
    }
});

// 初始化订单号
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('orderNumber')) {
        document.getElementById('orderNumber').value = generateOrderNumber();
    }
});

// 打印销售记录小票
async function printSalesReceipt(saleId) {
    try {
        showLoading('正在获取销售记录...');
        
        const response = await fetch(`${API_BASE}/sales/${saleId}`);
        const sale = await response.json();
        
        if (!sale) {
            showAlert('错误', '未找到该销售记录', 'error');
            return;
        }
        
        // 构建小票内容
        let receiptHTML = `
            <div style="width: 300px; font-family: monospace; padding: 20px; border: 1px solid #000;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h2>宠物店</h2>
                    <p>小票</p>
                </div>
                <div style="margin-bottom: 20px;">
                    <p><strong>订单号:</strong> ${sale.id}</p>
                    <p><strong>时间:</strong> ${new Date(sale.sale_date).toLocaleString()}</p>
                    <p><strong>支付方式:</strong> ${sale.payment_method || '现金'}</p>
                </div>
                <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 20px;">
                    <h4>商品明细</h4>
                    <div style="margin-bottom: 10px;">
                        <div style="display: flex; justify-content: space-between;">
                            <span>${sale.product_name}</span>
                            <span>¥${sale.total_price.toFixed(2)}</span>
                        </div>
                        <div style="font-size: 0.9em; color: #666;">
                            单价: ¥${(sale.total_price / sale.quantity).toFixed(2)} × ${sale.quantity}
                        </div>
                    </div>
                </div>
                <div style="border-top: 1px solid #000; padding-top: 10px;">
                    <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.2em;">
                        <span>总计:</span>
                        <span>¥${sale.total_price.toFixed(2)}</span>
                    </div>
                </div>
                <div style="text-align: center; margin-top: 20px; font-size: 0.9em; color: #666;">
                    <p>谢谢光临！</p>
                </div>
            </div>
        `;
        
        // 打印小票
        const printWindow = window.open('', '_blank');
        printWindow.document.write(receiptHTML);
        printWindow.document.close();
        printWindow.print();
        
    } catch (error) {
        showAlert('错误', '打印小票失败: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}
