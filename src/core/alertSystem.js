/*Lab7: Reactive Communication with EventEmitters*/
const EventEmitter = require('events');

class AlertSystem extends EventEmitter {
    constructor() {
        super();
        this.setupListeners();
    }

    // Настраиваем проверку событий
    setupListeners() {
        // Слушатель для критических ситуаций
        this.on('CRITICAL_ALARM', (data) => {
            console.log(`\n[ALERT SYSTEM]  ВНИМАНИЕ! КРИТИЧЕСКИЙ ПОКАЗАТЕЛЬ! `);
            console.log(`[ALERT SYSTEM] Датчик: ${data.type} | Значение: ${data.value}`);
            console.log(`[ALERT SYSTEM] Инициирован протокол аварийной остановки оборудования...\n`);
        });

        // Слушатель для обычных системных уведомлений
        this.on('SYSTEM_INFO', (message) => {
            console.log(`[SYSTEM] Инфо: ${message}`);
        });
    }

    // Метод для удобной отправки тревоги извне
    triggerAlarm(sensorData) {
        this.emit('CRITICAL_ALARM', sensorData);
    }

    logInfo(message) {
        this.emit('SYSTEM_INFO', message);
    }
}

// Экспортируем единственный экземпляр (Паттерн Singleton), 
// чтобы вся программа использовала одну и ту же систему оповещений.
module.exports = new AlertSystem();