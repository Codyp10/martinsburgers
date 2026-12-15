# The Martinsburgers artwork

The twelve production images below were made with the built-in ImageGen tool. The portrait version uses the landscape title art as a reference. The ten volunteers are the selected character sheet from this project. Their order is shared by the crew shop, the field guide and the board. The earlier character PNGs, reference uploads and menu screenshots are preserved in the repository.

Each original PNG was encoded at its native dimensions as WebP with Sharp, using quality 93 for the logo and character sheets and 88 for the other art. Alpha quality was set to 100. The game loads its art locally. There are no generation calls at runtime.

The [sprite definitions](../src/art.js) describe each crop on the three transparent sheets. [Board rendering](../src/board.js) draws the carpets, stitching, arrows, volunteer spots, ranges, status meters and effects. Use [map data](../src/maps.js) to change the path and placements. The same geometry drives gameplay and stage previews.

## Prompt set

The following blocks reproduce the generation inputs, including the composition instructions left for the interface. They are provided for reference. Generated outputs can vary on another run.

### Title illustration

[assets/game/title.webp](../assets/game/title.webp)

```text
Use case: illustration-story. Create original finished wide landscape video game key art, 16:9 composition, full bleed edge-to-edge with no words, no logo, no UI. A funny, action-packed game about a team of church volunteers guarding the last plate of chocolate chip cookies. Premium extremely charming hand-drawn 2D cartoon adventure game box illustration, big expressive slightly stylized faces and appealing silhouettes, confident dark indigo brush-ink outlines with varied weight, crisp cel shading, sunny rim light and a touch of fine screen-print texture. A vibrant bright late-summer morning with rich turquoise blue sky and enormous puffy cream clouds, layers of blue mountain ridges and green trees, golden grass with little wildflowers.
IMPORTANT ASYMMETRIC LAYOUT: cluster ALL THREE characters on RIGHT HALF, dynamic medium close-up heroic triangular team pose cropped at hip by bottom edge. Keep entire left 49 percent simple scenic negative space, just clear bright sky over distant hills and a curved path through grass, for a large game title and buttons I will add myself. At 69 percent across the frame in front is a friendly young adult man with short brown swept-up hair, tidy brown beard, white rolled-sleeve button-up shirt, dark brown barista apron, big confident mischievous grin, tossing one large white takeaway coffee cup with a red sleeve spinning in the air to the left of his face at x=54%, with a splash of coffee flying in a beautiful arc. On the right behind his shoulder is a heroic smiling woman with medium tan brown skin, dark curly hair in a high messy bun, glasses with clear lenses, black t-shirt and blue jeans, waving hello with open hand. In the foreground bottom right a shorter very serious boy with curly dark hair and eyebrows, beige baseball cap with a star, white blanket draped like a heroic cape, clutching a huge platter heaped with golden cookies protectively. Bold funny expressions, lively diagonals, a few tumbling cookies and crumbs, flying bulletin sheets with no writing, swoosh speed lines and sparks. In the background slightly right of center where skyline meets characters, a clearly visible picturesque small white clapboard church with red gable roof and white steeple with cross on top. A few leaves framing top right. Faces safely inside frame. Do not place characters or foreground objects on left. NO typography, no lettering or numbers or watermarks, no border, no split screen, no UI, no 3D, no photorealism. Make this feel like a lovingly illustrated cartoon TV opening freeze frame.
```

### Portrait title illustration

[assets/game/portrait.webp](../assets/game/portrait.webp)

```text
Use case: compositing. Adapt the attached original horizontal game key artwork to a tall vertical smartphone title screen background, 9:19 portrait composition. Preserve the same three characters, linework, expressions, outfits, saturated sunny colors, style, the church, and their story exactly. Frame the whole group together, centered shoulder to shoulder. Change only composition for tall phone use. The TOP 30 percent of the whole image MUST be open clear turquoise blue sky with just a few cream clouds and no characters, to leave space for a logo I will add later. Let the church steeple peek up out of the lower sky. Show all three expressive faces in the MIDDLE band between 36% and 65% down (man throwing coffee on the left, waving girl with glasses on the right, the stern kid centered in front wearing star hat holding cookie plate). Keep heads away from side edges, including the man's head and the girl's glasses. White church and mountains behind them. A tumbling coffee cup with red sleeve. The bottom quarter of the image is foreground, continuing their clothing and plate of cookies, green grass, flying crumbs and white paper slips, behind where buttons will go later. Full bleed. No borders, no text, no captions, no UI. Keep the original charm and ink line finish.
```

