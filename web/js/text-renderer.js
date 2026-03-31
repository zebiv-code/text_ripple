import { ALICE_TEXT } from './text-content.js';

const BASE_FONT_SIZE = 20;
const BASE_LINE_HEIGHT = 32;
const BASE_MARGIN = 60;
const BASE_PARAGRAPH_SPACING = 16;
const FONT_FAMILY = '"EB Garamond", "Georgia", serif';

export function renderTextToCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    const fontSize = BASE_FONT_SIZE * dpr;
    const lineHeight = BASE_LINE_HEIGHT * dpr;
    const margin = BASE_MARGIN * dpr;
    const paraSpacing = BASE_PARAGRAPH_SPACING * dpr;

    ctx.fillStyle = '#f5f0e8';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#2a2420';
    ctx.font = `${fontSize}px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';

    const maxWidth = width - margin * 2;
    const paragraphs = ALICE_TEXT.split('\n\n');
    let y = margin;

    drawTitle(ctx, width, y, dpr);
    y += 70 * dpr;
    drawRule(ctx, width, y, dpr);
    y += 30 * dpr;
    drawChapterHeading(ctx, width, y, dpr);
    y += 50 * dpr;

    for (const para of paragraphs) {
        if (y > height - margin) break;
        y = drawParagraph(ctx, para, margin, y, maxWidth, fontSize, lineHeight, dpr);
        y += paraSpacing;
    }

    return canvas;
}

function drawTitle(ctx, width, y, dpr) {
    ctx.save();
    ctx.font = `600 ${36 * dpr}px ${FONT_FAMILY}`;
    ctx.fillStyle = '#1a1410';
    ctx.textAlign = 'center';
    ctx.fillText("Alice's Adventures in Wonderland", width / 2, y);
    ctx.font = `italic ${18 * dpr}px ${FONT_FAMILY}`;
    ctx.fillStyle = '#5a504a';
    ctx.fillText('by Lewis Carroll', width / 2, y + 42 * dpr);
    ctx.restore();
}

function drawRule(ctx, width, y, dpr) {
    ctx.save();
    ctx.strokeStyle = '#c0b8a8';
    ctx.lineWidth = dpr;
    const ruleWidth = 200 * dpr;
    ctx.beginPath();
    ctx.moveTo((width - ruleWidth) / 2, y);
    ctx.lineTo((width + ruleWidth) / 2, y);
    ctx.stroke();
    ctx.restore();
}

function drawChapterHeading(ctx, width, y, dpr) {
    ctx.save();
    ctx.font = `500 ${15 * dpr}px ${FONT_FAMILY}`;
    ctx.fillStyle = '#6a6058';
    ctx.textAlign = 'center';
    ctx.letterSpacing = `${4 * dpr}px`;
    ctx.fillText('CHAPTER I', width / 2, y);
    ctx.font = `italic 500 ${20 * dpr}px ${FONT_FAMILY}`;
    ctx.fillStyle = '#4a4038';
    ctx.letterSpacing = '0px';
    ctx.fillText('Down the Rabbit-Hole', width / 2, y + 24 * dpr);
    ctx.restore();
}

function drawParagraph(ctx, text, x, y, maxWidth, fontSize, lineHeight, dpr) {
    ctx.save();
    ctx.font = `${fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2a2420';

    const firstLineIndent = 30 * dpr;
    const words = text.split(/\s+/);
    let line = '';
    let lineIndex = 0;

    for (let i = 0; i < words.length; i++) {
        const testLine = line ? line + ' ' + words[i] : words[i];
        const indent = lineIndex === 0 ? firstLineIndent : 0;
        const metrics = ctx.measureText(testLine);

        if (metrics.width > maxWidth - indent && line) {
            if (lineIndex === 0) {
                ctx.fillText(line, x + firstLineIndent, y);
            } else {
                justifyLine(ctx, line, x, y, maxWidth);
            }
            line = words[i];
            y += lineHeight;
            lineIndex++;
        } else {
            line = testLine;
        }
    }

    if (line) {
        const indent = lineIndex === 0 ? firstLineIndent : 0;
        ctx.fillText(line, x + indent, y);
        y += lineHeight;
    }

    ctx.restore();
    return y;
}

function justifyLine(ctx, text, x, y, maxWidth) {
    const words = text.split(' ');
    if (words.length <= 1) {
        ctx.fillText(text, x, y);
        return;
    }

    const totalWordWidth = words.reduce((sum, w) => sum + ctx.measureText(w).width, 0);
    const totalSpace = maxWidth - totalWordWidth;
    const spaceWidth = totalSpace / (words.length - 1);

    let currentX = x;
    for (let i = 0; i < words.length; i++) {
        ctx.fillText(words[i], currentX, y);
        currentX += ctx.measureText(words[i]).width + spaceWidth;
    }
}
