// ========== ДАННЫЕ ДЛЯ КАЛЬКУЛЯТОРА ==========
const basePrices = {
    turkey: 3800,
    egypt: 3500,
    thailand: 4800,
    uae: 5500,
    maldives: 13000,
    rosa: 6500
};

const seasonCoeff = {
    high: 1.25,
    shoulder: 1.0,
    low: 0.85
};

const mealCoeff = {
    RO: 1.0,
    BB: 1.1,
    HB: 1.25,
    AI: 1.45,
    ULTRA: 1.65
};

const directionNames = {
    turkey: 'Турция',
    egypt: 'Египет',
    thailand: 'Таиланд',
    uae: 'ОАЭ',
    maldives: 'Мальдивы',
    rosa: 'Красная Поляна'
};

const directionTypes = {
    turkey: 'beach',
    egypt: 'beach',
    thailand: 'beach',
    uae: 'beach',
    maldives: 'beach',
    rosa: 'ski'
};

// ========== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ==========
let chartInstance = null;
let currentClient = null;

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', () => {
    console.log('Сайт загружен');
    initDirectionsGrid();
    initCalculator();
    initFAQ();
    initMobileMenu();
    initAdminModal();
    loadDirectionsToSelect();
    initClientAuth();
});

// ========== ПОПУЛЯРНЫЕ НАПРАВЛЕНИЯ ==========
function initDirectionsGrid() {
    const grid = document.getElementById('directionsGrid');
    if (!grid) {
        console.error('Элемент directionsGrid не найден');
        return;
    }
    
    const directions = [
        { id: 'turkey', name: 'Турция', price: 'от 89 900 ₽', desc: 'Пляжный отдых, 5* отели, ULTRA ALL' },
        { id: 'egypt', name: 'Египет', price: 'от 75 900 ₽', desc: 'Красное море, дайвинг, круглый год' },
        { id: 'thailand', name: 'Таиланд', price: 'от 129 900 ₽', desc: 'Экзотика, острова, райский отдых' },
        { id: 'uae', name: 'ОАЭ (Дубай)', price: 'от 149 900 ₽', desc: 'Роскошь, шопинг, небоскрёбы' },
        { id: 'maldives', name: 'Мальдивы', price: 'от 249 900 ₽', desc: 'Райский отдых, бирюзовая вода' },
        { id: 'rosa', name: 'Красная Поляна', price: 'от 65 900 ₽', desc: 'Горнолыжный курорт, активный отдых' }
    ];
    
    // КАРТИНКИ ИЗ ИНТЕРНЕТА
    const onlineImages = {
        turkey: 'url("https://avatars.mds.yandex.net/i?id=a21ab100ca10d8bd9b606911af82bf05b3332ab8-5666813-images-thumbs&n=13")',
        egypt: 'url("https://avatars.mds.yandex.net/i?id=545e5a7e3f1571a9b1e1a6a94a239f37c334755b-9678040-images-thumbs&n=13")',
        thailand: 'url("https://avatars.mds.yandex.net/i?id=2a0000019e20625bee3cbc34c5f66cb6c647-1418619-fast-images&n=13")',
        uae: 'url("https://yandex.ru/images/search?text=оаэ&pos=3&rpt=simage&img_url=https%3A%2F%2Fbeyond-dubai.ae%2Fwp-content%2Fuploads%2F2026%2F02%2Fstab-1.webp&from=tabbar&lr=151209")',
        maldives: 'url("https://avatars.mds.yandex.net/i?id=c357a0c40196a0b34cf36312abbbeadb132d3a18-9044089-images-thumbs&n=13")',
        rosa: 'url("https://avatars.mds.yandex.net/i?id=e3eba6a5e68266c7ee4045900091312275874054-5293988-images-thumbs&n=13")'
    };
    
    grid.innerHTML = directions.map(dir => `
        <div class="direction-card" data-direction="${dir.id}">
            <div class="direction-img" style="background: ${onlineImages[dir.id]}; background-size: cover; background-position: center;">
                <div class="direction-price">${dir.price}</div>
            </div>
            <div class="direction-content">
                <div class="direction-title">${dir.name}</div>
                <div class="direction-desc">${dir.desc}</div>
                <button class="btn btn-secondary" style="width:100%" onclick="window.selectDirection('${dir.id}')">Выбрать →</button>
            </div>
        </div>
    `).join('');
    
    console.log('Направления загружены');
}