### Game logo

[assets/game/logo.webp](../assets/game/logo.webp) · Transparent background

```text
Use case: logo-brand. Make a beautifully hand-lettered title logo on a genuinely transparent background for a funny cartoon tower defense game. Compact, bold, slightly tilted and arched 4:3 landscape emblem. Centered and filling the image, no clipping. The lettering itself IS the logo, with a strong very thick dark midnight navy outline around the silhouette, inked 3D dark blue extrusion, cream thin outer keyline. Spell the following EXACTLY, with line breaks. The little word "THE" in white uppercase tucked on top between small golden comic accent lines. The huge bold uppercase word "MARTINS" on line two in bright warm ivory white with pale gold shaded edges. The huge uppercase word "BURGERS" goes on the next line in golden sunshine yellow with rich orange shadow at base of letters. It should read as THE MARTINSBURGERS. At the bottom a curved vivid tomato red banner with small folded tails and two gold stars reading "TOWER DEFENSE" in bold cream white all caps. All text must be spelled precisely, clear and readable. Fun and kinetic, close-packed, extremely chunky playful slightly irregular rounded block letterforms with crisp cream highlight strokes, a few tiny halftone accents low on the letters, and an overall slight tilt up to the right like a retro Saturday morning cartoon title. High production quality, vector-like crisp cel shading, attractive at very small scale. Isolated logo with transparent outside. No backdrop shape or scene behind this, no characters or mascots, no food or burgers, no extra words, no additional symbols or props.
```

### The ten volunteers

[assets/game/crew.webp](../assets/game/crew.webp) · Transparent background

```text
Use case: illustration-story. Make a production 2D game SPRITE ATLAS of exactly TEN separate adorable heroic cartoon volunteer characters, all fully isolated on a genuinely transparent background. Very wide 2:1 landscape sheet, a precise INVISIBLE GRID of 5 equal columns across and 2 equal rows. Center one character per cell with wide even gaps and padding between each and around canvas. Each entire character from hair to shoes visible, no overlap between cells, no drop shadows, no floors, no borders, no backdrop, no labels or words. All characters the same height and scale. For legibility at tiny size: expressive LARGE heads half the overall height, chunky little bodies, feet apart, dynamic poses. Face slightly to the viewer’s RIGHT. Stunning 2D hand-inked cartoon, confident thick very dark navy outline around EVERY silhouette, dynamic graphic shapes, bright saturated colors, crisp cel-shading, bright highlights. Friendly, funny and determined, united as a team.
Top row, exactly five from left to right:
1. Smiling young woman with warm tan skin, dark curly hair in high messy bun, round glasses, black t-shirt with a white name tag and blue jeans, waving hello with one hand.
2. Friendly young white man short brown hair and tidy beard in black wedding suit, white rose on lapel, holding a stack of folded white paper church bulletins.
3. Smiling adult white man with brown pompadour, short full brown beard, white rolled-up shirt and brown apron, holding up big takeaway coffee cup with red sleeve.
4. Excited young man with spiky black hair, tan skin, dark suit with bright red flying tie, running, two hands in the air giving high fives.
5. Blonde young woman long flowing hair, red and white plaid shirt, blue denim shorts, brown cowboy boots, chatting cheerily, finger raised.
Bottom row, exactly five from left to right:
6. Young man with short curly brown hair, light blue short sleeved button-up shirt, red shorts, arms crossing to block the way.
7. Young man with short dark hair, large headphones, navy polo shirt, tan pants, holding up a small stereo boombox.
8. Young woman with strawberry blonde curly long hair, cream blouse, mint green pants, carrying a plate of giant golden pretzels.
9. Smiling young man backwards light gray baseball cap, gray t-shirt, khaki pants holding up clipboard and pencil.
10. Very serious boy with curly dark hair and eyebrows, tan baseball cap with a yellow star, white blanket draped like a superhero cape, holding a large golden key.
Exactly ten with generous transparent gaps. No extra objects outside characters.
```

