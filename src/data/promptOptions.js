// Essential options with rich prompt engineering descriptors

export const VISUAL_STYLES = [
  {
    value: 'photorealistic',
    label: 'สมจริง (Photorealistic)',
    prompt: 'ultra-realistic commercial photography, natural skin and material textures, soft diffused key light, balanced shadows, 35mm lens, shallow depth of field, sharp focus',
  },
  {
    value: 'commercial-ugc',
    label: 'รีวิวปักตะกร้า (UGC / รีวิวสินค้า)',
    prompt: 'authentic high-converting creator UGC aesthetic, bright natural indoor daylight, crisp foreground product focus, lifelike colors, clean background bokeh, 35mm commercial lens',
  },
  {
    value: 'cinematic',
    label: 'ภาพยนตร์ (Cinematic)',
    prompt: 'cinematic film production look, dramatic directional lighting, rich filmic color grading, subtle atmospheric depth, anamorphic lens feel, crisp high dynamic range',
  },
  {
    value: 'minimal-studio',
    label: 'มินิมอลสตูดิโอ (Studio)',
    prompt: 'clean minimalist studio photography, softbox rim lighting, smooth neutral backdrop, crisp specular highlights, commercial luxury product finish',
  },
  {
    value: '3d-render',
    label: '3D Render',
    prompt: 'high-detail 3D octane render, soft global illumination, smooth subsurface scattering, clean stylized materials, studio lighting',
  },
  {
    value: 'anime',
    label: 'อนิเมะ (Anime)',
    prompt: 'high-detail modern anime illustration style, expressive clean linework, vibrant cel shading, atmospheric lighting',
  },
]

export const ASPECT_RATIOS = [
  {
    value: '9:16',
    label: '9:16 (TikTok / Reels)',
    prompt: 'vertical 9:16 portrait orientation (tall 9:16 mobile frame, 1080x1920, strictly vertical framing, not landscape)',
  },
  {
    value: '1:1',
    label: '1:1 (Square)',
    prompt: 'square 1:1 aspect ratio (1080x1080, centered balanced composition)',
  },
  {
    value: '4:5',
    label: '4:5 (Portrait)',
    prompt: 'vertical 4:5 portrait aspect ratio (1080x1350, tall social feed framing)',
  },
  {
    value: '16:9',
    label: '16:9 (YouTube / Wide)',
    prompt: 'widescreen 16:9 horizontal landscape aspect ratio (1920x1080)',
  },
]

export const VIDEO_CAMERA_MOVEMENTS = [
  {
    value: 'static-subtle',
    label: 'นิ่งนุ่มนวล (Subtle Handheld)',
    prompt: 'steady camera with subtle natural handheld micro-motion, stable subject framing, smooth motion with zero flicker or morphing',
  },
  {
    value: 'slow-push',
    label: 'ซูมเข้าช้าๆ (Slow Push-in)',
    prompt: 'smooth slow dolly push-in toward the hero subject, steady focus lock, fluid cinematic pacing with zero distortion',
  },
  {
    value: 'orbit',
    label: 'หมุนรอบสินค้า (Orbit)',
    prompt: 'smooth 30-degree orbital camera pan around the hero product, consistent lighting and geometry, zero morphing',
  },
  {
    value: 'tracking',
    label: 'ติดตามตัวแบบ (Tracking)',
    prompt: 'fluid tracking shot following natural subject movement, crisp focus, stable background',
  },
]

export const VOICEOVER_PERSONAS = [
  { value: 'female-friendly', label: 'ผู้หญิง — สดใส เป็นกันเอง', prompt: 'friendly, upbeat young Thai female voiceover, warm conversational tone' },
  { value: 'female-pro', label: 'ผู้หญิง — มืออาชีพ น่าเชื่อถือ', prompt: 'confident, clear professional female voiceover, trustworthy commercial tone' },
  { value: 'male-energetic', label: 'ผู้ชาย — กระฉับกระเฉง ชวนซื้อ', prompt: 'energetic, persuasive male voiceover, engaging fast-paced hook delivery' },
  { value: 'male-calm', label: 'ผู้ชาย — ทุ้มนุ่ม สุขุม', prompt: 'calm, deep warm male voiceover, smooth premium storytelling tone' },
]

