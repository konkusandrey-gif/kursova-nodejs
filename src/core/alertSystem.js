/*Lab 7 & 8: Reactive Communication + Auth Proxy Integration*/
const EventEmitter = require('events');
const { TargetAPI, AuthProxy } = require('../api/authProxy'); // Импортируем прокси

// Создаем инстансы для имитации сетевого запроса
const targetApi = new TargetAPI();
const proxy = new AuthProxy(targetApi);

class AlertSystem extends EventEmitter {
    constructor() {
        super();
        this.setupListeners();
    }

    setupListeners() {
        this.on('CRITICAL_ALARM', async (data) => {
            console.log(`[ALERT SYSTEM] ВНИМАНИЕ! КРИТИЧЕСКИЙ ПОКАЗАТЕЛЬ!`);
            console.log(`[ALERT SYSTEM] Датчик: ${data.type} | Значение: ${data.value}`);
            
            // Lab 8 : Отправляем данные во внешнюю систему через защищенный прокси
            await proxy.makeRequest('/cloud-api/v1/alerts', {
                sensor: data.type,
                val: data.value,
                ts: Date.now()
            });
            
            console.log(`[ALERT SYSTEM] Протокол аварийной остановки инициирован.\n`);
        });

        this.on('SYSTEM_INFO', (message) => {
            console.log(`[SYSTEM] Инфо: ${message}`);
        });
    }

    triggerAlarm(sensorData) {
        this.emit('CRITICAL_ALARM', sensorData);
    }
}

module.exports = new AlertSystem();