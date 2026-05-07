// 数据存储
let trips = JSON.parse(localStorage.getItem('trips')) || [];
let currentTripId = null;

// 类别图标映射
const categoryIcons = {
    '交通': 'fa-car',
    '住宿': 'fa-bed',
    '餐饮': 'fa-utensils',
    '门票': 'fa-ticket-alt',
    '购物': 'fa-shopping-bag',
    '娱乐': 'fa-gamepad',
    '其他': 'fa-box'
};

const categoryClasses = {
    '交通': 'transport',
    '住宿': 'accommodation',
    '餐饮': 'food',
    '门票': 'ticket',
    '购物': 'shopping',
    '娱乐': 'entertainment',
    '其他': 'other'
};

// 初始化
function init() {
    renderTrips();
    updateStats();
    renderOverviewChart();
}

// 渲染旅游列表
function renderTrips() {
    const container = document.getElementById('trips-list');
    
    if (trips.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-suitcase-rolling"></i>
                <p>还没有旅游记录，点击上方按钮添加吧！</p>
            </div>
        `;
        return;
    }

    container.innerHTML = trips.map(trip => {
        const totalAmount = trip.expenses ? trip.expenses.reduce((sum, e) => sum + e.amount, 0) : 0;
        const coverImage = trip.cover || '';
        
        return `
            <div class="trip-card" onclick="showTripDetail('${trip.id}')">
                ${coverImage ? `<img src="${coverImage}" class="trip-card-cover" alt="${trip.destination}">` : 
                  `<div class="trip-card-cover" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);"></div>`}
                <div class="trip-card-body">
                    <div class="trip-card-header">
                        <div class="trip-card-title">${trip.destination}</div>
                        <div class="trip-card-date">
                            <i class="fas fa-calendar"></i>
                            ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}
                        </div>
                    </div>
                    <div class="trip-card-footer">
                        <div class="trip-card-people">
                            <i class="fas fa-users"></i>
                            ${trip.people} 人
                        </div>
                        <div class="trip-card-total">¥${totalAmount.toFixed(2)}</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 更新统计
function updateStats() {
    const totalTrips = trips.length;
    const totalSpent = trips.reduce((sum, trip) => {
        return sum + (trip.expenses ? trip.expenses.reduce((s, e) => s + e.amount, 0) : 0);
    }, 0);
    const totalPeople = trips.reduce((sum, trip) => sum + parseInt(trip.people), 0);

    document.getElementById('total-trips').textContent = totalTrips;
    document.getElementById('total-spent').textContent = `¥${totalSpent.toFixed(0)}`;
    document.getElementById('total-people').textContent = totalPeople;
}

// 渲染概览图表
function renderOverviewChart() {
    const ctx = document.getElementById('overview-chart').getContext('2d');
    
    // 计算各类别花费
    const categoryTotals = {};
    trips.forEach(trip => {
        if (trip.expenses) {
            trip.expenses.forEach(expense => {
                categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
            });
        }
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    const colors = ['#3498db', '#9b59b6', '#e74c3c', '#2ecc71', '#f1c40f', '#e67e22', '#95a5a6'];

    if (labels.length === 0) {
        // 显示空状态
        ctx.font = '14px Arial';
        ctx.fillStyle = '#95a5a6';
        ctx.textAlign = 'center';
        ctx.fillText('暂无数据', ctx.canvas.width / 2, ctx.canvas.height / 2);
        return;
    }

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        font: { size: 12 }
                    }
                }
            }
        }
    });
}

