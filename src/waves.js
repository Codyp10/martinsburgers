// A group is [start in seconds, kind, count, interval, lane, health multiplier].
// A lane of -1 alternates entrances. Overlap groups to produce distinct formations.
function wave(name, hp, ...groups) {
  const queue = [];
  const counts = {};
  for (const [start, kind, count = 1, gap = 0, lane = 0, mult = 1] of groups) {
    counts[kind] = (counts[kind] || 0) + count;
    for (let i = 0; i < count; i++) {
      queue.push({ at: start + i * gap, kind, lane: lane < 0 ? i % 2 : lane, hp: mult });
    }
  }
  queue.sort((a, b) => a.at - b.at);
  return { name, hp, speed: 1, queue, counts };
}

const lobby = [
  wave('The early birds', 0.9, [0,'late',6,1.25]),
  wave('Seconds already?', 1, [0,'potluck',4,1.42], [1,'late',7,1.09]),
  { ...wave('Sugar rush', 1.27, [0,'vbs',10,0.36], [3.7,'potluck',3,1.2], [5,'vbs',6,0.36]), speed:1.16 },
  wave('Just one question', 1.29, [0,'asker',4,2.1], [1.4,'late',8,0.83], [7.7,'potluck',4,0.86]),
  wave('Casserole caravan', 1.45, [0,'potluck',12,0.89], [1.2,'aunt'], [6.1,'vbs',8,0.44]),
  wave('All together now', 1.82, [0,'asker',5,2.05], [0.7,'choir',3,3.3], [2.2,'late',11,0.7], [9,'vbs',8,0.39]),
  wave('The Committee arrives', 2.05, [0,'potluck',9,1.06], [3,'boss'], [5.1,'asker',4,1.8], [8,'late',11,0.67]),
];

const sanctuary = [
  wave('Two by two', 0.98, [0,'late',10,0.92,-1]),
  wave('The other aisle', 1.12, [0,'potluck',5,1.82,1], [0.8,'late',8,1.08]),
  wave('Choir rehearsal', 1.28, [0,'potluck',6,1.55,-1], [1,'choir',3,3,-1], [3,'late',8,1,1]),
  { ...wave('Junior choir', 1.53, [0,'choir',4,2.8,-1], [0.4,'vbs',23,0.35,-1], [4.6,'asker',3,2.3]), speed:1.1 },
  wave('A raised hand', 1.65, [0,'asker',7,1.52,-1], [1.1,'potluck',8,1.23,1], [6,'late',9,0.72]),
  wave('Special music', 2, [0,'aunt',1,0,1], [0,'potluck',10,1.03], [2.5,'choir',4,2.5,-1], [4.8,'vbs',12,0.51,1]),
  wave('One more verse', 2.42, [0,'asker',9,1.46,1], [0.6,'choir',5,2.52,-1], [1.2,'potluck',11,1.09], [7,'vbs',15,0.38,-1]),
  wave('The closing vote', 2.84, [0,'asker',6,1.8,-1], [2,'boss'], [1.1,'potluck',15,0.92,1], [6,'choir',3,3.5,1], [10,'late',11,0.56]),
];

const fellowship = [
  wave('First in line', 0.9, [0,'potluck',5,1.52], [2.3,'late',4,1.7]),
  wave('Double dipping', 0.96, [0,'twins',4,2.28], [0.9,'vbs',10,0.88]),
  wave('Pirate party', 1.04, [0,'potluck',11,0.95], [4.1,'choir',2,4.2], [6,'late',6,0.72]),
  wave('Name that casserole', 1.29, [0,'asker',6,1.94], [1.1,'twins',4,2.07], [8,'vbs',9,0.42]),
  wave('Marge is in charge', 1.52, [0,'aunt'], [0.6,'potluck',13,0.82], [4,'choir',3,3], [8.7,'twins',3,1.4]),
  wave('Save room for pie', 1.99, [0,'twins',8,1.43], [1.7,'late',14,0.62], [4,'vbs',20,0.44]),
  wave('Bottomless plates', 2.5, [0,'potluck',16,0.91], [1.5,'asker',7,1.98], [4.3,'choir',4,2.94], [11,'twins',3,1.13]),
  wave('The family recipe', 3.05, [0,'aunt',2,7.4], [0.6,'twins',6,2.2], [3.3,'potluck',12,0.85], [8.2,'vbs',13,0.52]),
  wave('Motion for dessert', 3.67, [0,'asker',9,1.84], [2,'boss'], [1.2,'twins',8,2.1], [3.5,'choir',4,3.6], [7,'potluck',13,0.8]),
];