export const CONTENT_PRESETS = [
  { value: 'product', label: 'สินค้าปักตะกร้า (TikTok Shop)' },
  { value: 'football-reel', label: 'Liverpool Reel (เพจฟุตบอล)' },
  { value: 'story', label: 'Story Mode (เนื้อเรื่องต่อเนื่อง)' },
]

export const STORY_EPISODE_COUNTS = [
  { value: 3, label: '3 ตอน' },
  { value: 4, label: '4 ตอน' },
]

export const STORY_GENRES = [
  { value: 'liverpool', label: 'เรื่องฟุตบอล (Liverpool)' },
  { value: 'product', label: 'เรื่องสินค้า (ปักตะกร้า)' },
]

export const ANIME_STYLES = [
  {
    value: 'anime-cinematic',
    label: 'อนิเมะสายภาพยนตร์ (Cinematic)',
    prompt: 'cinematic anime film look, volumetric lighting, detailed atmospheric backgrounds, dramatic color grading, smooth high-budget animation',
  },
  {
    value: 'anime-shonen',
    label: 'อนิเมะสไตล์โชเน็น (Shonen)',
    prompt: 'dynamic shonen anime action style, bold clean linework, high-contrast cel shading, energetic impact frames',
  },
  {
    value: 'anime-chibi',
    label: 'น่ารักชิบิ (Chibi)',
    prompt: 'cute chibi anime style, oversized expressive eyes, soft pastel colors, rounded adorable proportions',
  },
  {
    value: 'anime-manga',
    label: 'มังงะขาวดำ (Manga Ink)',
    prompt: 'black-and-white manga ink illustration style, screentone shading, expressive halftone patterns, clean ink lines',
  },
  {
    value: 'anime-2_5d',
    label: '2.5D Cel-Shaded CG',
    prompt: '2.5D cel-shaded CG anime style, smooth stylized 3D forms, clean toon shading, soft global illumination',
  },
  {
    value: 'anime-90s',
    label: 'อนิเมะย้อนยุค 90s',
    prompt: 'retro 1990s cel anime style, soft film grain, hand-painted backgrounds, warm nostalgic palette',
  },
]

