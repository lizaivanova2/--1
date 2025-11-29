/**
 * Каталог подарков
 * Содержит информацию о всех доступных подарочных боксах
 * с правильными изображениями и описанием содержимого
 */
const products = {
    1: {
        title: 'Подарочный бокс "Для неё"',
        description: 'Изысканный бокс с подарками специально для прекрасных дам. Каждый предмет тщательно подобран с любовью.',
        price: '10000₽',
        image: 'assets/2025-11-29_13-43-34.png',
        items: [
            'Ароматическая свеча премиум класса',
            'Набор органической косметики',
            'Шелковый платок ручной работы',
            'Шоколад ручной работы',
            'Подарочная карта на спа-процедуры',
            'Элегантная открытка с пожеланиями'
        ]
    },
    2: {
        title: 'Подарочный бокс "Свадебный"',
        description: 'Роскошный бокс для молодоженов, наполненный символами любви и счастья.',
        price: '15000₽',
        image: 'assets/2025-11-29_13-55-14.png',
        items: [
            'Пара бокалов для шампанского',
            'Свадебные свечи',
            'Подарочный сертификат на фотосессию',
            'Книга рецептов для молодоженов',
            'Набор ароматических масел',
            'Поздравительная открытка'
        ]
    },
    3: {
        title: 'Подарочный бокс "Праздничный"',
        description: 'Универсальный бокс для любых праздников и особых моментов.',
        price: '12000₽',
        image: 'assets/2025-11-29_13-44-30.png',
        items: [
            'Набор премиум чая',
            'Печенье ручной работы',
            'Ароматическая свеча',
            'Красивый блокнот',
            'Подарочная упаковка',
            'Поздравительная открытка'
        ]
    },
    4: {
        title: 'Подарочный бокс "Романтический"',
        description: 'Идеальный подарок для влюбленных, создающий атмосферу романтики.',
        price: '11000₽',
        image: 'assets/2025-11-29_13-45-20.png',
        items: [
            'Бутылка вина премиум класса',
            'Романтические свечи',
            'Шоколадные конфеты',
            'Лепестки роз',
            'Подарочный сертификат на ужин',
            'Романтическая открытка'
        ]
    },
    5: {
        title: 'Подарочный бокс "День рождения"',
        description: 'Специальный бокс для именинника с множеством сюрпризов.',
        price: '13000₽',
        image: 'assets/nabor.png',
        items: [
            'Праздничный торт',
            'Воздушные шары',
            'Подарочный сертификат',
            'Набор конфет',
            'Поздравительная открытка',
            'Свечи для торта'
        ]
    },
    6: {
        title: 'Подарочный бокс "Новогодний"',
        description: 'Волшебный бокс для создания новогоднего настроения.',
        price: '14000₽',
        image: 'assets/2025-11-29_13-57-57.png',
        items: [
            'Новогодние украшения',
            'Горячий шоколад',
            'Пряники с новогодней тематикой',
            'Ароматическая свеча "Ель"',
            'Подарочный сертификат',
            'Новогодняя открытка'
        ]
    }
};

/**
 * Открывает модальное окно с детальной информацией о подарке
 * @param {number} productId - ID подарка из объекта products
 */
function openModal(productId) {
    const modal = document.getElementById('productModal');
    const product = products[productId];
    
    if (!product) return;
    
    // Сохраняем ID текущего продукта
    currentViewProductId = productId;
    
    // Заполнение модального окна данными
    document.getElementById('modalImage').src = product.image;
    document.getElementById('modalTitle').textContent = product.title;
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalPrice').textContent = product.price;
    
    // Заполнение списка содержимого
    const itemsList = document.getElementById('modalItemsList');
    itemsList.innerHTML = '';
    product.items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        itemsList.appendChild(li);
    });
    
    // Показ модального окна с анимацией
    modal.style.display = 'block';
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

/**
 * Закрывает модальное окно с плавной анимацией
 */
function closeModal() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
}

// Текущий выбранный товар для заказа
let currentOrderProduct = null;

// Текущий открытый продукт в модальном окне просмотра
let currentViewProductId = null;

/**
 * Открывает модальное окно оформления заказа
 * @param {number} productId - ID подарка
 */
