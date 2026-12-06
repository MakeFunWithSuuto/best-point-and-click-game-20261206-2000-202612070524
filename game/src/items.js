// Every object Pell can carry: its name, what she says looking at it, and its painted icon.
// Icons are drawn around their centre in a box `size` wide.
import { inked } from './actors/body.js';

function letterIcon(ctx, s, stamped) {
  inked(ctx, '#f1e6c8', (c) => c.rect(-s * 0.4, -s * 0.26, s * 0.8, s * 0.52));
  ctx.strokeStyle = '#b9a376';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-s * 0.4, -s * 0.26);
  ctx.lineTo(0, s * 0.06);
  ctx.lineTo(s * 0.4, -s * 0.26);
  ctx.stroke();
  inked(ctx, '#a3332f', (c) => c.arc(0, s * 0.05, s * 0.08, 0, Math.PI * 2), 1.5);
  if (stamped) {
    ctx.strokeStyle = '#2f4f8a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s * 0.24, -s * 0.12, s * 0.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.06, -s * 0.16);
    ctx.lineTo(s * 0.38, -s * 0.16);
    ctx.moveTo(s * 0.06, -s * 0.08);
    ctx.lineTo(s * 0.38, -s * 0.08);
    ctx.stroke();
  }
}

export const ITEMS = {
  matchbox: {
    name: 'Matchbox',
    look: 'Three matches left, and a striker worn to the card. Kept dry in my satchel.',
    icon(ctx, s) {
      inked(ctx, '#c84a32', (c) => c.rect(-s * 0.32, -s * 0.2, s * 0.64, s * 0.4));
      inked(ctx, '#e8d9b0', (c) => c.rect(-s * 0.22, -s * 0.12, s * 0.44, s * 0.24), 1.5);
      ctx.fillStyle = '#c84a32';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.1);
      ctx.quadraticCurveTo(s * 0.1, 0, 0, s * 0.09);
      ctx.quadraticCurveTo(-s * 0.1, 0, 0, -s * 0.1);
      ctx.fill();
    },
  },
  penny: {
    name: 'Copper Penny',
    look: 'A penny with a heron on it. Mum said keep one for luck, one for the telescope.',
    icon(ctx, s) {
      inked(ctx, '#c7793a', (c) => c.arc(0, 0, s * 0.27, 0, Math.PI * 2));
      ctx.strokeStyle = '#8a4a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.06, s * 0.1);
      ctx.lineTo(-s * 0.02, -s * 0.08);
      ctx.lineTo(s * 0.08, -s * 0.12);
      ctx.stroke();
    },
  },
  letter: {
    name: 'Unstamped Letter',
    look: '"To the Keeper of Hollowmere Light." No stamp, so by Wendle\'s rules it may not leave the office.',
    icon(ctx, s) {
      letterIcon(ctx, s, false);
    },
  },
  stampedLetter: {
    name: 'Postmarked Letter',
    look: 'Postmarked at last. Heavy, as if half the town had written in it.',
    icon(ctx, s) {
      letterIcon(ctx, s, true);
    },
  },
  photograph: {
    name: 'Old Photograph',
    look: 'The lighthouse crew, ten winters ago. The tallest one wears a hat as wide as a cartwheel.',
    icon(ctx, s) {
      inked(ctx, '#d8cba6', (c) => c.rect(-s * 0.34, -s * 0.28, s * 0.68, s * 0.56));
      ctx.fillStyle = '#6b6252';
      ctx.fillRect(-s * 0.27, -s * 0.21, s * 0.54, s * 0.36);
      ctx.fillStyle = '#2d2a24';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(-s * 0.2 + i * s * 0.16, -s * 0.06 - (i === 1 ? s * 0.06 : 0), s * 0.07, s * 0.2 + (i === 1 ? s * 0.06 : 0));
      ctx.fillRect(-s * 0.06, -s * 0.15, s * 0.2, s * 0.03);
    },
  },
  tideTable: {
    name: 'Tide Table',
    look: 'This winter\'s tides, hour by hour. High water tonight at nine bells.',
    icon(ctx, s) {
      inked(ctx, '#e9e0c6', (c) => c.rect(-s * 0.28, -s * 0.34, s * 0.56, s * 0.68));
      ctx.strokeStyle = '#2f6670';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = -s * 0.22; x <= s * 0.22; x += 2) {
        const y = Math.sin((x / s) * 14) * s * 0.08;
        if (x === -s * 0.22) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#7a6a50';
      ctx.fillRect(-s * 0.2, -s * 0.26, s * 0.3, 2);
      ctx.fillRect(-s * 0.2, s * 0.18, s * 0.4, 2);
    },
  },
  eelPie: {
    name: 'Eel Pie',
    look: 'Hot, crimped, and smelling powerfully of eel. Not for me.',
    icon(ctx, s) {
      inked(ctx, '#c98b45', (c) => c.ellipse(0, s * 0.06, s * 0.34, s * 0.18, 0, 0, Math.PI * 2));
      inked(ctx, '#e2a95a', (c) => c.ellipse(0, -s * 0.02, s * 0.3, s * 0.13, 0, 0, Math.PI * 2), 1.5);
      ctx.strokeStyle = '#a5682d';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * s * 0.08, -s * 0.08);
        ctx.lineTo(i * s * 0.08 + 3, s * 0.03);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(240,240,240,0.6)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.05, -s * 0.18);
      ctx.quadraticCurveTo(0, -s * 0.28, -s * 0.03, -s * 0.36);
      ctx.stroke();
    },
  },
  oilcan: {
    name: 'Oilcan',
    look: 'Tock\'s oilcan, with tooth marks on the handle now. Still half full of lamp oil.',
    icon(ctx, s) {
      inked(ctx, '#8b97a6', (c) => {
        c.moveTo(-s * 0.26, s * 0.24);
        c.lineTo(s * 0.12, s * 0.24);
        c.lineTo(s * 0.08, -s * 0.06);
        c.lineTo(-s * 0.22, -s * 0.06);
        c.closePath();
      });
      ctx.strokeStyle = '#10142a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s * 0.06, -s * 0.02);
      ctx.lineTo(s * 0.36, -s * 0.32);
      ctx.stroke();
      ctx.strokeStyle = '#8b97a6';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#10142a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-s * 0.08, -s * 0.12, s * 0.1, Math.PI, 0);
      ctx.stroke();
    },
  },
  bell: {
    name: 'Brass Ferry Bell',
    look: 'The ferry\'s bell. It tells the Rock a boat is coming, so no one rows out unannounced.',
    icon(ctx, s) {
      inked(ctx, '#d6a842', (c) => {
        c.moveTo(-s * 0.28, s * 0.2);
        c.quadraticCurveTo(-s * 0.24, -s * 0.28, 0, -s * 0.28);
        c.quadraticCurveTo(s * 0.24, -s * 0.28, s * 0.28, s * 0.2);
        c.closePath();
      });
      inked(ctx, '#8a6a24', (c) => c.arc(0, s * 0.26, s * 0.07, 0, Math.PI * 2), 1.5);
      ctx.strokeStyle = 'rgba(255,240,190,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, -s * 0.12);
      ctx.quadraticCurveTo(-s * 0.16, 0, -s * 0.18, s * 0.12);
      ctx.stroke();
    },
  },
  kiteString: {
    name: 'Kite String',
    look: 'A whole ball of waxed kite string, braided three-ply. Auntie Brine says that\'s how lamp wicks were made.',
    icon(ctx, s) {
      inked(ctx, '#e7d7a8', (c) => c.arc(0, 0, s * 0.24, 0, Math.PI * 2));
      ctx.strokeStyle = '#b8a066';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.22, s * 0.07 + i * 2, i * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#e7d7a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s * 0.2, s * 0.12);
      ctx.quadraticCurveTo(s * 0.38, s * 0.2, s * 0.34, s * 0.36);
      ctx.stroke();
    },
  },
  wick: {
    name: 'Oiled Wick',
    look: 'Kite string soaked in Tock\'s lamp oil. It smells exactly like the lighthouse did when I was small.',
    icon(ctx, s) {
      ctx.strokeStyle = '#10142a';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, s * 0.22);
      ctx.bezierCurveTo(-s * 0.1, -s * 0.3, s * 0.1, s * 0.3, s * 0.28, -s * 0.24);
      ctx.stroke();
      ctx.strokeStyle = '#c99a3c';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,120,0.5)';
      ctx.beginPath();
      ctx.arc(s * 0.28, -s * 0.24, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  lensCloth: {
    name: 'Chamois Cloth',
    look: 'Tock\'s spectacle cloth. "Every keeper of glass carries one," he said.',
    icon(ctx, s) {
      inked(ctx, '#e6c98a', (c) => {
        c.moveTo(-s * 0.3, -s * 0.2);
        c.quadraticCurveTo(0, -s * 0.3, s * 0.3, -s * 0.18);
        c.quadraticCurveTo(s * 0.34, s * 0.1, s * 0.22, s * 0.26);
        c.quadraticCurveTo(-s * 0.04, s * 0.18, -s * 0.28, s * 0.26);
        c.quadraticCurveTo(-s * 0.36, 0, -s * 0.3, -s * 0.2);
        c.closePath();
      });
      ctx.strokeStyle = '#b89a5a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 0.05);
      ctx.quadraticCurveTo(0, s * 0.02, s * 0.2, -s * 0.06);
      ctx.stroke();
    },
  },
  key: {
    name: 'Keeper\'s Key',
    look: 'Iron, long as my hand, worn smooth by one thumb for twenty years.',
    icon(ctx, s) {
      ctx.strokeStyle = '#10142a';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.12, s * 0.02);
      ctx.lineTo(s * 0.32, s * 0.02);
      ctx.stroke();
      ctx.strokeStyle = '#6f6a66';
      ctx.lineWidth = 4;
      ctx.stroke();
      inked(ctx, '#6f6a66', (c) => {
        c.arc(-s * 0.22, s * 0.02, s * 0.12, 0, Math.PI * 2);
        c.moveTo(-s * 0.16, s * 0.02);
        c.arc(-s * 0.22, s * 0.02, s * 0.05, 0, Math.PI * 2, true);
      }, 2);
      ctx.fillStyle = '#6f6a66';
      ctx.fillRect(s * 0.2, s * 0.04, s * 0.05, s * 0.12);
      ctx.fillRect(s * 0.28, s * 0.04, s * 0.05, s * 0.09);
    },
  },
};

/** Draw item `id`'s icon centred on (x, y) inside a box `size` wide. */
export function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ITEMS[id].icon(ctx, size);
  ctx.restore();
}