export const FOOTBALL_SCENES = [
  {
    value: 'anfield-night',
    label: 'แอนฟิลด์ค่ำคืน (Anfield Night)',
    prompt: 'inside Anfield stadium at night, floodlights blazing, packed roaring stands, red-and-white atmosphere',
  },
  {
    value: 'the-kop',
    label: 'เดอะ ค็อป (The Kop)',
    prompt: 'the Kop stand packed with fans waving red-and-white scarves and flags, a wall of red',
  },
  {
    value: 'ynwa',
    label: "You'll Never Walk Alone",
    prompt: 'fans singing the anthem with scarves held high, an emotional wall of red, night atmosphere',
  },
  {
    value: 'goal-celebration',
    label: 'ฉลองประตู (Goal Celebration)',
    prompt: 'joyful goal celebration moment, red-and-white streamers and confetti, dramatic wide shot',
  },
  {
    value: 'trophy-lift',
    label: 'ชูถ้วยรางวัล (Trophy Lift)',
    prompt: 'lifting a trophy in celebration, red-and-white confetti raining down, dramatic lighting',
  },
  {
    value: 'tunnel-walkout',
    label: 'เดินเข้าสนาม (Tunnel Walkout)',
    prompt: 'players walking out of the tunnel onto the pitch, red-tinted tunnel lights, roaring crowd',
  },
  {
    value: 'champions-night',
    label: 'คืนยุโรปที่แอนฟิลด์ (European Night)',
    prompt: 'electric European night at Anfield, floodlights blazing, red-and-white flags and scarves waving, famous anthem atmosphere',
  },
  {
    value: 'rainy-night',
    label: 'คืนฝนตก (Rainy Night)',
    prompt: 'rain-soaked night match at Anfield, wet pitch glistening under floodlights, water spraying from tackles',
  },
  {
    value: 'free-kick',
    label: 'ลูกฟรีคิก (Free Kick)',
    prompt: 'free-kick situation just outside the penalty box, defensive wall lined up, tense focused atmosphere',
  },
  {
    value: 'penalty',
    label: 'จุดโทษ (Penalty Kick)',
    prompt: 'penalty kick moment, striker focused on the ball at the penalty spot, goalkeeper crouched ready on the line',
  },
  {
    value: 'bicycle-kick',
    label: 'ตีลังกายิง (Bicycle Kick)',
    prompt: 'acrobatic bicycle kick in mid-air inside the penalty area, dramatic dynamic motion',
  },
  {
    value: 'header-duel',
    label: 'โหม่งกลางอากาศ (Header Duel)',
    prompt: 'intense aerial header duel between two players, ball in mid-air, dynamic action',
  },
  {
    value: 'dribble-run',
    label: 'ลากบอลฝ่าตัวประกบ (Dribble Run)',
    prompt: 'dynamic dribbling run past a defender, low tracking camera following the ball, red-and-white kit',
  },
  {
    value: 'keeper-save',
    label: 'เซฟสุดยอด (Goalkeeper Save)',
    prompt: 'full-stretch diving goalkeeper save, ball tipped away, dramatic slow-motion moment',
  },
  {
    value: 'team-huddle',
    label: 'รวมทีมก่อนเกม (Team Huddle)',
    prompt: 'team huddle in the centre circle before kickoff, arms around each other, united red-and-white atmosphere',
  },
  {
    value: 'dressing-room',
    label: 'ห้องแต่งตัวก่อนเกม (Dressing Room)',
    prompt: 'pre-match dressing room atmosphere, red jerseys hanging on hooks, players focused and getting ready',
  },
  {
    value: 'training-ground',
    label: 'ซ้อมที่สนามซ้อม (Training Ground)',
    prompt: 'intense training session on the training ground, cone drills and shooting practice, golden hour sunlight',
  },
  {
    value: 'final-whistle',
    label: 'เสียงนกหวีดจบเกม (Final Whistle)',
    prompt: 'final whistle moment, players celebrating with fists in the air, relief and joy, red-and-white fans cheering',
  },
  {
    value: 'stadium-exterior',
    label: 'หน้าแอนฟิลด์ (Anfield Exterior)',
    prompt: 'exterior of Anfield stadium at dusk, glowing red lights, fans gathering and walking toward the gates',
  },
  {
    value: 'fans-kop-closeup',
    label: 'แฟนบอลเดอะค็อป (Kop Fans)',
    prompt: 'close-up of passionate fans in the Kop singing and waving scarves, red smoke and emotional atmosphere',
  },
]

export const LIVERPOOL_KITS = [
  {
    value: 'home',
    label: 'เหย้า — แดงคลาเรต (Home)',
    prompt: 'the 2026-27 Liverpool home kit: deep claret-red shirt with an all-over white geometric pattern inspired by the 1989-90 strip, white club crest, white adidas logo and white three-stripe shoulders, deep claret-red shorts and socks',
  },
  {
    value: 'away',
    label: 'เยือน — ขาว (Away)',
    prompt: 'the 2026-27 Liverpool away kit: clean white shirt with red and grey collar and cuff detailing, subtle engineered pattern inspired by historic Anfield match tickets, heritage Liver bird crest, red adidas Trefoil logo and red three-stripe shoulders, red shorts and white socks',
  },
  {
    value: 'third',
    label: 'ชุดที่ 3 — ดำ (Third)',
    prompt: 'the 2026-27 Liverpool third kit: sleek black shirt with maroon detailing and matte silver accents, subtle all-over graphic, metallic silver Liver bird crest, adidas logo and three stripes, black shorts and socks with silver detailing',
  },
  {
    value: 'goalkeeper',
    label: 'ผู้รักษาประตู — เหย้า เขียว (GK Home)',
    prompt: 'the 2026-27 Liverpool home goalkeeper kit: green shirt with the iconic all-over geometric pattern in a distinct LFC green colourway, matching green shorts and green socks',
  },
  {
    value: 'goalkeeper-away',
    label: 'ผู้รักษาประตู — เยือน ดำ/ม่วง (GK Away)',
    prompt: 'the 2026-27 Liverpool away goalkeeper kit: black and purple shirt with white detailing, black and purple shorts and socks',
  },
  {
    value: 'coach',
    label: 'ชุดโค้ช — เทรนนิ่ง (Head Coach)',
    prompt: 'the 2026-27 Liverpool head coach touchline outfit: black zip-up technical training jacket with red adidas three stripes on the shoulders and a small club crest, black training pants, white trainers',
  },
]

