require('dotenv').config();
const PriorityQueue = require('./core/priorityQueue');
const { generateSensorData, consumeWithTimeout } = require('./core/sensorGenerator');
const memoizeWithLRU = require('./utils/memoize'); // Подключаем Lab 3
const alertSystem = require('./core/alertSystem'); // Подключаем Lab 7
// Подключаем Lab 6
const { LargeDatasetStream, processLargeDataStream } = require('./core/dataStreamer');
const withLogging = require('./utils/logger'); // Подключаем Lab 9

const queue = new PriorityQueue();

// Функция расчета риска (Lab 3)
function calculateRiskLevel(value) {
    let temp = 0;
    for (let i = 0; i < 1000000; i++) {
        temp += Math.random();
    }
    
    if (value > 80) return "HIGH_DANGER";
    if (value > 50) return "MEDIUM_RISK";
    return "SAFE";
}

// LAB 9: Декорируем функцию (добавляем автоматическое логирование и замер времени) ---
const loggedRiskCalculation = withLogging('INFO')(calculateRiskLevel);

//LAB 3: Оборачиваем уже декорированную функцию в кэш ---
const memoizedRiskCalculation = memoizeWithLRU(loggedRiskCalculation, 50);

async function main() {
    console.log("[INFO] Запуск IoT Backend Engine...");
    
    // --- LAB 6 : Обработка огромного массива без переполнения памяти ---
    console.log("\n[SYSTEM] Шаг 1: Загрузка исторического архива логов...");
    // Имитируем чтение файла на 1 миллион записей
    const historyStream = new LargeDatasetStream(1000000); 
    await processLargeDataStream(historyStream);
    console.log("[SYSTEM] Шаг 1 завершен. Переход к обработке данных в реальном времени.\n");
    // ------------------------------------------------------------------------------

    const sensorStream = generateSensorData();

    const processData = (data) => {
        let priority = 1;
        
        if (data.type === 'temperature' && data.value > 80) priority = 10;
        if (data.type === 'pressure' && (data.value > 1050 || data.value < 950)) priority = 10;

        queue.enqueue(data, priority);
        const marker = priority === 10 ? '[CRITICAL]' : '[NORMAL]  ';
        console.log(`[В очередь] ${marker} Пакет ID: ${data.packetId.toString().padStart(3)} | Тип: ${data.type.padEnd(11)} | Значение: ${data.value}`);

        if (queue.size() >= 3) {
            console.log('\n--- Воркер начал обработку очереди ---');
            while (!queue.isEmpty()) {
                const task = queue.dequeue('highest');
                const taskMarker = task.priority === 10 ? '[CRITICAL]' : '[NORMAL]  ';
                
                // Вызываем функцию. Теперь она будет сама логировать свои аргументы и время выполнения!
                const risk = memoizedRiskCalculation(task.item.value);
                
                console.log(`[Выполнено] Пакет ID: ${task.item.packetId.toString().padStart(3)} | Статус: ${taskMarker} | Оценка риска: ${risk}`);

                if (risk === "HIGH_DANGER") {
                    alertSystem.triggerAlarm(task.item);
                }
            }
            console.log('--------------------------------------\n');
        }
    };

    console.log("[INFO] Чтение данных с датчиков (тайм-аут 20 секунд)...");
    await consumeWithTimeout(sensorStream, 20, processData);

    await alertSystem.sendSummaryReport();
    
    console.log("[INFO] Работа системы временно остановлена.");
}

main();