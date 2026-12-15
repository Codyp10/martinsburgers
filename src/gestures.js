// Small vector props stay crisp while turning, even on high-density displays.
// All shapes are centered on the impact or on the spinning key's shaft.
const ink = '#211c36';
const shapes = new Map();
function fill(ctx, d, color, weight = 2.3) {
  if (!shapes.has(d)) shapes.set(d, new Path2D(d));
  const path = shapes.get(d);
  ctx.lineWidth=weight;
  ctx.strokeStyle=ink;
  if (color) {
    ctx.fillStyle=color;
    ctx.fill(path);
  }
  ctx.stroke(path);
}

function highFive(ctx) {
  fill(ctx,'M-8 19V13C-11 9 -12 5 -15 2L-19 -3Q-20 -8 -15 -7L-10 -3L-13 -14Q-13 -19 -8 -17L-5 -8L-6 -19Q-4 -23 0 -20L1 -9L3 -18Q6 -22 9 -17L8 -6L11 -12Q15 -14 16 -9L14 3Q14 9 8 14V19Z','#ffba66');
  fill(ctx,'M-8 14L8 14L9 19L-9 19Z','#fb4852');
  fill(ctx,'M-8 -2Q-2 0 -2 6M4 3Q2 0 -2 0',null,1.7);
  fill(ctx,'M-3 -17L-3 -12M-10 -14L-9 -11','#fff4b0',0.8);
}

function shake(ctx) {
  fill(ctx,'M-18 -7L-8 -11Q-4 -12 2 -8L15 3Q16 6 13 7Q13 11 9 11Q8 14 4 14Q2 17 -2 14L-17 5Z','#f2a452');
  fill(ctx,'M-13 4Q-14 1 -10 0L-8 1Q-5 -1 -4 3Q0 2 0 6Q4 6 4 9L1 14Q-2 17 -4 13Q-8 14 -9 11Q-12 11 -13 8Q-16 8 -16 6Z','#ffd797');
  fill(ctx,'M18 -7L9 -10Q3 -14 -1 -10L-7 -5Q-10 1 -4 0L1 -3L14 5L18 3Z','#ffd797');
  fill(ctx,'M-24 -8L-18 -11L-12 4L-19 8ZM23 -8L17 -11L12 5L19 8Z','#f8fbff');
  fill(ctx,'M13 7L9 4M9 11L5 7M-9 10L-7 7M-4 12L-2 9',null,1.6);
}

function redirect(ctx) {
  fill(ctx,'M17 6Q17 -7 3 -7H-2V-14L-19 0L-2 14V6H4Q13 6 17 13Z','#61fbe0',2.8);
}

export function impact(ctx, kind, x, y, reach, facing) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(facing*reach*0.87,reach*0.87);
  if (kind==='greeter') {
    ctx.rotate(0.14*Math.sin(reach*16));
    shake(ctx);
  } else if (kind==='hypeman') {
    ctx.rotate(0.4*(reach-1));
    highFive(ctx);
  } else redirect(ctx);
  ctx.restore();
}

export function flyingKey(ctx,x,y,angle) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  fill(ctx,'M-5 -3L20 -3V9H15V4H11V8H6V3H-5Q-7 10 -14 9Q-24 8 -24 0Q-24 -8 -14 -9Q-7 -10 -5 -3Z','#ffb116',3);
  fill(ctx,'M-18 0A4 4 0 1 1 -10 0A4 4 0 1 1 -18 0Z','#fff0a2',2);
  ctx.beginPath();
  ctx.moveTo(-5,-1);ctx.lineTo(18,-1);
  ctx.lineWidth=2;ctx.strokeStyle='#fff8a6';ctx.stroke();
  ctx.restore();
}