export const PLAYER_CELEBRATIONS = [
  { value: 'knee-slide', label: 'สไลด์เข่า (Knee Slide)', prompt: 'joyful knee-slide celebration with arms outstretched' },
  { value: 'arms-wide', label: 'กางแขนคำราม (Arms Wide)', prompt: 'arms wide open celebration, roaring to the crowd' },
  { value: 'fist-pump', label: 'กำหมัด (Fist Pump)', prompt: 'powerful fist pump celebration' },
  { value: 'shirt-point', label: 'ชี้ตราหน้าอก (Badge Point)', prompt: 'pointing to the chest badge gesture' },
  { value: 'camera-kiss', label: 'จูบส่งกล้อง (Camera Kiss)', prompt: 'blowing a kiss to the camera celebration' },
  { value: 'backflip', label: 'ตีลังกากลับหลัง (Backflip)', prompt: 'acrobatic backflip celebration' },
  { value: 'somersault', label: 'ตีลังกาหน้า (Somersault)', prompt: 'forward somersault celebration' },
  { value: 'spin-jump', label: 'กระโดดหมุนตัว (Spin Jump)', prompt: 'jumping spinning celebration landing with arms spread wide' },
  { value: 'shush', label: 'เอานิ้วจุ๊ปาก (Shush)', prompt: 'finger-to-lips shush celebration' },
  { value: 'hand-to-ear', label: 'เอามือทัดหู (Hand to Ear)', prompt: 'hand cupped to ear, listening to the crowd celebration' },
  { value: 'point-to-sky', label: 'ชี้ขึ้นฟ้า (Point to Sky)', prompt: 'pointing both fingers to the sky celebration' },
  { value: 'cradle-rock', label: 'อุ้มเด็กโยก (Cradle Rock)', prompt: 'cradling and rocking a baby celebration' },
  { value: 'flex', label: 'เบ่งกล้าม (Flex)', prompt: 'flexing biceps muscles celebration' },
  { value: 'heart-hands', label: 'มือรูปหัวใจ (Heart Hands)', prompt: 'making a heart shape with both hands celebration' },
  { value: 'group-hug', label: 'วิ่งกอดเพื่อน (Group Hug)', prompt: 'running to embrace celebrating teammates in a group hug' },
  { value: 'knee-slide-point', label: 'สไลด์เข่าชี้กล้อง (Slide + Point)', prompt: 'knee-slide then pointing directly at the camera' },
  { value: 'dance', label: 'เต้นฉลอง (Dance)', prompt: 'joyful dance celebration with rhythm and energy' },
  { value: 'kick-flag', label: 'เตะธงมุม (Kick Corner Flag)', prompt: 'kicking the corner flag in celebration' },
  { value: 'cross-arm', label: 'กอดอกเท่ (Cross Arms)', prompt: 'standing tall with arms crossed, confident pose' },
  { value: 'crowd-run', label: 'วิ่งหาแฟนบอล (Run to Fans)', prompt: 'running toward the stands to celebrate with the fans' },
  { value: 'archer', label: 'ยิงธนู (Archer)', prompt: 'mimicking drawing a bow and shooting an arrow toward the crowd' },
  { value: 'salute', label: 'วันทยาหัตถ์ (Salute)', prompt: 'crisp military-style salute toward the fans' },
  { value: 'calm-down', label: 'สงบสติ (Calm Down)', prompt: 'both arms stretched downward in a calm-down gesture, cool composed expression' },
  { value: 'rock-star', label: 'สไลด์กีตาร์ (Rock Star Slide)', prompt: 'knee-slide while playing an air guitar with rock-star energy' },
  { value: 'tea-sip', label: 'จิบชา (Tea Sip)', prompt: 'sipping from an imaginary teacup with a cheeky grin' },
  { value: 'mask-cover', label: 'ปิดหน้านินจา (Mask Cover)', prompt: 'covering the face with both hands like a ninja mask, peeking through the fingers' },
  { value: 'phone-call', label: 'โทรศัพท์ (Phone Call)', prompt: 'holding a hand to the ear like a phone call and laughing' },
  { value: 'superhero', label: 'ซูเปอร์ฮีโร่ (Superhero Pose)', prompt: 'standing tall with hands on hips in a heroic superhero pose' },
  { value: 'peace-sign', label: 'ชูสองนิ้ว (Peace Sign)', prompt: 'cheerful peace sign with both hands toward the camera' },
  { value: 'come-on', label: 'กวักมือเรียกแฟน (Come On)', prompt: 'beckoning the crowd forward with both hands, firing them up' },
  { value: 'badge-kiss', label: 'จูบตราสโมสร (Badge Kiss)', prompt: 'kissing the club badge on the chest with pride' },
  { value: 'airplane', label: 'กางแขนเครื่องบิน (Airplane Run)', prompt: 'gliding across the pitch with arms spread wide like an airplane' },
]

