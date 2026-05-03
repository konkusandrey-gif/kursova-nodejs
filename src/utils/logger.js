/*Lab 9: Implementing a Logging Decorator with Configurable Log Levels*/

function withLogging(logLevel = 'INFO') {
    // Вес уровней логирования (чтобы ERROR не блокировался, если стоит INFO)
    const levels = { DEBUG: 1, INFO: 2, ERROR: 3 };
    const currentLevelWeight = levels[logLevel] || 2;

    // Возвращаем функцию-декоратор, которая принимает целевую функцию
    return function decorator(fn) {
        
        // Возвращаем новую (обернутую) функцию
        return function wrapper(...args) {
            const startTime = Date.now();
            const timestamp = new Date().toISOString();

            // Внутренняя функция для вывода лога
            const printLog = (level, result, isError = false) => {
                if (levels[level] < currentLevelWeight) return; // Фильтрация по уровню

                const execTime = Date.now() - startTime;
                const formattedArgs = JSON.stringify(args);
                const formattedOutput = isError ? result.message : JSON.stringify(result);
                const funcName = fn.name || 'anonymous_function';

                console.log(`[LOG:${level}] ${timestamp} | Fn: ${funcName} | Args: ${formattedArgs} | Output: ${formattedOutput} | Time: ${execTime}ms`);
            };

            try {
                const result = fn.apply(this, args);
                
                // Проверяем, асинхронная ли это функция (вернула ли она Promise)
                if (result instanceof Promise) {
                    return result
                        .then(val => { printLog('INFO', val); return val; })
                        .catch(err => { printLog('ERROR', err, true); throw err; });
                }
                
                // Если синхронная
                printLog('INFO', result);
                return result;
                
            } catch (error) {
                printLog('ERROR', error, true);
                throw error;
            }
        };
    };
}

module.exports = withLogging;