// 显示旅游详情
function showTripDetail(tripId) {
    currentTripId = tripId;
    const trip = trips.find(t => t.id === tripId);
    
    if (!trip) return;

    document.getElementById('trip-title').textContent = trip.destination;
    document.getElementById('detail-destination').textContent = trip.destination;
    document.getElementById('detail-date').textContent = `${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;
    document.getElementById('detail-people').textContent = trip.people;
    
    const totalAmount = trip.expenses ? trip.expenses.reduce((sum, e) => sum + e.amount, 0) : 0;
    document.getElementById('detail-total').textContent = `¥${totalAmount.toFixed(2)}`;

    renderExpenses(trip);
    renderPhotos(trip);
    renderDetailCharts(trip);

    document.getElementById('home-page').classList.remove('active');
    document.getElementById('detail-page').classList.add('active');
    window.scrollTo(0, 0);
}

// 渲染花销列表
function renderExpenses(trip) {
    const container = document.getElementById('expenses-list');
    
    if (!trip.expenses || trip.expenses.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <p>还没有花销记录</p>
            </div>
        `;
        return;
    }

    // 按日期排序
    const sortedExpenses = [...trip.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    container.innerHTML = sortedExpenses.map(expense => `
        <div class="expense-item">
            <div class="expense-icon ${categoryClasses[expense.category] || 'other'}">
                <i class="fas ${categoryIcons[expense.category] || 'fa-box'}"></i>
            </div>
            <div class="expense-details">
                <div class="expense-category">${expense.category}</div>
                <div class="expense-note">${expense.note || '无备注'}</div>
                <div class="expense-date">${formatDate(expense.date)}</div>
            </div>
            <div class="expense-amount">¥${expense.amount.toFixed(2)}</div>
        </div>
    `).join('');
}

