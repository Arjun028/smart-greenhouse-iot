import { EventEmitter } from 'events';
import { SerialPort } from 'serialport';

/**
 * SerialManager — wraps serialport with manual line buffering.
 *
 * WHY no ReadlineParser:
 *   ReadlineParser requires an exact delimiter match. On Windows, HC-05 via
 *   Bluetooth SPP can deliver \n, \r\n, or even bare \r depending on the BT
 *   stack and Arduino SoftwareSerial. Any mismatch means the parser NEVER fires.
 *
 *   Solution: listen to raw 'data' events, manually accumulate a string buffer,
 *   and split on \n — which handles \r\n, \n, and mixed streams correctly.
 */
export class SerialManager extends EventEmitter {
  private port: SerialPort | null = null;
  private rxBuffer = ''; // accumulates partial incoming data between chunks

  static async listPorts() {
    const ports = await SerialPort.list();
    console.log('[Serial] Available ports:', ports.map(p => p.path));
    return ports;
  }

  async open(path: string, baudRate: number): Promise<void> {
    if (this.port?.isOpen) {
      console.log('[Serial] Port already open — closing first.');
      await this.close();
    }

    this.rxBuffer = '';

    return new Promise((resolve, reject) => {
      console.log(`[Serial] Opening ${path} at ${baudRate} baud...`);

      this.port = new SerialPort({
        path,
        baudRate,
        autoOpen: false,
        dataBits: 8,
        stopBits: 1,
        parity: 'none',
      });

      // ── RAW DATA LISTENER ──────────────────────────────────────────────
      // Fires for every chunk of bytes the OS delivers from the COM port.
      // Chunks do NOT align with lines — a single println() may arrive as
      // multiple chunks, or multiple lines may arrive in one chunk.
      this.port.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');

        // Byte-level debug — visible in the Electron main process console
        console.log(
          `[Serial CHUNK] ${chunk.length} bytes | hex: ${chunk.toString('hex')} | text: "${text.replace(/\r/g, '\\r').replace(/\n/g, '\\n')}"`
        );

        // Append chunk to rolling buffer
        this.rxBuffer += text;

        // Split on \n — handles \n and \r\n equally
        const lines = this.rxBuffer.split('\n');

        // The last element is the incomplete (unterminated) fragment — keep it
        this.rxBuffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          // Strip \r and surrounding whitespace
          const line = rawLine.replace(/\r/g, '').trim();
          if (line.length === 0) continue;

          console.log(`[Serial LINE] "${line}" (${line.length} chars)`);
          this.emit('data', line);
        }
      });

      // ── ERROR HANDLER ──────────────────────────────────────────────────
      this.port.on('error', (err: Error) => {
        console.error(`[Serial ERROR] ${err.message}`);
        this.emit('error', err.message);
      });

      // ── CLOSE HANDLER ─────────────────────────────────────────────────
      this.port.on('close', () => {
        console.log('[Serial] Port closed / disconnected.');
        this.rxBuffer = '';
        this.emit('disconnect');
        this.port = null;
      });

      // ── OPEN ───────────────────────────────────────────────────────────
      this.port.open((err) => {
        if (err) {
          console.error(`[Serial] Cannot open ${path}: ${err.message}`);
          reject(new Error(`Cannot open ${path}: ${err.message}`));
        } else {
          console.log(`[Serial] ✓ ${path} open at ${baudRate} baud. Listening for data...`);
          resolve();
        }
      });
    });
  }

  async write(data: string): Promise<void> {
    if (!this.port?.isOpen) throw new Error('Port is not open');
    const display = data.replace(/\r/g, '\\r').replace(/\n/g, '\\n');
    console.log(`[Serial WRITE] "${display}"`);
    return new Promise((resolve, reject) => {
      this.port!.write(Buffer.from(data, 'utf8'), (err) => {
        if (err) reject(new Error(`Write failed: ${err.message}`));
        else resolve();
      });
    });
  }

  async close(): Promise<void> {
    this.rxBuffer = '';
    if (this.port?.isOpen) {
      return new Promise((resolve) => {
        this.port!.close(() => {
          this.port = null;
          resolve();
        });
      });
    }
    this.port = null;
  }
}
