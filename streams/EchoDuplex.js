const { Duplex } = require('stream');

class EchoDuplex extends Duplex {
    _read(size) {
      
        this.push(null);
    }

    _write(chunk, encoding, callback) {
        const input = chunk.toString();

        const output = "Server trả về: " + input;

        this.push(output); 
        callback();
    }
}

module.exports = EchoDuplex;