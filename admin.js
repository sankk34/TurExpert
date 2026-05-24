// ========== ПРОВЕРКА АВТОРИЗАЦИИ ==========
if (!localStorage.getItem('adminAuthenticated')) {
    window.location.href = 'index.html';
}

// ========== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ==========
let chartInstance = null;
let currentFilter = 'all';
let currentSearch = '';
let currentReviewedFilter = 'all';
let currentReviewedSearch = '';
let currentArchiveSearch = '';

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', () => {
    renderAdminPanel();
    initAdminEvents();
    initTabs();
});

function initTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const activeTab = document.getElementById('activeTab');
            const reviewedTab = document.getElementById('reviewedTab');
            const archiveTab = document.getElementById('archiveTab');
            
            activeTab.style.display = 'none';
            reviewedTab.style.display = 'none';
            archiveTab.style.display = 'none';
            
            if (tab.dataset.tab === 'active') {
                activeTab.style.display = 'block';
                renderActiveTable();
            } else if (tab.dataset.tab === 'reviewed') {
                reviewedTab.style.display = 'block';
                renderReviewedTable();
            } else {
                archiveTab.style.display = 'block';
                renderArchiveTable();
            }
        });
    });
}

function initAdminEvents() {
    const logoutBtn = document.getElementById('adminLogoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('adminAuthenticated');
            window.location.href = 'index.html';
        });
    }
    
    // Фильтры для активных заявок
    const filterInput = document.getElementById('filterInput');
    if (filterInput) {
        filterInput.addEventListener('input', (e) => {
            currentSearch = e.target.value.toLowerCase();
            renderActiveTable();
        });
    }
    
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', (e) => {
            currentFilter = e.target.value;
            renderActiveTable();
        });
    }
    
    // Фильтры для рассмотренных заявок
    const reviewedFilterInput = document.getElementById('reviewedFilterInput');
    if (reviewedFilterInput) {
        reviewedFilterInput.addEventListener('input', (e) => {
            currentReviewedSearch = e.target.value.toLowerCase();
            renderReviewedTable();
        });
    }
    
    const reviewedStatusFilter = document.getElementById('reviewedStatusFilter');
    if (reviewedStatusFilter) {
        reviewedStatusFilter.addEventListener('change', (e) => {
            currentReviewedFilter = e.target.value;
            renderReviewedTable();
        });
    }
    
    // Фильтр для архива
    const archiveFilterInput = document.getElementById('archiveFilterInput');
    if (archiveFilterInput) {
        archiveFilterInput.addEventListener('input', (e) => {
            currentArchiveSearch = e.target.value.toLowerCase();
            renderArchiveTable();
        });
    }
}

function renderAdminPanel() {
    updateStats();
    renderActiveTable();
    renderReviewedTable();
    renderArchiveTable();
    drawPreferencesChart();
}

function updateStats() {
    const applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
    
    const total = applications.length;
    const newApps = applications.filter(app => app.status === 'new' && !app.isArchived).length;
    const inProgressApps = applications.filter(app => app.status === 'in_progress' && !app.isArchived).length;
    const activeApps = applications.filter(app => !app.isArchived && (app.status === 'new' || app.status === 'in_progress')).length;
    const reviewedApps = applications.filter(app => !app.isArchived && (app.status === 'tour_selected' || app.status === 'paid' || app.status === 'documents_sent' || app.status === 'closed')).length;
    const archivedCount = applications.filter(app => app.isArchived === true).length;
    
    document.getElementById('totalApps').textContent = total;
    document.getElementById('newApps').textContent = newApps;
    document.getElementById('inProgressApps').textContent = inProgressApps;
    document.getElementById('activeApps').textContent = activeApps;
    document.getElementById('reviewedApps').textContent = reviewedApps;
    document.getElementById('archivedCount').textContent = archivedCount;
}