### Guests and bosses

[assets/game/guests.webp](../assets/game/guests.webp) · Transparent background

```text
Use case: illustration-story. Make an original cartoon 2D game SPRITE ATLAS of exactly EIGHT distinct funny hungry church guests dashing to steal the last cookies! Wide horizontal 2:1 landscape sheet, precise INVISIBLE GRID 4 equal columns and 2 equal rows on a genuinely transparent background. Each character is a game token facing and MOVING TOWARD THE RIGHT in a lively running pose, 3/4 view. Entire bodies visible. Each same scale. Center one character per cell, wide even spacing and completely separated with clear transparent margins, no overlap, no cropping. Adorable exaggerated caricatures with oversized heads half the overall height, chunky stubby bodies. Strong silhouette for readability at tiny size. Charming 2D Saturday cartoon, thick varied dark navy brush-ink outlines around EVERY silhouette, crisp cel shading, bright bold colors and highlights, humorous determined or mischievous expressions.
Top row precisely four left to right:
1. A flustered tan man late for church, messy dark hair, bright blue suit, loosened flying bright red necktie, glancing at wristwatch with panic and a sweat drop, sprinting.
2. A grinning chubby man with brown handlebar mustache, red pirate bandanna with white polka dots, bright orange Hawaiian shirt, running while carrying an empty white plate and fork.
3. A tiny gleeful Black girl in yellow jumpsuit and yellow party cone hat, with two afro puffs and a huge colorful swirly lollipop.
4. A tall nerdy young man with large round black spectacles, neat brown hair and a deep purple sweater vest, hugging a huge closed violet book to his chest, finger raised to ask a question.
Bottom row precisely four left to right:
5. A singing Black woman with dark brown curly hair in a bright teal choir robe with golden collar, holding an open songbook.
6. A comical pair of kids stacked one ON TOP of the other disguised in ONE huge green trench coat, bottom kid peeking through buttons, kid on top wearing a red baseball cap.
7. An imposing cheerful grandma with white curly hair in a pink dress, pink cat eye glasses, pink apron, carrying a big covered metal casserole dish and charging ahead.
8. The boss, a short portly imperious older man in an expensive navy suit with a crimson tie, thick silver eyebrows, silver mustache, big gleaming gold crown and a stuffed leather briefcase with papers sticking out.
Exactly eight distinct tokens. No shadows or backgrounds, no extra decorative items, no frames, no grid lines, no captions or lettering.
```

### Cookies, rewards and projectiles

[assets/game/items.webp](../assets/game/items.webp) · Transparent background

```text
Use case: illustration-story. A polished professional 2D game ITEM SPRITE SHEET of 8 beautifully illustrated objects with thick dark navy blue ink outlines and bright glossy highlights on genuinely transparent background. Wide 2:1 canvas. Precise invisible 4 column by 2 row grid, one isolated large object in center of each square cell. Equal spacing, separated by generous clear transparent gaps, no overlaps, no cropping. Colorful hand drawn 2D casual cartoon adventure game, bold simple rounded silhouettes, crisp saturated cel shading, rich midtones, playful slightly tilted objects. Legible at very small size.
TOP row exactly four separate items from left to right: 1. a single perfect round golden chocolate chip cookie with about seven big dark brown chocolate chips. 2. One glossy plump bright red heart with a little yellow shine spark. 3. A big shiny brass church bell with wooden handle tilted as if ringing. 4. A chunky shiny gold five pointed star with beveled edges.
BOTTOM row exactly four separate items left to right: 5. A little round buffet table draped in a red and white gingham tablecloth with a large ceramic platter heaped high with golden chocolate chip cookies on top. 6. A beautiful oversized gold trophy cup with handles, star on the front and blue ribbons. 7. A white takeaway coffee cup with lid and a red sleeve with a heart. 8. Two folded white paper church bulletins with a small simple blue cross illustration on front, flying loosely.
The only things visible are the eight objects. No text or writing, no lettering, no scene, no circles or backgrounds, no frames, no shadows on ground or gridlines.
```

