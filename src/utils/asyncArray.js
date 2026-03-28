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