// Display name is for the UI only. The generated prompt uses the anonymized
// profile (role/traits/personality/look + shirt number) so Gemini is not fed a
// real public figure name by default. Personality + physical description drives
// a distinctive, "close-enough" cartoon persona (hair, skin tone, build, number).
export const LIVERPOOL_PLAYERS = [
  {
    value: 'alisson',
    name: 'Alisson Becker',
    number: 1,
    role: 'goalkeeper',
    traits: 'shot-stopping reflexes, calm distribution, commanding box presence',
    personality: 'calm, reassuring and authoritative leader from the back with clutch reflexes',
    look: 'short dark hair, full beard, light skin tone, tall athletic build',
  },
  {
    value: 'van-dijk',
    name: 'Virgil van Dijk',
    number: 4,
    role: 'commanding centre-back and captain',
    traits: 'tall dominant presence, calm composure, powerful aerial ability',
    personality: 'calm, composed and authoritative defensive leader who reads the game effortlessly',
    look: 'tall powerful build, short dark hair tied in a small bun, dark skin tone, composed expression',
  },
  {
    value: 'endo',
    name: 'Wataru Endo',
    number: 3,
    role: 'defensive midfielder',
    traits: 'disciplined and selfless, hardworking anchor, clean tackling',
    personality: 'disciplined, selfless and hardworking with a team-first mentality',
    look: 'compact build, short black hair, light olive skin tone',
  },
  {
    value: 'kerkez',
    name: 'Milos Kerkez',
    number: 6,
    role: 'left-back',
    traits: 'energetic and fearless, relentless runs up and down the flank',
    personality: 'energetic, fearless and relentless, never stops running',
    look: 'lean athletic build, short dark brown hair, light skin tone',
  },
  {
    value: 'wirtz',
    name: 'Florian Wirtz',
    number: 7,
    role: 'attacking midfielder',
    traits: 'silky playmaker, superb vision, crafty close control',
    personality: 'silky, crafty playmaker with superb vision',
    look: 'average build, short light-brown hair, fair skin tone',
  },
  {
    value: 'szoboszlai',
    name: 'Dominik Szoboszlai',
    number: 8,
    role: 'central / defensive midfielder',
    traits: 'box-to-box engine, powerful long-range shooting, high work rate',
    personality: 'confident, powerful box-to-box engine with a leader\u2019s mentality',
    look: 'athletic build, short styled dark hair, sharp features, fair skin tone',
  },
  {
    value: 'isak',
    name: 'Alexander Isak',
    number: 9,
    role: 'striker',
    traits: 'tall elegant striker, silky footwork, cool finishing',
    personality: 'tall, elegant and cool with silky footwork',
    look: 'very tall lean build, short dark hair, dark skin tone',
  },
  {
    value: 'mac-allister',
    name: 'Alexis Mac Allister',
    number: 10,
    role: 'central midfielder',
    traits: 'intelligent and creative, pinpoint passing, calm under pressure',
    personality: 'intelligent, creative and calm under pressure',
    look: 'average build, light ginger hair, neat beard, fair skin tone',
  },
  {
    value: 'bradley',
    name: 'Conor Bradley',
    number: 12,
    role: 'right-back',
    traits: 'hardworking and determined, disciplined defending, energetic overlaps',
    personality: 'hardworking, determined and disciplined with Northern Irish grit',
    look: 'athletic build, short brown hair, fair skin tone',
  },
  {
    value: 'chiesa',
    name: 'Federico Chiesa',
    number: 14,
    role: 'winger',
    traits: 'direct and dynamic, aggressive dribbling, relentless work rate',
    personality: 'direct, dynamic and relentless with aggressive dribbling',
    look: 'athletic build, short dark hair, stubble, light skin tone',
  },
  {
    value: 'gakpo',
    name: 'Cody Gakpo',
    number: 18,
    role: 'left winger / striker',
    traits: 'tall and versatile, intelligent movement, clinical finishing',
    personality: 'tall, intelligent and versatile with clinical composure',
    look: 'tall build, short black hair, dark skin tone',
  },
  {
    value: 'tsimikas',
    name: 'Kostas Tsimikas',
    number: 21,
    role: 'left-back',
    traits: 'crossing specialist, energetic overlaps, passionate defending',
    personality: 'passionate, energetic and a lively character',
    look: 'compact build, dark hair often tied back, trimmed beard, light skin tone',
  },
  {
    value: 'ekitike',
    name: 'Hugo Ekitiké',
    number: 22,
    role: 'striker',
    traits: 'tall French forward, explosive pace, sharp finishing',
    personality: 'explosive and sharp, a natural goal-scorer',
    look: 'tall lean build, short dark hair, light brown skin tone',
  },
  {
    value: 'barcola',
    name: 'Bradley Barcola',
    number: 29,
    role: 'winger / forward',
    traits: 'electric pace, tricky dribbling, fearless one-on-one runs',
    personality: 'electric, fearless and direct on the wing',
    look: 'lean build, short dark hair, light brown skin tone',
  },
  {
    value: 'frimpong',
    name: 'Jeremie Frimpong',
    number: 30,
    role: 'right wing-back',
    traits: 'explosive pace, attacking-minded, endless stamina',
    personality: 'quick, joyful and attacking-minded with boundless energy',
    look: 'lean build, short dark hair, dark skin tone',
  },
  {
    value: 'araujo',
    name: 'Ronald Araújo',
    number: 33,
    role: 'centre-back / right-back',
    traits: 'powerful and physical, strong in the air, aggressive defending',
    personality: 'powerful, fearless and a fierce competitor',
    look: 'tall powerful build, short dark hair, dark skin tone',
  },
  {
    value: 'gravenberch',
    name: 'Ryan Gravenberch',
    number: 38,
    role: 'defensive midfielder / central midfielder',
    traits: 'elegant and smooth, glides past opponents, cool composure',
    personality: 'elegant, smooth and composed, glides past opponents with ease',
    look: 'tall slim build, short curly dark hair, dark skin tone',
  },
  {
    value: 'ngumoha',
    name: 'Rio Ngumoha',
    number: 73,
    role: 'young winger',
    traits: 'fearless young winger, tricky dribbling, exciting prospect',
    personality: 'fearless and exciting young talent with tricky dribbling',
    look: 'lean build, short dark hair, dark skin tone, young face',
  },
  {
    value: 'gomez',
    name: 'Joe Gomez',
    number: 2,
    role: 'right-back / centre-back',
    traits: 'versatile defender, quick recovery pace, composed on the ball',
    personality: 'calm, versatile and dependable defender who can play across the back line',
    look: 'athletic build, short dark hair, light-brown skin tone',
  },
  {
    value: 'jacquet',
    name: 'Jérémy Jacquet',
    number: 5,
    role: 'centre-back',
    traits: 'tall composed ball-playing defender, strong in the air, confident passing from the back',
    personality: 'calm, composed and confident young defender who builds play from the back',
    look: 'tall athletic build, short dark hair, light-brown skin tone, young face',
  },
  {
    value: 'leoni',
    name: 'Giovanni Leoni',
    number: 15,
    role: 'centre-back',
    traits: 'tall aggressive young defender, strong tackling, commanding aerial presence',
    personality: 'fearless, aggressive and vocal young defender with a physical edge',
    look: 'tall powerful build, short dark hair, fair skin tone, young face',
  },
  {
    value: 'munoz',
    name: 'Víctor Muñoz',
    number: 23,
    role: 'forward / winger',
    traits: 'direct and quick, technical dribbling, dangerous runs in behind',
    personality: 'direct, fearless and lively young forward who takes on defenders',
    look: 'lean athletic build, short dark hair, light skin tone, young face',
  },
  {
    value: 'mamardashvili',
    name: 'Giorgi Mamardashvili',
    number: 25,
    role: 'goalkeeper',
    traits: 'towering shot-stopper, commanding aerial claim, quick reflexes',
    personality: 'calm, commanding and confident goalkeeper with a big presence in the box',
    look: 'very tall build, short dark hair, light skin tone',
  },
  {
    value: 'woodman',
    name: 'Freddie Woodman',
    number: 28,
    role: 'goalkeeper',
    traits: 'reliable shot-stopper, composed distribution, good communication',
    personality: 'steady, focused and dependable goalkeeper',
    look: 'tall build, short brown hair, fair skin tone',
  },
  {
    value: 'nyoni',
    name: 'Trey Nyoni',
    number: 42,
    role: 'central midfielder',
    traits: 'energetic box-to-box midfielder, neat close control, tireless running',
    personality: 'energetic, confident and hardworking young midfielder',
    look: 'athletic build, short dark hair, dark skin tone, young face',
  },
  {
    value: 'chambers',
    name: 'Luke Chambers',
    number: 44,
    role: 'left-back',
    traits: 'attacking left-back, energetic overlapping runs, tidy on the ball',
    personality: 'hardworking, energetic and composed young full-back',
    look: 'athletic build, short brown hair, fair skin tone, young face',
  },
  {
    value: 'mabaya',
    name: 'Isaac Mabaya',
    number: 52,
    role: 'right-back',
    traits: 'quick overlapping right-back, energetic runs, solid one-on-one defending',
    personality: 'energetic, determined and fearless young full-back',
    look: 'athletic build, short dark hair, dark skin tone, young face',
  },
  {
    value: 'mcconnell',
    name: 'James McConnell',
    number: 53,
    role: 'central midfielder',
    traits: 'tidy passer, hardworking, calm in possession',
    personality: 'composed, hardworking and intelligent young midfielder',
    look: 'lean build, short light-brown hair, fair skin tone, young face',
  },
  {
    value: 'jaros',
    name: 'Vítězslav Jaroš',
    number: 56,
    role: 'goalkeeper',
    traits: 'agile shot-stopper, quick reactions, confident handling',
    personality: 'focused, agile and determined young goalkeeper',
    look: 'tall build, short dark hair, fair skin tone',
  },
  {
    value: 'koumas',
    name: 'Lewis Koumas',
    number: 67,
    role: 'forward',
    traits: 'energetic young forward, sharp movement, confident finishing',
    personality: 'lively, hardworking and fearless young forward',
    look: 'lean build, short dark hair, fair skin tone, young face',
  },
  {
    value: 'danns',
    name: 'Jayden Danns',
    number: 76,
    role: 'striker',
    traits: 'direct running striker, sharp movement in the box, confident finisher',
    personality: 'energetic, direct and fearless young striker',
    look: 'athletic build, short dark hair, light-brown skin tone, young face',
  },
  {
    value: 'davies',
    name: 'Harvey Davies',
    number: 95,
    role: 'goalkeeper',
    traits: 'young shot-stopper, brave in one-on-ones, tidy distribution',
    personality: 'brave, focused and eager young goalkeeper',
    look: 'tall lean build, short light-brown hair, fair skin tone, young face',
  },
  {
    value: 'iraola',
    name: 'Andoni Iraola',
    number: null,
    role: 'head coach',
    traits: 'high-pressing tactical style, energetic touchline presence',
    personality: 'focused, intense and passionate manager on the touchline',
    look: 'short dark hair, clean-shaven, average build, light skin tone',
  },
]

export const QUICK_REFINEMENTS = [
  { id: 'tighten', label: 'กระชับขึ้น' },
  { id: 'boost-product', label: 'เน้นสินค้าให้เด่นขึ้น' },
  { id: 'boost-realism', label: 'เพิ่มความสมจริง' },
  { id: 'anime-ify', label: 'แปลงเป็นอนิเมะ' },
  { id: 'safe-likeness', label: 'ลบ likeness บุคคลจริง' },
]
