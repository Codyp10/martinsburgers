export const WIDTH = 1100;
export const HEIGHT = 660;

// The renderer and simulation follow the same flattened curves. Round the turns,
// never the joins where two aisles merge into their shared final stretch.
function route(points) {
  const dots = [];
  let length = 0;
  function add([x, y]) {
    const prev = dots.at(-1);
    if (prev) length += Math.hypot(x - prev.x, y - prev.y);
    dots.push({ x, y, at: length });
  }
  add(points[0]);
  const toward = ([x, y], [u, v]) => {
    const f = Math.min(0.45, 56 / Math.hypot(u - x, v - y));
    return [x + f * (u - x), y + f * (v - y)];
  };
  for (let i = 1; i < points.length - 1; i++) {
    const b = points[i];
    const a = toward(b, points[i - 1]);
    const c = toward(b, points[i + 1]);
    for (let j = 0; j <= 10; j++) {
      const t = j / 10, u = 1 - t;
      add(b.map((v, k) => u * u * a[k] + 2 * u * t * v + t * t * c[k]));
    }
  }
  add(points.at(-1));
  return { dots, length };
}

export function pointAt({ dots, length }, distance) {
  const d = Math.min(length, Math.max(0, distance));
  let lo = 0, hi = dots.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (dots[mid].at <= d) lo = mid;
    else hi = mid;
  }
  const a = dots[lo], b = dots[hi], t = (d - a.at) / (b.at - a.at);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t,
    angle: Math.atan2(b.y - a.y, b.x - a.x) };
}

export const MAPS = [
  {
    id: 'lobby', name: 'The Lobby', cookies: 14, spirit: 255, factor: 0.91,
    intro: 'The doors are open. Give the early birds a warm welcome.',
    hint: 'Start with a Handout Giver on a bend. The Greeter is a great partner.',
    colors: ['#82243e', '#d74740', '#ffda86'], picks: [2, 5],
    lanes: [[[0,232],[254,232],[254,506],[536,506],[536,214],[840,214],[840,486],[1022,486]]],
    pads: [[166,320],[342,414],[448,321],[625,302],[750,302],[926,399],
      [148,448],[339,200],[426,583],[623,486],[753,488],[945,217]],
  },
  {
    id: 'sanctuary', name: 'The Sanctuary', cookies: 13, spirit: 265, factor: 1,
    intro: 'Two aisles, one pulpit. Catch both crowds where the paths meet.',
    hint: 'Cover the junction first. The Choir Captain makes the whole group faster.',
    colors: ['#461541', '#a22f61', '#ffda76'], picks: [3, 6],
    lanes: [
      [[0,207],[251,207],[251,363],[514,363],[514,545],[811,545],[811,238],[1022,238]],
      [[0,524],[251,524],[251,363],[514,363],[514,545],[811,545],[811,238],[1022,238]],
    ],
    pads: [[166,289],[166,441],[340,278],[340,450],[432,279],[605,455],
      [715,455],[904,325],[595,303],[716,222],[909,518],[425,540]],
  },
  {
    id: 'fellowship', name: 'Fellowship Hall', cookies: 12, spirit: 275, factor: 1.11,
    intro: 'A potluck pirate reunion. Don’t let Aunt Marge sneak past the buffet.',
    hint: 'Save a spot near the end. Double Dippers turn into two Sugar Kids.',
    colors: ['#14545d', '#148586', '#ffec9a'], picks: [3, 6],
    lanes: [[[0,385],[200,385],[200,198],[480,198],[480,523],[766,523],[766,194],[940,194],[940,397],[1025,397]]],
    pads: [[118,286],[294,286],[394,286],[391,452],[575,434],[679,434],
      [576,221],[675,221],[854,293],[854,486],[210,474],[531,606],[1007,276]],
  },
  {
    id: 'parking', name: 'The Parking Lot', cookies: 11, spirit: 290, factor: 1.22, requires: 'fellowship',
    intro: 'The bus just pulled in. Two entrances feed one short home stretch.',
    hint: 'Spread volunteers across both sides of the turn. Sound boosts help at the merge.',
    colors: ['#303245', '#57647a', '#ffe087'], picks: [3, 6, 8],
    lanes: [
      [[0,233],[316,233],[316,376],[675,376],[675,555],[893,555],[893,237],[1022,237]],
      [[0,530],[316,530],[316,376],[675,376],[675,555],[893,555],[893,237],[1022,237]],
    ],
    pads: [[130,327],[130,439],[234,320],[234,444],[407,291],[407,461],
      [552,289],[579,467],[782,459],[784,291],[980,328],[977,468],[671,260]],
  },
  {
    id: 'vbs', name: 'The Youth Lounge', cookies: 10, spirit: 310, factor: 1.28, requires: 'parking',
    intro: 'Peak sugar rush. A side door opens straight into the second turn.',
    hint: 'The second entrance is a shortcut. Watch for the flashing entrance arrows.',
    colors: ['#312264', '#6642b3', '#8ffbfa'], picks: [3, 6, 9],
    lanes: [
      [[0,211],[283,211],[283,505],[530,505],[530,200],[809,200],[809,495],[1022,495]],
      [[0,505],[283,505],[530,505],[530,200],[809,200],[809,495],[1022,495]],
    ],
    pads: [[189,300],[189,420],[368,300],[368,420],[449,217],[448,587],
      [617,296],[721,296],[619,488],[717,488],[903,404],[920,255],[853,583]],
  },
  {
    id: 'ludicrous', name: 'Ludicrous Mode', cookies: 24, spirit: 315, factor: 1,
    intro: 'One hundred waves at the church fair. A boss visits every fifth wave.',
    hint: 'Invest early. At the fair, attackers can train to level 16.',
    colors: ['#895438', '#dda653', '#fff6af'], picks: Array.from({length: 19}, (_, i) => (i + 1) * 5),
    lanes: [[[0,208],[323,208],[323,385],[136,385],[136,550],[535,550],[535,213],[804,213],[804,510],[1025,510]]],
    pads: [[126,301],[236,301],[410,281],[414,459],[216,469],[323,469],
      [450,620],[626,306],[717,306],[626,497],[718,497],[895,412],[919,223],[891,595]],
  },
].map((map, index) => ({ ...map, index, paths: map.lanes.map(route),
  pads: map.pads.map(([x, y], id) => ({ x, y, id })) }));

export const maps = Object.fromEntries(MAPS.map(m => [m.id, m]));
