/* Lab8: Implementing an Authentication Proxy for an API Service*/

class TargetAPI {
    async sendData(endpoint, data, headers = {}) {
        // Теперь проверяем токен, который пришел из переменной окружения
        if (headers['Authorization'] === `Bearer ${process.env.API_SECRET_TOKEN}`) {
            return { status: 200, message: 'OK' };
        } else {
            throw new Error('401 Unauthorized');
        }
    }
}

class AuthProxy {
    constructor(targetApi) {
        this.target = targetApi;
        // Читаем токен из окружения сервера
        this.apiToken = process.env.API_SECRET_TOKEN; 
    }

    async makeRequest(endpoint, data) {
        console.log(`[PROXY] Перехват запроса на ${endpoint}. Инъекция токена из .env...`);
        
        const headersWithAuth = {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
        };

        try {
            const response = await this.target.sendData(endpoint, data, headersWithAuth);
            console.log(`[PROXY] Успех: Сервер принял данные (Статус ${response.status})`);
            return response;
        } catch (error) {
            console.log(`[PROXY] Ошибка авторизации: ${error.message}`);
        }
    }
}

module.exports = { TargetAPI, AuthProxy };