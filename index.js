const { TextDecoder } = require('bare-encoding')

exports.StringDecoder = class StringDecoder {
  constructor(encoding = 'utf8') {
    // Node.js keeps a leading byte order mark, which TextDecoder removes by default.
    this._decoder = new TextDecoder(encoding, { ignoreBOM: true })
  }

  write(buffer) {
    if (typeof buffer === 'string') return buffer

    return this._decoder.decode(buffer, { stream: true })
  }

  end(buffer) {
    let result = ''

    if (buffer !== undefined) result = this.write(buffer)

    return result + this._decoder.decode()
  }
}