### The Lobby

[assets/game/lobby.webp](../assets/game/lobby.webp)

```text
Use case: illustration-story. Make a beautiful original playable 2D tower defense environment BACKGROUND PLATE, wide landscape aspect 5:3. Bird's eye gameboard, orthographic overhead view looking DOWN at the floor, perfectly straight square to the screen edges (no diagonally tilted isometric grid or perspective). IMPORTANT composition: 85 percent of image is flat OPEN EMPTY WALKABLE FLOOR seen from above. Game lanes, characters and gameplay elements will be drawn OVER this image in code later. All decoration and scenery hug the very outermost frame like a top-down RPG tileset. Restrict all back wall and scenic detail at top to JUST TOP 15% of image height, props on bottom edge only lowest 5%, little set dressing only at extreme left and right edges. Huge wide completely clear flat middle from just 15% down to 95% down. No central focal point, no rugs, no lanes, no path, no arrows, no stairs in the middle, no game icons, absolutely no people, no text or letters, no HUD, no borders, no vignette. High-end delightful hand painted 2D cartoon adventure game art, dark indigo ink outlines, crisp cel shaded shapes, chunky stylized charming forms, beautifully detailed, subtle painterly grain, rich color, soft shadows and warm sunlit highlights. The welcoming lobby of a cheerful small American country church. Bright warm light honey maple hardwood floor laid in narrow horizontal boards with a bit of hand-drawn wood grain, uniform warm golden color, a few patches of soft sunbeams. Along the top edge only a thin strip of cream and sky blue back wall with low oak wainscot, white double doors with slender blue glass panes and a little wooden cross, arched sunny windows, a little bulletin board with colored pin notes (no letters), cozy lamp, pair of potted ficuses, a coffee station with urns. Touches of red, teal, and yellow. Along the bottom corners only a glimpse of dark green tropical houseplants and a red upholstered bench cut off by bottom edge. Keep center clear. Camera high enough to see a huge spacious open stretch of empty light golden wood floor.
```

### The Sanctuary

[assets/game/sanctuary.webp](../assets/game/sanctuary.webp)

```text
Use case: illustration-story. Make a beautiful original playable 2D tower defense environment BACKGROUND PLATE, wide landscape aspect 5:3. Bird's eye gameboard, orthographic overhead view looking DOWN at the floor, perfectly straight square to the screen edges (no diagonally tilted isometric grid or perspective). IMPORTANT composition: 85 percent of image is flat OPEN EMPTY WALKABLE FLOOR seen from above. Game lanes, characters and gameplay elements will be drawn OVER this image in code later. All decoration and scenery hug the very outermost frame like a top-down RPG tileset. Restrict all back wall and scenic detail at top to JUST TOP 15% of image height, props on bottom edge only lowest 5%, little set dressing only at extreme left and right edges. Huge wide completely clear flat middle from just 15% down to 95% down. No central focal point, no rugs, no lanes, no path, no arrows, no stairs in the middle, no game icons, absolutely no people, no text or letters, no HUD, no borders, no vignette. High-end delightful hand painted 2D cartoon adventure game art, dark indigo ink outlines, crisp cel shaded shapes, chunky stylized charming forms, beautifully detailed, subtle painterly grain, rich color, soft shadows and warm sunlit highlights. An airy, peaceful American church sanctuary, cool pale blue and lavender polished stone tile floor, laid in a regular grid of large squares, with jewel-colored soft pools of stained-glass light scattered on the floor. At the far top only a thin strip of back wall with tall arched stained glass in blues turquoise pinks and golds, centered raised simple oak pulpit with gold cross, open Bible, candles, flowers and a pipe organ. The very ends of polished wooden pews with blue cushions at the edges almost out of frame bottom corners. Keep the middle and sides clear. The vast open blue stone floor takes up nearly all the image. No carpets or rugs or aisles.
```