// 渲染照片
function renderPhotos(trip) {
    const container = document.getElementById('photos-grid');
    
    if (!trip.photos || trip.photos.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <i class="fas fa-images"></i>
                <p>还没有照片</p>
            </div>
        `;
        return;
    }

    container.innerHTML = trip.photos.map(photo => `
        <div class="photo-item" onclick="viewImage('${photo}')">
            <img src="${photo}" alt="旅游照片">
        </div>
    `).join('');
}

// 渲染详情图表
function renderDetailCharts(trip) {
    // 分类统计图
    const categoryCtx = document.getElementById('category-chart').getContext('2d');
    const categoryTotals = {};
    
    if (trip.expenses) {
        trip.expenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });
    }

    const categoryLabels = Object.keys(categoryTotals);
    const categoryData = Object.values(categoryTotals);
    const colors = ['#3498db', '#9b59b6', '#e74c3c', '#2ecc71', '#f1c40f', '#e67e22', '#95a5a6'];

    // 销毁旧图表
    if (window.categoryChart) {
        window.categoryChart.destroy();
    }

    if (categoryLabels.length > 0) {
        window.categoryChart = new Chart(categoryCtx, {
            type: 'bar',
            data: {
                labels: categoryLabels,
                datasets: [{
                    label: '金额',
                    data: categoryData,
                    backgroundColor: colors,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '¥' + value;
                            }
                        }
                    }
                }
            }
        });
    }

    // 每日花费趋势图
    const dailyCtx = document.getElementById('daily-chart').getContext('2d');
    const dailyTotals = {};
    
    if (trip.expenses) {
        trip.expenses.forEach(expense => {
            dailyTotals[expense.date] = (dailyTotals[expense.date] || 0) + expense.amount;
        });
    }

    const sortedDates = Object.keys(dailyTotals).sort();
    const dailyData = sortedDates.map(date => dailyTotals[date]);

    // 销毁旧图表
    if (window.dailyChart) {
        window.dailyChart.destroy();
    }

    if (sortedDates.length > 0) {
        window.dailyChart = new Chart(dailyCtx, {
            type: 'line',
            data: {
                labels: sortedDates.map(date => formatDate(date)),
                datasets: [{
                    label: '每日花费',
                    data: dailyData,
                    borderColor: '#4a90e2',
                    backgroundColor: 'rgba(74, 144, 226, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#4a90e2'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '¥' + value;
                            }
                        }
                    }
                }
            }
        });
    }
}

// 显示主页
function showHomePage() {
    document.getElementById('detail-page').classList.remove('active');
    document.getElementById('home-page').classList.add('active');
    currentTripId = null;
    window.scrollTo(0, 0);
}

// 显示添加旅游模态框
function showAddTripModal() {
    document.getElementById('add-trip-modal').classList.add('active');
    document.getElementById('add-trip-form').reset();
    document.getElementById('cover-preview').style.display = 'none';
    document.querySelector('#add-trip-modal .upload-placeholder').style.display = 'flex';
}

// 显示添加花销模态框
function showAddExpenseModal() {
    document.getElementById('add-expense-modal').classList.add('active');
    document.getElementById('add-expense-form').reset();
    document.getElementById('expense-preview').style.display = 'none';
    document.querySelector('#add-expense-modal .upload-placeholder').style.display = 'flex';
    
    // 设置默认日期为今天
    document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];
}

// 关闭模态框
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// 预览图片
function previewImage(input, previewId) {
    const preview = document.getElementById(previewId);
    const placeholder = input.parentElement.querySelector('.upload-placeholder');
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
            placeholder.style.display = 'none';
        };
        
        reader.readAsDataURL(input.files[0]);
    }
}

// 保存旅游
function saveTrip(event) {
    event.preventDefault();
    
    const destination = document.getElementById('trip-destination').value;
    const startDate = document.getElementById('trip-start-date').value;
    const endDate = document.getElementById('trip-end-date').value;
    const people = parseInt(document.getElementById('trip-people').value);
    const coverInput = document.getElementById('trip-cover');
    
    if (!destination || !startDate || !endDate || !people) {
        alert('请填写所有必填字段！');
        return;
    }
    
    const trip = {
        id: Date.now().toString(),
        destination,
        startDate,
        endDate,
        people,
        expenses: [],
        photos: []
    };
    
    if (coverInput.files && coverInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            trip.cover = e.target.result;
            trips.push(trip);
            saveTrips();
            closeModal('add-trip-modal');
            renderTrips();
            updateStats();
            renderOverviewChart();
            alert('旅游记录保存成功！');
        };
        reader.onerror = function() {
            alert('图片读取失败，请重试！');
        };
        reader.readAsDataURL(coverInput.files[0]);
    } else {
        trips.push(trip);
        saveTrips();
        closeModal('add-trip-modal');
        renderTrips();
        updateStats();
        renderOverviewChart();
        alert('旅游记录保存成功！');
    }
}

// 保存花销
function saveExpense(event) {
    event.preventDefault();
    
    const category = document.getElementById('expense-category').value;
    const note = document.getElementById('expense-note').value;
    const amount = parseFloat(document.getElementById('expense-amount').value);
    const date = document.getElementById('expense-date').value;
    const imageInput = document.getElementById('expense-image');
    
    if (!category || !amount || !date) {
        alert('请填写类别、金额和日期！');
        return;
    }
    
    const expense = {
        id: Date.now().toString(),
        category,
        note,
        amount,
        date
    };
    
    const trip = trips.find(t => t.id === currentTripId);
    if (!trip) {
        alert('找不到旅游记录！');
        return;
    }
    
    if (!trip.expenses) {
        trip.expenses = [];
    }
    
    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            expense.image = e.target.result;
            if (!trip.photos) {
                trip.photos = [];
            }
            trip.photos.push(e.target.result);
            
            trip.expenses.push(expense);
            saveTrips();
            closeModal('add-expense-modal');
            showTripDetail(currentTripId);
            alert('花销记录保存成功！');
        };
        reader.onerror = function() {
            alert('图片读取失败，请重试！');
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        trip.expenses.push(expense);
        saveTrips();
        closeModal('add-expense-modal');
        showTripDetail(currentTripId);
        alert('花销记录保存成功！');
    }
}

// 保存到本地存储
function saveTrips() {
    localStorage.setItem('trips', JSON.stringify(trips));
}

// 查看图片
function viewImage(src) {
    const viewer = document.getElementById('image-viewer');
    const img = document.getElementById('viewer-image');
    img.src = src;
    viewer.classList.add('active');
}

// 关闭图片查看器
function closeImageViewer() {
    document.getElementById('image-viewer').classList.remove('active');
}

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
}

// 点击模态框外部关闭
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', init);
