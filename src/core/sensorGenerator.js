/*Generator Function*/
function* generateSensorData() {
    let id = 1;
    const types = ['temperature', 'humidity', 'pressure'];

    while (true) {
        const type = types[Math.floor(Math.random() * types.length)];
        let value = 0;
        
        if (type === 'temperature') value = (Math.random() * 100).toFixed(1);
        if (type === 'humidity') value = (Math.random() * 100).toFixed(0);
        if (type === 'pressure') value = (900 + Math.random() * 200).toFixed(0);

        yield {
            id: id++,
            type: type,
            value: Number(value),
            timestamp: Date.now()
        };
    }
}

module.exports = {
    generateSensorData
};