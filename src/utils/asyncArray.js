/* lab 5: Async Array Function Variants (фильтрация данных)*/

// Промис-ориентированная версия с поддержкой AbortController
async function asyncFilter(array, predicate, signal) {
    const results = await Promise.all(array.map(async (item) => {
        if (signal && signal.aborted) {
            throw new Error("Operation aborted");
        }
        return await predicate(item);
    }));

    return array.filter((_, index) => results[index]);
}

module.exports = {
    asyncFilter
};

// 2. Версия на колбэках (Callback-based)
function asyncFilterCb(array, predicate, callback) {
    let completed = 0;
    const results = new Array(array.length);
    const errors = [];

    if (array.length === 0) {
        return callback(null, []);
    }

    array.forEach((item, index) => {
        predicate(item, (err, isValid) => {
            if (err) errors.push(err);
            results[index] = isValid;
            completed++;

            if (completed === array.length) {
                if (errors.length > 0) return callback(errors, null);
                const filtered = array.filter((_, idx) => results[idx]);
                callback(null, filtered);
            }
        });
    });
}

module.exports = {
    asyncFilter,
    asyncFilterCb
};