// Глобальная функция выбора направления
window.selectDirection = function(directionId) {
    console.log('Выбрано направление:', directionId);
    const select = document.getElementById('tourDirection');
    if (select) {
        select.value = directionId;
        const applicationSection = document.getElementById('application');
        if (applicationSection) {
            applicationSection.scrollIntoView({ behavior: 'smooth' });
        }
    }
};

function loadDirectionsToSelect() {
    const select = document.getElementById('tourDirection');
    if (!select) return;
    const directions = [
        { id: 'turkey', name: 'Турция' },
        { id: 'egypt', name: 'Египет' },
        { id: 'thailand', name: 'Таиланд' },
        { id: 'uae', name: 'ОАЭ' },
        { id: 'maldives', name: 'Мальдивы' },
        { id: 'rosa', name: 'Красная Поляна' }
    ];
    const existingOptions = Array.from(select.options).map(o => o.value);
    directions.forEach(dir => {
        if (!existingOptions.includes(dir.id)) {
            const option = document.createElement('option');
            option.value = dir.id;
            option.textContent = dir.name;
            select.appendChild(option);
        }
    });
}

// ========== ТУРИСТИЧЕСКИЙ КАЛЬКУЛЯТОР ==========
function initCalculator() {
    const btn = document.getElementById('calcBtn');
    if (btn) {
        btn.addEventListener('click', calculateTourCost);
        console.log('Калькулятор инициализирован');
    }
}

function calculateTourCost() {
    const destination = document.getElementById('calcDestination').value;
    const season = document.getElementById('calcSeason').value;
    const adults = parseInt(document.getElementById('calcAdults').value) || 1;
    const children = parseInt(document.getElementById('calcChildren').value) || 0;
    const meal = document.getElementById('calcMeal').value;
    const nights = parseInt(document.getElementById('calcNights').value) || 7;
    const transfer = document.getElementById('calcTransfer').checked;
    
    const basePrice = basePrices[destination] || 3800;
    const seasonFactor = seasonCoeff[season];
    const mealFactor = mealCoeff[meal];
    
    let total = basePrice * nights * adults * seasonFactor * mealFactor;
    total += basePrice * nights * children * 0.7 * seasonFactor * mealFactor;
    
    if (transfer) total += 7000;
    
    if (adults + children === 0) {
        document.getElementById('calcResult').innerHTML = '⚠️ Укажите количество туристов';
        return;
    }
    
    document.getElementById('calcResult').innerHTML = `
        ✈ Примерная стоимость тура:<br>
        <span style="font-size: 32px;">${total.toLocaleString('ru-RU')} ₽</span><br>
        <span style="font-size: 14px; color: #7f8c8d;">(включая перелёт, проживание и питание)</span>
    `;
}

// ========== ВАЛИДАЦИЯ ==========
function validateDates() {
    const checkIn = document.getElementById('checkInDate');
    const checkOut = document.getElementById('checkOutDate');
    if (!checkIn || !checkOut) return true;
    
    const checkInDate = new Date(checkIn.value);
    const checkOutDate = new Date(checkOut.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (checkInDate < today) {
        showFormError('Дата заезда не может быть раньше сегодняшнего дня');
        return false;
    }
    if (checkOutDate <= checkInDate) {
        showFormError('Дата выезда должна быть позже даты заезда');
        return false;
    }
    return true;
}

function validatePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 11;
}

function showFormError(message) {
    const errorDiv = document.getElementById('formError');
    if (errorDiv) {
        errorDiv.textContent = message;
        setTimeout(() => { errorDiv.textContent = ''; }, 5000);
    }
}

function showFormSuccess(message) {
    const successDiv = document.getElementById('formSuccess');
    if (successDiv) {
        successDiv.textContent = message;
        setTimeout(() => { successDiv.textContent = ''; }, 5000);
    }
}