// ========== АКТИВНЫЕ ЗАЯВКИ (НОВЫЕ + В РАБОТЕ) ==========
function renderActiveTable() {
    let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
    applications = applications.filter(app => !app.isArchived && (app.status === 'new' || app.status === 'in_progress'));
    
    if (currentFilter !== 'all') {
        applications = applications.filter(app => app.status === currentFilter);
    }
    
    if (currentSearch) {
        applications = applications.filter(app => 
            app.fullName.toLowerCase().includes(currentSearch) ||
            app.phone.includes(currentSearch)
        );
    }
    
    const tbody = document.getElementById('applicationsTableBody');
    if (!tbody) return;
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Нет активных заявок</td></tr>';
        return;
    }
    
    let html = '';
    applications.forEach(app => {
        html += `
            <tr>
                <td>${app.id}</td>
                <td>${new Date(app.createdAt).toLocaleDateString('ru-RU')}</td>
                <td>${escapeHtml(app.fullName)}</td>
                <td>${escapeHtml(app.phone)}</td>
                <td>${app.destinationName || app.destination}</td>
                <td>${app.budget.toLocaleString()} ₽</td>
                <td>${new Date(app.checkInDate).toLocaleDateString('ru-RU')} - ${new Date(app.checkOutDate).toLocaleDateString('ru-RU')}</td>
                <td><span class="status-badge status-${app.status}">${getStatusText(app.status)}</span></td>
                <td>${getActiveActionButtons(app)}</td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

function getActiveActionButtons(app) {
    let buttons = '';
    
    if (app.status === 'new') {
        buttons += `<button class="btn-work" onclick="changeStatus(${app.id}, 'in_progress')">В работу</button>`;
    }
    if (app.status === 'in_progress') {
        buttons += `<button class="btn-select" onclick="changeStatus(${app.id}, 'tour_selected')">✅ Тур подобран</button>`;
    }
    
    buttons += `<button class="btn-delete" onclick="deleteApplication(${app.id})">🗑 Удалить</button>`;
    
    return buttons;
}

// ========== РАССМОТРЕННЫЕ ЗАЯВКИ (НЕ В АРХИВЕ, СО СТАТУСАМИ reviewed) ==========
function renderReviewedTable() {
    let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
    applications = applications.filter(app => !app.isArchived && (app.status === 'tour_selected' || app.status === 'paid' || app.status === 'documents_sent' || app.status === 'closed'));
    
    if (currentReviewedFilter !== 'all') {
        applications = applications.filter(app => app.status === currentReviewedFilter);
    }
    
    if (currentReviewedSearch) {
        applications = applications.filter(app => 
            app.fullName.toLowerCase().includes(currentReviewedSearch) ||
            app.phone.includes(currentReviewedSearch)
        );
    }
    
    const tbody = document.getElementById('reviewedTableBody');
    if (!tbody) return;
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Нет рассмотренных заявок</td></tr>';
        return;
    }
    
    let html = '';
    applications.forEach(app => {
        html += `
            <tr>
                <td>${app.id}</td>
                <td>${new Date(app.createdAt).toLocaleDateString('ru-RU')}</td>
                <td>${escapeHtml(app.fullName)}</td>
                <td>${escapeHtml(app.phone)}</td>
                <td>${app.destinationName || app.destination}</td>
                <td>${app.budget.toLocaleString()} ₽</td>
                <td>${new Date(app.checkInDate).toLocaleDateString('ru-RU')} - ${new Date(app.checkOutDate).toLocaleDateString('ru-RU')}</td>
                <td><span class="status-badge status-${app.status}">${getStatusText(app.status)}</span></td>
                <td>${getReviewedActionButtons(app)}</td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

function getReviewedActionButtons(app) {
    let buttons = '';
    
    // Кнопки для перехода по статусам
    if (app.status === 'tour_selected') {
        buttons += `<button class="btn-pay" onclick="changeStatus(${app.id}, 'paid')">💰 Оплачено</button>`;
    }
    if (app.status === 'paid') {
        buttons += `<button class="btn-work" onclick="changeStatus(${app.id}, 'documents_sent')">📄 Выдать документы</button>`;
    }
    if (app.status === 'documents_sent') {
        buttons += `<button class="btn-work" onclick="changeStatus(${app.id}, 'closed')">✅ Закрыть</button>`;
    }
    
    // Кнопка архивации
    buttons += `<button class="btn-archive-action" onclick="archiveApplication(${app.id})">📦 В архив</button>`;
    buttons += `<button class="btn-delete" onclick="deleteApplication(${app.id})">🗑 Удалить</button>`;
    
    return buttons;
}

// ========== АРХИВ ЗАЯВОК ==========
function renderArchiveTable() {
    let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
    applications = applications.filter(app => app.isArchived === true);
    
    if (currentArchiveSearch) {
        applications = applications.filter(app => 
            app.fullName.toLowerCase().includes(currentArchiveSearch) ||
            app.phone.includes(currentArchiveSearch)
        );
    }
    
    const tbody = document.getElementById('archiveTableBody');
    if (!tbody) return;
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Архив пуст</td></tr>';
        return;
    }
    
    let html = '';
    applications.forEach(app => {
        html += `
            <tr>
                <td>${app.id}</td>
                <td>${new Date(app.createdAt).toLocaleDateString('ru-RU')}</td>
                <td>${escapeHtml(app.fullName)}</td>
                <td>${escapeHtml(app.phone)}</td>
                <td>${app.destinationName || app.destination}</td>
                <td>${app.budget.toLocaleString()} ₽</td>
                <td>${new Date(app.checkInDate).toLocaleDateString('ru-RU')} - ${new Date(app.checkOutDate).toLocaleDateString('ru-RU')}</td>
                <td><span class="status-badge status-${app.status}">${getStatusText(app.status)}</span></td>
                <td>
                    <button class="btn-restore" onclick="restoreFromArchive(${app.id})">↩️ Восстановить</button>
                    <button class="btn-delete" onclick="deleteApplication(${app.id})">🗑 Удалить</button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

// ========== ОБЩИЕ ФУНКЦИИ ==========
function getStatusText(status) {
    const statusMap = {
        'new': '🟡 Новая',
        'in_progress': '🔵 В работе',
        'tour_selected': '🟢 Тур подобран',
        'paid': '🟣 Оплачено',
        'documents_sent': '📄 Документы выданы',
        'closed': '✅ Закрыта'
    };
    return statusMap[status] || status;
}

function changeStatus(id, newStatus) {
    let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
    const index = applications.findIndex(app => app.id === id);
    
    if (index !== -1) {
        applications[index].status = newStatus;
        localStorage.setItem('tourApplications', JSON.stringify(applications));
        renderAdminPanel();
        showNotification('Статус заявки обновлён');
    }
}

function archiveApplication(id) {
    if (confirm('Отправить эту заявку в архив?')) {
        let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
        const index = applications.findIndex(app => app.id === id);
        
        if (index !== -1) {
            applications[index].isArchived = true;
            localStorage.setItem('tourApplications', JSON.stringify(applications));
            renderAdminPanel();
            showNotification('Заявка отправлена в архив');
        }
    }
}

function restoreFromArchive(id) {
    if (confirm('Восстановить заявку из архива?')) {
        let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
        const index = applications.findIndex(app => app.id === id);
        
        if (index !== -1) {
            applications[index].isArchived = false;
            localStorage.setItem('tourApplications', JSON.stringify(applications));
            renderAdminPanel();
            showNotification('Заявка восстановлена из архива');
        }
    }
}

function deleteApplication(id) {
    if (confirm('Удалить эту заявку навсегда? Отменить это действие будет невозможно.')) {
        let applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
        applications = applications.filter(app => app.id !== id);
        localStorage.setItem('tourApplications', JSON.stringify(applications));
        renderAdminPanel();
        showNotification('Заявка удалена');
    }
}

function showNotification(message) {
    // Создаём временное уведомление
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #1abc9c;
        color: white;
        padding: 12px 24px;
        border-radius: 12px;
        z-index: 9999;
        animation: fadeInOut 2s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
}

// Добавляем анимацию
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translateY(20px); }
        15% { opacity: 1; transform: translateY(0); }
        85% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(20px); }
    }
`;
document.head.appendChild(style);

// ========== ГРАФИК ==========
function drawPreferencesChart() {
    const applications = JSON.parse(localStorage.getItem('tourApplications')) || [];
    const activeApps = applications.filter(app => !app.isArchived);
    const counts = { beach: 0, excursion: 0, ski: 0, cruise: 0 };
    
    activeApps.forEach(app => {
        const type = app.tourType || 'beach';
        if (counts[type] !== undefined) {
            counts[type]++;
        } else {
            counts.beach++;
        }
    });
    
    const ctx = document.getElementById('preferencesChartCanvas');
    if (!ctx) return;
    
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    chartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Пляжный отдых', 'Экскурсионный', 'Горнолыжный', 'Круизы'],
            datasets: [{
                data: [counts.beach, counts.excursion, counts.ski, counts.cruise],
                backgroundColor: ['#1abc9c', '#e67e22', '#3498db', '#9b59b6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom', labels: { font: { size: 12 } } },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = counts.beach + counts.excursion + counts.ski + counts.cruise;
                            const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${context.raw} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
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

// Глобальные функции для доступа из HTML
window.changeStatus = changeStatus;
window.deleteApplication = deleteApplication;
window.archiveApplication = archiveApplication;
window.restoreFromArchive = restoreFromArchive;