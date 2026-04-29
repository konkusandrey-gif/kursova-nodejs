/*Lab 8: Implementing an Authentication Proxy for an API Service*/

// 1. Имитация внешнего (целевого) API-сервиса
class TargetAPI {
    async sendData(endpoint, data, headers = {}) {
        // Проверяем, есть ли в заголовках правильный токен
        if (headers['Authorization'] === 'Bearer VALID_SECRET_TOKEN') {
            return { status: 200, message: 'OK' };
        } else {
            throw new Error('401 Unauthorized');
        }
    }
}

// 2. Наш Прокси-сервис, который оборачивает запросы
class AuthProxy {
    constructor(targetApi) {
        this.target = targetApi;
        // В реальном проекте этот ключ брался бы из скрытого файла .env
        this.apiToken = 'VALID_SECRET_TOKEN'; 
    }

    // Главный метод проксирования запроса
    async makeRequest(endpoint, data) {
        console.log(`[PROXY] Перехват запроса на ${endpoint}. Инъекция токена авторизации...`);
        
        // Автоматически добавляем нужные заголовки
        const headersWithAuth = {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
        };

        try {
            // Передаем измененный запрос реальному API
            const response = await this.target.sendData(endpoint, data, headersWithAuth);
            console.log(`[PROXY] Успех: Сервер принял данные (Статус ${response.status})`);
            return response;
        } catch (error) {
            console.log(`[PROXY] Ошибка отправки: ${error.message}`);
        }
    }
}

module.exports = {
    TargetAPI,
    AuthProxy
};