const parking = [
  wave('First carpool', 0.94, [0,'late',10,0.92,-1], [5,'potluck',2,2.3,1]),
  wave('Cross traffic', 1.01, [0,'potluck',6,1.61], [1.4,'twins',4,2.58,1], [4.6,'vbs',6,0.83]),
  wave('Van full of kids', 1.2, [0,'vbs',22,0.42,-1], [0,'choir',4,2.86,-1], [4,'potluck',5,1.32,1]),
  wave('Reserved spaces', 1.34, [0,'asker',7,1.47,-1], [1.3,'late',10,0.91,1], [5,'twins',4,1.42]),
  wave('Double parked', 1.6, [0,'aunt'], [1,'choir',3,3.6], [0,'potluck',10,1.14,1], [6,'twins',5,1.43,1]),
  wave('Bus number two', 2.15, [0,'twins',10,1.27,-1], [1.44,'vbs',21,0.52,-1], [5.3,'choir',4,2,-1]),
  wave('Right of way', 2.78, [0,'asker',10,1.5,1], [0.5,'potluck',14,1.05], [4.4,'choir',5,2.3,-1], [8.9,'late',9,0.73,1]),
  wave('Fender blender', 3.4, [0,'aunt',2,6,-1], [0.3,'twins',8,1.58,1], [5.4,'potluck',9,1.1], [12,'vbs',12,0.4,-1]),
  wave('Traffic jam', 4.5, [0,'asker',12,1.3,-1], [1,'twins',9,1.53,-1], [1.5,'choir',6,2.5,1], [8,'potluck',10,0.78]),
  wave('The last shuttle', 5.45, [0,'aunt',1,0,1], [2.6,'boss'], [0.8,'potluck',16,1.09,1], [3,'asker',8,1.92], [8,'choir',5,2,-1], [10,'vbs',20,0.41,-1]),
];

const vbs = [
  wave('Game on', 0.89, [0,'late',7,1.14], [2,'vbs',9,0.79,1]),
  wave('Side door special', 0.88, [0,'twins',5,2.48], [0.4,'potluck',5,2.2,1], [6.7,'late',5,0.89,1]),
  wave('Juice box jackpot', 1.08, [0,'choir',4,2.8,1], [0,'vbs',29,0.37,-1], [6,'potluck',5,1.21]),
  wave('Trivia night', 1.25, [0,'asker',7,1.7,-1], [1.4,'twins',6,1.95,1], [6.7,'vbs',10,0.48]),
  wave('Chaperone duty', 1.46, [0,'aunt'], [0,'twins',7,1.8,-1], [1,'choir',4,3.5,1], [3,'potluck',8,1.32]),
  wave('Bonus round', 2.12, [0,'twins',10,1.31,-1], [2,'asker',8,1.64,1], [6,'late',14,0.61,-1]),
  wave('Extra lives', 2.85, [0,'choir',6,2.42,-1], [0,'potluck',18,0.82,-1], [1.2,'twins',8,1.9,1], [8,'vbs',18,0.41,1]),
  wave('Dance battle', 3.6, [0,'aunt',2,6.6,-1], [0.5,'choir',5,3], [4,'asker',8,1.34,1], [7,'twins',6,1.23]),
  wave('Pizza delivery', 4.6, [0,'asker',12,1.33,-1], [1.4,'twins',12,1.25,-1], [3.2,'choir',6,2.54,1], [9,'vbs',21,0.39,1]),
  wave('One last game', 5.75, [0,'aunt',2,9.6,1], [1,'potluck',15,1.18], [2.1,'twins',11,1.55,-1], [7,'choir',5,2.34,1], [10,'late',15,0.59]),
  wave('Bedtime veto', 7.8, [0,'aunt',2,10,-1], [2.2,'boss',1,0,1], [0.4,'asker',11,1.9,-1], [3.2,'choir',6,2.73,1], [6.7,'twins',11,1.32], [10.4,'vbs',20,0.49,1]),
];

