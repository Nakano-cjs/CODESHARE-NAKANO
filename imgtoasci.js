/**

* ✧ Name     : Image to ASCII 
* ✧ Category : tools
* ✧ Desc     : Mengubah gambar menjadi teks ASCII (Rich UI & File)
* ✧ Credit   : Itsuki MD 
* ✧ Upgrade  : AlwaysLennz
* ✧ Type: CJS
  */

const crypto = require('crypto')
const { createCanvas, loadImage } = require('@napi-rs/canvas')

const pluginConfig = {
name: 'imagetoasci',
alias: ['ascii', 'toascii', 'img2ascii'],
category: 'tools',
description: 'Mengubah gambar menjadi seni teks ASCII (Rich UI & File)',
usage: '.ascii text <lebar> | .ascii file <lebar> (reply foto)',
example: '.ascii text 80',
isOwner: false,
isPremium: false,
isGroup: false,
isPrivate: false,
cooldown: 10,
energi: 1,
isEnabled: true
}

const ASCII_CHARS = '@#S%?+;:,. '
const ASCII_CHARS_INVERT = ' .:;+?%S#@'

// ==========================================
// CORE: IMAGE TO ASCII
// ==========================================

async function imageToAscii(buffer, width = 80, invert = false) {
const chars = invert ? ASCII_CHARS_INVERT : ASCII_CHARS
const img = await loadImage(buffer)

const aspectRatio = img.height / img.width
const height = Math.max(1, Math.floor(width * aspectRatio * 0.5))

const canvas = createCanvas(width, height)
const ctx = canvas.getContext('2d')

ctx.fillStyle = '#ffffff'
ctx.fillRect(0, 0, width, height)
ctx.drawImage(img, 0, 0, width, height)

const imageData = ctx.getImageData(0, 0, width, height)
const pixels = imageData.data

let ascii = ''

for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4
        const r = pixels[idx]
        const g = pixels[idx + 1]
        const b = pixels[idx + 2]

        const brightness = 0.299 * r + 0.587 * g + 0.114 * b
        const charIndex = Math.floor((brightness / 255) * (chars.length - 1))

        ascii += chars[charIndex]
    }

    ascii += '\n'
}

return ascii

}

// ==========================================
// RICH MESSAGE PAYLOAD
// ==========================================

const DEFAULT_BOT_JID = '867051314767696@bot'
const KAPABILITAS = [34, 58, 29, 1, 67, 60, 55, 8]

const hex = n =>
Array.from(
{ length: n },
() => Math.floor(Math.random() * 16).toString(16)
).join('')

const randomResponseId = () =>
"${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}"

function buildRichHtmlPayload(html, title = 'Card') {
return {
messageContextInfo: {
deviceListMetadata: {},
deviceListMetadataVersion: 2,
botMetadata: {
capabilityMetadata: {
capabilities: KAPABILITAS
}
}
},

    botForwardedMessage: {
        message: {
            richResponseMessage: {
                messageType: 1,

                submessages: [{
                    messageType: 2,
                    messageText: title
                }],

                unifiedResponse: {
                    data: Buffer.from(JSON.stringify({
                        response_id: randomResponseId(),
                        sections: [{
                            view_model: {
                                primitive: {
                                    __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                    payload: html,
                                    trusted_sources: []
                                },
                                __typename: 'GenAISingleLayoutViewModel'
                            }
                        }]
                    })).toString('base64')
                },

                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedAiBotMessageInfo: {
                        botJid: DEFAULT_BOT_JID
                    },
                    forwardOrigin: 4
                }
            }
        }
    }
}

}

// ==========================================
// RICH ASCII UI + COPY BUTTON
// ==========================================