### Fellowship Hall

[assets/game/fellowship.webp](../assets/game/fellowship.webp)

```text
Use case: illustration-story. Make a beautiful original playable 2D tower defense environment BACKGROUND PLATE, wide landscape aspect 5:3. Bird's eye gameboard, orthographic overhead view looking DOWN at the floor, perfectly straight square to the screen edges (no diagonally tilted isometric grid or perspective). IMPORTANT composition: 85 percent of image is flat OPEN EMPTY WALKABLE FLOOR seen from above. Game lanes, characters and gameplay elements will be drawn OVER this image in code later. All decoration and scenery hug the very outermost frame like a top-down RPG tileset. Restrict all back wall and scenic detail at top to JUST TOP 15% of image height, props on bottom edge only lowest 5%, little set dressing only at extreme left and right edges. Huge wide completely clear flat middle from just 15% down to 95% down. No central focal point, no rugs, no lanes, no path, no arrows, no stairs in the middle, no game icons, absolutely no people, no text or letters, no HUD, no borders, no vignette. High-end delightful hand painted 2D cartoon adventure game art, dark indigo ink outlines, crisp cel shaded shapes, chunky stylized charming forms, beautifully detailed, subtle painterly grain, rich color, soft shadows and warm sunlit highlights. An American church fellowship hall during a big potluck lunch. Sunny cheery golden cream and pale butter yellow gently checkered square tile floor, seen from above. At the very top, a narrow strip of green and cream back wall with serving pass-through to kitchen, festive multicolored triangle bunting, and a buffet table with a red and white gingham cloth and casseroles in metal and ceramic dishes, layered pink cake, orange punch bowl, stacked plates and a coffee urn. Corners at very bottom show just the ends of more picnic tables with checkered cloths almost out of frame. Huge clear empty floor, warm and inviting. No chairs in middle, no people.
```

### The Parking Lot

[assets/game/parking.webp](../assets/game/parking.webp)

```text
Use case: illustration-story. Make a beautiful original playable 2D tower defense environment BACKGROUND PLATE, wide landscape aspect 5:3. Bird's eye gameboard, orthographic overhead view looking DOWN at the floor, perfectly straight square to the screen edges (no diagonally tilted isometric grid or perspective). IMPORTANT composition: 85 percent of image is flat OPEN EMPTY WALKABLE FLOOR seen from above. Game lanes, characters and gameplay elements will be drawn OVER this image in code later. All decoration and scenery hug the very outermost frame like a top-down RPG tileset. Restrict all back wall and scenic detail at top to JUST TOP 15% of image height, props on bottom edge only lowest 5%, little set dressing only at extreme left and right edges. Huge wide completely clear flat middle from just 15% down to 95% down. No central focal point, no rugs, no lanes, no path, no arrows, no stairs in the middle, no game icons, absolutely no people, no text or letters, no HUD, no borders, no vignette. High-end delightful hand painted 2D cartoon adventure game art, dark indigo ink outlines, crisp cel shaded shapes, chunky stylized charming forms, beautifully detailed, subtle painterly grain, rich color, soft shadows and warm sunlit highlights. An outdoor church parking lot on a sunny bright autumn afternoon. 85% of the picture is EMPTY open blue-gray smooth asphalt with gentle hand painted texture, soft patches of leafy shadows, a drain cover off at one side, a few scattered golden autumn leaves. No markings or stripes on open floor. At the far top edge a thin row of parked cute colorful cars and a yellow church bus, glowing autumn orange and green leafy tree canopies, planters of marigolds, road cones, a little white picket fence. Along extreme bottom corners two small tufts of tree foliage, one red car hood cut off by bottom edge. This image must be viewed from high above straight DOWN in plan view, like looking at a tabletop, no sky or horizon. Vast clear expanse of empty asphalt in middle.
```