// ========== КЛИЕНТСКАЯ АВТОРИЗАЦИЯ ==========
function initClientAuth() {
    if (!localStorage.getItem('clients')) {
        localStorage.setItem('clients', JSON.stringify([]));
    }
    updateUIForAuth();
    initClientModals();
}

function registerClient(fullName, email, phone, password) {
    const clients = JSON.parse(localStorage.getItem('clients'));
    if (clients.find(c => c.email === email)) {
        return { success: false, error: 'Пользователь с таким email уже существует' };
    }
    const newClient = {
        id: Date.now(),
        fullName, email, phone,
        password: btoa(password),
        createdAt: new Date().toISOString()
    };
    clients.push(newClient);
    localStorage.setItem('clients', JSON.stringify(clients));
    return { success: true };
}

function loginClient(email, password) {
    const clients = JSON.parse(localStorage.getItem('clients'));
    const client = clients.find(c => c.email === email && atob(c.password) === password);
    if (client) {
        localStorage.setItem('currentClient', JSON.stringify(client));
        return client;
    }
    return null;
}

function logoutClient() {
    localStorage.removeItem('currentClient');
    currentClient = null;
    updateUIForAuth();
}

function updateUIForAuth() {
    const savedClient = localStorage.getItem('currentClient');
    const authButtons = document.getElementById('authButtons');
    const userPanel = document.getElementById('userPanel');
    const userNameSpan = document.getElementById('userName');
    
    if (savedClient) {
        currentClient = JSON.parse(savedClient);
        if (authButtons) authButtons.style.display = 'none';
        if (userPanel) userPanel.style.display = 'flex';
        if (userNameSpan) userNameSpan.textContent = currentClient.fullName.split(' ')[0] || 'Клиент';
        renderApplicationForm(true);
    } else {
        if (authButtons) authButtons.style.display = 'block';
        if (userPanel) userPanel.style.display = 'none';
        currentClient = null;
        renderApplicationForm(false);
    }
}

function renderApplicationForm(isAuthorized) {
    const wrapper = document.getElementById('applicationFormWrapper');
    const subtitle = document.getElementById('appSubtitle');
    if (!wrapper) return;
    
    if (isAuthorized && currentClient) {
        if (subtitle) subtitle.textContent = 'Заполните форму, и наш менеджер свяжется с вами в течение часа';
        wrapper.innerHTML = `
            <form class="application-form" id="applicationForm">
                <div class="form-grid">
                    <div class="form-group"><label>ФИО *</label><input type="text" id="fullName" required value="${escapeHtml(currentClient.fullName)}"></div>
                    <div class="form-group"><label>Телефон *</label><input type="tel" id="phone" required value="${escapeHtml(currentClient.phone)}"></div>
                    <div class="form-group"><label>Email *</label><input type="email" id="email" required value="${escapeHtml(currentClient.email)}" readonly style="background:#f5f5f5"></div>
                    <div class="form-group"><label>Направление *</label><select id="tourDirection" required><option value="">Выберите направление</option><option value="turkey">Турция</option><option value="egypt">Египет</option><option value="thailand">Таиланд</option><option value="uae">ОАЭ</option><option value="maldives">Мальдивы</option><option value="rosa">Красная Поляна</option></select></div>
                    <div class="form-group"><label>Бюджет (₽) *</label><input type="number" id="budget" min="30000" max="3000000" placeholder="300000" required></div>
                    <div class="form-group"><label>Количество взрослых</label><input type="number" id="adultsCount" min="1" max="10" value="2"></div>
                    <div class="form-group"><label>Количество детей</label><input type="number" id="childrenCount" min="0" max="5" value="0"></div>
                    <div class="form-group"><label>Дата заезда *</label><input type="date" id="checkInDate" required></div>
                    <div class="form-group"><label>Дата выезда *</label><input type="date" id="checkOutDate" required></div>
                    <div class="form-group"><label>Звёздность отеля</label><select id="hotelStars"><option value="3">3 звезды</option><option value="4">4 звезды</option><option value="5">5 звезд</option><option value="any">Не важно</option></select></div>
                    <div class="form-group"><label>Тип питания</label><select id="mealType"><option value="RO">RO</option><option value="BB">BB</option><option value="HB">HB</option><option value="AI">AI</option><option value="ULTRA">ULTRA ALL</option></select></div>
                    <div class="form-group form-group-full"><label><input type="checkbox" id="transferNeeded"> Нужен трансфер из аэропорта</label></div>
                    <div class="form-group form-group-full"><label>Дополнительные пожелания</label><textarea id="additionalWishes" rows="3" placeholder="Особые пожелания..."></textarea></div>
                </div>
                <div class="form-error" id="formError"></div>
                <div class="form-success" id="formSuccess"></div>
                <button type="submit" class="btn btn-primary form-submit">Отправить заявку</button>
            </form>
        `;
        const form = document.getElementById('applicationForm');
        if (form) form.addEventListener('submit', handleClientFormSubmit);
    } else {
        if (subtitle) subtitle.textContent = 'Чтобы оставить заявку, пожалуйста, авторизуйтесь';
        wrapper.innerHTML = `<div class="auth-required-message" style="text-align: center; padding: 60px; background: #f8f9fa; border-radius: 24px;"><p style="margin-bottom: 20px; font-size: 18px;">🔐 Для подачи заявки на подбор тура необходимо войти в личный кабинет</p><button class="btn btn-primary" id="showAuthModalBtn">Войти или зарегистрироваться</button></div>`;
        const showAuthBtn = document.getElementById('showAuthModalBtn');
        if (showAuthBtn) showAuthBtn.onclick = () => { const modal = document.getElementById('clientAuthModal'); if (modal) modal.style.display = 'flex'; };
    }
}

