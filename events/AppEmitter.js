const EventEmitter = require('events');
const fs = require('fs');

class AppEmitter extends EventEmitter {
    constructor() {
        super();

        this.on('bookRoom', (room) => {
            const log = `Đã đặt: ${room} - ${new Date()}\n`;
            fs.appendFileSync('./data/log.txt', log);
            console.log(log);
        });

        this.once('specialEvent', () => {
            console.log('Event chỉ chạy 1 lần');
        });
    }
}

module.exports = AppEmitter;