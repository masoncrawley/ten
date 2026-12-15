// Book summaries in our own words: six swipeable screens and a question.
// `idea` is the text on the feed card. New books arrive weekly through weekly.json in the same shape.
const B = (topic, title, author, year, idea, steps, q, options, answer, why) =>
  ({ topic, title, author, year, idea, steps: steps.map(([art, head, text]) => ({ art, head, text })), quiz: { q, options, answer, why } });

export const BOOKS = {
'thinking-fast': B('psychology', 'Thinking, Fast and Slow', 'Daniel Kahneman', 2011,
  'Your mind has a quick, automatic side and a slow, careful side. The quick one runs most of your day, and it makes the same mistakes again and again.', [
  ['head', 'Two ways of thinking', 'System 1 is fast: it reads faces, finishes phrases, jumps to answers. System 2 is slow: it does long division and checks forms. It’s also lazy, so it often just agrees.'],
  ['coins:0.3', 'The bat and the ball', 'Together they cost $1.10, and the bat costs $1 more than the ball. Ten cents pops into your head. It’s wrong: the ball is five cents. Most people never check.'],
  ['lens', 'What you see is all there is', 'Your mind builds the best story it can from whatever it has, and doesn’t mention what’s missing. A neat story feels true, even when it rests on very little.'],
  ['balance', 'Losses loom larger', 'We judge results as gains or losses from where we are now. Losses hurt more, so we hold on to bad bets and turn down good ones.'],
  ['clock', 'Plans are too rosy', 'We picture our own project going well. Instead, ask how long similar projects took other people. Start from that number, then adjust a little.'],
  ['eye', 'Read it with care', 'Some studies in the book, mainly on subtle cues shifting behavior, didn’t hold up when repeated. Kahneman said he’d trusted small studies too much. The core ideas are sturdier.'],
  ], 'You’re guessing how long a kitchen remodel will take. What would Kahneman do first?', ['Picture each step going to plan', 'Find out how long other people’s remodels took', 'Go with your gut'], 1, 'Looking at similar cases gives you a realistic starting point. Your own plan leaves out the surprises.'),

'atomic-habits': B('psychology', 'Atomic Habits', 'James Clear', 2018,
  'Big changes come from tiny ones that repeat. Stop leaning on motivation, and set up your surroundings so the good habit is the easy one.', [
  ['curve:0.5', 'One percent', 'Get 1% better each day and you’d be about 37 times better after a year. The exact math is a picture, not a promise. Small things add up long before you notice.'],
  ['target', 'Systems over goals', 'Winners and losers often have the same goal. What differs is what they do every day. Fix the routine and the result tends to follow.'],
  ['mask', 'Be the person first', 'Each small action is a vote for who you are. “I’m a runner” lasts longer than “I want to run,” because skipping now goes against who you are.'],
  ['chain', 'Four levers', 'Make a good habit obvious, attractive, easy and satisfying. For a bad one, turn each around: hide it, make it dull, make it hard, make it cost something.'],
  ['door', 'The two-minute version', 'Shrink a new habit until it takes two minutes. Read one page. Put on your shoes. First become someone who shows up, then do more.'],
  ['domino:0.4', 'Stack and don’t miss twice', 'Attach the new habit to an old one: after I pour coffee, I’ll write one line. Miss a day and nothing is lost. Just don’t miss two in a row.'],
  ], 'You want to floss every night and keep forgetting. What would this book suggest?', ['Set a goal of 365 nights', 'Wait until you feel motivated', 'Put the floss by your toothbrush and start with one tooth'], 2, 'That makes it obvious, easy and tied to something you already do.'),

influence: B('psychology', 'Influence', 'Robert Cialdini', 1984,
  'People say yes for a handful of predictable reasons. Salespeople know them well. Learn them too, and you can tell when you’re being steered.', [
  ['mask', 'He went undercover', 'Cialdini, a psychologist, trained with car sellers, fundraisers and telemarketers to see what worked. The same few shortcuts kept turning up.'],
  ['overlap', 'Give first', 'We feel we owe people who give us something, even if we didn’t ask. That’s why charities mail free address labels and shops hand out samples.'],
  ['chain', 'Small yes, big yes', 'Once we agree to something small, we like to stay consistent. A person who signs a petition today is easier to ask for a donation next week.'],
  ['crowd', 'Follow the others', 'When unsure, we copy people like us. “Best seller” and five-star ratings use this. We also say yes more to people we like, and to anyone who looks like an expert.'],
  ['clock', 'Only two left', 'Things seem more valuable when they’re running out. A countdown timer rushes you past the real question: would I want this if there were plenty?'],
  ['umbrella', 'How to defend yourself', 'Notice the sudden pull to say yes. Separate the offer from the trick. A free gift that was really a sales tool isn’t a gift, so you don’t owe anything.'],
  ], 'A shop says “3 people are looking at this right now.” What is it using?', ['Returning a favor', 'Scarcity and what others are doing', 'Staying consistent'], 1, 'It hints that the item may run out and that others want it. Ask if you’d buy it with no timer and no crowd.'),

'psychology-money': B('money', 'The Psychology of Money', 'Morgan Housel', 2020,
  'Doing well with money has little to do with how smart you are. It has a lot to do with how you behave, year after year.', [
  ['seed', 'The janitor’s millions', 'Ronald Read pumped gas and swept floors. He died in 2014 with about $8 million. He had saved what he could, bought solid stocks, and left them alone for decades.'],
  ['curve', 'Time is the secret', 'Nearly all of Warren Buffett’s fortune came after his 65th birthday. He’s a fine investor, but the real trick is that he’s been one since he was a child.'],
  ['ring', 'Know your “enough”', 'If the target keeps moving, no amount will do. People have lost fortunes and reputations chasing money they didn’t need.'],
  ['iceberg', 'Wealth is what you don’t see', 'The fancy car shows money that’s been spent. Wealth is the money that wasn’t. So you can’t judge who is rich by looking.'],
  ['umbrella', 'Leave room for error', 'Things you never planned for will happen. A cushion of savings keeps you from having to sell at the worst moment. Staying in the game is what counts.'],
  ['door', 'What money is best at', 'Its greatest gift is control over your time: the power to say no, wait, or change jobs. Housel ranks that above anything you could buy.'],
  ], 'What does Housel think matters most for building wealth?', ['Picking the best investment each year', 'Good-enough choices kept up for a very long time', 'A high salary'], 1, 'Growth needs time. A decent plan you can stick with beats a brilliant one you abandon.'),

'intelligent-investor': B('money', 'The Intelligent Investor', 'Benjamin Graham', 1949,
  'Investing is a test of temperament more than brains. Warren Buffett read this as a young man and has praised it ever since.', [
  ['column', 'A stock is part of a business', 'It isn’t a blinking number. You own a slice of a real company with customers and debts. Ask what the whole business is worth, then look at the price.'],
  ['face', 'Meet Mr. Market', 'Imagine a moody partner who offers to buy your share or sell you his every day. Some days he’s thrilled, others he’s in despair. You’re free to ignore him.'],
  ['arch', 'Margin of safety', 'Engineers build a bridge to hold far more than the traffic they expect. Do the same: pay well below what you think something is worth, because you could be wrong.'],
  ['split', 'Investor or speculator?', 'An investor studies, protects against loss and expects a fair return. A speculator bets on where the price goes next. Trouble starts when you mix them up.'],
  ['pie:0.5', 'A plan for most people', 'Graham suggested busy people split money between stocks and high-grade bonds, never under 25% or over 75% in either, and rebalance now and then.'],
  ['head', 'Your worst enemy', 'He warned that an investor’s main problem is usually himself. Buying in excitement and selling in fear does more damage than a poor pick.'],
  ], 'Prices drop 20% and nothing about the company has changed. How does Graham see it?', ['Mr. Market is in a bad mood, and you don’t have to act', 'The market knows something, so sell', 'The company is now worth 20% less'], 0, 'Price and value are different things. This is Graham’s view of investing, not advice about what you should buy.'),

'millionaire-next-door': B('money', 'The Millionaire Next Door', 'Thomas Stanley and William Danko', 1996,
  'Researchers went looking for America’s rich in fancy neighborhoods. Many turned out to live on ordinary streets and drive older cars.', [
  ['door', 'The surprise', 'People in expensive homes often had big incomes and little saved. Many actual millionaires owned dull businesses, lived modestly and looked like everyone else.'],
  ['melt', 'Income isn’t wealth', 'Income is what comes in. Wealth is what stays. A high earner who spends it all is one lost job away from trouble.'],
  ['bars', 'A rough yardstick', 'Their rule: multiply your age by your yearly income, then divide by ten. That’s the savings they’d expect. It’s harsh on young people, so treat it loosely.'],
  ['clock', 'Where the time goes', 'The wealth builders spent more hours each month planning their money. The big spenders spent more hours shopping for cars.'],
  ['umbrella', 'Help that can hurt', 'Adult children who got regular cash from parents often ended up with less, because they came to count on it. Paying for education seemed to work better.'],
  ['lens', 'A fair warning', 'It studied people who made it. Plenty of others were thrifty, ran small businesses and didn’t get rich. Saving helps, but it isn’t the whole story.'],
  ], 'Who would the authors call wealthy?', ['Someone earning $400,000 and spending all of it', 'Someone with a new sports car', 'Someone earning $80,000 who has saved for decades'], 2, 'They measure what you keep, not what you earn or show.'),

sapiens: B('history', 'Sapiens', 'Yuval Noah Harari', 2011,
  'How did an ordinary ape come to run the planet? Harari’s answer: we can believe in things that exist only because we all agree they do.', [
  ['crowd:0.4', 'Not special at first', 'For most of our past, humans were middling animals, and several human species lived at once. Around 70,000 years ago, our kind began spreading across the world.'],
  ['bubble', 'Shared stories', 'Chimps cooperate with those they know. We cooperate with millions of strangers, because we share ideas like nations, laws, companies and gods.'],
  ['seed', 'The farming trap', 'Harari calls farming history’s biggest fraud. It fed more people, but many ate worse, worked harder and caught more disease. By then, there was no going back.'],
  ['coins', 'Money is trust', 'A banknote is paper. It works because everyone believes everyone else will accept it. Even people who hate each other can agree on money.'],
  ['lens', 'Admitting ignorance', 'Modern science took off when people accepted that they didn’t know the answers. Blank spaces on maps became invitations.'],
  ['scatter', 'Are we happier?', 'We have more power than ever, and it’s not clear we’re happier. Some specialists say the book makes bold claims on thin evidence, so read it as a big argument.'],
  ], 'In Harari’s view, what lets millions of strangers work together?', ['Bigger brains', 'Shared stories, like money and laws', 'Strong leaders'], 1, 'Shared beliefs let people who’ve never met trust the same rules.'),

'guns-germs': B('history', 'Guns, Germs, and Steel', 'Jared Diamond', 1997,
  'Why did some societies conquer others, and not the reverse? Diamond says it came down to geography, not to anyone being smarter.', [
  ['bubble', 'Yali’s question', 'In New Guinea, a politician named Yali asked Diamond why white people had so much cargo and his people had so little. The book is a long answer.'],
  ['seed', 'A lucky start', 'Only some places had wild plants worth farming. The Middle East had wheat and barley. Spare food meant towns, specialists, writing and armies.'],
  ['tree', 'Animals you can tame', 'Of 14 big animals tamed before modern times, 13 came from Europe and Asia. Horses and oxen plowed, carried and fought. Australia had none.'],
  ['route', 'Sideways is easier', 'Eurasia runs east to west, so crops could spread through similar climates. The Americas and Africa run north to south, through deserts and jungle.'],
  ['cell', 'The deadliest weapon', 'Living close to farm animals gave Eurasians diseases and some resistance. In the Americas, those germs killed far more people than swords or guns did.'],
  ['lens', 'What critics say', 'Many historians think it makes conquest look automatic and plays down choices, politics and cruelty. Geography may set the stage without writing the play.'],
  ], 'Why does Diamond think Eurasian societies got ahead?', ['Their people were cleverer', 'They had better kings', 'They had more plants and animals that could be farmed'], 2, 'His case is that the starting conditions differed, not the people.'),

'art-of-war': B('history', 'The Art of War', 'Sun Tzu', 'about 400 BC',
  'A short Chinese guide to war, around 2,400 years old. Its main advice is surprising: the best win is the one you don’t have to fight for.', [
  ['door', 'Win without fighting', 'Battles burn money and lives even when you win. It’s better to break the enemy’s plan, split their allies, or make them give up before it starts.'],
  ['eye', 'Know both sides', 'If you understand the enemy and yourself, you needn’t fear the result. Know only yourself and you’ll lose as often as you win. Know neither and you’ll always lose.'],
  ['melt', 'Long wars ruin winners', 'He had never seen a country gain from a drawn-out war. Supplies run low, soldiers tire and rivals at home take their chance. Move fast or don’t start.'],
  ['mask', 'Hide your hand', 'War runs on deception. Seem weak when you’re strong and far away when you’re near. An enemy who guards everywhere is thin everywhere.'],
  ['river', 'Be like water', 'Water flows around high ground and fills the low. A good general avoids strength, strikes weakness and changes shape as things change.'],
  ['page', 'Who wrote it?', 'Nobody is sure Sun Tzu was one real person. The text may have been built up over time. People now apply it to sport and business, with mixed results.'],
  ], 'What does the book count as the greatest skill?', ['Winning every battle', 'Getting what you want without a battle', 'Having the largest army'], 1, 'A fight costs you even when you win it. Avoiding one while reaching your goal is the real skill.'),

'brief-history-time': B('science', 'A Brief History of Time', 'Stephen Hawking', 1988,
  'Where did the universe come from, and does time have a beginning? Hawking tried to explain it with just one equation in the whole book.', [
  ['scatter', 'Everything is moving apart', 'Distant galaxies are rushing away from us, and the farther they are, the faster they go. Run that backward and everything was once packed unimaginably close.'],
  ['clock', 'Time bends', 'Einstein showed that space and time are one fabric, and that mass curves it. We feel the curve as gravity. Time itself runs slower near heavy objects.'],
  ['wave', 'The fuzzy small world', 'For a tiny particle, the better you know its position, the less you can know its speed. That isn’t a fault in our tools. It’s how nature works.'],
  ['ring', 'Black holes', 'When a big enough star collapses, gravity grows so strong that past a certain point nothing can leave, not even light. That edge is the event horizon.'],
  ['sun', 'They aren’t fully black', 'Hawking’s best-known finding: quantum effects should make black holes glow faintly, shrink and finally vanish. It’s widely accepted, but too faint to have been seen.'],
  ['halves', 'The missing theory', 'Einstein’s theory rules the huge and quantum theory rules the tiny. They clash where both matter, as at the Big Bang. Joining them is still unfinished.'],
  ], 'What did Hawking predict about black holes?', ['They slowly leak energy and shrink', 'They last forever', 'They are tunnels to other galaxies'], 0, 'Quantum effects let them lose energy over an enormous stretch of time.'),

'selfish-gene': B('science', 'The Selfish Gene', 'Richard Dawkins', 1976,
  'Look at evolution from the gene’s side and odd things make sense, like why animals risk their lives for family.', [
  ['chain', 'What gets passed on', 'Bodies die. Genes can be copied for millions of years. Dawkins says to think of living things as vehicles that genes build to carry them along.'],
  ['mask', 'The title misleads', 'Genes don’t want anything. They’re “selfish” only in that the ones that get copied more are the ones still here. That doesn’t mean people must be selfish.'],
  ['net', 'Why help family?', 'Your brother or sister shares about half your gene variants. A gene that makes you help them can spread, even if helping costs you something.'],
  ['overlap', 'Why help strangers?', 'If you’ll meet again, helping can pay. In computer contests, a simple rule did very well: start kind, then copy what the other one did last time.'],
  ['echo', 'He coined “meme”', 'Dawkins wanted a word for ideas that copy themselves from mind to mind: tunes, sayings, fashions. He invented “meme” in 1976, long before the internet took it.'],
  ['split', 'We can rebel', 'The book ends on hope. Humans can see what genes push toward and choose otherwise. Using birth control is one everyday example.'],
  ], 'What does “selfish” mean in the title?', ['People are born mean', 'Genes have secret wishes', 'Genes that get copied more are the ones that last'], 2, 'It’s a way of describing copying and survival, not a feeling or a moral rule.'),

'silent-spring': B('science', 'Silent Spring', 'Rachel Carson', 1962,
  'A quiet marine biologist asked what happens to bug spray after it lands. Her book helped start the modern environmental movement.', [
  ['seed', 'A town with no birdsong', 'It opens with a made-up town where spring comes and no birds sing. Each piece of it, Carson said, had really happened somewhere.'],
  ['drop', 'Poison travels', 'Sprays like DDT don’t stay put. They wash into streams, sink into soil, and last for years. Carson traced them from field to river to fish.'],
  ['pyramid', 'It builds up the chain', 'Plankton hold a little. Small fish eat lots of plankton, and big birds eat lots of fish. At the top, the dose is far higher. Eagles’ eggshells later proved too thin.'],
  ['bars', 'Bugs fight back', 'The few insects that survive a spray have tougher young. So farmers need more, or something stronger. Carson saw a race that nobody wins.'],
  ['bubble', 'The backlash', 'Chemical companies attacked her, and some critics mocked her as a hysterical woman. A panel of President Kennedy’s science advisers largely backed her up.'],
  ['tree', 'What changed', 'She died in 1964. The US set up the EPA in 1970 and banned most DDT use in 1972. She hadn’t asked to end all pesticides, only careless use of them.'],
  ], 'Why did large birds end up with the most DDT?', ['They were sprayed directly', 'It built up at each step of the food chain', 'They drank more water'], 1, 'Each animal eats many smaller ones, so the chemical collects as you go up.'),

meditations: B('philosophy', 'Meditations', 'Marcus Aurelius', 'about 175',
  'The most powerful man in the Roman world wrote reminders to himself about patience, duty and death. He probably never meant anyone to read them.', [
  ['page', 'A private notebook', 'Marcus wrote in Greek, partly while on campaign with his army. There’s no plot. He repeats himself because he was practicing, not publishing.'],
  ['sun:0.3', 'Begin with people', 'He tells himself each morning that he’ll meet rude, ungrateful and selfish people. They can’t really harm him, and they’re his kin. So there’s no reason for anger.'],
  ['split', 'It’s your opinion that hurts', 'Events don’t trouble you on their own. Your judgment about them does. Take away “I’ve been wronged” and much of the pain goes too.'],
  ['stars', 'Look from above', 'He pictures the Earth from far away: armies, weddings and courts, all tiny and brief. Worries shrink when you see how small their stage is.'],
  ['clock', 'You could leave life now', 'He returns to death often, without gloom. Time is short, so drop what doesn’t matter and do the next thing properly.'],
  ['chain', 'Made for each other', 'People exist to work together, he says, like hands or rows of teeth. Doing good for others isn’t an extra. It’s what you’re for.'],
  ], 'Someone is rude to you. What would Marcus try first?', ['Look at his own judgment about it', 'Make them apologize', 'Avoid people from now on'], 0, 'He thought the sting comes mostly from what we tell ourselves about what happened.'),

'mans-search': B('philosophy', 'Man’s Search for Meaning', 'Viktor Frankl', 1946,
  'Frankl, a psychiatrist, survived four Nazi camps. He came to believe that people need a reason to live more than they need comfort.', [
  ['column', 'What he saw', 'Frankl describes daily life in the camps, not the famous horrors: hunger, numbness, small kindnesses. He says plainly that luck decided much of who lived.'],
  ['split', 'The last freedom', 'Nearly everything could be taken from a prisoner. What remained, he wrote, was some choice in how to face it. A few people gave away their last bread.'],
  ['target', 'Something to live for', 'A book to finish or a child waiting somewhere could keep a person going. Frankl held on partly by rebuilding his lost manuscript in his head.'],
  ['hill', 'Three places to find it', 'Meaning can come from work you do, from loving someone or something, and from the way you carry suffering that can’t be avoided.'],
  ['umbrella', 'Suffering isn’t required', 'He’s careful here. If pain can be stopped, stop it. Seeking it out isn’t brave. He’s speaking of the kind you can’t escape.'],
  ['bubble', 'Turn the question around', 'Stop asking what you expect from life, he says. Ask what life is asking of you today. The answer is particular to you, and it changes.'],
  ], 'Where did Frankl say meaning can be found?', ['Only in suffering', 'In work, in love, and in how we face what we can’t avoid', 'In being successful'], 1, 'He named all three, and said avoidable suffering should simply be ended.'),

'tao-te-ching': B('philosophy', 'Tao Te Ching', 'Laozi', 'about 300 BC',
  'Eighty-one tiny chapters on living with less force. It’s one of the most translated books in the world, and it starts by saying words can’t capture its subject.', [
  ['river', 'The way', 'Tao means “way” or “path.” It’s how things naturally go. The book says you can’t pin it down in words, then offers pictures to help you sense it.'],
  ['drop', 'Soft beats hard', 'Nothing is softer than water, yet it wears down stone. Stiff trees snap in a storm, while bending grass survives. Being flexible is a kind of strength.'],
  ['door', 'The useful part is empty', 'Clay makes the cup, but the hollow holds the tea. Walls make the room, but you live in the space. What isn’t there matters too.'],
  ['ring', 'Knowing enough', 'Fill a cup to the brim and it spills. Keep sharpening a blade and it won’t last. People who know when they have enough are already rich.'],
  ['crowd', 'The quiet leader', 'With the best leaders, people barely notice them. When the work is done, everyone says: we did it ourselves.'],
  ['page', 'Who was Laozi?', 'The name just means “old master.” He may be a legend, and the book probably had several authors. Translations differ a lot, so try more than one.'],
  ], 'Why does the book admire water?', ['It’s gentle, and it still wears down rock', 'It’s always calm', 'It’s rare'], 0, 'Water goes around what blocks it and takes the low place, and it still wins over time.'),
};