async function sendRichAscii(sock, m, asciiText, width, lines, total) {
const safeAscii = asciiText
.replace(/&/g, '&')
.replace(/</g, '<')
.replace(/>/g, '>')

const html = `

<style>
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    background: #0d1117;
    color: #c9d1d9;
    font-family: Arial, sans-serif;
    padding: 12px;
}

.card {
    max-width: 100%;
    border-radius: 16px;
    overflow: hidden;
    background: #161b22;
    border: 1px solid #30363d;
    box-shadow: 0 8px 24px rgba(0,0,0,.5);
}

.header {
    padding: 14px 16px;
    background: #21262d;
    border-bottom: 1px solid #30363d;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.title {
    font-size: 14px;
    font-weight: 800;
    color: #58a6ff;
}

.meta {
    font-size: 11px;
    color: #8b949e;
}

.code-box {
    padding: 16px;
    overflow-x: auto;
    overflow-y: auto;
    max-height: 500px;
    background: #0d1117;
}

pre {
    font-family: monospace;
    font-size: 10px;
    line-height: 1.2;
    color: #c9d1d9;
    white-space: pre;
    user-select: text;
}

.actions {
    padding: 14px;
    background: #161b22;
    border-top: 1px solid #30363d;
}

.copy-btn {
    display: block;
    width: 100%;
    padding: 14px;
    border: 1px solid #2ea043;
    border-radius: 11px;
    background: linear-gradient(135deg, #238636, #2ea043);
    color: white;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    transition: all .2s ease;
}

.copy-btn:active {
    transform: scale(.96);
}

.copy-btn.copied {
    background: linear-gradient(135deg, #0969da, #218bff);
    border-color: #58a6ff;
}

.status {
    margin-top: 10px;
    text-align: center;
    font-size: 11px;
    color: #8b949e;
    min-height: 14px;
}

.footer {
    padding: 12px;
    background: #21262d;
    border-top: 1px solid #30363d;
    font-size: 10px;
    color: #8b949e;
    text-align: center;
}
</style><div class="card"><div class="header">
    <span class="title">🖼️ ASCII ART PRO</span>
    <span class="meta">${width} × ${lines}</span>
</div>

<div class="code-box">
    <pre id="ascii-result">${safeAscii}</pre>
</div>

<div class="actions">

    <button
        class="copy-btn"
        id="copy-ascii"
        onclick="copyAscii()">

        📋 COPY ASCII

    </button>

    <div class="status" id="copy-status">
        Tap tombol untuk menyalin ASCII.
    </div>

</div>

<div class="footer">
    GENERATED BY ITSUKI MD • IMAGE TO ASCII
    <br>
    ${total.toLocaleString('id-ID')} CHARACTERS
</div>

</div><script>
function copyAscii() {
    var btn = document.getElementById('copy-ascii');
    var status = document.getElementById('copy-status');
    var element = document.getElementById('ascii-result');

    if (!element) return;

    var text = element.textContent || '';

    function success() {
        btn.innerHTML = '✅ BERHASIL DISALIN!';
        btn.classList.add('copied');
        status.innerHTML = 'ASCII berhasil disalin! ✨';

        setTimeout(function() {
            btn.innerHTML = '📋 COPY ASCII';
            btn.classList.remove('copied');
            status.innerHTML = 'Tap tombol untuk menyalin ASCII.';
        }, 2500);
    }

    function fallback() {
        try {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.left = '-9999px';

            document.body.appendChild(area);
            area.select();
            area.setSelectionRange(0, area.value.length);

            var copied = document.execCommand('copy');

            document.body.removeChild(area);

            if (copied) {
                success();
            } else {
                throw new Error('Copy failed');
            }
        } catch (e) {
            btn.innerHTML = '❌ COPY TIDAK DIDUKUNG';
            status.innerHTML = 'Silakan salin teks secara manual.';
        }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(success)
            .catch(fallback);
    } else {
        fallback();
    }
}
</script>`

try {
    const payload = buildRichHtmlPayload(html, 'ASCII Art')

    await sock.relayMessage(m.chat, payload, {})

    return true
} catch (e) {
    console.error('[ASCII RICH] Failed:', e.message)
    return false
}

}

// ==========================================
// MAIN HANDLER
// ==========================================