// Keep the fair brisk. Short, overlapping formations replace the long queues
// that dominated the old survival mode. Ease into the first boss, then teach
// players to alternate speed control and single-target damage.
function fairWave(index) {
  const n = index + 1;
  if (n <= 3) return { ...lobby[index], hp: 1.05 + 0.13 * index };
  if (n === 4) return wave('Show and tell', 1.32, [0,'asker',4,2.4],[1,'late',8,1.27],[4,'twins',3,2.7]);
  if (n === 5) return wave('Auntie’s booth', 1.43, [0,'potluck',7,1.7],[1.3,'aunt'],[4,'twins',4,2.6],[5,'choir',2,4]);
  if (n === 10) return wave('Board meeting', 2.14, [0,'potluck',9,1.4],[2,'boss'],[4,'late',9,1.05],[7.5,'choir',2,2.8]);
  const size = Math.min(17, 6 + Math.floor(n / 5));
  const line = ['vbs', 'late', 'potluck', 'asker', 'twins', 'potluck', 'vbs'][index % 7];
  const opener = ['potluck','late','asker','twins','choir','potluck'][index % 6];
  const groups = [
    [0, opener, opener === 'choir' ? 4 : size, opener === 'choir' ? 2.65 : 11 / size],
    [1.2, line, line === 'vbs' ? size * 2 : size + 2, line === 'vbs' ? 5.5 / size : 11 / (size + 2)],
  ];
  if (n >= 9 && opener !== 'choir') groups.push([2, 'choir', Math.min(5, Math.ceil(n / 10)), 2.8]);
  if (n >= 14) groups.push([4.3, n % 2 ? 'late' : 'potluck', Math.min(16, 4 + Math.floor(n / 4)), 0.69]);
  if (n % 5 === 0) groups.push([1, n % 10 ? 'aunt' : 'boss', n >= 60 && n % 10 === 0 ? 2 : 1, 8]);
  if (n === 100) groups.push([5, 'aunt', 2, 4]);
  const titles = ['Fairground dash','Pie contest','Bus tour','One more ticket','Auntie’s booth',
    'Band practice','Cake walk','Snack attack','Sugar parade','Board meeting'];
  const result = wave(n === 100 ? 'The final hour' : titles[index % 10],
    1 + 0.13 * index + 0.017 * Math.max(0, index - 6) ** 2, ...groups);
  // Middle brackets get a little more push while team auras come online.
  const pressure = Math.max(0,Math.min(1,(n-10)/20,(100-n)/28));
  result.hp *= 1 + pressure * 0.17;
  result.speed = 1 + index * 0.0045;
  if (n >= 12 && n % 10 === 2) {
    result.hp *= 1.26;
    result.name = 'Hearty portions';
    result.hint = 'Extra health. Try stacking Snack Runner with Sound Booth Guy.';
  }
  if (n >= 17 && n % 10 === 7) {
    result.speed *= 1.21;
    result.name = 'Three-legged race';
    result.hint = 'An extra-fast race. Put Talker near a cluster of attackers.';
  }
  return result;
}

export const WAVES = {
  lobby, sanctuary, fellowship, parking, vbs,
  ludicrous: Array.from({ length: 100 }, (_, i) => fairWave(i)),
};
