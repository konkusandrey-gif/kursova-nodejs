const PriorityQueue = require('./core/priorityQueue');
const { generateSensorData, consumeWithTimeout } = require('./core/sensorGenerator');
const memoizeWithLRU = require('./utils/memoize'); // lab 3

const queue = new PriorityQueue();

// Имитация очень сложной функции, которую нужно кэшировать
function calculateRiskLevel(value) {
    // Искусственно нагружаем процессор (имитация сложных вычислений)
    let temp = 0;
    for (let i = 0; i < 10000000; i++) {
        temp += Math.random();
    }
    
    if (value > 80) return "HIGH_DANGER";
    if (value > 50) return "MEDIUM_RISK";
    return "SAFE";
}

// Оборачиваем функцию в наш кэш (лимит кэша:50 элементов)
const memoizedRiskCalculation = memoizeWithLRU(calculateRiskLevel, 50);

async function main() {
    console.log("[INFO] Запуск IoT Backend Engine...");
    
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
                
                //Lab3: Вычисляем риск с использованием кэша
                const risk = memoizedRiskCalculation(task.item.value);
                
                console.log(`[Выполнено] Пакет ID: ${task.item.packetId.toString().padStart(3)} | Статус: ${taskMarker} | Оценка риска: ${risk}`);
            }
            console.log('--------------------------------------\n');
        }
    };

    console.log("[INFO] Чтение данных с датчиков (тайм-аут 20 секунд)...");
    await consumeWithTimeout(sensorStream, 20, processData);
    
    console.log("[INFO] Работа системы временно остановлена.");
}

main();