function openOrderModal(productId) {
    const product = products[productId];
    if (!product) return;
    
    currentOrderProduct = product;
    const orderModal = document.getElementById('orderModal');
    
    // Заполняем информацию о товаре
    document.getElementById('orderProductTitle').textContent = product.title;
    document.getElementById('orderProductPrice').textContent = product.price;
    
    // Сбрасываем форму
    document.getElementById('orderForm').reset();
    
    // Показываем модальное окно
    orderModal.style.display = 'block';
    setTimeout(() => {
        orderModal.classList.add('show');
    }, 10);
}

/**
 * Закрывает модальное окно оформления заказа
 */
function closeOrderModal() {
    const orderModal = document.getElementById('orderModal');
    orderModal.classList.remove('show');
    setTimeout(() => {
        orderModal.style.display = 'none';
        currentOrderProduct = null;
    }, 300);
}

/**
 * Сохраняет заказ в localStorage
 * @param {Object} orderData - Данные заказа
 */
function saveOrder(orderData) {
    // Получаем существующие заказы или создаем пустой массив
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    // Генерируем ID для нового заказа
    const newId = orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1;
    
    // Добавляем новый заказ
    const newOrder = {
        id: newId,
        product: orderData.productTitle,
        date: new Date().toISOString().split('T')[0],
        price: orderData.price,
        status: 'pending',
        address: orderData.address,
        phone: orderData.phone,
        payment: orderData.payment,
        comment: orderData.comment || ''
    };
    
    orders.push(newOrder);
    
    // Сохраняем в localStorage
    localStorage.setItem('orders', JSON.stringify(orders));
    
    return newOrder;
}

/**
 * Инициализация при загрузке страницы
 * Настраивает обработчики событий для карточек товаров и модальных окон
 */
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('productModal');
    const closeBtn = document.querySelector('.close');
    const orderModal = document.getElementById('orderModal');
    
    // Добавление обработчиков клика на карточки товаров
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const productId = parseInt(card.getAttribute('data-product-id'));
        if (productId) {
            // Клик на карточку открывает модальное окно просмотра
            card.addEventListener('click', function(e) {
                if (!e.target.classList.contains('view-btn') && !e.target.classList.contains('buy-btn')) {
                    openModal(productId);
                }
            });
            
            // Обработчик для кнопки "Купить" на карточке
            const buyBtn = card.querySelector('.buy-btn');
            if (buyBtn) {
                buyBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    openOrderModal(productId);
                });
            }
        }
    });
    
    // Обработчик для кнопки "Купить сейчас" в модальном окне просмотра
    const buyFromModalBtn = document.getElementById('buyFromModal');
    if (buyFromModalBtn) {
        buyFromModalBtn.addEventListener('click', function() {
            if (currentViewProductId) {
                closeModal();
                setTimeout(() => {
                    openOrderModal(currentViewProductId);
                }, 300);
            }
        });
    }
    
    // Обработчик формы заказа
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!currentOrderProduct) return;
            
            // Получаем данные формы
            const formData = {
                productTitle: currentOrderProduct.title,
                price: parseInt(currentOrderProduct.price.replace(/\D/g, '')),
                address: document.getElementById('orderAddress').value,
                phone: document.getElementById('orderPhone').value,
                payment: document.getElementById('orderPayment').value,
                comment: document.getElementById('orderComment').value
            };
            
            // Сохраняем заказ
            const newOrder = saveOrder(formData);
            
            // Показываем сообщение об успехе
            alert(`Заказ №${newOrder.id} успешно оформлен! Вы можете посмотреть его в личном кабинете.`);
            
            // Закрываем модальное окно
            closeOrderModal();
        });
    }
    
    // Закрытие модального окна просмотра по клику на крестик
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    // Закрытие модального окна оформления заказа
    const closeOrderModalBtn = document.getElementById('closeOrderModal');
    const cancelOrderBtn = document.getElementById('cancelOrder');
    
    if (closeOrderModalBtn) {
        closeOrderModalBtn.addEventListener('click', closeOrderModal);
    }
    
    if (cancelOrderBtn) {
        cancelOrderBtn.addEventListener('click', closeOrderModal);
    }
    
    // Закрытие модальных окон по клику вне их области
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
        if (event.target === orderModal) {
            closeOrderModal();
        }
    });
    
    // Закрытие модальных окон по нажатию клавиши Escape
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            if (modal.classList.contains('show')) {
                closeModal();
            }
            if (orderModal.classList.contains('show')) {
                closeOrderModal();
            }
        }
    });
});