async function handler(m, { sock }) {
try {
const p = m.prefix || '.'
const args = (m.args || []).join(' ').trim().split(/\s+/)
const target = m.quoted || m

    const mime = (
        target.mimetype ||
        target.msg?.mimetype ||
        target.message?.imageMessage?.mimetype ||
        ''
    ).toLowerCase()

    const isImage =
        target.mtype === 'imageMessage' ||
        target.type === 'image' ||
        target.isImage ||
        mime.startsWith('image/')

    if (!isImage) {
        return m.reply(
            `✦ *IMAGE TO ASCII* ✦\n` +
            `> _Ubah gambar jadi seni teks ASCII!_\n\n` +

            `╭┈┈⬡ 「 *CARA PAKAI* 」\n` +
            `┃ 1. Kirim atau *Reply* sebuah foto\n` +
            `┃ 2. Ketik salah satu command di bawah\n` +
            `╰┈┈⬡\n\n` +

            `╭┈┈⬡ 「 *2 VERSI* 」\n` +
            `┃ 📝 *Teks (Rich UI + Copy)*\n` +
            `┃ ◦ \`${p}ascii text\`\n` +
            `┃ ◦ \`${p}ascii text 80\`\n` +
            `┃\n` +
            `┃ 📁 *File (.txt)*\n` +
            `┃ ◦ \`${p}ascii file\`\n` +
            `┃ ◦ \`${p}ascii file 120\`\n` +
            `╰┈┈⬡\n\n` +

            `_Tips: Tambahkan 'invert' jika hasil terbalik._\n\n` +
            `「推しの子」`
        )
    }

    const isFileMode = args.some(a =>
        /file|doc|document|txt/i.test(a)
    )

    const widthArg = args.find(a => /^\d+$/.test(a))

    const width = Math.min(
        150,
        Math.max(30, parseInt(widthArg) || 80)
    )

    const invert = args.some(a => /invert|balik/i.test(a))

    await m.react('🕕')

    const loadingMsg = await m.reply(
        `⏳ *Memproses gambar ke ASCII...*\n` +
        `> Mode: *${isFileMode ? 'File (.txt)' : 'Rich Teks'}*\n` +
        `> Lebar: *${width}* karakter`
    )

    let imageBuffer

    if (typeof target.download === 'function') {
        imageBuffer = await target.download()
    } else if (typeof target.downloadMedia === 'function') {
        imageBuffer = await target.downloadMedia()
    } else if (typeof sock.downloadMediaMessage === 'function') {
        imageBuffer = await sock.downloadMediaMessage(
            target.fakeObj || target
        )
    }

    if (!imageBuffer || !imageBuffer.length) {
        throw new Error('Gagal mengunduh gambar.')
    }

    const asciiArt = await imageToAscii(
        imageBuffer,
        width,
        invert
    )

    await sock.sendMessage(m.chat, {
        delete: loadingMsg.key
    }).catch(() => {})

    const totalChars = asciiArt.replace(/\n/g, '').length
    const totalLines = asciiArt.trimEnd().split('\n').length

    // ==========================================
    // FILE MODE
    // ==========================================

    if (isFileMode) {
        const fileName = `ascii_art_${Date.now()}.txt`
        const fileBuffer = Buffer.from(asciiArt, 'utf-8')

        await sock.sendMessage(m.chat, {
            document: fileBuffer,
            mimetype: 'text/plain',
            fileName: fileName,

            caption:
                `✦ *ASCII ART (FILE)* ✦\n\n` +
                `> 📐 Dimensi: ${width} x ${totalLines}\n` +
                `> 🔤 Total: ${totalChars.toLocaleString('id-ID')} karakter\n` +
                `> 📁 Ukuran: ${(fileBuffer.length / 1024).toFixed(2)} KB\n\n` +
                `_Buka file di teks editor dengan font monospace._`

        }, {
            quoted: m
        })

        return m.react('✅')
    }

    // ==========================================
    // RICH MESSAGE MODE
    // ==========================================

    let finalAscii = asciiArt

    if (finalAscii.length > 50000) {
        finalAscii = finalAscii.substring(0, 50000) +
            '\n... (dipotong, gunakan mode file untuk hasil lengkap)'
    }

    const richSuccess = await sendRichAscii(
        sock,
        m,
        finalAscii,
        width,
        totalLines,
        totalChars
    )

    if (!richSuccess) {
        console.log('[ASCII] Rich message gagal, fallback ke text.')

        const payload =
            `✦ *ASCII ART (TEXT)* ✦\n` +
            `> 📐 Dimensi: ${width} x ${totalLines}\n` +
            `> 🔤 Total: ${totalChars.toLocaleString('id-ID')} karakter\n\n` +
            '```\n' +
            finalAscii +
            '\n```'

        await sock.sendMessage(m.chat, {
            text: payload
        }, {
            quoted: m
        })
    }

    await m.react('✅')

} catch (error) {
    console.error('[ASCII ERROR]', error)

    await m.react('❌')

    await m.reply(
        `❌ Gagal memproses: ${error?.message || String(error)}`
    )
}

}

module.exports = {
config: pluginConfig,
handler
        }
