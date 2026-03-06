/*Generator Function (Task 1)*/
function* generateSensorData() {
    let packetId = 1;
    const types = ['temperature', 'humidity', 'pressure'];

    while (true) {
        const type = types[Math.floor(Math.random() * types.length)];
        let value = 0;
        
        if (type === 'temperature') value = (Math.random() * 100).toFixed(1);
        if (type === 'humidity') value = (Math.random() * 100).toFixed(0);
        if (type === 'pressure') value = (900 + Math.random() * 200).toFixed(0);

        yield {
            packetId: packetId++,
            type: type,
            value: Number(value),
            timestamp: Date.now()
        };
    }
}

/*Timeout Iterator Function */
async function consumeWithTimeout(iterator, timeoutSeconds, processingTask) {
    const startTime = Date.now();
    const timeoutMs = timeoutSeconds * 1000;
    
    for (const item of iterator) {
        const currentTime = Date.now();
        if (currentTime - startTime >= timeoutMs) {
            console.log(`[Timeout] Прошло ${timeoutSeconds} секунд. Остановка.`);
            break;
        }

        processingTask(item);

        // Искусственная задержка (2секунды)
        await new Promise(resolve => setTimeout(resolve, 2000)); 
    }
}

module.exports = {
    generateSensorData,
    consumeWithTimeout
};