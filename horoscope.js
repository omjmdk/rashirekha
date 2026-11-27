/* Rashirekha - horoscope readings, daily rashifal and kundli matching (Ashtakoota).
 * Readings follow classical Jyotish rules (sign natures, house significations, gochara from the Moon sign,
 * standard yogas, Ashtakoota tables). All text is [English, Odia]. Uses LI(), nm(), num() from app.js at call time. */
const HS = (() => {
  const T = a => a[LI()];
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const KEYS = ENG.KEYS;
  const sidNow = (k, jdUT) => { const j = ENG.tt(jdUT); return ENG.norm(ENG.tropical(k, j, false) - ENG.ayanamsa(j)); };
  const houseFrom = (sign, from) => ((sign - from + 12) % 12) + 1;

  const ORD = [['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'],
    ['ପ୍ରଥମ', 'ଦ୍ୱିତୀୟ', 'ତୃତୀୟ', 'ଚତୁର୍ଥ', 'ପଞ୍ଚମ', 'ଷଷ୍ଠ', 'ସପ୍ତମ', 'ଅଷ୍ଟମ', 'ନବମ', 'ଦଶମ', 'ଏକାଦଶ', 'ଦ୍ୱାଦଶ']];
  const ord = h => ORD[LI()][h - 1];

  const LAGNA = [
    ['Energetic, direct and quick to act. A natural starter who likes to lead, but can be impatient.', 'ଉତ୍ସାହୀ, ସିଧାସଳଖ ଓ ଶୀଘ୍ର କାମ କରୁଥିବା ବ୍ୟକ୍ତି। ନେତୃତ୍ୱ ନେବାକୁ ଭଲ ପାଆନ୍ତି, କିନ୍ତୁ କେବେକେବେ ଅଧୈର୍ଯ୍ୟ ହୁଅନ୍ତି।'],
    ['Steady, patient and practical. Values comfort, family and security; can be stubborn once decided.', 'ସ୍ଥିର, ଧୈର୍ଯ୍ୟଶୀଳ ଓ ବ୍ୟବହାରିକ। ସୁଖ, ପରିବାର ଓ ସୁରକ୍ଷାକୁ ମୂଲ୍ୟ ଦିଅନ୍ତି; ଥରେ ସ୍ଥିର କଲେ ଜିଦ୍‌ଖୋର ହୋଇପାରନ୍ତି।'],
    ['Curious, talkative and quick-witted. Learns fast and enjoys variety, but may scatter energy.', 'ଜିଜ୍ଞାସୁ, ବାକପଟୁ ଓ ତୀକ୍ଷ୍ଣବୁଦ୍ଧି। ଶୀଘ୍ର ଶିଖନ୍ତି ଓ ବିବିଧତା ଭଲ ପାଆନ୍ତି, କିନ୍ତୁ ଶକ୍ତି ବିଖରି ଯାଇପାରେ।'],
    ['Caring, sensitive and home-loving. Strong memory and intuition; moods can change like the Moon.', 'ସ୍ନେହଶୀଳ, ସମ୍ବେଦନଶୀଳ ଓ ଘରପ୍ରେମୀ। ସ୍ମରଣଶକ୍ତି ଓ ଅନ୍ତର୍ଦୃଷ୍ଟି ଭଲ; ଚନ୍ଦ୍ର ପରି ମନ ବଦଳିପାରେ।'],
    ['Confident, generous and dignified. Likes recognition and responsibility; pride needs watching.', 'ଆତ୍ମବିଶ୍ୱାସୀ, ଉଦାର ଓ ମର୍ଯ୍ୟାଦାଶୀଳ। ସମ୍ମାନ ଓ ଦାୟିତ୍ୱ ଭଲ ପାଆନ୍ତି; ଅହଙ୍କାରରୁ ସାବଧାନ ରହିବା ଉଚିତ।'],
    ['Careful, analytical and helpful. Good with detail, health and service; may worry too much.', 'ସତର୍କ, ବିଶ୍ଳେଷଣଶୀଳ ଓ ସାହାଯ୍ୟକାରୀ। ସୂକ୍ଷ୍ମ କାମ, ସ୍ୱାସ୍ଥ୍ୟ ଓ ସେବାରେ ଦକ୍ଷ; ଅଧିକ ଚିନ୍ତା କରିପାରନ୍ତି।'],
    ['Fair-minded, polite and artistic. Seeks balance and partnership; can delay hard decisions.', 'ନ୍ୟାୟପ୍ରିୟ, ଭଦ୍ର ଓ କଳାପ୍ରେମୀ। ସନ୍ତୁଳନ ଓ ସହଭାଗିତା ଖୋଜନ୍ତି; କଠିନ ନିଷ୍ପତ୍ତିରେ ବିଳମ୍ବ କରିପାରନ୍ତି।'],
    ['Intense, determined and private. Deep feelings and strong willpower; can hold grudges.', 'ଗମ୍ଭୀର, ଦୃଢ଼ସଂକଳ୍ପ ଓ ଗୋପନପ୍ରିୟ। ଗଭୀର ଭାବନା ଓ ଦୃଢ଼ ଇଚ୍ଛାଶକ୍ତି; ମନରେ ରାଗ ରଖିପାରନ୍ତି।'],
    ['Optimistic, honest and idealistic. Loves learning, travel and dharma; can be blunt.', 'ଆଶାବାଦୀ, ସତ୍ୟବାଦୀ ଓ ଆଦର୍ଶବାଦୀ। ଜ୍ଞାନ, ଯାତ୍ରା ଓ ଧର୍ମ ଭଲ ପାଆନ୍ତି; କେବେକେବେ କଥା କଠୋର ଲାଗେ।'],
    ['Disciplined, ambitious and hardworking. Builds slowly and surely; may seem reserved.', 'ଅନୁଶାସିତ, ଉଚ୍ଚାକାଂକ୍ଷୀ ଓ ପରିଶ୍ରମୀ। ଧୀରେ କିନ୍ତୁ ନିଶ୍ଚିତ ଭାବେ ଆଗକୁ ବଢ଼ନ୍ତି; ଚୁପଚାପ ଲାଗିପାରନ୍ତି।'],
    ['Independent, thoughtful and humanitarian. Thinks differently and values friends; can seem detached.', 'ସ୍ୱାଧୀନଚେତା, ଚିନ୍ତାଶୀଳ ଓ ମାନବସେବୀ। ଭିନ୍ନ ଭାବେ ଚିନ୍ତା କରନ୍ତି ଓ ବନ୍ଧୁତାକୁ ମୂଲ୍ୟ ଦିଅନ୍ତି; ନିର୍ଲିପ୍ତ ଲାଗିପାରନ୍ତି।'],
    ['Gentle, imaginative and compassionate. Spiritual and artistic; needs clear boundaries.', 'କୋମଳ, କଳ୍ପନାଶୀଳ ଓ ଦୟାଳୁ। ଆଧ୍ୟାତ୍ମିକ ଓ କଳାପ୍ରେମୀ; ସ୍ପଷ୍ଟ ସୀମା ରଖିବା ଦରକାର।']
  ];
  const MOON = [
    ['The mind is active and brave; feelings show quickly and pass quickly.', 'ମନ ସକ୍ରିୟ ଓ ସାହସୀ; ଭାବନା ଶୀଘ୍ର ପ୍ରକାଶ ପାଏ ଓ ଶୀଘ୍ର ଚାଲିଯାଏ।'],
    ['Emotionally steady and content; enjoys beauty, good food and comfort.', 'ମନ ସ୍ଥିର ଓ ସନ୍ତୁଷ୍ଟ; ସୌନ୍ଦର୍ଯ୍ୟ, ଭଲ ଭୋଜନ ଓ ଆରାମ ଭଲ ପାଆନ୍ତି।'],
    ['A restless, curious mind that needs conversation and new ideas.', 'ଚଞ୍ଚଳ ଓ ଜିଜ୍ଞାସୁ ମନ; କଥାବାର୍ତ୍ତା ଓ ନୂଆ ଚିନ୍ତାଧାରା ଦରକାର।'],
    ['Deeply caring and attached to family; mood follows the surroundings.', 'ଗଭୀର ସ୍ନେହ ଓ ପରିବାର ପ୍ରତି ଟାଣ; ପରିବେଶ ଅନୁସାରେ ମନ ବଦଳେ।'],
    ['Proud, warm-hearted and generous; needs to feel respected.', 'ଆତ୍ମସମ୍ମାନୀ, ଉଷ୍ମ ହୃଦୟ ଓ ଉଦାର; ସମ୍ମାନ ପାଇଲେ ଖୁସି ହୁଅନ୍ତି।'],
    ['A practical, discerning mind; finds peace in useful work.', 'ବ୍ୟବହାରିକ ଓ ବିଚାରଶୀଳ ମନ; ଉପଯୋଗୀ କାମରେ ଶାନ୍ତି ପାଆନ୍ତି।'],
    ['Seeks harmony and company; dislikes conflict.', 'ସମନ୍ୱୟ ଓ ସାଥୀ ଖୋଜନ୍ତି; ବିବାଦ ପସନ୍ଦ କରନ୍ତି ନାହିଁ।'],
    ['Feelings run deep and are kept private; trust comes before opening up.', 'ଭାବନା ଗଭୀର ଓ ଗୋପନ; ବିଶ୍ୱାସ ହେଲେ ହିଁ ମନ ଖୋଲନ୍ତି।'],
    ['Cheerful and principled; the mind seeks meaning and higher knowledge.', 'ପ୍ରସନ୍ନ ଓ ନୀତିବାନ; ମନ ଅର୍ଥ ଓ ଉଚ୍ଚ ଜ୍ଞାନ ଖୋଜେ।'],
    ['Serious and responsible; emotions are controlled and duty comes first.', 'ଗମ୍ଭୀର ଓ ଦାୟିତ୍ୱବାନ; ଭାବନା ନିୟନ୍ତ୍ରିତ ଓ କର୍ତ୍ତବ୍ୟ ପ୍ରଥମ।'],
    ['Friendly but independent; thinks about society and the bigger picture.', 'ବନ୍ଧୁତ୍ୱପୂର୍ଣ୍ଣ କିନ୍ତୁ ସ୍ୱାଧୀନ; ସମାଜ ଓ ବଡ଼ ଦୃଷ୍ଟିକୋଣରୁ ଚିନ୍ତା କରନ୍ତି।'],
    ['Sensitive, devotional and kind; absorbs others\' feelings easily.', 'ସମ୍ବେଦନଶୀଳ, ଭକ୍ତିପ୍ରାଣ ଓ ଦୟାଳୁ; ଅନ୍ୟର ଭାବନା ସହଜରେ ଅନୁଭବ କରନ୍ତି।']
  ];
  const NAKW = [
    ['swift, adventurous, healing', 'ଦ୍ରୁତ, ସାହସୀ, ଆରୋଗ୍ୟଦାୟୀ'], ['determined, responsible, creative', 'ଦୃଢ଼, ଦାୟିତ୍ୱବାନ, ସୃଜନଶୀଳ'], ['sharp, courageous, outspoken', 'ତୀକ୍ଷ୍ଣ, ସାହସୀ, ସ୍ପଷ୍ଟବାଦୀ'],
    ['attractive, artistic, prosperous', 'ଆକର୍ଷଣୀୟ, କଳାପ୍ରେମୀ, ସମୃଦ୍ଧ'], ['curious, gentle, searching', 'ଜିଜ୍ଞାସୁ, କୋମଳ, ଅନ୍ୱେଷୀ'], ['intense, intelligent, transforming', 'ତୀବ୍ର, ବୁଦ୍ଧିମାନ, ପରିବର୍ତ୍ତନକାରୀ'],
    ['kind, hopeful, resilient', 'ଦୟାଳୁ, ଆଶାବାଦୀ, ପୁଣି ଠିଆହେବା ଶକ୍ତି'], ['nurturing, devoted, dependable', 'ପୋଷଣକାରୀ, ଭକ୍ତ, ନିର୍ଭରଯୋଗ୍ୟ'], ['perceptive, persuasive, secretive', 'ସୂକ୍ଷ୍ମଦର୍ଶୀ, ପ୍ରଭାବଶାଳୀ, ଗୋପନପ୍ରିୟ'],
    ['dignified, traditional, a leader', 'ମର୍ଯ୍ୟାଦାଶୀଳ, ପରମ୍ପରାପ୍ରିୟ, ନେତୃତ୍ୱକାରୀ'], ['pleasant, creative, generous', 'ଆନନ୍ଦପ୍ରିୟ, ସୃଜନଶୀଳ, ଉଦାର'], ['loyal, helpful, organised', 'ବିଶ୍ୱସ୍ତ, ସାହାଯ୍ୟକାରୀ, ସୁବ୍ୟବସ୍ଥିତ'],
    ['skilful, clever, hardworking', 'ଦକ୍ଷ, ଚତୁର, ପରିଶ୍ରମୀ'], ['artistic, stylish, energetic', 'କଳାତ୍ମକ, ସୁରୁଚିସମ୍ପନ୍ନ, ଉଦ୍ୟମୀ'], ['independent, flexible, business-minded', 'ସ୍ୱାଧୀନ, ନମନୀୟ, ବ୍ୟବସାୟିକ'],
    ['goal-driven, ambitious, persistent', 'ଲକ୍ଷ୍ୟନିଷ୍ଠ, ଉଚ୍ଚାକାଂକ୍ଷୀ, ଅଧ୍ୟବସାୟୀ'], ['friendly, devoted, disciplined', 'ବନ୍ଧୁତ୍ୱପୂର୍ଣ୍ଣ, ନିଷ୍ଠାବାନ, ଅନୁଶାସିତ'], ['protective, capable, proud', 'ରକ୍ଷାକାରୀ, ସକ୍ଷମ, ଆତ୍ମସମ୍ମାନୀ'],
    ['probing, philosophical, bold', 'ଗଭୀରଚିନ୍ତକ, ଦାର୍ଶନିକ, ନିର୍ଭୀକ'], ['confident, persuasive, unbeaten', 'ଆତ୍ମବିଶ୍ୱାସୀ, ପ୍ରଭାବଶାଳୀ, ଅପରାଜେୟ'], ['principled, patient, victorious', 'ନୀତିବାନ, ଧୈର୍ଯ୍ୟଶୀଳ, ବିଜୟୀ'],
    ['a good listener, learned, wise', 'ଭଲ ଶ୍ରୋତା, ଜ୍ଞାନୀ, ବିଚକ୍ଷଣ'], ['musical, wealthy, sociable', 'ସଙ୍ଗୀତପ୍ରେମୀ, ଧନବାନ, ମିଳନସାର'], ['independent, healing, research-minded', 'ସ୍ୱାଧୀନ, ଆରୋଗ୍ୟଦାୟୀ, ଗବେଷକ'],
    ['idealistic, intense, spiritual', 'ଆଦର୍ଶବାଦୀ, ତୀବ୍ର, ଆଧ୍ୟାତ୍ମିକ'], ['calm, wise, self-controlled', 'ଶାନ୍ତ, ଜ୍ଞାନୀ, ସଂଯମୀ'], ['gentle, caring, guiding', 'କୋମଳ, ସ୍ନେହଶୀଳ, ମାର୍ଗଦର୍ଶକ']
  ];
  const AREA = [
    ['self, health and personality', 'ଶରୀର, ସ୍ୱାସ୍ଥ୍ୟ ଓ ବ୍ୟକ୍ତିତ୍ୱ'], ['family, speech and savings', 'ପରିବାର, ବାଣୀ ଓ ସଞ୍ଚୟ'], ['courage, siblings and effort', 'ସାହସ, ଭାଇଭଉଣୀ ଓ ଉଦ୍ୟମ'],
    ['home, mother, comfort and vehicles', 'ଘର, ମାଆ, ସୁଖ ଓ ଯାନବାହନ'], ['children, learning and creativity', 'ସନ୍ତାନ, ବିଦ୍ୟା ଓ ସୃଜନଶୀଳତା'], ['work, illness, debts and competitors', 'ସେବା, ରୋଗ, ଋଣ ଓ ଶତ୍ରୁ'],
    ['marriage and partnerships', 'ବିବାହ ଓ ସହଭାଗିତା'], ['longevity, sudden events and hidden matters', 'ଆୟୁ, ଆକସ୍ମିକ ଘଟଣା ଓ ଗୁପ୍ତ ବିଷୟ'], ['fortune, father, teachers and faith', 'ଭାଗ୍ୟ, ପିତା, ଗୁରୁ ଓ ଧର୍ମ'],
    ['career, status and actions', 'ବୃତ୍ତି, ପଦମର୍ଯ୍ୟାଦା ଓ କର୍ମ'], ['income, gains and friends', 'ଆୟ, ଲାଭ ଓ ବନ୍ଧୁ'], ['expenses, foreign travel and spirituality', 'ବ୍ୟୟ, ବିଦେଶ ଯାତ୍ରା ଓ ଆଧ୍ୟାତ୍ମିକତା']
  ];
  const INFL = {
    Su: ['authority and self-confidence', 'ଅଧିକାର ଓ ଆତ୍ମବିଶ୍ୱାସ'], Mo: ['emotions and public contact', 'ଭାବନା ଓ ଜନସମ୍ପର୍କ'],
    Ma: ['energy, drive and conflict', 'ଶକ୍ତି, ଉଦ୍ୟମ ଓ ସଂଘର୍ଷ'], Me: ['intelligence, trade and communication', 'ବୁଦ୍ଧି, ବ୍ୟବସାୟ ଓ ଯୋଗାଯୋଗ'],
    Ju: ['wisdom, growth and blessings', 'ଜ୍ଞାନ, ବୃଦ୍ଧି ଓ ଆଶୀର୍ବାଦ'], Ve: ['love, comfort and art', 'ପ୍ରେମ, ସୁଖ ଓ କଳା'],
    Sa: ['discipline, delay and hard work', 'ଅନୁଶାସନ, ବିଳମ୍ବ ଓ ପରିଶ୍ରମ'], Ra: ['ambition, unusual paths and confusion', 'ଉଚ୍ଚାକାଂକ୍ଷା, ଅସାଧାରଣ ପଥ ଓ ଭ୍ରମ'],
    Ke: ['detachment, insight and loss', 'ବୈରାଗ୍ୟ, ଅନ୍ତର୍ଦୃଷ୍ଟି ଓ କ୍ଷତି']
  };
  const TONE = {
    strong: ['It is strong here, so results are mostly good.', 'ଏଠାରେ ବଳବାନ, ତେଣୁ ଫଳ ପ୍ରାୟତଃ ଶୁଭ।'],
    weak: ['It is weak here, so this area needs extra care.', 'ଏଠାରେ ଦୁର୍ବଳ, ତେଣୁ ଏହି କ୍ଷେତ୍ରରେ ଅଧିକ ଯତ୍ନ ଦରକାର।'],
    upachaya: ['Malefics do well in this house; struggle turns into success.', 'ଏହି ଭାବରେ ପାପଗ୍ରହ ଶୁଭ ଫଳ ଦିଅନ୍ତି; ସଂଘର୍ଷରୁ ସଫଳତା ମିଳେ।'],
    benefic: ['A benefic in a strong house: a supportive placement.', 'ଶୁଭ ଭାବରେ ଶୁଭଗ୍ରହ: ସହାୟକ ସ୍ଥିତି।'],
    mixed: ['Results are mixed; patience helps.', 'ଫଳ ମିଶ୍ରିତ; ଧୈର୍ଯ୍ୟ ସାହାଯ୍ୟ କରେ।'],
    retro: ['Retrograde: results may come after delays or rethinking.', 'ବକ୍ରୀ: ଫଳ ବିଳମ୍ବରେ ବା ପୁନର୍ବିଚାର ପରେ ମିଳିପାରେ।']
  };
  const MALEFIC = new Set(['Su', 'Ma', 'Sa', 'Ra', 'Ke']);
  const DASHA = {
    Ke: ['detachment, spirituality and sudden changes', 'ବୈରାଗ୍ୟ, ଆଧ୍ୟାତ୍ମିକତା ଓ ଆକସ୍ମିକ ପରିବର୍ତ୍ତନ'], Ve: ['relationships, comforts, vehicles and the arts', 'ସମ୍ପର୍କ, ସୁଖ, ଯାନବାହନ ଓ କଳା'],
    Su: ['career, authority, government and father', 'ବୃତ୍ତି, ଅଧିକାର, ସରକାର ଓ ପିତା'], Mo: ['the mind, mother, home and public life', 'ମନ, ମାଆ, ଘର ଓ ସାର୍ବଜନୀନ ଜୀବନ'],
    Ma: ['property, energy, siblings and competition', 'ସମ୍ପତ୍ତି, ଶକ୍ତି, ଭାଇଭଉଣୀ ଓ ପ୍ରତିଯୋଗିତା'], Ra: ['ambition, foreign links, technology and sudden rise', 'ଉଚ୍ଚାକାଂକ୍ଷା, ବିଦେଶ ସମ୍ପର୍କ, ପ୍ରଯୁକ୍ତି ଓ ଆକସ୍ମିକ ଉନ୍ନତି'],
    Ju: ['learning, children, wealth and good counsel', 'ଶିକ୍ଷା, ସନ୍ତାନ, ଧନ ଓ ସତ୍ପରାମର୍ଶ'], Sa: ['hard work, responsibility, patience and slow, steady gains', 'ପରିଶ୍ରମ, ଦାୟିତ୍ୱ, ଧୈର୍ଯ୍ୟ ଓ ଧୀର ସ୍ଥିର ଲାଭ'],
    Me: ['study, business, communication and friends', 'ଅଧ୍ୟୟନ, ବ୍ୟବସାୟ, ଯୋଗାଯୋଗ ଓ ବନ୍ଧୁ']
  };
  const TX = {
    planetLine: ['{p} in the {h} house brings {i} into {a}.', '{h} ଭାବରେ {p}: {a} କ୍ଷେତ୍ରରେ {i} ଆଣନ୍ତି।'],
    lagnaT: ['Lagna: {s}', 'ଲଗ୍ନ: {s}'], moonT: ['Moon sign: {s}', 'ଚନ୍ଦ୍ର ରାଶି: {s}'], nakT: ['Birth star: {s}', 'ଜନ୍ମ ନକ୍ଷତ୍ର: {s}'],
    nakText: ['People born in this nakshatra are often {w}.', 'ଏହି ନକ୍ଷତ୍ରରେ ଜନ୍ମିତ ବ୍ୟକ୍ତି ସାଧାରଣତଃ {w}।'],
    dashaText: ['{md} mahadasha with {ad} antardasha (until {d}). This period highlights {th}. {md} sits in your {h} house, so {a} come into focus.',
      '{md} ମହାଦଶାରେ {ad} ଅନ୍ତର୍ଦଶା ({d} ପର୍ଯ୍ୟନ୍ତ)। ଏହି ସମୟରେ {th} ପ୍ରମୁଖ ହୁଏ। {md} ଆପଣଙ୍କ {h} ଭାବରେ ଅଛନ୍ତି, ତେଣୁ {a} ଉପରେ ଧ୍ୟାନ ପଡ଼ିବ।'],
    adText: ['The antardasha lord {ad} adds {th}.', 'ଅନ୍ତର୍ଦଶା ସ୍ୱାମୀ {ad} {th} ଯୋଗ କରନ୍ତି।'],
    sade1: ['Sade Sati has begun: Saturn is in the 12th from your Moon sign. Plan expenses and rest well.', 'ସାଢ଼େସାତି ଆରମ୍ଭ: ଆପଣଙ୍କ ଚନ୍ଦ୍ର ରାଶିଠାରୁ ଦ୍ୱାଦଶରେ ଶନି। ଖର୍ଚ୍ଚ ଯୋଜନା କରନ୍ତୁ ଓ ଭଲ ବିଶ୍ରାମ ନିଅନ୍ତୁ।'],
    sade2: ['Sade Sati peak: Saturn is transiting your Moon sign. Stay patient and disciplined.', 'ସାଢ଼େସାତି ମଧ୍ୟଭାଗ: ଶନି ଆପଣଙ୍କ ଚନ୍ଦ୍ର ରାଶିରେ। ଧୈର୍ଯ୍ୟ ଓ ଅନୁଶାସନ ରଖନ୍ତୁ।'],
    sade3: ['Last phase of Sade Sati: Saturn is in the 2nd from your Moon sign. Watch money and speech.', 'ସାଢ଼େସାତି ଶେଷ ଭାଗ: ଚନ୍ଦ୍ର ରାଶିଠାରୁ ଦ୍ୱିତୀୟରେ ଶନି। ଅର୍ଥ ଓ ବାଣୀ ପ୍ରତି ସାବଧାନ।'],
    noSade: ['No Sade Sati now. Saturn is in the {h} house from your Moon sign.', 'ବର୍ତ୍ତମାନ ସାଢ଼େସାତି ନାହିଁ। ଶନି ଆପଣଙ୍କ ଚନ୍ଦ୍ର ରାଶିଠାରୁ {h} ଭାବରେ।']
  };
  const YOGA = {
    gaja: [['Gajakesari yoga', 'ଗଜକେଶରୀ ଯୋଗ'], ['Jupiter is in a kendra from the Moon. Brings respect, wisdom and a lasting good name.', 'ଚନ୍ଦ୍ରଠାରୁ କେନ୍ଦ୍ରରେ ଗୁରୁ। ସମ୍ମାନ, ଜ୍ଞାନ ଓ ସ୍ଥାୟୀ ଯଶ ଦିଏ।']],
    budha: [['Budhaditya yoga', 'ବୁଧାଦିତ୍ୟ ଯୋଗ'], ['Sun and Mercury together. Sharp intellect and skill with words.', 'ସୂର୍ଯ୍ୟ ଓ ବୁଧ ଏକତ୍ର। ତୀକ୍ଷ୍ଣ ବୁଦ୍ଧି ଓ କଥନ କୌଶଳ।']],
    chma: [['Chandra-Mangala yoga', 'ଚନ୍ଦ୍ର-ମଙ୍ଗଳ ଯୋଗ'], ['Moon with Mars. Drive to earn and enterprise in business.', 'ଚନ୍ଦ୍ର ସହ ମଙ୍ଗଳ। ଉପାର୍ଜନ ଓ ବ୍ୟବସାୟରେ ଉଦ୍ୟମ।']],
    Ma: [['Ruchaka yoga', 'ରୁଚକ ଯୋଗ'], ['Mars strong in a kendra. Courage, leadership and physical strength.', 'କେନ୍ଦ୍ରରେ ବଳବାନ ମଙ୍ଗଳ। ସାହସ, ନେତୃତ୍ୱ ଓ ଶାରୀରିକ ବଳ।']],
    Me: [['Bhadra yoga', 'ଭଦ୍ର ଯୋଗ'], ['Mercury strong in a kendra. Intelligence, eloquence and business sense.', 'କେନ୍ଦ୍ରରେ ବଳବାନ ବୁଧ। ବୁଦ୍ଧି, ବାକପଟୁତା ଓ ବ୍ୟବସାୟ ଜ୍ଞାନ।']],
    Ju: [['Hamsa yoga', 'ହଂସ ଯୋଗ'], ['Jupiter strong in a kendra. Virtue, wisdom and respect.', 'କେନ୍ଦ୍ରରେ ବଳବାନ ଗୁରୁ। ସଦ୍‌ଗୁଣ, ଜ୍ଞାନ ଓ ସମ୍ମାନ।']],
    Ve: [['Malavya yoga', 'ମାଳବ୍ୟ ଯୋଗ'], ['Venus strong in a kendra. Comfort, beauty and success in the arts.', 'କେନ୍ଦ୍ରରେ ବଳବାନ ଶୁକ୍ର। ସୁଖ, ସୌନ୍ଦର୍ଯ୍ୟ ଓ କଳାରେ ସଫଳତା।']],
    Sa: [['Sasa yoga', 'ଶଶ ଯୋଗ'], ['Saturn strong in a kendra. Authority and the power to organise people.', 'କେନ୍ଦ୍ରରେ ବଳବାନ ଶନି। ଅଧିକାର ଓ ଲୋକଙ୍କୁ ସଂଗଠିତ କରିବାର କ୍ଷମତା।']],
    kema: [['Kemadruma yoga', 'କେମଦ୍ରୁମ ଯୋଗ'], ['The Moon has no planets beside it or in a kendra from it. Can bring lonely or uncertain periods; steady effort and good company help.', 'ଚନ୍ଦ୍ରର ପାଖରେ ବା କେନ୍ଦ୍ରରେ କୌଣସି ଗ୍ରହ ନାହିଁ। ଏକାକୀ ବା ଅନିଶ୍ଚିତ ସମୟ ଆଣିପାରେ; ସ୍ଥିର ଉଦ୍ୟମ ଓ ଭଲ ସଙ୍ଗ ସାହାଯ୍ୟ କରେ।']],
    kaal: [['Kaal Sarpa yoga', 'କାଳସର୍ପ ଯୋଗ'], ['All seven planets lie on one side of the Rahu–Ketu axis. Ups and downs that settle with persistence.', 'ସାତଟି ଗ୍ରହ ରାହୁ-କେତୁ ଅକ୍ଷର ଗୋଟିଏ ପଟେ। ଉତ୍ଥାନ-ପତନ, ଯାହା ଅଧ୍ୟବସାୟରେ ସ୍ଥିର ହୁଏ।']],
    mangal: [['Manglik (Kuja dosha)', 'ମାଙ୍ଗଳିକ (କୁଜ ଦୋଷ)'], ['Mars is in the {h} house from the lagna. Usually checked when matching for marriage.', 'ଲଗ୍ନଠାରୁ {h} ଭାବରେ ମଙ୍ଗଳ। ବିବାହ ମେଳକ ସମୟରେ ଏହା ଦେଖାଯାଏ।']],
    mangalMoon: [['Manglik from the Moon', 'ଚନ୍ଦ୍ରଠାରୁ ମାଙ୍ଗଳିକ'], ['Mars is in the {h} house from the Moon sign, a milder form of Kuja dosha.', 'ଚନ୍ଦ୍ର ରାଶିଠାରୁ {h} ଭାବରେ ମଙ୍ଗଳ, କୁଜ ଦୋଷର ମୃଦୁ ରୂପ।']],
    none: [['No major yogas found', 'କୌଣସି ପ୍ରମୁଖ ଯୋଗ ମିଳିଲା ନାହିଁ'], ['None of the yogas this app checks are present. Results then follow the planets\' houses and dashas.', 'ଏହି ଆପ୍ ଯାଞ୍ଚ କରୁଥିବା ଯୋଗ ନାହିଁ। ଫଳ ଗ୍ରହମାନଙ୍କ ଭାବ ଓ ଦଶା ଅନୁସାରେ ମିଳେ।']]
  };
  const EXALT = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6 };
  const OWN = { Su: [4], Mo: [3], Ma: [0, 7], Me: [2, 5], Ju: [8, 11], Ve: [1, 6], Sa: [9, 10] };
  const strongIn = (k, s) => k in EXALT && (EXALT[k] === s || OWN[k].includes(s));
  const MANGLIK_H = [1, 2, 4, 7, 8, 12];

  function readings(R) {
    const sign = k => Math.floor(R.P[k].lon / 30), ms = sign('Mo'), asc = R.ascS;
    const out = {
      lagna: { title: fill(T(TX.lagnaT), { s: nm('sign', asc) }), text: T(LAGNA[asc]) },
      moon: { title: fill(T(TX.moonT), { s: nm('sign', ms) }), text: T(MOON[ms]) },
      nak: { title: fill(T(TX.nakT), { s: `${nm('nak', R.moonNak)} (${num(R.moonPada)})` }), text: fill(T(TX.nakText), { w: T(NAKW[R.moonNak]) }) },
      planets: [], yogas: []
    };
    R.rows.filter(r => r.k !== 'La').forEach(r => {
      const h = r.house;
      let tone = '';
      if (r.dig === 'exalt' || r.dig === 'own') tone = T(TONE.strong);
      else if (r.dig === 'debil') tone = T(TONE.weak);
      else if (MALEFIC.has(r.k) && [3, 6, 11].includes(h)) tone = T(TONE.upachaya);
      else if (!MALEFIC.has(r.k) && [1, 4, 5, 7, 9, 10].includes(h)) tone = T(TONE.benefic);
      else if ((MALEFIC.has(r.k) && [8, 12].includes(h)) || (!MALEFIC.has(r.k) && [6, 8, 12].includes(h))) tone = T(TONE.mixed);
      const retro = r.showRetro ? ' ' + T(TONE.retro) : '';
      out.planets.push({ k: r.k, h, text: `${fill(T(TX.planetLine), { p: plName(r.k), h: ord(h), i: T(INFL[r.k]), a: T(AREA[h - 1]) })}${tone ? ' ' + tone : ''}${retro}` });
    });
    // Yogas
    const ys = out.yogas, add = (key, kind, o) => ys.push({ name: T(YOGA[key][0]), text: fill(T(YOGA[key][1]), o || {}), kind });
    const kendraFromMoon = s => [0, 3, 6, 9].includes((s - ms + 12) % 12);
    if (kendraFromMoon(sign('Ju'))) add('gaja', 'good');
    if (sign('Su') === sign('Me')) add('budha', 'good');
    if (sign('Mo') === sign('Ma')) add('chma', 'good');
    ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].forEach(k => { const s = sign(k); if (strongIn(k, s) && [1, 4, 7, 10].includes(houseFrom(s, asc))) add(k, 'good'); });
    const five = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].map(sign);
    if (!five.some(s => s === (ms + 1) % 12 || s === (ms + 11) % 12) && !five.some(kendraFromMoon)) add('kema', 'bad');
    const ra = R.P.Ra.lon, side = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'].map(k => ENG.norm(R.P[k].lon - ra) < 180);
    if (side.every(Boolean) || side.every(v => !v)) add('kaal', 'bad');
    const mh = houseFrom(sign('Ma'), asc), mhm = houseFrom(sign('Ma'), ms);
    if (MANGLIK_H.includes(mh)) add('mangal', 'info', { h: ord(mh) });
    else if (MANGLIK_H.includes(mhm)) add('mangalMoon', 'info', { h: ord(mhm) });
    if (!ys.length) add('none', 'info');
    // Running dasha
    if (R.curMD && R.curAD) {
      const md = R.curMD.lord, ad = R.curAD.lord, mdRow = R.rows.find(r => r.k === md);
      out.dasha = { title: `${t('running')}: ${plName(md)} / ${plName(ad)}`,
        text: fill(T(TX.dashaText), { md: plName(md), ad: plName(ad), d: fmtDate(local(R.curAD.end, R.f.tz)), th: T(DASHA[md]), h: ord(mdRow.house), a: T(AREA[mdRow.house - 1]) }) +
          (ad !== md ? ' ' + fill(T(TX.adText), { ad: plName(ad), th: T(DASHA[ad]) }) : '') };
    }
    // Sade Sati now
    const satH = houseFrom(Math.floor(sidNow('Sa', R.nowJ) / 30), ms);
    out.sade = { active: [12, 1, 2].includes(satH), text: satH === 12 ? T(TX.sade1) : satH === 1 ? T(TX.sade2) : satH === 2 ? T(TX.sade3) : fill(T(TX.noSade), { h: ord(satH) }) };
    out.manglik = MANGLIK_H.includes(mh);
    return out;
  }

  /* ---------- Daily rashifal (gochara from the Moon sign) ---------- */
  const MOONT = [
    ['The Moon is in your sign: feelings run strong and energy is good. A fine day to start personal plans.', 'ଆପଣଙ୍କ ରାଶିରେ ଚନ୍ଦ୍ର: ମନ ସକ୍ରିୟ ଓ ଶକ୍ତି ଭଲ। ନିଜ ଯୋଜନା ଆରମ୍ଭ ପାଇଁ ଭଲ ଦିନ।'],
    ['Focus on family and money. Speak gently and avoid unplanned spending.', 'ପରିବାର ଓ ଅର୍ଥ ବିଷୟରେ ଧ୍ୟାନ ଦିଅନ୍ତୁ। ମଧୁର କଥା କୁହନ୍ତୁ ଓ ଅଯୋଜିତ ଖର୍ଚ୍ଚ ଏଡ଼ାନ୍ତୁ।'],
    ['Courage and initiative pay off. Good for short trips, calls and help from siblings.', 'ସାହସ ଓ ଉଦ୍ୟମର ଫଳ ମିଳିବ। ଛୋଟ ଯାତ୍ରା, ଯୋଗାଯୋଗ ଓ ଭାଇଭଉଣୀଙ୍କ ସାହାଯ୍ୟ ପାଇଁ ଭଲ।'],
    ['The mind turns to home and mother. Rest well and avoid arguments at home.', 'ମନ ଘର ଓ ମାଆଙ୍କ ପ୍ରତି ରହିବ। ଭଲ ବିଶ୍ରାମ ନିଅନ୍ତୁ ଓ ଘରେ ବିବାଦ ଏଡ଼ାନ୍ତୁ।'],
    ['A creative, studious mood, but decide carefully about children or investments.', 'ସୃଜନଶୀଳ ଓ ଅଧ୍ୟୟନ ମନୋଭାବ, କିନ୍ତୁ ସନ୍ତାନ ବା ନିବେଶ ବିଷୟରେ ସାବଧାନରେ ନିଷ୍ପତ୍ତି ନିଅନ୍ତୁ।'],
    ['A good day to clear work, debts and health routines. Opponents lose ground.', 'କାମ, ଋଣ ଓ ସ୍ୱାସ୍ଥ୍ୟ ନିୟମ ପାଇଁ ଭଲ ଦିନ। ବିରୋଧୀମାନେ ପଛକୁ ହଟିବେ।'],
    ['Partnerships and meetings go well. Pleasant time with your spouse and friends.', 'ସହଭାଗିତା ଓ ସାକ୍ଷାତ ଭଲ ହେବ। ଜୀବନସାଥୀ ଓ ବନ୍ଧୁଙ୍କ ସହ ଆନନ୍ଦ।'],
    ['Chandrashtama: keep a low profile and avoid risks, new starts and long journeys.', 'ଚନ୍ଦ୍ରାଷ୍ଟମ: ଶାନ୍ତ ରୁହନ୍ତୁ; ଝୁମ୍ପ, ନୂଆ ଆରମ୍ଭ ଓ ଦୀର୍ଘ ଯାତ୍ରା ଏଡ଼ାନ୍ତୁ।'],
    ['Luck is moderate. Good for prayer, elders\' advice and planning ahead.', 'ଭାଗ୍ୟ ମଧ୍ୟମ। ପୂଜା, ବଡ଼ଙ୍କ ପରାମର୍ଶ ଓ ଆଗାମୀ ଯୋଜନା ପାଇଁ ଭଲ।'],
    ['Work gets attention and recognition. Push important tasks forward.', 'କର୍ମକ୍ଷେତ୍ରରେ ଧ୍ୟାନ ଓ ସ୍ୱୀକୃତି ମିଳିବ। ଜରୁରୀ କାମ ଆଗେଇ ନିଅନ୍ତୁ।'],
    ['Gains and good news are likely. Friends and contacts are helpful.', 'ଲାଭ ଓ ଶୁଭ ସମ୍ବାଦର ସମ୍ଭାବନା। ବନ୍ଧୁ ଓ ପରିଚିତମାନେ ସାହାଯ୍ୟ କରିବେ।'],
    ['Expenses and tiredness rise. Rest, finish pending work and avoid lending money.', 'ଖର୍ଚ୍ଚ ଓ କ୍ଲାନ୍ତି ବଢ଼ିବ। ବିଶ୍ରାମ ନିଅନ୍ତୁ, ବାକି କାମ ସାରନ୍ତୁ ଓ ଟଙ୍କା ଧାର ଦିଅନ୍ତୁ ନାହିଁ।']
  ];
  const MOON_STARS = [4, 2, 4, 2, 3, 5, 4, 1, 3, 5, 5, 2];
  const JUPT = [
    ['Jupiter in your sign: growth along with extra responsibility; avoid overconfidence.', 'ଆପଣଙ୍କ ରାଶିରେ ଗୁରୁ: ଦାୟିତ୍ୱ ସହ ଉନ୍ନତି; ଅତି ଆତ୍ମବିଶ୍ୱାସରୁ ସାବଧାନ।'],
    ['Jupiter in the 2nd: good for income, family celebrations and savings.', 'ଦ୍ୱିତୀୟରେ ଗୁରୁ: ଆୟ, ପାରିବାରିକ ଶୁଭକାର୍ଯ୍ୟ ଓ ସଞ୍ଚୟ ପାଇଁ ଭଲ।'],
    ['Jupiter in the 3rd: more effort is needed; a change of place or job is possible.', 'ତୃତୀୟରେ ଗୁରୁ: ଅଧିକ ଉଦ୍ୟମ ଦରକାର; ସ୍ଥାନ ବା କାମ ବଦଳ ସମ୍ଭବ।'],
    ['Jupiter in the 4th: give time to home and family; take care with property decisions.', 'ଚତୁର୍ଥରେ ଗୁରୁ: ଘର ଓ ପରିବାରକୁ ସମୟ ଦିଅନ୍ତୁ; ସମ୍ପତ୍ତି ନିଷ୍ପତ୍ତିରେ ସାବଧାନ।'],
    ['Jupiter in the 5th: favourable for children, studies and sensible investments.', 'ପଞ୍ଚମରେ ଗୁରୁ: ସନ୍ତାନ, ଅଧ୍ୟୟନ ଓ ବିଚକ୍ଷଣ ନିବେଶ ପାଇଁ ଶୁଭ।'],
    ['Jupiter in the 6th: look after health and avoid new loans; work pressure rises.', 'ଷଷ୍ଠରେ ଗୁରୁ: ସ୍ୱାସ୍ଥ୍ୟ ପ୍ରତି ଯତ୍ନ ନିଅନ୍ତୁ ଓ ନୂଆ ଋଣ ଏଡ଼ାନ୍ତୁ; କାମର ଚାପ ବଢ଼ିବ।'],
    ['Jupiter in the 7th: good for marriage, partnerships and public dealings.', 'ସପ୍ତମରେ ଗୁରୁ: ବିବାହ, ସହଭାଗିତା ଓ ଜନସମ୍ପର୍କ ପାଇଁ ଶୁଭ।'],
    ['Jupiter in the 8th: a testing time; avoid risks and look after health.', 'ଅଷ୍ଟମରେ ଗୁରୁ: ପରୀକ୍ଷାର ସମୟ; ଝୁମ୍ପ ଏଡ଼ାନ୍ତୁ ଓ ସ୍ୱାସ୍ଥ୍ୟ ପ୍ରତି ଧ୍ୟାନ ଦିଅନ୍ତୁ।'],
    ['Jupiter in the 9th: good fortune, blessings, pilgrimage and support from elders.', 'ନବମରେ ଗୁରୁ: ଭାଗ୍ୟୋଦୟ, ଆଶୀର୍ବାଦ, ତୀର୍ଥଯାତ୍ରା ଓ ବଡ଼ଙ୍କ ସହଯୋଗ।'],
    ['Jupiter in the 10th: career changes and new duties; work steadily.', 'ଦଶମରେ ଗୁରୁ: ବୃତ୍ତିରେ ପରିବର୍ତ୍ତନ ଓ ନୂଆ ଦାୟିତ୍ୱ; ସ୍ଥିର ଭାବେ କାମ କରନ୍ତୁ।'],
    ['Jupiter in the 11th: gains, wishes fulfilled and helpful friends.', 'ଏକାଦଶରେ ଗୁରୁ: ଲାଭ, ମନୋକାମନା ପୂରଣ ଓ ସହାୟକ ବନ୍ଧୁ।'],
    ['Jupiter in the 12th: higher expenses, travel and spiritual interests.', 'ଦ୍ୱାଦଶରେ ଗୁରୁ: ଅଧିକ ଖର୍ଚ୍ଚ, ଯାତ୍ରା ଓ ଆଧ୍ୟାତ୍ମିକ ରୁଚି।']
  ];
  const SATT = [
    ['Saturn in your sign (Sade Sati peak): heavy responsibilities; stay patient and disciplined.', 'ଆପଣଙ୍କ ରାଶିରେ ଶନି (ସାଢ଼େସାତି ମଧ୍ୟଭାଗ): ଭାରି ଦାୟିତ୍ୱ; ଧୈର୍ଯ୍ୟ ଓ ଅନୁଶାସନ ରଖନ୍ତୁ।'],
    ['Saturn in the 2nd (last phase of Sade Sati): control spending and speak carefully at home.', 'ଦ୍ୱିତୀୟରେ ଶନି (ସାଢ଼େସାତି ଶେଷ ଭାଗ): ଖର୍ଚ୍ଚ ନିୟନ୍ତ୍ରଣ କରନ୍ତୁ ଓ ଘରେ ସାବଧାନରେ କଥା କୁହନ୍ତୁ।'],
    ['Saturn in the 3rd: hard work brings success and courage grows.', 'ତୃତୀୟରେ ଶନି: ପରିଶ୍ରମରୁ ସଫଳତା ଓ ସାହସ ବଢ଼ିବ।'],
    ['Saturn in the 4th (Ardhashtama): stress at home or over property; keep calm.', 'ଚତୁର୍ଥରେ ଶନି (ଅର୍ଦ୍ଧାଷ୍ଟମ): ଘର ବା ସମ୍ପତ୍ତି ନେଇ ଚାପ; ଶାନ୍ତ ରୁହନ୍ତୁ।'],
    ['Saturn in the 5th: worries about children or studies; avoid speculation.', 'ପଞ୍ଚମରେ ଶନି: ସନ୍ତାନ ବା ଅଧ୍ୟୟନ ଚିନ୍ତା; ଅନୁମାନଭିତ୍ତିକ ନିବେଶ ଏଡ଼ାନ୍ତୁ।'],
    ['Saturn in the 6th: victory over problems, debts and competitors.', 'ଷଷ୍ଠରେ ଶନି: ସମସ୍ୟା, ଋଣ ଓ ପ୍ରତିଯୋଗୀଙ୍କ ଉପରେ ବିଜୟ।'],
    ['Saturn in the 7th: partnerships need patience; work-related travel.', 'ସପ୍ତମରେ ଶନି: ସହଭାଗିତାରେ ଧୈର୍ଯ୍ୟ ଦରକାର; କାମ ପାଇଁ ଯାତ୍ରା।'],
    ['Saturn in the 8th (Ashtama Shani): a demanding period; protect health and avoid risks.', 'ଅଷ୍ଟମରେ ଶନି (ଅଷ୍ଟମ ଶନି): କଠିନ ସମୟ; ସ୍ୱାସ୍ଥ୍ୟ ରକ୍ଷା କରନ୍ତୁ ଓ ଝୁମ୍ପ ଏଡ଼ାନ୍ତୁ।'],
    ['Saturn in the 9th: luck comes slowly; respect elders and keep faith.', 'ନବମରେ ଶନି: ଭାଗ୍ୟ ଧୀରେ ଆସେ; ବଡ଼ଙ୍କୁ ସମ୍ମାନ ଦିଅନ୍ତୁ ଓ ବିଶ୍ୱାସ ରଖନ୍ତୁ।'],
    ['Saturn in the 10th: a heavy workload with lasting results.', 'ଦଶମରେ ଶନି: କାମର ଭାର ଅଧିକ, କିନ୍ତୁ ଫଳ ସ୍ଥାୟୀ।'],
    ['Saturn in the 11th: steady gains and long-held goals fulfilled.', 'ଏକାଦଶରେ ଶନି: ସ୍ଥିର ଲାଭ ଓ ଦୀର୍ଘଦିନର ଲକ୍ଷ୍ୟ ପୂରଣ।'],
    ['Saturn in the 12th (Sade Sati begins): watch expenses and sleep; plan your finances.', 'ଦ୍ୱାଦଶରେ ଶନି (ସାଢ଼େସାତି ଆରମ୍ଭ): ଖର୍ଚ୍ଚ ଓ ନିଦ୍ରା ପ୍ରତି ଯତ୍ନ ନିଅନ୍ତୁ; ଅର୍ଥ ଯୋଜନା କରନ୍ତୁ।']
  ];
  const TARA = [['Janma', 'ଜନ୍ମ'], ['Sampat', 'ସମ୍ପତ୍'], ['Vipat', 'ବିପତ୍'], ['Kshema', 'କ୍ଷେମ'], ['Pratyak', 'ପ୍ରତ୍ୟକ୍'], ['Sadhana', 'ସାଧନ'], ['Naidhana', 'ନୈଧନ'], ['Mitra', 'ମିତ୍ର'], ['Parama Mitra', 'ପରମ ମିତ୍ର']];
  const TARA_GOOD = [0, 1, -1, 1, -1, 1, -1, 1, 1];
  const TARAT = {
    1: ['Today\'s Moon star is {t} tara for you: favourable for important work.', 'ଆଜିର ଚନ୍ଦ୍ର ନକ୍ଷତ୍ର ଆପଣଙ୍କ ପାଇଁ {t} ତାରା: ଜରୁରୀ କାମ ପାଇଁ ଶୁଭ।'],
    0: ['Today\'s Moon star is {t} tara for you: an ordinary day; stay calm.', 'ଆଜିର ଚନ୍ଦ୍ର ନକ୍ଷତ୍ର ଆପଣଙ୍କ ପାଇଁ {t} ତାରା: ସାଧାରଣ ଦିନ; ଶାନ୍ତ ରୁହନ୍ତୁ।'],
    [-1]: ['Today\'s Moon star is {t} tara for you: postpone big decisions if you can.', 'ଆଜିର ଚନ୍ଦ୍ର ନକ୍ଷତ୍ର ଆପଣଙ୍କ ପାଇଁ {t} ତାରା: ସମ୍ଭବ ହେଲେ ବଡ଼ ନିଷ୍ପତ୍ତି ପଛକୁ ଘୁଞ୍ଚାନ୍ତୁ।']
  };
  const RTX = { moveAt: ['The Moon enters {s} at {tm}.', '{tm} ରେ ଚନ୍ଦ୍ର {s} ରାଶିକୁ ଯିବେ।'] };

  function rashifal(y, m, d, tz, lat, lon, myNak) {
    const rs = ENG.sunRiseSet(y, m, d, tz, lat, lon);
    const j = rs.rise || (ENG.jd(y, m, d, 6) - tz / 24);
    const ps = ENG.pState(j);
    const moonS = ps.moonSign, jupS = Math.floor(sidNow('Ju', j) / 30), satS = Math.floor(sidNow('Sa', j) / 30);
    const nextJ = j + 1, moonNext = ENG.pState(nextJ).moonSign;
    let move = null;
    if (moonNext !== moonS) { const at = ENG.endOf(j, 'moonSign'); move = fill(T(RTX.moveAt), { s: nm('sign', moonNext), tm: fmtDT(at, tz, { y, m, d }) }); }
    const items = Array.from({ length: 12 }, (_, r) => {
      const h = houseFrom(moonS, r);
      return { sign: r, stars: MOON_STARS[h - 1], text: T(MOONT[h - 1]), jup: T(JUPT[houseFrom(jupS, r) - 1]), sat: T(SATT[houseFrom(satS, r) - 1]) };
    });
    let personal = null;
    if (myNak != null) {
      const ti = ((ps.nak - myNak + 27) % 27) % 9, g = TARA_GOOD[ti];
      personal = { tara: T(TARA[ti]), good: g, text: fill(T(TARAT[g]), { t: T(TARA[ti]) }) };
    }
    return { moonS, moonNak: ps.nak, move, items, personal };
  }

  /* ---------- Kundli matching: Ashtakoota (36 points) ---------- */
  const KOOTA = [
    ['Varna', 'ବର୍ଣ୍ଣ', 1, 'Work attitude and ego', 'କାର୍ଯ୍ୟ ମନୋଭାବ ଓ ଅହଂ'], ['Vashya', 'ବଶ୍ୟ', 2, 'Mutual attraction and influence', 'ପରସ୍ପର ଆକର୍ଷଣ ଓ ପ୍ରଭାବ'],
    ['Tara', 'ତାରା', 3, 'Health and destiny', 'ସ୍ୱାସ୍ଥ୍ୟ ଓ ଭାଗ୍ୟ'], ['Yoni', 'ଯୋନି', 4, 'Physical compatibility', 'ଶାରୀରିକ ସାମଞ୍ଜସ୍ୟ'],
    ['Graha Maitri', 'ଗ୍ରହମୈତ୍ରୀ', 5, 'Mental friendship', 'ମାନସିକ ବନ୍ଧୁତା'], ['Gana', 'ଗଣ', 6, 'Temperament', 'ସ୍ୱଭାବ'],
    ['Bhakoot', 'ଭକୂଟ', 7, 'Family welfare and finances', 'ପାରିବାରିକ କଲ୍ୟାଣ ଓ ଅର୍ଥ'], ['Nadi', 'ନାଡ଼ୀ', 8, 'Health and children', 'ସ୍ୱାସ୍ଥ୍ୟ ଓ ସନ୍ତାନ']
  ];
  const VARNA_OF = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4]; // 4 Brahmin, 3 Kshatriya, 2 Vaishya, 1 Shudra (by Moon sign)
  const VARNA_N = { 4: ['Brahmin', 'ବ୍ରାହ୍ମଣ'], 3: ['Kshatriya', 'କ୍ଷତ୍ରିୟ'], 2: ['Vaishya', 'ବୈଶ୍ୟ'], 1: ['Shudra', 'ଶୂଦ୍ର'] };
  // Vashya groups: 0 Chatushpada, 1 Manava, 2 Jalachara, 3 Vanachara, 4 Keeta
  const vashyaOf = lon => { const s = Math.floor(lon / 30), half = (lon % 30) < 15; return [0, 0, 1, 2, 3, 1, 1, 4, half ? 1 : 0, half ? 0 : 2, 1, 2][s]; };
  const VASHYA_N = [['Chatushpada', 'ଚତୁଷ୍ପଦ'], ['Manava', 'ମାନବ'], ['Jalachara', 'ଜଳଚର'], ['Vanachara', 'ବନଚର'], ['Keeta', 'କୀଟ']];
  const VASHYA_PTS = [[2, 1, 1, 0.5, 1], [1, 2, 0.5, 0, 1], [1, 0.5, 2, 1, 1], [0, 0, 1, 2, 0], [1, 1, 1, 0, 2]]; // [boy][girl]
  const YONI_OF = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  const YONI_N = [['Horse', 'ଅଶ୍ୱ'], ['Elephant', 'ଗଜ'], ['Sheep', 'ମେଷ'], ['Serpent', 'ସର୍ପ'], ['Dog', 'ଶ୍ୱାନ'], ['Cat', 'ମାର୍ଜାର'], ['Rat', 'ମୂଷା'],
    ['Cow', 'ଗାଭୀ'], ['Buffalo', 'ମହିଷ'], ['Tiger', 'ବ୍ୟାଘ୍ର'], ['Deer', 'ମୃଗ'], ['Monkey', 'ବାନର'], ['Mongoose', 'ନକୁଳ'], ['Lion', 'ସିଂହ']];
  const YONI_PTS = [
    [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
    [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
    [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
    [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
    [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4]
  ];
  const GANA_OF = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // 0 Deva, 1 Manushya, 2 Rakshasa
  const GANA_N = [['Deva', 'ଦେବ'], ['Manushya', 'ମନୁଷ୍ୟ'], ['Rakshasa', 'ରାକ୍ଷସ']];
  const GANA_PTS = [[6, 6, 1], [5, 6, 0], [1, 0, 6]]; // [boy][girl]
  const NADI_OF = n => [0, 1, 2, 2, 1, 0][n % 6];
  const NADI_N = [['Adi', 'ଆଦି'], ['Madhya', 'ମଧ୍ୟ'], ['Antya', 'ଅନ୍ତ୍ୟ']];
  const LORD_OF = ['Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];
  const REL = { // natural friendship: F friend, N neutral, E enemy
    Su: { Mo: 'F', Ma: 'F', Ju: 'F', Me: 'N', Ve: 'E', Sa: 'E' }, Mo: { Su: 'F', Me: 'F', Ma: 'N', Ju: 'N', Ve: 'N', Sa: 'N' },
    Ma: { Su: 'F', Mo: 'F', Ju: 'F', Ve: 'N', Sa: 'N', Me: 'E' }, Me: { Su: 'F', Ve: 'F', Ma: 'N', Ju: 'N', Sa: 'N', Mo: 'E' },
    Ju: { Su: 'F', Mo: 'F', Ma: 'F', Sa: 'N', Me: 'E', Ve: 'E' }, Ve: { Me: 'F', Sa: 'F', Ma: 'N', Ju: 'N', Su: 'E', Mo: 'E' },
    Sa: { Me: 'F', Ve: 'F', Ju: 'N', Su: 'E', Mo: 'E', Ma: 'E' }
  };
  function maitri(a, b) {
    if (a === b) return 5;
    const r = [REL[a][b], REL[b][a]].sort().join('');
    return { FF: 5, FN: 4, NN: 3, EF: 1, EN: 0.5, EE: 0 }[r];
  }
  const MTX = {
    verdict: [[33, ['Excellent match', 'ଉତ୍ତମ ମେଳକ']], [25, ['Good match', 'ଭଲ ମେଳକ']], [18, ['Average match', 'ମଧ୍ୟମ ମେଳକ']], [0, ['Not recommended', 'ସୁପାରିଶ ନୁହେଁ']]],
    nadiDosha: ['Nadi dosha: both have {n} nadi. Traditionally the most serious mismatch; an astrologer may check for exceptions.', 'ନାଡ଼ୀ ଦୋଷ: ଉଭୟଙ୍କ {n} ନାଡ଼ୀ। ପରମ୍ପରାରେ ଏହା ଗୁରୁତର; ଜ୍ୟୋତିଷୀ ପରିହାର ଦେଖିପାରନ୍ତି।'],
    bhakootDosha: ['Bhakoot dosha: the Moon signs are {a}/{b} from each other.', 'ଭକୂଟ ଦୋଷ: ଚନ୍ଦ୍ର ରାଶି ପରସ୍ପରଠାରୁ {a}/{b}।'],
    manglikBoth: ['Both are Manglik, which is traditionally considered balanced.', 'ଉଭୟ ମାଙ୍ଗଳିକ, ଯାହା ପରମ୍ପରାରେ ସନ୍ତୁଳିତ ବୋଲି ଧରାଯାଏ।'],
    manglikNone: ['Neither is Manglik.', 'କେହି ମାଙ୍ଗଳିକ ନୁହଁନ୍ତି।'],
    manglikOne: ['{n} is Manglik and the other is not; traditionally this needs an astrologer\'s review.', '{n} ମାଙ୍ଗଳିକ ଓ ଅନ୍ୟ ଜଣ ନୁହଁନ୍ତି; ପରମ୍ପରାରେ ଜ୍ୟୋତିଷୀଙ୍କ ବିଚାର ଦରକାର।']
  };
  function person(p) {
    const K = ENG.kundli(p.jdUT, p.lat, p.lon, false);
    const mo = K.planets.find(x => x.k === 'Mo').lon, ma = K.planets.find(x => x.k === 'Ma').lon;
    const asc = Math.floor(K.asc / 30), ms = Math.floor(mo / 30), mas = Math.floor(ma / 30);
    return { name: p.name, moon: mo, nak: Math.floor(mo / ENG.NAK), pada: Math.floor((mo % ENG.NAK) / (ENG.NAK / 4)) + 1, sign: ms,
      manglik: MANGLIK_H.includes(houseFrom(mas, asc)) || MANGLIK_H.includes(houseFrom(mas, ms)) };
  }
  function match(boyIn, girlIn) {
    const B = person(boyIn), G = person(girlIn), rows = [];
    const add = (i, pts, bv, gv) => rows.push({ name: KOOTA[i][LI()], area: KOOTA[i][3 + LI()], max: KOOTA[i][2], pts, boy: bv, girl: gv });
    const vb = VARNA_OF[B.sign], vg = VARNA_OF[G.sign];
    add(0, vb >= vg ? 1 : 0, T(VARNA_N[vb]), T(VARNA_N[vg]));
    const wb = vashyaOf(B.moon), wg = vashyaOf(G.moon);
    add(1, VASHYA_PTS[wb][wg], T(VASHYA_N[wb]), T(VASHYA_N[wg]));
    const tgood = c => ![3, 5, 7].includes(c % 9);
    const c1 = ((B.nak - G.nak + 27) % 27) + 1, c2 = ((G.nak - B.nak + 27) % 27) + 1;
    add(2, (tgood(c1) ? 1.5 : 0) + (tgood(c2) ? 1.5 : 0), nm('nak', B.nak), nm('nak', G.nak));
    const yb = YONI_OF[B.nak], yg = YONI_OF[G.nak];
    add(3, YONI_PTS[yb][yg], T(YONI_N[yb]), T(YONI_N[yg]));
    const lb = LORD_OF[B.sign], lg = LORD_OF[G.sign];
    add(4, maitri(lb, lg), plName(lb), plName(lg));
    const gb = GANA_OF[B.nak], gg = GANA_OF[G.nak];
    add(5, GANA_PTS[gb][gg], T(GANA_N[gb]), T(GANA_N[gg]));
    const d1 = ((B.sign - G.sign + 12) % 12) + 1, d2 = ((G.sign - B.sign + 12) % 12) + 1, pair = [d1, d2].sort((a, b) => a - b).join('/');
    const badBhakoot = ['2/12', '5/9', '6/8'].includes(pair);
    add(6, badBhakoot ? 0 : 7, nm('sign', B.sign), nm('sign', G.sign));
    const nb = NADI_OF(B.nak), ng = NADI_OF(G.nak);
    add(7, nb === ng ? 0 : 8, T(NADI_N[nb]), T(NADI_N[ng]));
    const total = rows.reduce((s, r) => s + r.pts, 0);
    const verdict = T(MTX.verdict.find(([min]) => total >= min)[1]);
    const notes = [];
    if (nb === ng) notes.push(fill(T(MTX.nadiDosha), { n: T(NADI_N[nb]) }));
    if (badBhakoot) notes.push(fill(T(MTX.bhakootDosha), { a: num(pair.split('/')[0]), b: num(pair.split('/')[1]) }));
    if (B.manglik && G.manglik) notes.push(T(MTX.manglikBoth));
    else if (!B.manglik && !G.manglik) notes.push(T(MTX.manglikNone));
    else notes.push(fill(T(MTX.manglikOne), { n: (B.manglik ? B.name : G.name) || '—' }));
    return { B, G, rows, total, verdict, notes };
  }
  return { readings, rashifal, match, YONI_PTS, GANA_OF, YONI_OF };
})();
