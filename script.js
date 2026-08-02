// ===== ОНЛАЙН (симуляция) =====
function updateOnline() {
    const onlineElement = document.getElementById('online-count');
    const statPlayers = document.getElementById('stat-players');
    const statPeak = document.getElementById('stat-peak');
    
    // Генерируем случайный онлайн (для демонстрации)
    const currentOnline = Math.floor(Math.random() * 50) + 30; // 30-80
    const peakOnline = 149; // Пик с основного сайта
    
    onlineElement.textContent = currentOnline;
    statPlayers.textContent = currentOnline;
    statPeak.textContent = peakOnline;
}

// Обновляем при загрузке и каждые 30 секунд
updateOnline();
setInterval(updateOnline, 30000);

// ===== АПТАЙМ (фиксированный) =====
document.getElementById('stat-uptime').textContent = '99.9%';

// ===== ГОД ЗАПУСКА =====
document.getElementById('stat-year').textContent = '2025';
