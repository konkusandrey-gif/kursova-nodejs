const PriorityQueue = require('./core/priorityQueue');
const { generateSensorData, consumeWithTimeout } = require('./core/sensorGenerator');

const queue = new PriorityQueue();

async function main() {
    console.log("[INFO] Запуск IoT Backend Engine...");
    
    const sensorStream = generateSensorData();

    const processData = (data) => {
        // Оцениваем приоритет входящих данных
        let priority = 1; // По умолчанию приоритет низкий (обычный лог)
        
        // Симулируем критические ситуации (пожар или скачок давления)
        if (data.type === 'temperature' && data.value > 80) priority = 10;
        if (data.type === 'pressure' && (data.value > 1050 || data.value < 950)) priority = 10;

        // Кладем пакет в очередь
        queue.enqueue(data, priority);
        const marker = priority === 10 ? '[CRITICAL]' : '[NORMAL]  ';
        console.log(`[В очередь] ${marker} Пакет ID: ${data.packetId.toString().padStart(3)} | Тип: ${data.type.padEnd(11)} | Значение: ${data.value}`);

        //Обрабатываем очередь пачками по 3 элемента (чтобы увидеть сортировку)
        if (queue.size() >= 3) {
            console.log('\n--- Воркер начал обработку очереди ---');
            while (!queue.isEmpty()) {
                // Всегда забираем самый важный элемент (highest)
                const task = queue.dequeue('highest');
                const taskMarker = task.priority === 10 ? '[CRITICAL]' : '[NORMAL]  ';
                
                console.log(`[Выполнено] Пакет ID: ${task.item.packetId.toString().padStart(3)} | Статус: ${taskMarker}`);
            }
            console.log('--------------------------------------\n');
        }
    };

    console.log("[INFO] Чтение данных с датчиков (тайм-аут 20 секунд)...");
    await consumeWithTimeout(sensorStream, 20, processData);
    
    console.log("[INFO] Работа системы временно остановлена (сработал тайм-аут).");
}

main();