function handleClientFormSubmit(e) {
    e.preventDefault();
    
    const fullName = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const direction = document.getElementById('tourDirection').value;
    const budget = parseInt(document.getElementById('budget').value);
    const adultsCount = parseInt(document.getElementById('adultsCount').value) || 1;
    const childrenCount = parseInt(document.getElementById('childrenCount').value) || 0;
    const checkInDate = document.getElementById('checkInDate').value;
    const checkOutDate = document.getElementById('checkOutDate').value;
    const hotelStars = document.getElementById('hotelStars').value;
    const mealType = document.getElementById('mealType').value;
    const transferNeeded = document.getElementById('transferNeeded').checked;
    const additionalWishes = document.getElementById('additionalWishes').value;
    
    if (!fullName || fullName.length < 2) { showFormError('Введите корректное ФИО'); return; }
    if (!validatePhone(phone)) { showFormError('Введите корректный номер телефона'); return; }
    if (!email || !email.includes('@')) { showFormError('Введите корректный email'); return; }
    if (!direction) { showFormError('Выберите направление'); return; }
    if (!budget || budget < 30000) { showFormError('Бюджет должен быть не менее 30 000 ₽'); return; }
    if (!checkInDate || !checkOutDate) { showFormError('Укажите даты поездки'); return; }
    if (!validateDates()) return;
    
    const formData = {
        fullName, phone, email,
        destination: direction,
        destinationName: directionNames[direction] || direction,
        tourType: directionTypes[direction] || 'beach',
        budget, adults: adultsCount, children: childrenCount,
        checkInDate, checkOutDate, hotelStars, mealType, transferNeeded, additionalWishes,
        clientId: currentClient ? currentClient.id : null,
        clientEmail: currentClient ? currentClient.email : null,
        clientName: currentClient ? currentClient.fullName : null
    };
    
    let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
    const newApplication = { id: Date.now(), createdAt: new Date().toISOString(), status: 'new', ...formData };
    applications.unshift(newApplication);
    localStorage.setItem('tourApplications', JSON.stringify(applications));
    
    document.getElementById('applicationForm').reset();
    showFormSuccess('✅ Заявка успешно отправлена! Менеджер свяжется с вами в течение часа.');
}

