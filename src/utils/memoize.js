/*Lab3: Implementing a Memoization Function with LRU cache*/
function memoizeWithLRU(fn, maxSize = 100) {
    const cache = new Map();

    return function (...args) {
        const key = JSON.stringify(args);

        if (cache.has(key)) {
            console.log(`[Cache] Взято из кэша для ключа: ${key}`);
            const value = cache.get(key);
            cache.delete(key);
            cache.set(key, value);
            return value;
        }

        // console.log(`[Cache] Вычисление нового значения для ключа: ${key}`);
        const result = fn(...args);

        if (cache.size >= maxSize) {
            const oldestKey = cache.keys().next().value;
            // console.log(`[Cache] Переполнение. Удаление старого ключа: ${oldestKey}`);
            cache.delete(oldestKey);
        }

        cache.set(key, result);
        return result;
    };
}

module.exports = memoizeWithLRU;