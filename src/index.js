const { generateSensorData, consumeWithTimeout } = require('./core/sensorGenerator');

async function main() {
    console.log("Запуск IoT Backend Engine...");
    
    // Создаем экземпляр генератора
    const sensorStream = generateSensorData();

    // Простая функция обработки (пока просто выводим красиво в консоль)
    const processData = (data) => {
        // padEnd(11) просто выравнивает текст пробелами, чтобы табличка была ровной
        console.log(`[Сенсор] ID: ${data.packetId.toString().padStart(3)} | Тип: ${data.type.padEnd(11)} | Значение: ${data.value}`);
    };

    // Запускаем чтение данных. Тайм-аут: 20 секунд.
    console.log("Чтение данных с датчиков (тайм-аут 20 секунд)...");
    await consumeWithTimeout(sensorStream, 20, processData);
    
    console.log("Работа системы временно остановлена (сработал тайм-аут).");
}

main();