function initClientModals() {
    const clientModal = document.getElementById('clientAuthModal');
    const openClientAuthBtn = document.getElementById('openClientAuthBtn');
    const clientModalClose = document.getElementById('clientModalClose');
    
    if (openClientAuthBtn) openClientAuthBtn.onclick = () => { if (clientModal) clientModal.style.display = 'flex'; };
    if (clientModalClose) clientModalClose.onclick = () => { if (clientModal) clientModal.style.display = 'none'; };
    
    window.addEventListener('click', (e) => {
        if (e.target === clientModal) clientModal.style.display = 'none';
        const authModal = document.getElementById('authModal');
        if (e.target === authModal && authModal) authModal.style.display = 'none';
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const loginTab = document.getElementById('loginTab');
            const registerTab = document.getElementById('registerTab');
            if (loginTab && registerTab) {
                loginTab.classList.toggle('active', btn.dataset.tab === 'login');
                registerTab.classList.toggle('active', btn.dataset.tab === 'register');
            }
        };
    });
    
    const regForm = document.getElementById('clientRegisterForm');
    if (regForm) {
        regForm.onsubmit = (e) => {
            e.preventDefault();
            const fullName = document.getElementById('regFullName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const phone = document.getElementById('regPhone').value.trim();
            const password = document.getElementById('regPassword').value;
            if (password.length < 6) { const regError = document.getElementById('regError'); if (regError) regError.textContent = 'Пароль должен быть не менее 6 символов'; return; }
            const result = registerClient(fullName, email, phone, password);
            if (result.success) {
                const client = loginClient(email, password);
                if (client && clientModal) { clientModal.style.display = 'none'; updateUIForAuth(); showFormSuccess('✅ Регистрация успешна! Добро пожаловать!'); }
            } else { const regError = document.getElementById('regError'); if (regError) regError.textContent = result.error; }
        };
    }
    
    const loginForm = document.getElementById('clientLoginForm');
    if (loginForm) {
        loginForm.onsubmit = (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            const client = loginClient(email, password);
            if (client && clientModal) { clientModal.style.display = 'none'; updateUIForAuth(); showFormSuccess('✅ Добро пожаловать, ' + client.fullName + '!'); }
            else { const clientAuthError = document.getElementById('clientAuthError'); if (clientAuthError) clientAuthError.textContent = 'Неверный email или пароль'; }
        };
    }
    
    const logoutBtn = document.getElementById('clientLogoutBtn');
    if (logoutBtn) logoutBtn.onclick = logoutClient;
}

// ========== FAQ ==========
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                faqItems.forEach(faqItem => faqItem.classList.remove('active'));
                if (!isActive) item.classList.add('active');
            });
        }
    });
}

// ========== МОБИЛЬНОЕ МЕНЮ ==========
function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.querySelector('.nav');
    if (menuBtn && nav) {
        menuBtn.addEventListener('click', () => {
            if (nav.style.display === 'flex') {
                nav.style.display = 'none';
            } else {
                nav.style.display = 'flex';
                nav.style.flexDirection = 'column';
                nav.style.position = 'absolute';
                nav.style.top = '80px';
                nav.style.left = '0';
                nav.style.right = '0';
                nav.style.backgroundColor = 'white';
                nav.style.padding = '20px';
                nav.style.boxShadow = '0 4px 10px rgba(0,0,0,0.1)';
                nav.style.zIndex = '999';
            }
        });
    }
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && nav) {
            nav.style.display = 'flex';
            nav.style.flexDirection = 'row';
            nav.style.position = 'static';
            nav.style.padding = '0';
            nav.style.boxShadow = 'none';
        }
    });
}

// ========== АДМИН МОДАЛЬНОЕ ОКНО ==========
function initAdminModal() {
    const modal = document.getElementById('authModal');
    const adminBtn = document.getElementById('adminLoginBtn');
    const closeBtn = document.querySelector('#authModal .modal-close');
    const authForm = document.getElementById('authForm');
    
    if (adminBtn) {
        adminBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (modal) modal.style.display = 'flex';
        });
    }
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
        });
    }
    if (authForm) {
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const login = document.getElementById('authLogin').value;
            const password = document.getElementById('authPassword').value;
            const errorDiv = document.getElementById('authError');
            if (login === 'admin' && password === '1234') {
                localStorage.setItem('adminAuthenticated', 'true');
                window.location.href = 'admin.html';
            } else {
                if (errorDiv) errorDiv.textContent = 'Неверный логин или пароль';
            }
        });
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}