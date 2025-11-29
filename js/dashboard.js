/**
 * Загружает заказы из localStorage
 * Если заказов нет, возвращает демонстрационные данные
 */
function loadOrders() {
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
        return JSON.parse(savedOrders);
    }
    
    // Демонстрационные данные (если нет сохраненных заказов)
    return [
        { id: 1, product: 'Подарочный бокс "Для неё"', date: '2024-01-15', price: 10000, status: 'completed' },
        { id: 2, product: 'Подарочный бокс "Свадебный"', date: '2024-01-20', price: 15000, status: 'completed' },
        { id: 3, product: 'Подарочный бокс "Праздничный"', date: '2024-02-05', price: 12000, status: 'processing' },
        { id: 4, product: 'Подарочный бокс "Романтический"', date: '2024-02-10', price: 11000, status: 'pending' },
        { id: 5, product: 'Подарочный бокс "День рождения"', date: '2024-02-18', price: 13000, status: 'completed' },
        { id: 6, product: 'Подарочный бокс "Новогодний"', date: '2024-03-01', price: 14000, status: 'completed' }
    ];
}

// Загружаем заказы
let ordersData = loadOrders();

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    initCharts();
    initTable();
    initMap();
    
    // Обновляем данные каждые 2 секунды (на случай, если заказ был оформлен в другой вкладке)
    setInterval(function() {
        const newOrders = loadOrders();
        if (newOrders.length !== ordersData.length) {
            ordersData = newOrders;
            updateStats();
            renderTable(ordersData);
        }
    }, 2000);
});

// Инициализация графиков
function initCharts() {
    // График заказов по месяцам
    const ordersCtx = document.getElementById('ordersChart').getContext('2d');
    new Chart(ordersCtx, {
        type: 'line',
        data: {
            labels: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь'],
            datasets: [{
                label: 'Количество заказов',
                data: [2, 3, 3, 0, 0, 0],
                borderColor: '#6B8E7A',
                backgroundColor: 'rgba(107, 142, 122, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });

    // График популярных категорий
    const categoriesCtx = document.getElementById('categoriesChart').getContext('2d');
    new Chart(categoriesCtx, {
        type: 'doughnut',
        data: {
            labels: ['Для неё', 'Свадебный', 'Праздничный', 'Романтический', 'День рождения', 'Новогодний'],
            datasets: [{
                data: [2, 2, 1, 1, 1, 1],
                backgroundColor: [
                    '#BAA598',
                    '#6B8E7A',
                    '#A8C5B8',
                    '#D2E2DC',
                    '#E8D5C4',
                    '#F5E6D3'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                }
            }
        }
    });
}

// Инициализация таблицы
function initTable() {
    // Обновляем данные заказов при инициализации
    ordersData = loadOrders();
    updateStats();
    renderTable(ordersData);

    // Поиск
    document.getElementById('searchInput').addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = ordersData.filter(order => 
            order.product.toLowerCase().includes(searchTerm) ||
            order.id.toString().includes(searchTerm)
        );
        renderTable(filtered);
    });

    // Сортировка
    document.getElementById('sortSelect').addEventListener('change', function(e) {
        const sortValue = e.target.value;
        let sorted = [...ordersData];
        
        if (sortValue === 'date-desc') {
            sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
        } else if (sortValue === 'date-asc') {
            sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
        } else if (sortValue === 'price-desc') {
            sorted.sort((a, b) => b.price - a.price);
        } else if (sortValue === 'price-asc') {
            sorted.sort((a, b) => a.price - b.price);
        }
        
        renderTable(sorted);
    });
    
    // Обновляем таблицу при изменении localStorage (если открыто несколько вкладок)
    window.addEventListener('storage', function(e) {
        if (e.key === 'orders') {
            ordersData = loadOrders();
            updateStats();
            renderTable(ordersData);
        }
    });
}

/**
 * Обновляет статистику на основе текущих заказов
 */
function updateStats() {
    const totalOrders = ordersData.length;
    const totalSpent = ordersData.reduce((sum, order) => sum + order.price, 0);
    
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalSpent').textContent = totalSpent.toLocaleString('ru-RU') + '₽';
}

// Рендеринг таблицы
function renderTable(data) {
    const tableBody = document.getElementById('ordersTableBody');
    tableBody.innerHTML = '';
    
    data.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${order.id}</td>
            <td>${order.product}</td>
            <td>${formatDate(order.date)}</td>
            <td>${order.price.toLocaleString()}₽</td>
            <td><span class="status ${order.status}">${getStatusText(order.status)}</span></td>
        `;
        tableBody.appendChild(row);
    });
}

// Форматирование даты
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// Получение текста статуса
function getStatusText(status) {
    const statusMap = {
        'completed': 'Завершен',
        'pending': 'Ожидает',
        'processing': 'В обработке'
    };
    return statusMap[status] || status;
}

// Инициализация карты
function initMap() {
    // Создание карты
    const map = L.map('map').setView([55.7558, 37.6173], 10);

    // Добавление слоя карты
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Точки доставки
    const deliveryPoints = [
        { name: 'Пункт выдачи 1', lat: 55.7558, lng: 37.6173, address: 'Москва, ул. Тверская, 1' },
        { name: 'Пункт выдачи 2', lat: 55.7512, lng: 37.6184, address: 'Москва, ул. Арбат, 10' },
        { name: 'Пункт выдачи 3', lat: 55.7604, lng: 37.6254, address: 'Москва, ул. Красная площадь, 1' }
    ];

    // Добавление маркеров
    deliveryPoints.forEach(point => {
        const marker = L.marker([point.lat, point.lng]).addTo(map);
        marker.bindPopup(`
            <strong>${point.name}</strong><br>
            ${point.address}
        `);
    });

    // Получение геолокации пользователя
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;
                
                const userMarker = L.marker([userLat, userLng], {
                    icon: L.icon({
                        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                        iconSize: [25, 41],
                        iconAnchor: [12, 41]
                    })
                }).addTo(map);
                
                userMarker.bindPopup('<strong>Ваше местоположение</strong>').openPopup();
                map.setView([userLat, userLng], 12);
            },
            function(error) {
                console.log('Геолокация недоступна:', error);
            }
        );
    }
}

