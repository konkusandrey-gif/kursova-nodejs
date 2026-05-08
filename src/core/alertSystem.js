/* Lab 7 & 8: Reactive Communication + Auth Proxy Integration */
const EventEmitter = require('events');
const nodemailer = require('nodemailer'); //Подключаем библиотеку для почты
const { TargetAPI, AuthProxy } = require('../api/authProxy'); // Импортируем прокси

// Создаем инстансы для имитации сетевого запроса
const targetApi = new TargetAPI();
const proxy = new AuthProxy(targetApi);

class AlertSystem extends EventEmitter {
    constructor() {
        super();
        this.incidentReport = []; // Создаем "корзину" для сбора аварий
        this.setupListeners();
    }

    setupListeners() {
        this.on('CRITICAL_ALARM', async (data) => {
            console.log(`[ALERT SYSTEM] ВНИМАНИЕ! КРИТИЧЕСКИЙ ПОКАЗАТЕЛЬ!`);
            console.log(`[ALERT SYSTEM] Датчик: ${data.type} | Значение: ${data.value}`);

            // Записываем поломку в корзину перед отправкой на прокси
            this.incidentReport.push(data);

            // Lab 8 : Отправляем данные во внешнюю систему через защищенный прокси
            await proxy.makeRequest('/cloud-api/v1/alerts', {
                sensor: data.type,
                val: data.value,
                ts: Date.now()
            });

            console.log(`[ALERT SYSTEM] Протокол аварийной остановки инициирован.\n`);
        });

        this.on('SYSTEM_INFO', (message) => {
            console.log(`[SYSTEM] Инфо: ${message}`);
        });
    }

    triggerAlarm(sensorData) {
        this.emit('CRITICAL_ALARM', sensorData);
    }

    // Добавляем метод, который отправит письмо в самом конце работы программы
    async sendSummaryReport() {
        const incidentCount = this.incidentReport.length;

        if (incidentCount === 0) {
            console.log("\n[EMAIL] Система работает стабильно. Письмо не отправлено.");
            return;
        }

        console.log(`\n[EMAIL] Подключение к серверам Google... Отправка отчета (${incidentCount} аварий)...`);

        let urgency = incidentCount > 5 ? "КРИТИЧЕСКАЯ УГРОЗА" : "ВНИМАНИЕ";
        let emailBody = `Статус системы: ${urgency}\n`;
        emailBody += `Уважаемый администратор,\n\n`;
        emailBody += `За время последней сессии мониторинга было зафиксировано аварий: ${incidentCount}.\n\n`;
        emailBody += `Детализация сбоев:\n`;
        emailBody += `--------------------------------------------------\n`;
        
        this.incidentReport.forEach((incident, index) => {
            emailBody += `${index + 1}. [${incident.type.toUpperCase()}] критическое значение: ${incident.value}\n`;
        });
        
        emailBody += `--------------------------------------------------\n`;
        emailBody += `Пожалуйста, срочно направьте ремонтную бригаду для диагностики оборудования.\n\n`;
        emailBody += `С уважением,\nАвтоматическая система мониторинга IoT-Engine.`;

        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { 
                    user: process.env.EMAIL_USER, 
                    pass: process.env.EMAIL_PASS 
                },
            });

            const info = await transporter.sendMail({
                from: '"IoT Сервер Безопасности" <' + process.env.EMAIL_USER + '>',
                to: process.env.ADMIN_EMAIL,
                subject: `🚨 [IoT-Авария] Зафиксировано поломок: ${incidentCount}`,
                text: emailBody,
            });

            console.log(`[EMAIL] УСПЕХ! Письмо доставлено на ${process.env.ADMIN_EMAIL}`);
        } catch (error) {
            console.log(`[EMAIL] Ошибка отправки реальной почты: ${error.message}\n`);
            console.log(`[ПОДСКАЗКА] Проверьте правильность EMAIL_USER и EMAIL_PASS в файле .env`);
        }
    }
}

module.exports = new AlertSystem();