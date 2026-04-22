/*Lab 6: Large Data Processing with Streams or Async Iterators*/
const { Readable } = require('stream');

// Создаем стрим, который генерирует "огромный" объем данных (например, 1 миллион записей).
// В памяти одновременно находится только крошечный кусочек (chunk).
class LargeDatasetStream extends Readable {
    constructor(totalRecords, options) {
        super({ ...options, objectMode: true });
        this.totalRecords = totalRecords;
        this.currentRecord = 0;
    }

    // Метод _read вызывается внутренними механизмами Node.js, когда стрим готов принять еще данные
    _read() {
        if (this.currentRecord >= this.totalRecords) {
            this.push(null); // null означает конец потока
            return;
        }

        // Отдаем данные пачками по 100 штук
        const chunk = [];
        const chunkSize = Math.min(100, this.totalRecords - this.currentRecord);

        for (let i = 0; i < chunkSize; i++) {
            this.currentRecord++;
            chunk.push({
                recordId: this.currentRecord,
                value: (Math.random() * 100).toFixed(2),
                status: 'historical_log'
            });
        }

        // Проталкиваем пачку данных в поток
        this.push(chunk);
    }
}

// 2. Асинхронный итератор для потребления стрима
async function processLargeDataStream(stream) {
    let processedCount = 0;
    
    console.log("[STREAM] Начинаем инкрементальную обработку огромного массива данных...");

    // Требование Lab 6: использование Async Iterator (for await ... of)
    for await (const chunk of stream) {
        // Мы обрабатываем данные, но они не накапливаются в памяти
        processedCount += chunk.length;
        
        // Для наглядности выводим лог каждые 100 000 записей
        if (processedCount % 100000 === 0) {
            console.log(`[STREAM] Обработано логов: ${processedCount}`);
        }
    }

    console.log(`[STREAM] Успешно завершено! Итого обработано: ${processedCount} записей без переполнения памяти.`);
    return processedCount;
}

module.exports = {
    LargeDatasetStream,
    processLargeDataStream
};