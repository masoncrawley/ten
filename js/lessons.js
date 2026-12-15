// Each lesson is four short screens and a quiz. Art is "motif" or "motif:amount" (0 to 1).
const L = (topic, title, steps, q, options, answer, why) =>
  ({ topic, title, steps: steps.map(([art, head, text]) => ({ art, head, text })), quiz: { q, options, answer, why } });

export const LESSONS = {
memory: L('psychology', 'How to remember what you learn', [
  ['decay:0.9', 'Memories leak fast', 'In the 1880s, Hermann Ebbinghaus learned lists of nonsense syllables and timed how fast they slipped. After a day, most of the work was gone.'],
  ['wave:0.5', 'Each review slows the leak', 'When you review something, the curve starts again, but it falls more gently. The next review can wait longer. One day, then three, then a week.'],
  ['key', 'Pull it out, don’t put it in', 'Rereading feels productive because the words look familiar. Closing the book and recalling the idea is harder, and far better at making it last.'],
  ['moon', 'Then sleep on it', 'Your brain replays and strengthens new memories during sleep. Four short sessions on four days beat one long night.'],
], 'You have two hours to learn something for good. What works best?', ['One two-hour session, rereading', 'Four half-hour sessions on different days, quizzing yourself', 'Two hours of highlighting'], 1, 'Spacing and self-testing work together. Each recall, just as the memory fades, makes the next one easier.'),

habits: L('psychology', 'How a habit forms', [
  ['domino:0.3', 'A cue starts it', 'A place, a time, a feeling or the action before. Your phone buzzes and your hand moves before you’ve decided anything.'],
  ['spiral', 'Repetition carves the groove', 'Do the same thing after the same cue and your brain starts to run it as one unit. It stops needing your attention, which is the point.'],
  ['chain', 'Attach new habits to old ones', 'You already have reliable cues. “After I brush my teeth, I’ll floss one tooth” borrows a habit that’s already automatic.'],
  ['door', 'Change the scene to break one', 'Bad habits have cues too. Charging your phone in another room removes the trigger, and that’s easier than resisting it every night.'],
], 'You want to start reading at night. Which plan is strongest?', ['“I’ll read more this year”', '“When I get into bed, I’ll read one page”', '“I’ll read when I feel motivated”'], 1, 'It names the cue and makes the first step tiny. The bed does the remembering, not your willpower.'),

bias: L('psychology', 'Three ways your judgment tilts', [
  ['anchor', 'The first number drags the rest', 'See “was $200” and $120 feels cheap. The first figure becomes the starting point and we adjust too little, even when it’s random.'],
  ['lens', 'You notice what agrees with you', 'Once you hold a view, matching evidence stands out and the rest gets explained away. It feels like being right.'],
  ['spot', 'One trait lights up the others', 'A confident speaker seems smart. A well-designed product seems reliable. One good quality spreads a glow over the ones you haven’t checked.'],
  ['balance:0.5', 'Knowing about bias isn’t enough', 'Awareness helps less than you’d hope. Procedures help more: write your estimate before hearing others, and ask what would prove you wrong.'],
], 'You’re about to hear a price quote. What protects you from anchoring?', ['Telling yourself to ignore it', 'Writing down your own number first', 'Asking for the quote twice'], 1, 'Your own number gives you a second anchor, based on your reasons and not on theirs.'),

compound: L('money', 'Why time beats effort', [
  ['curve:0.35', 'Year one is boring', 'Put $100 somewhere that grows 7% a year and you earn $7. It hardly seems worth it.'],
  ['curve:0.65', 'Then growth starts growing', 'Next year you earn 7% on $107. The extra 49 cents is growth on your growth. It’s tiny now, and it never stops.'],
  ['curve:1', 'The end does most of the work', 'After 10 years you have about $197. After 20, $387. After 30, $761. The final ten years add more than the first twenty.'],
  ['pie:0.75', 'It works against you too', 'A 1% yearly fee takes about a quarter of that $761. Card debt at 24% doubles in about three years. Compounding takes no sides.'],
], 'At 7% a year, roughly how long does money take to double?', ['About 5 years', 'About 10 years', 'About 14 years'], 1, 'Use the rule of 72: divide 72 by the rate. 72 ÷ 7 is a little over 10.'),

inflation: L('money', 'What inflation does', [
  ['coins:0.8', 'The number stays. The value moves.', 'Inflation means prices in general are rising. $100 is still $100, but it fills a smaller cart each year.'],
  ['melt:0.5', 'Slow melting adds up', 'At 3% a year, prices double in about 24 years. Cash in a drawer quietly loses half its buying power.'],
  ['balance:0.8', 'Look at the real rate', 'Take your interest rate and subtract inflation. Earn 4% while prices rise 5%, and you’re going backward by about 1%.'],
  ['coins:1', 'When trust goes, it runs away', 'Germany printed money to cover its debts after the First World War. By late 1923, prices were doubling every few days.'],
], 'Your savings earn 3%. Inflation is 2%. What’s your real return?', ['About 5%', 'About 1%', 'Exactly 3%'], 1, 'Subtract inflation from the interest rate. You can buy about 1% more than last year.'),

spread: L('money', 'Not betting it all', [
  ['oddone', 'One company can go to zero', 'Any single business can fail, including famous ones. If all your money is there, you fail with it.'],
  ['net', 'Many holdings soften each blow', 'Own hundreds and one failure barely shows. What’s left is the risk of the whole market, which you can’t spread away.'],
  ['bars:0.5', 'Picking winners is hard', 'Professionals with teams and data mostly trail a simple market average over the long run, especially after fees.'],
  ['wave:0.9', 'Timing is hard too', 'The best days often come right after the worst. To win by timing, you have to be right twice: when to leave and when to return.'],
], 'What does diversification protect you from?', ['Any loss at all', 'A single holding wrecking everything', 'The whole market falling'], 1, 'Spreading out removes the risk of any one holding. A drop across the whole market still reaches you.'),

press: L('history', 'The machine that spread ideas', [
  ['page', 'Books were handmade', 'Before 1450, most European books were copied by hand. A Bible could take a scribe a year or more, so few people owned any book.'],
  ['blocks', 'Gutenberg joined the parts', 'Printing and movable type already existed in Asia. Gutenberg’s system combined reusable metal letters, oil-based ink and a screw press.'],
  ['domino:0.7', 'Copies multiplied', 'By 1500, presses in more than 200 European towns had printed millions of volumes. Prices fell and reading spread.'],
  ['echo', 'Nobody controlled the result', 'Printers spread Luther’s protests, scientific diagrams and maps. They also spread witch-hunting manuals. A new medium speeds up everything.'],
], 'What was new about Gutenberg’s press?', ['It was the first printing ever', 'It combined metal type, oily ink and a press into a fast system', 'It used carved wooden pages'], 1, 'Printing is older, and movable type appeared in China around 1040. The combination made mass copying practical in Europe.'),

plague: L('history', 'How a plague changed work', [
  ['ship', 'It arrived by sea', 'In 1347, ships from the Black Sea brought plague to Sicily. Within about four years it had crossed most of Europe.'],
  ['crowd:0.5', 'Between a third and half died', 'Estimates vary, but the scale isn’t in doubt. Fields went untended and whole villages were abandoned.'],
  ['bars:0.9', 'Survivors could bargain', 'Landowners needed workers and there weren’t enough. Wages rose. In 1351, England made it illegal to ask for more than the old rate.'],
  ['split', 'The old order loosened', 'The wage laws were resented and hard to enforce. In western Europe, serfdom faded over the next century. In much of the east, it grew harsher.'],
], 'Why did wages rise after the Black Death?', ['Kings ordered a raise', 'There were far fewer workers', 'Food became more expensive'], 1, 'Labor was scarce, so workers could ask for more. Rulers tried to stop it, mostly without success.'),

rome: L('history', 'What held Rome together', [
  ['route', 'Roads', 'Main roads ran about 80,000 km. An army could march predictably, and so could letters, taxes and goods.'],
  ['arch', 'Concrete and arches', 'Volcanic ash made concrete that set even underwater. Arches carried weight across wide gaps, so cities got aqueducts, baths and harbors.'],
  ['crowd', 'Citizenship', 'Rome let outsiders join. Soldiers could earn citizenship, and in 212 nearly all free people in the empire received it.'],
  ['column:0.6', 'Then the strain', 'Civil wars, plague, invasions and money trouble piled up. The west broke apart by 476. The east lasted until 1453.'],
], 'When did the eastern Roman Empire end?', ['476', '1066', '1453'], 2, 'Constantinople fell to the Ottomans in 1453, nearly a thousand years after the west collapsed.'),

light: L('science', 'What light tells us', [
  ['stars', 'Fast, but not instant', 'Light covers about 300,000 km a second. From the Sun that still takes about 8 minutes, so you see the Sun as it was.'],
  ['stars:1', 'Distance is time', 'The Andromeda galaxy appears as it was 2.5 million years ago, before our species existed. Telescopes see the past.'],
  ['prism', 'White is a mix', 'A prism or a raindrop bends each color by a different amount. That spreads sunlight into a band: a rainbow.'],
  ['sun:0.4', 'Air sorts the colors', 'Air scatters blue light most, so the daytime sky glows blue. At sunset the path is longer, and the reds are what reach you.'],
], 'Why are sunsets red?', ['The Sun gets cooler in the evening', 'Light crosses more air, which scatters the blue away', 'The ocean reflects red light'], 1, 'The Sun doesn’t change. The low angle sends its light through much more air before it reaches you.'),

entropy: L('science', 'Why things fall apart', [
  ['grid', 'Order is rare', 'Picture a shuffled deck. There’s one way for it to be in perfect order and a number with 68 digits of ways for it not to be.'],
  ['scatter', 'So change finds disorder', 'Nothing pushes toward a mess. There are just far more messy arrangements, so random change lands on one.'],
  ['drop', 'That gives time a direction', 'Milk spreads through coffee and never gathers itself back up. A film of it run backward looks wrong, and entropy is why.'],
  ['seed', 'Order can still grow', 'Entropy can fall in one place if it rises more elsewhere. Plants and people build order by using energy from the Sun.'],
], 'Does life break the rule that entropy rises?', ['Yes, life is an exception', 'No, the total still rises once you count the heat given off', 'Only while you’re asleep'], 1, 'The rule covers the whole system. A living thing lowers its own entropy by raising it around itself.'),

evolution: L('science', 'Evolution in four ideas', [
  ['oddone', 'Every copy differs a little', 'Offspring vary, partly because DNA is copied with small errors. Most changes do nothing. A few hurt or help.'],
  ['grid:0.5', 'Some leave more offspring', 'On dark bark, a dark moth is harder for birds to see. It survives more often, and so do its genes.'],
  ['curve:0.8', 'Small edges add up', 'A tiny advantage repeated over thousands of generations can reshape a species. There’s no plan, only what worked last time.'],
  ['tree', 'One tree, many branches', 'We didn’t descend from chimps. We share an ancestor with them from around 6 or 7 million years ago. Every living thing is on the tree.'],
], 'What does natural selection act on?', ['What a species needs in the future', 'Differences that affect survival and reproduction', 'How hard an animal tries'], 1, 'It can’t look ahead. It only sorts the variation that already exists.'),

stoic: L('philosophy', 'Stoicism you can use today', [
  ['split', 'Sort it into two piles', 'What’s up to me, and what isn’t. A traffic jam isn’t. How I spend the next twenty minutes is. Put effort into one pile only.'],
  ['bubble', 'Catch the second story', 'Epictetus said people are troubled by their judgments about things more than by the things. “They ignored me” is a story. “They didn’t reply” is the fact.'],
  ['ring', 'Imagine it gone', 'Picture a normal day without something you take for granted: your sight, your friend, your quiet room. Then come back to it.'],
  ['flame', 'Use what blocks you', 'A rude person is a chance to practice patience. Marcus Aurelius wrote these reminders to himself while running an empire.'],
], 'Your flight is canceled. What’s the Stoic move?', ['Feel nothing', 'Accept the delay and focus on your next choice', 'Argue until it’s reinstated'], 1, 'Stoics didn’t aim to be numb. They aimed to spend their effort on what they could change.'),

know: L('philosophy', 'Can you be sure of anything?', [
  ['bubble:0.8', 'Start by admitting it', 'Socrates questioned experts and found confidence everywhere and solid answers almost nowhere. He thought noticing that was a kind of wisdom.'],
  ['cave', 'Your view may be partial', 'Plato’s prisoners weren’t stupid. Shadows were all they’d been shown. The hard part was believing there could be more.'],
  ['eye', 'Doubt everything once', 'Descartes threw out every belief he could doubt, looking for one that would stay. What stayed was that he was thinking.'],
  ['head', 'Live without certainty', 'You can’t prove you’re not dreaming. But most philosophers think you can know things on good evidence, with no guarantee.'],
], 'Why did Descartes doubt everything?', ['He believed nothing was true', 'He wanted to find something that couldn’t be doubted', 'He wanted to disprove science'], 1, 'Doubt was his tool. He used it to look for a foundation he could build knowledge on.'),

ethics: L('philosophy', 'Three ways to decide what’s right', [
  ['split', 'A trolley, a lever', 'Five people on one track, one on the other. Pull the lever and one dies instead of five. Your gut answers fast. Now say why.'],
  ['balance:0.7', 'Look at results', 'Utilitarians add up the well-being of everyone affected. Five lives outweigh one, so you pull. But would you also push someone to their death to save five?'],
  ['echo', 'Look at rules', 'Kant said never to use a person merely as a tool. Pushing someone does that, even if it saves more lives.'],
  ['mask', 'Look from nowhere', 'Rawls asked which rules you’d choose if you didn’t know who you’d be. It’s a way to check that fairness isn’t just your own advantage.'],
], 'A doctor could save five patients by taking one healthy person’s organs. Which view objects most directly?', ['Simple utilitarianism', 'Kant’s rule against using people merely as tools', 'Neither has an objection'], 1, 'Kant’s view rules it out at once. Utilitarians often reject it too, but they point to the fear and harm it would cause.'),
};