### The Youth Lounge

[assets/game/vbs.webp](../assets/game/vbs.webp)

```text
Use case: illustration-story. Make a beautiful original playable 2D tower defense environment BACKGROUND PLATE, wide landscape aspect 5:3. Bird's eye gameboard, orthographic overhead view looking DOWN at the floor, perfectly straight square to the screen edges (no diagonally tilted isometric grid or perspective). IMPORTANT composition: 85 percent of image is flat OPEN EMPTY WALKABLE FLOOR seen from above. Game lanes, characters and gameplay elements will be drawn OVER this image in code later. All decoration and scenery hug the very outermost frame like a top-down RPG tileset. Restrict all back wall and scenic detail at top to JUST TOP 15% of image height, props on bottom edge only lowest 5%, little set dressing only at extreme left and right edges. Huge wide completely clear flat middle from just 15% down to 95% down. No central focal point, no rugs, no lanes, no path, no arrows, no stairs in the middle, no game icons, absolutely no people, no text or letters, no HUD, no borders, no vignette. High-end delightful hand painted 2D cartoon adventure game art, dark indigo ink outlines, crisp cel shaded shapes, chunky stylized charming forms, beautifully detailed, subtle painterly grain, rich color, soft shadows and warm sunlit highlights. A wildly fun American church youth lounge in royal purple and magenta, with pops of neon cyan, pink and orange. The floor that takes up 85% of the frame is empty soft medium lavender and periwinkle blue arcade carpet with sparse tiny confetti patterns and a few little scattered stars and squiggles. A cozy evening indoors. At the very TOP EDGE a thin strip of back wall lined with colorful arcade cabinets, pool cues on a rack, a short low teal couch, a big neon pink electric guitar, a strand of glowing fairy lights and star decorations, and a snack vending machine, all small scale, only along the very top. A couple of beanbag chairs, game controller, and a basketball mostly cut off by bottom corners. Huge completely clear unoccupied carpet in the center. No people or text.
```

### Ludicrous Mode

[assets/game/ludicrous.webp](../assets/game/ludicrous.webp)

```text
Use case: illustration-story. Make a beautiful original playable 2D tower defense environment BACKGROUND PLATE, wide landscape aspect 5:3. Bird's eye gameboard, orthographic overhead view looking DOWN at the floor, perfectly straight square to the screen edges (no diagonally tilted isometric grid or perspective). IMPORTANT composition: 85 percent of image is flat OPEN EMPTY WALKABLE FLOOR seen from above. Game lanes, characters and gameplay elements will be drawn OVER this image in code later. All decoration and scenery hug the very outermost frame like a top-down RPG tileset. Restrict all back wall and scenic detail at top to JUST TOP 15% of image height, props on bottom edge only lowest 5%, little set dressing only at extreme left and right edges. Huge wide completely clear flat middle from just 15% down to 95% down. No central focal point, no rugs, no lanes, no path, no arrows, no stairs in the middle, no game icons, absolutely no people, no text or letters, no HUD, no borders, no vignette. High-end delightful hand painted 2D cartoon adventure game art, dark indigo ink outlines, crisp cel shaded shapes, chunky stylized charming forms, beautifully detailed, subtle painterly grain, rich color, soft shadows and warm sunlit highlights. A church lawn at twilight during a very festive summer fair. Beautiful verdant medium green, soft springy grassy lawn, tiny leaf tufts and a few daisy flowers painted on the ground. The open clear bright grassy meadow is 85 percent of image. A very thin strip only along the far top edge, seen from high above, shows lively colorful little village fair booths with red, blue and yellow striped awnings, little clusters of colorful balloons, glowing string lights, festival pennants, some leafy trees and a short white picket fence, the bottom of a white church front with warm golden light streaming out from a red double door along top edge. Bottom corners show small amounts of bushes and colorful balloons mostly cut off by edges. Playful, exciting, magical evening. No sky or horizon. Keep middle completely empty bright grass.
```
