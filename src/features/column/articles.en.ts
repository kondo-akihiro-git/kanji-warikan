import type { Translation } from './types';

/** English edition. Facts are limited to what the cited sources say; examples use ¥ and round up to the nearest ¥100. */
export const ARTICLES_EN: Translation[] = [
  {
    slug: 'keisha-warikan',
    title: 'How to Do a Tiered Split: Organizer Discounts and Rounding, With Examples',
    description: 'What a tiered split ("keisha warikan") is, how to calculate it step by step with real numbers, how to handle the leftover from rounding, and how old the word "warikan" is.',
    lead: 'A tiered split means people pay different amounts. The most common form gives the organizer (the "kanji") a discount.',
    sections: [
      { h: 'What is a tiered split?', p: [
        'In an ordinary even split, everyone pays the same. In a tiered split, the amount depends on role or position. For example, the organizer who booked the venue and collected the money pays less.',
        'There is no fixed rule. "Organizer pays half" or "boss pays 1.5×" are typical, but agree on something everyone is comfortable with.' ] },
      { h: 'Steps', p: [
        '(1) Decide the total cost. (2) Decide the organizer\'s discount. (3) Spread the shortfall created by the discount over the other participants. (4) Round up to ¥100 or similar so that little change is needed.',
        'Step (3) is where hand calculation goes wrong because the result rarely divides evenly. A calculator tool avoids that.' ] },
      { h: 'Example: ¥30,000, 10 people, 2 organizers at half price', p: [
        'The base amount is ¥30,000 ÷ 10 = ¥3,000. If the 2 organizers pay half (¥1,500), the two of them contribute only ¥3,000. The remaining ¥27,000 must be paid by the other 8 people: ¥3,375 each.',
        'Rounded up to ¥100, the other 8 pay ¥3,400 each and the organizers pay ¥1,700 each (half, rounded the same way). The total is ¥3,400 × 8 + ¥1,700 × 2 = ¥30,600, which is ¥600 more than the cost.',
        'Decide what happens to that ¥600 before collecting: carry it over to the next event, or let the organizer keep it.' ] },
      { h: 'Things to watch', p: [
        'Tell everyone about the discount before collecting, with a short reason, and they will find it easier to accept.',
        'If the gap is large, some people will feel it is unfair. After the discount, check how many times the base amount the others are paying. Kanji Warikan shows this ratio in the result.' ] },
    ],
    tips: [
      { h: '"Warikan" is short for "warimae kanjo"', p: 'Dictionaries say "warikan" is an abbreviation of "warimae kanjo". The earliest examples confirmed in the Nihon Kokugo Daijiten are said to be 1737 for "warimae", 1867 for "warimae kanjo" and 1925 for "warikan". So the word is older than the Showa era.' },
      { h: 'Decide who gets the leftover before it appears', p: 'When rounding up leaves a few hundred yen, people start asking "whose is it?". One line in the collection notice — "the leftover goes to the organizer" or "it carries over to next time" — prevents arguments.' },
    ],
    faq: [
      { q: 'From how many people can I use a tiered split?', a: 'From 2 people. The more people there are, the smaller each person\'s share of the discount becomes.' },
      { q: 'How big should the organizer discount be?', a: 'There is no rule. Half or free are common examples, but decide together with the participants.' },
      { q: 'What should I do with the money left over from rounding up?', a: 'Decide before collecting. You can carry it over to the next event or let the organizer keep it.' },
    ],
    sources: ['MoneyForward: Origin of "warikan" (introduces first-appearance years from the Nihon Kokugo Daijiten)'],
  },
  {
    slug: 'bonenkai-kaihi',
    title: 'Year-End and New-Year Party Costs: How to Decide and How to Run It as Organizer',
    description: 'How to decide the cost of a bonenkai or shinnenkai, when to collect, and how to write the invitation, with examples. Plus a bit of history: the party goes back to a Muromachi-era record.',
    lead: 'Year-end and new-year parties have many guests and easily cause arguments about money. Deciding things in advance makes the day go smoothly.',
    sections: [
      { h: 'What to decide first', p: [
        'Settle the venue, course price, whether all-you-can-drink is included, and the head count. Ask the restaurant at booking whether the course price includes service charge and the table charge (otoshi).',
        'When the head count changes, the per-person amount changes. Write the RSVP deadline (for example, 3 days before) in the invitation.' ] },
      { h: 'Deciding the amount', p: [
        'The simplest way is for everyone to pay the same. If drinking varies a lot, you can make non-drinkers pay a little less (see the article on non-drinkers).',
        'Example: 15 people, ¥5,000 course, 2 organizers at half price. The total is ¥75,000. Counting each organizer as 0.5 person, that is 13 + 0.5 × 2 = 14 shares. ¥75,000 ÷ 14 ≈ ¥5,357, so rounded up to ¥100 the participants pay ¥5,400 and the organizers ¥2,700. The total collected is ¥75,600, which is ¥600 extra.' ] },
      { h: 'When to collect', p: [
        'Usually at the start or the end of the party. With many guests, collecting beforehand by bank transfer or a payment app makes the day easier.',
        'If you collect on the day, prepare change. For ¥5,400 you need ¥1,000 notes and ¥100 coins.' ] },
      { h: 'The invitation', p: [
        'Write the date, place, amount, how to pay and the RSVP deadline briefly. Kanji Warikan can copy a message from the result that you can paste straight into LINE or other chats.' ] },
    ],
    tips: [
      { h: 'The record of "toshiwasure" is from 1430', p: 'The ancestor of the bonenkai is the "toshiwasure" (forgetting the year). A diary from the Muromachi period, the "Kanmon Nikki" (December 1430), is said to describe a lively poetry gathering as being like "toshiwasure". When it really began is unclear; some say the Kamakura era. The name "bonenkai" is said to have settled between the early-modern era and the Meiji era.' },
      { h: 'Company-paid parties can be treated differently for tax', p: 'If the company pays for the party, the tax treatment can change depending on who attends and how much it costs (see the article on bonenkai and taxes). If you hold company money as organizer, check with accounting first.' },
    ],
    faq: [
      { q: 'How much does a year-end party usually cost?', a: 'It varies a lot by restaurant and course. There is no fixed market price, so calculate from the course price and the head count.' },
      { q: 'What if someone drops out?', a: 'When the number of people changes, so does each person\'s amount. Recalculate with the confirmed head count.' },
      { q: 'Who pays for someone who cancels on the day?', a: 'Last-minute cancellations depend on the restaurant\'s rules. State in the invitation, for example, "cancelling on the day means you pay your share".' },
    ],
    sources: ['tenki.jp: When did the "bureiko trap" begin? (history of the bonenkai, Japanese)', 'JEEPE: A guide to the Japanese bonenkai (Japanese)', 'Wikipedia: Bōnenkai'],
  },
  {
    slug: 'kanji-shukin-tips',
    title: '5 Tips for Easier Collecting as Organizer: Rounding and Cashless Splitting',
    description: 'Five tips to reduce rounding fractions, change and out-of-pocket advances. Includes the four ways to handle fractions and survey results on cashless splitting.',
    lead: 'Collecting the money is the part organizers worry about most. A few small habits can lighten the load.',
    sections: [
      { h: '1. Decide the rounding rule first', p: [
        'Fractions can be handled in four ways: round down, round up, the organizer adjusts, or a tiered split. Splitting ¥10,000 among 3 people gives ¥3,333.33…: rounding down (¥3,333) leaves you ¥1 short, rounding up (¥3,334) leaves ¥2 extra.',
        'The difference is only a few yen to a few hundred yen, but deciding in advance who absorbs it and what happens to the extra makes collection much smoother.' ] },
      { h: '2. Round to ¥100', p: [
        'Rounding up to ¥100 leaves almost no change to hand out, but a few hundred yen is left over. Write in the notice whether the extra carries over to the next event or goes to the organizer.' ] },
      { h: '3. Announce the amount beforehand', p: [
        'Telling people the amount before the day lets them prepare their wallets. If you collect cashlessly, send the account or payment ID together with it.' ] },
      { h: '4. Reduce advances', p: [
        'If the organizer pays everything up front, the burden is large and the organizer also carries the risk if money does not come in. For big groups, ask the restaurant when booking whether the bill can be split.' ] },
      { h: '5. Leave calculation and records to a tool', p: [
        'Tiered splits and discounts are easy to get wrong by hand. A calculator gives answers quickly and correctly. If you save who paid how much in My Page, you can look it up next time.' ] },
    ],
    tips: [
      { h: 'Cashless collection is still a minority habit', p: 'In a 2022 survey by Ateam (people aged 15 and over, 645 respondents), 25.4% had used cashless payment when handing money to the representative — about 1 in 4. The most common method was individual transfers through PayPay.' },
      { h: 'Results change a lot depending on who is asked', p: 'In a 2024 survey of SoftBank employees, nearly 70% split bills by PayPay transfer. Forbes JAPAN, on the other hand, reported that "over 80% still pay in cash". Different groups give different results, so you cannot assume your group is cashless. Keep cash as an option when collecting.' },
    ],
    faq: [
      { q: 'Is it better to collect beforehand or on the day?', a: 'For a big group, collecting beforehand by transfer can be easier. For a small group, the day itself is fine. Choose to suit the mood of the event.' },
      { q: 'What if someone does not pay?', a: 'Stay calm and contact them individually. Showing the breakdown of the amount helps.' },
    ],
    sources: ['Ateam: Survey on cashless splitting (June 2022, Japanese)', 'SoftBank News (29 January 2024, Japanese)', 'Forbes JAPAN: "Over 80% of bill splitting is still cash" (Japanese)', 'Curythm: How to handle fractions — comparing 4 methods (Japanese)'],
  },
  {
    slug: 'joshi-futan',
    title: 'Making the Boss Pay More at Work Parties: Deciding the Ratio With Multipliers',
    description: 'How to decide how much more a boss or senior colleague pays at a work drinking party, using multipliers, with a worked example and survey results on how parties are paid for.',
    lead: 'At work parties, bosses and seniors often pay more. There is no set ratio, so here are some ways to think about it.',
    sections: [
      { h: 'There is no fixed rule', p: [
        'No law or rule says how much more a boss should pay. Decide according to company and department custom, the amount, and how participants feel.' ] },
      { h: 'Multipliers keep the math simple when the head count changes', p: [
        '(1) Decide a base amount. (2) Decide, for each position, how many times the base it pays. (3) Divide the cost by the total of the multipliers. If the head count changes, just redo these three steps.',
        'Example: ¥30,000, 10 people. 2 bosses at 1.5×, 6 junior staff at 0.8×, 2 organizers at 0.5×. The multipliers total 2×1.5 + 6×0.8 + 2×0.5 = 8.8. The base is ¥30,000 ÷ 8.8 ≈ ¥3,409.',
        'Bosses pay about ¥5,114, juniors about ¥2,727 and organizers about ¥1,705. Rounded up to ¥100: bosses ¥5,200, juniors ¥2,800, organizers ¥1,800. The total is ¥10,400 + ¥16,800 + ¥3,600 = ¥30,800, which is ¥800 extra.' ] },
      { h: 'Do not overdo the multipliers', p: [
        'If the gap is big, the party turns into one only those who can afford it attend. Starting around 1.2–1.5× for bosses makes it easier to adjust. This is a rough guide, not a rule.' ] },
      { h: 'Tell people beforehand', p: [
        'Tell both bosses and juniors the reason for the amounts in advance. Learning it only at the bill makes it hard to pay with a good heart.' ] },
    ],
    tips: [
      { h: 'The most common way to pay for work parties is an even split', p: 'In a survey by Basement Ups, the ways company party costs are paid were: split evenly 37%, company expense 27%, older person pays 21% (the date is not given in the article that introduces it). "The boss pays for everyone" is not the main pattern.' },
      { h: 'Slightly over half want the boss to treat them', p: 'In a 2017 survey by Mynavi News (303 people), 57.8% said they would like their boss to treat them and 42.2% said they would not. More than 4 in 10 do not expect it. Even if a boss pays more, keeping the amount at a level where "thank you" comes easily makes people less uncomfortable.' },
    ],
    faq: [
      { q: 'How much more does a boss usually pay?', a: 'There is no standard number. Examples such as 1.2–1.5× exist, but follow your company\'s customs.' },
      { q: 'Does Kanji Warikan support multipliers?', a: 'Kanji Warikan lets you set the organizer\'s discount and extra amount. It also shows how many times the base amount the others pay.' },
    ],
    sources: ['Financial Field: "My subordinate became my boss…" (Basement Ups survey, Japanese)', 'Mynavi News: "Do you want your boss to treat you?" (2017, Japanese)'],
  },
  {
    slug: 'bonenkai-zeikin',
    title: 'Are Year-End Parties a Business Expense? Welfare vs. Entertainment and the ¥10,000 Rule',
    description: 'When a company pays for a year-end party, how welfare expenses differ from entertainment expenses, and the ¥10,000-per-person rule in force since April 2024, based on National Tax Agency material (Japan).',
    lead: 'When a company pays for a year-end party, tax treatment becomes a question. This article only covers the basic ideas (Japan).',
    sections: [
      { h: 'The first fork: who attends?', p: [
        'Internal-only parties and parties with clients are treated differently. Private tax explainers say that an internal party that every employee can attend, at an amount reasonable by social norms, can be a welfare expense.',
        'When outsiders such as clients attend, it is said to become an entertainment expense. Some explainers add that handing out gift certificates counts as salary to the employees.' ] },
      { h: 'Entertainment expenses also have a "small food-and-drink" exception', p: [
        'According to the National Tax Agency (NTA), when the cost divided by the number of participants is ¥10,000 or less, and the required documents are kept, it can be excluded from entertainment expenses. This is the limit for expenses paid on or after 1 April 2024; before that it was ¥5,000.',
        'The documents to keep state the date, participants\' names and relationship, the number of participants, the amount, and the name and address of the restaurant.' ] },
      { h: 'Internal-only meals are outside this exception', p: [
        'The NTA calls meals only for officers and employees "internal food-and-drink expenses" and treats them separately from this ¥10,000 exception. That means you cannot say "it is ¥10,000 or less, so an internal party is fine". Internal-only parties are considered by whether they qualify as welfare expenses, as described above.' ] },
      { h: 'What the organizer should do', p: [
        'If company money is used, keep a participant list, the restaurant\'s name and address, and the receipt. Check the addressee and the description on the receipt on the spot.' ] },
    ],
    tips: [
      { h: 'The threshold changed', p: 'The small food-and-drink threshold used to be ¥5,000 per person, but for expenses on or after 1 April 2024 it is ¥10,000. Many older web articles still say ¥5,000, so check the date.' },
      { h: 'Absentees reportedly do not matter if everyone was invited', p: 'Private explainers say an internal party can be a welfare expense even if some people are absent on the day, as long as everyone was invited. The idea is that "everyone can attend" is the point, not that everyone actually attends.' },
    ],
    faq: [
      { q: 'Do I not need to check this with a tax accountant?', a: 'This is a general explanation. Treatment can change with your company\'s situation, so finally confirm with the accounting staff, a tax accountant, or the latest NTA material.' },
      { q: 'Is the second party treated the same way?', a: 'Judgment can differ by place, participants and amount. Record it separately from the first party and consult accounting.' },
    ],
    sources: ['National Tax Agency, Tax Answer No. 5265: Scope of entertainment expenses (Japanese)', 'National Tax Agency: FAQ on entertainment food-and-drink expenses (Japanese)', 'MoneyForward: What are welfare expenses? (private explainer, Japanese)', 'freee: Accounting entries for a year-end party (private explainer, Japanese)'],
  },
  {
    slug: 'otoshi-seki-ryo',
    title: 'Must You Pay the Otoshi, Seat Charge and Service Charge? Izakaya Billing Basics',
    description: 'Whether you must pay the "otoshi" appetizer, seat charge or service charge at a Japanese izakaya. Based on lawyers\' and financial planners\' explanations: when you can refuse and what to do before paying.',
    lead: 'At the bill, an "otoshi" charge, a "seat charge" or a "service charge" can appear unexpectedly. It is worth knowing before you organize.',
    sections: [
      { h: 'Eating the otoshi is easily seen as agreeing', p: [
        'According to a lawyer, an otoshi you did not order is not an order but an offer. If you eat it, a contract is formed and you must pay; if you refuse it, you do not have to pay.',
        'A financial planner explains that you are not necessarily legally obliged to pay for the otoshi. However, once you touch it you are easily seen as having agreed, and it becomes hard to refuse afterwards.' ] },
      { h: 'For seat and service charges, advance notice is key', p: [
        'A lawyer says that if a charge was not explained beforehand or shown on the menu and is suddenly billed at the end, an agreement was most likely never formed.',
        'From the viewpoint of the Act against Unjustifiable Premiums and Misleading Representations, a service charge needs to be shown so that the customer can know beforehand. Conversely, if it is written on the menu, it is considered hard to refuse.' ] },
      { h: 'What the organizer should ask when booking', p: [
        'When you book by phone or online, ask these four things. (1) Is there an otoshi charge? (2) Is there a seat or service charge? (3) Does the course price include service charge and tax? (4) How long is all-you-can-drink and when is last order?',
        'Write what you were told in the participants\' notice too, such as "¥5,000 per person (otoshi and service charge included)", so everyone understands the bill.' ] },
      { h: 'If you are unconvinced, ask before paying', p: [
        'Getting a refund after paying is a hassle. If you cannot accept a charge, ask the staff "what is this charge for?" before paying. You can also consult the consumer hotline "188".' ] },
    ],
    tips: [
      { h: 'Pay for the food and drink you actually had', p: 'A lawyer explains that even if you refuse a charge that was not explained, it is important to pay for what you actually ate and drank. "Paying nothing" leads to trouble.' },
      { h: 'The organizer should check it all at once at the table (my suggestion)', p: 'Because eating it is easily seen as agreeing, it is a good idea for the organizer to ask the staff "do we have an otoshi?" right after sitting down. It takes less effort than each participant refusing individually.' },
    ],
    faq: [
      { q: 'Can I refuse the otoshi?', a: 'A lawyer explains that you can refuse it before eating it. It depends on the restaurant\'s explanation and the circumstances, so it is best to check as soon as you sit down.' },
      { q: 'Is a 10% service charge normal?', a: 'It differs by restaurant. There is no fixed number; what matters is whether it was shown beforehand.' },
    ],
    sources: ['Financial Field: "I was charged ¥500 otoshi — must I pay?" (Japanese)', 'Financial Field: Difference between otoshi and service charge (Japanese)', 'Bengo4.com News: explanation of izakaya charges (Japanese)'],
  },
  {
    slug: 'sekai-warikan',
    title: 'Splitting the Bill Around the World: Korea, China, Germany and the USA',
    description: 'In Korea the senior pays, in China the host pays, in Germany tipping is optional and rounding up is common, in the USA the tip is added. Cultural differences in paying the bill, with sources.',
    lead: 'Even if splitting the bill is normal in Japan, ideas about "who pays" differ greatly around the world. Useful before a business trip, studying abroad, or a meal with foreign friends.',
    sections: [
      { h: 'Korea: seniors and hosts usually pay, but this is changing', p: [
        'A Korean company drinking party is called "hoesik". According to the Korea JoongAng Daily, it is still common for the senior person or the host of the gathering (especially in business) to pay for everyone.',
        'Meanwhile, younger people increasingly split the bill. The Korea Times reports that Gen Z is moving toward paying only for what each person ordered, which can look cold to older generations used to taking turns paying.' ] },
      { h: 'China: the host pays; splitting is for close relationships', p: [
        'In China, the person who invited others (the host) quickly pays without worrying about the amount, which shows sincerity. Some explainers say splitting (AA) can be seen as calculating unless you are really close friends.',
        'Among friends, taking turns treating each other is also common. In cities such as Beijing and Shanghai, young people do split bills, helped by the split functions in payment apps. But differences by city and generation are large, so it is safer not to generalize.' ] },
      { h: 'Germany: tipping is optional; rounding up is common', p: [
        'Berlin\'s official tourism information says tipping is voluntary — a custom, not an obligation. Restaurants do not normally add a service charge to the bill, so in casual restaurants and cafés rounding up to the next amount is the local habit.' ] },
      { h: 'USA: the tip is added on top of the meal', p: [
        'In American restaurants the tip is added to the cost of the meal. Many places let you choose the tip percentage on the payment screen. "Gratuity" or "service charge" may already be included in the bill, so check.',
        'When splitting, decide beforehand whether the tip is divided equally or in proportion to what each person ate.' ] },
    ],
    tips: [
      { h: 'In China, apps are helping split bills', p: 'Chinese payment apps have split functions. According to explanations, Alipay has an "AA" function and WeChat has a split function inside group chats. The apps lower the psychological hurdle for splitting.' },
      { h: 'Even in the same country, generations differ', p: 'In Korea the young split more, and in Chinese cities too. Do not assume "this country does it this way"; asking "separate or together?" is safest.' },
    ],
    faq: [
      { q: 'Is splitting the bill rude abroad?', a: 'It depends on the country and occasion. In China, splitting with someone you are not close to can be avoided. If unsure, ask about their custom first.' },
      { q: 'How should the tip be handled when splitting?', a: 'You can divide it equally or by what each person ate. Decide beforehand to keep the bill smooth.' },
    ],
    sources: ['Korea JoongAng Daily: "I\'ll get it. My treat!"', 'Korea Times: Gen Z divides exact costs', 'eChineseLearning: When to go AA (split the bill)', 'Berlin.de: Tipping', 'JAL Card: Tipping in the USA (Japanese)'],
  },
  {
    slug: 'going-dutch',
    title: 'Why Is Splitting the Bill "Going Dutch"? The Myth and What We Know',
    description: 'The origin of "going Dutch". Is there any evidence for the popular Anglo-Dutch war insult story? What dictionaries and etymology sources say, in plain terms.',
    lead: 'The English phrase for splitting the bill is "going Dutch". Why the Dutch?',
    sections: [
      { h: 'Meaning: each pays their own share', p: [
        '"Dutch treat" and "going Dutch" mean each person pays their own cost rather than one person paying for everyone. It corresponds to Japanese "warikan".' ] },
      { h: 'The popular story: Anglo-Dutch wars', p: [
        'A widely told story says that during the 17th-century wars between England and the Netherlands, the English mocked the Dutch as stingy, and the phrase was born. Atlas Obscura, a web magazine, also introduces the possibility that this rivalry is the origin.' ] },
      { h: 'The dictionary view: no evidence found', p: [
        'Dictionary.com says it has found no evidence supporting this story. "Dutch treat" is first recorded in a Missouri newspaper in 1873, and the view that it is a 19th-century American expression is the strongest. The verb form "go Dutch" is recorded in 1914.',
        'Dictionary.com explains that "Dutch" here may refer not to people of the Netherlands but to the Pennsylvania Dutch (German- and Swiss-descended immigrants). Another source explains that Dutch was used in the sense of German. So opinions even differ about what "Dutch" refers to.' ] },
      { h: 'A note on using it', p: [
        'In conversation with foreign people, saying "Let\'s split the bill." lets you avoid worrying about the origin of the phrase.' ] },
    ],
    tips: [
      { h: 'There are other English phrases for it', p: '"Split the bill" and "Let\'s split it" simply mean dividing the bill and are understood by anyone. They do not use "Dutch", so you need not worry about the etymology.' },
      { h: 'Be careful with entertaining etymologies', p: 'Fun word-origin stories spread easily, and often become common belief without evidence. As here, dictionary editors sometimes write "no evidence". It is more accurate to say "there is said to be a theory that…".' },
    ],
    faq: [
      { q: 'Is "Going Dutch" an insult?', a: 'One of the origin theories is that it mocked the Dutch, so some people care. The real origin is not known, so "split the bill" is a safe alternative.' },
      { q: 'Since when has it been used?', a: 'The earliest example of "Dutch treat" is said to be a 1873 American newspaper, and "go Dutch" has a 1914 record.' },
    ],
    sources: ['Dictionary.com: going Dutch', 'Atlas Obscura: The Warlike Origins of "Going Dutch"', 'World Wide Words: Going Dutch'],
  },
  {
    slug: 'warikan-rekishi',
    title: 'History and Origin of "Warikan": From "Kakushutsu" to "Warikan"',
    description: 'How old is the word "warikan"? We trace it through dictionary first-appearance years: "kakushutsu" in the late Muromachi period, "warimae" in the Edo period and "warikan" in the early Showa era.',
    lead: 'The word "warikan" you use without thinking is the latest form of words that go back to the Muromachi period (before 1573).',
    sections: [
      { h: 'Late Muromachi: "kakushutsu"', p: [
        'In the late Muromachi period (the 16th century), people called each person contributing a little money or goods "kakushutsu". It did not mean dividing equally; each person gave what they could.' ] },
      { h: '1737: "warimae"', p: [
        'According to the Nihon Kokugo Daijiten, the earliest example of "warimae", meaning an equal share, is 1737 — the middle of the Edo period. "Warimae" is each person\'s assigned share when money is collected or divided.' ] },
      { h: '1867: "warimae kanjo"; 1925: "warikan"', p: [
        'The earliest example of "warimae kanjo" is said to be 1867 (the final years of the Edo period). The shortened "warikan" is said to be 1925 (the end of the Taisho era). The spelling "割り勘" is said to have spread in the early Showa era.' ] },
      { h: 'The current "warikan" goes back about 100 years', p: [
        'The word "warikan" can be traced to records about 100 years old. However, the dictionary\'s first-appearance year is "the oldest example confirmed", not necessarily the year the word started to be used. It may have been used earlier.' ] },
    ],
    tips: [
      { h: 'The theory that it comes from "dividing the bill" could not be confirmed', p: 'You often see the explanation that "warikan comes from \'splitting the bill\'", but in the range we checked, we found no statement that directly supports it. Dictionaries say it is an abbreviation of "warimae kanjo".' },
      { h: 'There have been several words for the idea since the Edo period', p: 'The same meaning has been expressed as "kakushutsu", "warimae" and "warimae kanjo", changing slightly with the period. Today\'s "tiered split" can be seen as a new form that adds differences in position to the idea of an equal split.' },
    ],
    faq: [
      { q: 'Is splitting the bill a uniquely Japanese custom?', a: 'No. English has "going Dutch" and "split the bill". But who pays differs by country.' },
      { q: 'What does the "kan" in "warikan" mean?', a: 'Dictionaries say it is short for "warimae kanjo", and the "kan" is considered to be that of "kanjo" (bill).' },
    ],
    sources: ['MoneyForward: Origin of "warikan" (introduces first-appearance years from the Nihon Kokugo Daijiten, Japanese)'],
  },
  {
    slug: 'nomanai-hito',
    title: 'How Non-Drinkers Should Pay: Same Amount, Cheaper, or Separate Bill?',
    description: 'Three ways non-drinkers can pay at drinking parties, with the good and bad of each. In a survey, over 30% were dissatisfied with the payment at company parties.',
    lead: 'Is it fair for drinkers and non-drinkers to pay the same amount? It is a topic organizers often struggle with.',
    sections: [
      { h: 'Three ways', p: [
        '(1) Everyone pays the same. The simplest, but non-drinkers tend to feel unhappy. (2) Non-drinkers pay a little less. A discount of ¥500–1,000 is common. (3) Drinks on a separate bill. Fair because people pay for what they drank, but it takes more work.' ] },
      { h: 'Example for (2)', p: [
        'Example: an all-you-can-drink course at ¥5,000 for 12 people (9 drinkers, 3 non-drinkers). Give the 3 non-drinkers ¥1,000 off. The non-drinkers pay ¥3,000 less in total, and the 9 drinkers share that. ¥3,000 ÷ 9 ≈ ¥333, so the drinkers pay ¥5,333, rounded up to ¥5,400. Non-drinkers pay ¥4,000.',
        'The total is ¥5,400 × 9 + ¥4,000 × 3 = ¥60,600, which is ¥600 more than the ¥60,000 cost.' ] },
      { h: 'Decide beforehand and write it in the invitation', p: [
        'If someone says after the party, "drinkers should pay more", it causes arguments. If the invitation has one line — "non-drinkers get ¥1,000 off" — participants can choose for themselves.' ] },
      { h: 'Do not push drinking', p: [
        'People do not drink for many reasons: constitution, driving, health. Even without asking the reason, offering a "cheaper" option lets non-drinkers join comfortably.' ] },
    ],
    tips: [
      { h: 'Over 30% were dissatisfied with payment at drinking parties', p: 'In a 2018 survey by pring, over 30% of people were dissatisfied with the payment at company parties, and troubles such as people leaving without paying were reported.' },
      { h: 'Dissatisfaction about "same amount for non-drinkers" is still heard', p: 'A 2026 Mynavi News article also introduced dissatisfaction about non-drinkers paying the same as drinkers, and voices that cannot accept it as "an extension of work" (no percentage could be confirmed from the article). Regarding Chinese banquets, too, it is pointed out that splitting evenly is unfair because of the large consumption of alcohol and cigarettes. It is a worry that crosses borders.' },
    ],
    faq: [
      { q: 'How should I treat people who only drink soft drinks?', a: 'For an all-you-can-drink course, there are examples of making soft-drink-only people a little cheaper. The organizer decides the difference and writes it in the invitation.' },
      { q: 'What if the organizer drinks the most?', a: 'Think of the organizer\'s discount separately from differences in how much people drank. Writing both in the invitation makes it easier to accept.' },
    ],
    sources: ['Mynavi News (7 November 2026, Japanese)', 'pring: Survey on payment at company drinking parties (2018, Japanese)', 'eChineseLearning: When to go AA (split the bill)'],
  },
  {
    slug: 'enkai-cancel',
    title: 'How Much Is the Cancellation Fee for a Drinking Party? Guidelines and the Legal View',
    description: 'Guidelines for cancellation fees (day before, same day) and the "average loss" idea in Japan\'s Consumer Contract Act, organized as far as is known.',
    lead: 'The head count dropped, or someone cannot come. Cancellation fees are what organizers worry about. Here are guidelines and ideas, as far as is known.',
    sections: [
      { h: 'A booking promise holds even over the phone', p: [
        'A restaurant booking is considered to form a contract once the content is decided. Even an oral booking by phone can count.',
        'A cancellation fee can be charged if it was explained beforehand and agreed. But depending on the amount and how it was announced, it can be invalid.' ] },
      { h: 'Practical guidelines', p: [
        'It is introduced that, as a general guideline, 30–50% the day before, 50–100% on the day and 100% for a cancellation without notice are common. This is a practical guideline, not a legal standard.',
        'There is also an idea based on the type of booking: the full cost of the food for a course booking, and about 50% of the average per-customer spend for a seat-only booking.' ] },
      { h: 'The legal idea: up to the "average loss"', p: [
        'Under Japan\'s Consumer Contract Act, the part of a cancellation fee set by the shop in advance that exceeds the "average loss" is invalid. The average loss includes the lost opportunity of keeping the seat empty, the cost of purchased ingredients, and labor for preparation.',
        'But if another customer takes the vacated seat, or ingredients can be reused the next day, the actual loss is smaller, and it is explained that this must be deducted.' ] },
      { h: 'What the organizer should do', p: [
        'When booking, ask whether a cancellation fee applies and from when. Also write the deadline for confirming the head count in the notice to participants.',
        'Example: a ¥5,000 course for 15 people (¥75,000 in total), and one person cannot come on the day. If the restaurant charges ¥5,000, decide beforehand whether that person pays or the other 14 share it. If the 14 share it: ¥75,000 ÷ 14 ≈ ¥5,357, so ¥5,400 rounded up to ¥100.' ] },
    ],
    tips: [
      { h: 'What does the "average loss" include?', p: 'The lost opportunity of holding the seat, the cost of purchased ingredients and the labor for preparation are said to be included. The standard is not everything the shop lost, but the damage that normally arises.' },
      { h: '"30–50% the day before" is not the law', p: 'The "30–50% the day before, 50–100% the same day" you see online is introduced as a practical guideline. It is not a legal rule, so check the restaurant\'s cancellation policy when booking.' },
    ],
    faq: [
      { q: 'Do I pay the full amount if I cancel without notice?', a: 'It is introduced that 100% is common in practice. But it is not a legal standard, and depending on prior explanation and the amount, it can be invalid.' },
      { q: 'What if the number of people decreases?', a: 'We could not confirm a standard for decreases in head count in the materials we checked. Contact the restaurant as soon as you know and ask how it is handled.' },
    ],
    sources: ['Square: Can you charge cancellation fees? Legal grounds (Japanese)', 'freee: Cancellation fees and the law (reviewed by a lawyer, Japanese)', 'Bengo4.com News: explanation of cancellation fees (Japanese)'],
  },
  {
    slug: 'kakaku-hyoji',
    title: 'Must Izakaya Menus Show Prices With Tax Included? The Total-Price Rule',
    description: 'Restaurant menus in Japan must show the total price including tax. The rule in force since April 2021, and which ways of writing prices are and are not allowed, based on public materials.',
    lead: 'Even if a sign says "all-you-can-drink ¥2,000", the amount you pay changes if the tax is extra. Here are the rules on menu price display.',
    sections: [
      { h: 'What is total-price display?', p: [
        'It means showing the price to customers as the total payment including consumption tax. The rule exists so that "how much do I pay" is clear at a glance.' ] },
      { h: 'Required again from April 2021', p: [
        'From October 2013 to March 2021, a special exception allowed showing only the pre-tax price. That exception ended, and from April 2021 total-price display is required again.' ] },
      { h: 'Menus are covered too', p: [
        'Not only price tags and shop-front pop-ups are covered. Menus and websites are included.' ] },
      { h: 'Allowed and not allowed ways of writing', p: [
        'For an item whose tax-included price is ¥11,000, "¥11,000", "¥11,000 (tax included)", "¥11,000 (pre-tax price ¥10,000)" and "¥11,000 (including consumption tax of ¥1,000)" are examples allowed as total-price display.',
        'On the other hand, writing only the pre-tax price plus "+tax", as in "¥10,000 + tax", is described as an incorrect, not-allowed way. Because the tax rate differs between eating in and taking out, some menus show the tax-included prices for both.' ] },
      { h: 'Organizers: ask before writing the invitation', p: [
        'Before telling participants "¥5,000 per person", confirm with the restaurant whether that amount includes tax and service charge. Whether seat and service charges are included in the total price could not be confirmed in the range we checked, so asking the restaurant directly is the surest way.' ] },
    ],
    tips: [
      { h: '"+tax"-only display is a not-allowed way of writing', p: 'Government material calls showing the pre-tax price followed by "+ consumption tax" or "+ tax" an incorrect method. If you see a menu or sign that says only "¥5,000 + tax", it is reasonable to ask the shop for the total.' },
      { h: 'The exception ended in March 2021', p: 'From October 2013 to March 2021, showing only the pre-tax price was allowed. Many people still think "pre-tax prices are normal" from that time, so be careful with old information.' },
    ],
    faq: [
      { q: 'The course price was written as "¥5,000 + tax".', a: 'Writing only the pre-tax price plus "+tax" is described as not allowed as total-price display. When booking, ask the restaurant for the total including tax.' },
      { q: 'Is the service charge included in the total?', a: 'We could not confirm this in this article. Check the NTA or Consumer Affairs Agency guidelines, or ask the restaurant directly.' },
    ],
    sources: ['Government Public Relations Online: Total-price display required from April 2021 (Japanese)', 'Ministry of Finance: Guidelines on the total-price display obligation (Japanese)', 'Small and Medium Enterprise Agency: Consumption tax rate and pass-through guide (Japanese)'],
  },
  {
    slug: 'jun-arukoru',
    title: 'Count Drinks in “Pure Alcohol”｜500 ml of Beer Is About 20 g — and a Can of Chuhai?',
    description: 'One drink is not always one drink. Japan’s Ministry of Health, Labour and Welfare counts alcohol in grams of pure alcohol. See the formula and worked examples for beer, chuhai and sake.',
    lead: 'The government does not count drinks by the glass. It counts grams of pure alcohol. Here is the little-known math.',
    sections: [
      { h: 'What is “pure alcohol”?', p: [
        'The Ministry of Health, Labour and Welfare’s guideline on drinking with health in mind says it is important to look at the amount of pure alcohol in a drink and decide your own limit.',
        'The formula is: volume (ml) × alcohol by volume (%) ÷ 100 × 0.8. The 0.8 is the density of alcohol.' ] },
      { h: 'Let’s calculate', p: [
        '500 ml of 5% beer is 500 × 5 ÷ 100 × 0.8 = 20 g. The guideline gives the same figure as its example.',
        'With the same formula, a 350 ml can of 7% chuhai is about 19.6 g, a 500 ml can at 7% is 28 g, and one go (180 ml) of 15% sake is about 21.6 g. These are values worked out from the formula; ABV varies by product, so check the label.' ] },
      { h: 'The Ministry’s guide', p: [
        'The guideline says that average daily intake of 40 g or more of pure alcohol for men, or 20 g or more for women, raises the risk of lifestyle-related diseases.',
        'This is not a “safe up to here” line, and it does not show anyone’s personal tolerance. The effects differ by age, sex and constitution.' ] },
      { h: 'What organizers should keep in mind', p: [
        'Japan’s national basic plan asks that people who do not usually drink are not urged to drink.',
        'Alcohol harassment can happen even when the person did not mean it, and forced drinking has led to acute alcohol poisoning and even death. Asking about soft drinks first helps non-drinkers feel at ease, and that is part of an organizer’s job.' ] },
    ],
    tips: [
      { h: '“One drink” can contain 1.4 times as much', p: 'At the same 500 ml, 5% beer is 20 g and 7% chuhai is 28 g. Since 28 ÷ 20 = 1.4, that is 1.4 times the alcohol. At an all-you-can-drink party, watching the ABV rather than the number of glasses makes it easier to avoid overdoing it.' },
      { h: 'The “0.8” is about weight', p: 'The 0.8 in the formula is the density of alcohol (its weight compared with the same volume of water). Grams measure the weight of alcohol, which is a different count from the milliliters you drink.' },
    ],
    faq: [
      { q: 'How do I calculate pure alcohol?', a: 'Volume (ml) × ABV (%) ÷ 100 × 0.8. For example, 500 ml of 5% beer is 20 g.' },
      { q: 'Are 40 g for men and 20 g for women safe amounts?', a: 'No. They are the daily averages at or above which the risk of lifestyle-related diseases is said to rise. They are neither a safe amount nor a personal tolerance.' },
      { q: 'What should I do when someone at the party does not drink?', a: 'Do not urge them to drink, and make sure soft drinks are available. Effects differ by constitution, so never force anyone.' },
    ],
    sources: ['Ministry of Health, Labour and Welfare: Guidelines on drinking with health in mind (Japanese)'],
  },
  {
    slug: 'cashless-hiritsu',
    title: 'Cashless Payments Are 42.8% in Japan｜Why Split-Bill Apps Spread, and a Surprising Breakdown',
    description: 'Japan’s Ministry of Economy, Trade and Industry announced a 42.8% cashless payment ratio for 2024. Most of it is credit cards; QR/code payments are under 10%. Here is how to read the numbers.',
    lead: 'People say more and more of us split bills on our phones. Seen across all payments in Japan, the picture is a little surprising.',
    sections: [
      { h: '42.8% in 2024, reaching the government’s 40% goal', p: [
        'On March 31, 2025, the Ministry of Economy, Trade and Industry announced that the 2024 cashless payment ratio was 42.8%. That reached the government’s goal of 40%.' ] },
      { h: 'Most of it is credit cards', p: [
        'The 2024 breakdown is: credit cards 82.9% (¥116.9 trillion), debit cards 3.1%, e-money 4.4%, and QR/code payments 9.6% (¥13.5 trillion). Together they make 100%.',
        'Phone-based QR/code payments are under 10% by value. The numbers show that large purchases are mostly made by credit card.' ] },
      { h: 'E-money is on a downward trend', p: [
        'E-money has reportedly been falling as a share since the survey began in 2017.' ] },
      { h: 'The way it is counted was revised', p: [
        'In December 2025 the Ministry revised the calculation to match how payments are actually used in Japan. Under the proposed new indicator, the 2024 ratio would be 51.7%.',
        'If you quote a figure, say which indicator it is, or the numbers will look inconsistent.' ] },
    ],
    tips: [
      { h: '“40%” is about money, not people', p: '42.8% is a share of the amount paid (the breakdown is shown in trillions of yen). It is a different number from “the share of people who use it”, so not everyone at a party can necessarily pay that way. When collecting money, it is safer to let people pay in cash too.' },
      { h: 'The same year can be 42.8% or 51.7%', p: 'Under the proposed new indicator 2024 is 51.7%, 8.9 points above the current 42.8%. This is because the denominator was changed (about ¥57 trillion smaller for 2024). It does not mean payment habits suddenly changed.' },
    ],
    faq: [
      { q: 'What is the cashless payment ratio?', a: 'It is the share of payments, by amount, made by something other than cash: credit cards, debit cards, e-money and QR/code payments.' },
      { q: 'Are QR/code payments still small?', a: 'In 2024 they were 9.6% by value, compared with 82.9% for credit cards.' },
      { q: 'Is it okay to collect party fees cashlessly?', a: 'Some people cannot use it, so it is safer to accept cash too. Tell participants in advance how they can pay.' },
    ],
    sources: ['Impress Watch: Cashless payment ratio for 2024 (report on the ministry’s announcement, Japanese)', 'Impress Watch: New indicator for the cashless payment ratio (report on the December 2025 revision, Japanese)'],
  },
  {
    slug: 'kouka-20mai',
    title: 'Only 20 Coins at a Time?｜Japan’s Legal Limit on Coins and Tips for Collecting Money',
    description: 'By law, Japanese coins are legal tender only up to 20 times their face value: ¥2,000 in ¥100 coins. Here is what that means when collected money turns into piles of change.',
    lead: 'Have you ended up with a pile of ¥1 and ¥10 coins after collecting party money? There is actually a law about how coins can be used.',
    sections: [
      { h: 'The rule: up to 20 times face value', p: [
        'Article 7 of Japan’s Act on Currency Units and Issuance of Coins says that coins are legal tender only up to 20 times their face value.',
        'Legal tender is money that the person being paid cannot refuse. So for any amount beyond 20 times, the person receiving it may refuse. Of course, a shop or person is free to accept it.' ] },
      { h: 'There are six kinds of coins', p: [
        'The same law sets six kinds of coins: ¥500, ¥100, ¥50, ¥10, ¥5 and ¥1.',
        'With the 20-times rule, ¥100 coins are good for up to ¥2,000, ¥500 coins for up to ¥10,000, and ¥1 coins for only ¥20. For coins of one kind, that is exactly 20 coins.' ] },
      { h: 'Why collecting money creates change', p: [
        'If the per-person amount has ¥1 or ¥10 units, people pay in coins and the organizer ends up with a pile of them.',
        'For example, ¥3,375 each needs several coins per person. Rounding up to ¥3,400 needs only four ¥100 coins.' ] },
      { h: 'What the organizer can do', p: [
        'Two things work well: round amounts to ¥100, and collect by transfer in advance. If rounding leaves a surplus, decide in advance how to use it.',
        'If you plan to pay the restaurant with the coins you collected and there will be a lot of them, it is kind to let the restaurant know first.' ] },
    ],
    tips: [
      { h: '“Twenty ¥1 coins” means just ¥20', p: 'Applied to ¥1 coins, the 20-times rule means up to ¥20. Paying ¥1,000 in ¥1 coins would take 1,000 coins, and the payee could refuse.' },
      { h: 'Banknotes have no limit', p: 'Under Article 46 of the Bank of Japan Act, Bank of Japan notes are legal tender without limit. Only coins have a limit. Collecting in notes and ¥100 coins makes life easier for everyone.' },
    ],
    faq: [
      { q: 'How many coins can I use?', a: 'By law, coins are legal tender up to 20 times their face value: ¥2,000 for ¥100 coins. Beyond that, the payee may refuse.' },
      { q: 'Are shops forbidden to accept more than 20 coins?', a: 'No. The rule only allows them to refuse; accepting is up to them.' },
      { q: 'How can I reduce coins when collecting money?', a: 'Round each share up to ¥100, or collect by transfer in advance.' },
    ],
    sources: ['House of Representatives: Act on Currency Units and Issuance of Coins (text as enacted, Japanese)', 'hourei.net: Act on Currency Units and Issuance of Coins (Japanese)', 'House of Representatives: Bank of Japan Act (text of the 1997 revision, Japanese)'],
  },
  {
    slug: 'hasuu-shori',
    title: 'What Happens to Fractions of a Yen in Consumption Tax?｜Shops Decide Whether to Round Up or Down',
    description: 'How to round fractions of a yen when setting a tax-included price is up to each business. We also show how calculating per item or on the total can change the sum.',
    lead: 'A ¥98 item plus 10% tax is ¥107.8. Where does the ¥0.8 go?',
    sections: [
      { h: 'Shops may decide how to round', p: [
        'According to the Ministry of Finance’s explanation of total-price display, when the consumption tax added to a pre-tax price creates a fraction under ¥1, each business decides whether to round down, round up or round half up when setting the tax-included price.',
        'So the same product can differ by ¥1 between shops.' ] },
      { h: 'Let’s calculate', p: [
        'A ¥98 item is 98 × 1.1 = ¥107.8. Rounded down it is ¥107; rounded up, ¥108; rounded half up, ¥108.',
        'The result also changes depending on whether tax is added per item or to the total. Buying three ¥98 items: per item it is ¥107 × 3 = ¥321; on the total it is ¥294 × 1.1 = ¥323.4, or ¥323 rounded down.' ] },
      { h: 'Invoices have a rule', p: [
        'The National Tax Agency says that on a qualified invoice, fractions under ¥1 in the consumption tax amount are rounded only once per invoice for each tax rate. Rounding per item is not allowed.',
        'When a business calculates the tax it reports to the tax office, rounding fractions under ¥1 down is the basic method.' ] },
      { h: 'For splitting the bill', p: [
        'The total on the receipt is the amount to split. Once you have it, divide by the head count and round up to ¥100 or similar.',
        'If it is a company expense, keep the receipt or invoice as it is so the amount can be checked later.' ] },
    ],
    tips: [
      { h: 'The same shopping can differ by ¥2 at different registers', p: 'As above, a shop that adds tax per item (¥321) and one that adds it to the total (¥323) differ by ¥2 for the same three items. Both are within the shop’s discretion.' },
      { h: 'Rounding down means the shop gets slightly less', p: 'If a shop rounds the fraction down, it receives slightly less than the calculated amount; rounding up is the opposite. Any of these methods is said to be fine under the total-price display rules.' },
    ],
    faq: [
      { q: 'Must fractions of a yen in consumption tax be rounded down?', a: 'When setting a tax-included price, a business may choose to round down, round up or round half up.' },
      { q: 'Is there a rule for rounding on invoices?', a: 'Yes. The National Tax Agency says rounding is done once per invoice for each tax rate. Rounding per item is not allowed.' },
    ],
    sources: ['OBC 360°: Rounding under total-price display (introduces the Ministry of Finance Q&A, Japanese)', 'National Tax Agency Tax Answer No. 6371: Calculating the tax base and tax amount (Japanese)', 'National Tax Agency: Q&A on the invoice system, Q57 (rounding, Japanese)'],
  },
  {
    slug: 'kousei-haibun',
    title: 'How to Share Out Things That Don’t Divide Evenly｜Using the D’Hondt Election Method for Prizes',
    description: 'Splitting prizes or money in proportion to group size often doesn’t divide evenly. We tried the D’Hondt and largest-remainder methods used for allocating seats in elections.',
    lead: 'You want to give 10 bingo prizes to three departments of different sizes. The way election seats are allocated can help.',
    sections: [
      { h: 'Elections have the “doesn’t divide” problem too', p: [
        'In proportional representation, seats are given according to votes, but the numbers almost never divide exactly. So a fixed calculation method is used.',
        'Japan’s House of Representatives and House of Councillors use the D’Hondt method for proportional seats.' ] },
      { h: 'How D’Hondt works', p: [
        'Divide each group’s number by 1, 2, 3 and so on, then hand out seats to the largest results (quotients) until all are given.',
        'In an election example, giving 6 seats to four parties with 10,000, 4,500, 3,000 and 1,000 votes results in 4, 1, 1 and 0 seats.' ] },
      { h: 'Sharing 10 prizes', p: [
        'Say department A has 12 people, B has 7 and C has 3 (22 in total), and there are 10 prizes. With D’Hondt, A gets 6, B gets 3 and C gets 1.',
        'With the largest-remainder method, divide by the number of people per prize (22 ÷ 10 = 2.2), give out the whole numbers, then hand the rest to the largest remainders. In this example it also gives A 6, B 3 and C 1.' ] },
      { h: 'The method can change the result', p: [
        'The largest-remainder method is known for a strange effect: increasing the total can make one group’s share go down (the “Alabama paradox”).',
        'Decide and announce the method before handing things out, and there will be no arguments later.' ] },
    ],
    tips: [
      { h: 'D’Hondt is named after a Belgian scholar', p: 'The method is named after the Belgian jurist Victor D’Hondt. It is said to have been proposed in 1899 and used in the Belgian lower-house election the following year.' },
      { h: 'You can use it for leftover money too', p: 'When a few organizers share the surplus from rounding up to ¥100, the same idea works. Treat each person’s share of the burden like “votes” and you have a well-founded way to divide.' },
    ],
    faq: [
      { q: 'What is the D’Hondt method?', a: 'Divide each group’s number by 1, 2, 3… and give out to the largest results. It is used in Japan’s proportional representation elections.' },
      { q: 'How is it different from the largest-remainder method?', a: 'Largest remainder divides by a standard quota, gives the whole numbers, then gives the rest to the largest remainders. The results may or may not match.' },
    ],
    sources: ['Shimane Prefecture Election Commission: Seat allocation by the D’Hondt method (Japanese)', 'Seijiyama: The D’Hondt method for proportional seats (Japanese)', 'All About: How proportional seats are allocated (Japanese)'],
  },
  {
    slug: 'drive-warikan',
    title: 'Splitting Fuel and Tolls on a Car Trip｜The Formula and ETC Holiday Discount Pitfalls',
    description: 'Fuel cost is distance ÷ fuel economy × price per liter. The ETC holiday discount on Japanese expressways (30% in rural areas) now has more excluded days. With worked examples.',
    lead: 'For BBQs, camping or trips by car, splitting fuel and tolls is surprisingly tricky. Here is how to calculate it.',
    sections: [
      { h: 'The fuel formula', p: [
        'Fuel cost = distance (km) ÷ fuel economy (km/L) × price (¥/L).',
        'For a 300 km round trip at 15 km/L and ¥170 per liter: 300 ÷ 15 = 20 L, and 20 L × ¥170 = ¥3,400 (the price is an example).' ] },
      { h: 'The ETC holiday discount', p: [
        'According to NEXCO, the ETC holiday discount covers standard and light vehicles and gives 30% off on rural expressways. Areas around Tokyo and Osaka are excluded.',
        'A ¥5,000 toll would become ¥3,500 with 30% off (the amount is an example).' ] },
      { h: 'More days without the discount', p: [
        'Since fiscal 2022 the holiday discount has not applied nationwide during Golden Week, Obon and the New Year holidays. Central NEXCO announced that Silver Week (three-day weekends in September and similar) was excluded from fiscal 2024, and all three-day weekends from fiscal 2025.',
        'Once your dates are set, check NEXCO’s announcements to see whether the discount applies.' ] },
      { h: 'Splitting four ways', p: [
        'Fuel ¥3,400 plus tolls ¥3,500 is ¥6,900. Divided by four that is ¥1,725, so round up to ¥1,800 each. That collects ¥7,200, ¥300 more than needed.',
        'To lighten the driver’s load, the driver can pay nothing and the other three split it: ¥6,900 ÷ 3 = ¥2,300.' ] },
    ],
    tips: [
      { h: 'Night discounts are not affected', p: 'Central NEXCO says that on days excluded from the holiday discount, other discounts such as the late-night discount are unchanged.' },
      { h: 'Real fuel economy is often worse than the catalog', p: 'Use the car’s display or your recent refuelling records for fuel economy. If unsure, calculate with a slightly worse figure and agree to refund any surplus.' },
    ],
    faq: [
      { q: 'How do I calculate the fuel cost?', a: 'Distance ÷ fuel economy × price per liter. Don’t forget to use the round-trip distance.' },
      { q: 'Can I always use the ETC holiday discount?', a: 'No. Golden Week, Obon and New Year are excluded, as are Silver Week from fiscal 2024 and three-day weekends from fiscal 2025.' },
      { q: 'Should the driver pay the same amount?', a: 'There is no rule. You can make the driver’s share smaller or free. Decide before you leave.' },
    ],
    sources: ['Drive Plaza (East NEXCO): ETC holiday discount (Japanese)', 'Central NEXCO news release: days excluded from the holiday discount (Japanese)', 'Central NEXCO news release: days excluded in fiscal 2025 (Japanese)'],
  },
  {
    slug: 'tatekae-jikou',
    title: 'How Long Can You Claim Money You Paid for Others?｜5-Year Limitation and Small Claims up to ¥600,000',
    description: 'The right to be repaid money you covered as organizer has a time limit. Since Japan’s Civil Code reform in April 2020 it is generally 5 years. For up to ¥600,000 there is also small-claims procedure.',
    lead: 'You paid the party bill for someone and they haven’t paid you back. Here is what to know about how long you can claim it.',
    sections: [
      { h: 'Since April 2020: generally 5 years', p: [
        'According to the Ministry of Justice, under the revised Civil Code in force from 1 April 2020, the right to claim money (a claim) expires 5 years after you knew you could exercise it, or 10 years after you could exercise it.',
        'Before the reform, general claims expired after 10 years. Claims that arose before 1 April 2020 follow the old rules.' ] },
      { h: 'The terms changed too', p: [
        'The reform renamed “interruption” of the limitation period to “renewal”, and “suspension” to “postponement of completion”.',
        'Counting limitation periods has detailed rules, so consult an expert if a real dispute seems likely.' ] },
      { h: 'Small claims for up to ¥600,000', p: [
        'According to the Ministry of Justice and the courts, claims for payment of ¥600,000 or less can use the “small claims” procedure at a summary court. As a rule the hearing finishes in one session and judgment is given the same day.',
        'Because it finishes in one session, evidence is limited to what can be examined on the spot. The other side may ask to move to an ordinary lawsuit until they state their case at the first hearing.' ] },
      { h: 'Prevention for organizers', p: [
        'The best prevention is to cover less. Collect in advance or ask for transfers on the spot.',
        'If you do pay for others, send a message with the amount, the date and whose share it is, so there is a record that speeds things up later.' ] },
    ],
    tips: [
      { h: 'Small-claims judgments can allow installments', p: 'The Ministry of Justice explains that even when a small claim is accepted, the judgment may allow installment payments or a grace period. Objections to the judgment are limited to filing an objection.' },
      { h: 'Of “5 years from knowing” and “10 years”, whichever comes first applies', p: 'The claim expires when the earlier of the two periods passes. When you cover for someone you usually know the agreed repayment date, so “5 years” is likely to be the practical guide.' },
    ],
    faq: [
      { q: 'How long can I claim money I paid for others?', a: 'For claims arising on or after 1 April 2020, generally 5 years from when you knew you could claim, or 10 years from when you could claim.' },
      { q: 'Up to what amount can small claims be used?', a: 'For claims of ¥600,000 or less. It is a summary-court procedure that, as a rule, finishes in one hearing.' },
    ],
    sources: ['Ministry of Justice: Explanatory material on the Civil Code (law of obligations) reform (Japanese)', 'Ministry of Justice: About small-claims procedure (Japanese)', 'Courts in Japan: Small claims (Japanese)'],
  },
  {
    slug: 'seinen-20sai',
    title: 'Adults at 18, Alcohol at 20｜What Organizers Should Know for New-Employee Welcome Parties in Japan',
    description: 'Since April 2022 the age of majority in Japan is 18, but alcohol and tobacco remain 20. New hires straight from high school are still 18 or 19 at the year-end party. Here is how to prepare.',
    lead: '“They’re adults now, so they can drink” is wrong. Even with adulthood at 18, the drinking age has not changed.',
    sections: [
      { h: 'Adulthood became 18 in April 2022', p: [
        'Under the Civil Code reform, the age of majority was lowered from 20 to 18 on 1 April 2022. Article 4 of the Civil Code says a person becomes an adult at 18.',
        'At 18 people can now sign contracts such as a smartphone plan or a loan without parental consent.' ] },
      { h: 'Alcohol, tobacco and public betting stay at 20', p: [
        'The Ministry of Justice explains that the age limits for drinking, smoking and public betting (horse racing, keirin and so on) are set by separate rules and remain at 20.',
        'So 18- and 19-year-olds are adults but cannot drink alcohol.' ] },
      { h: 'New hires may be 18 or 19', p: [
        'Most people who finished high school in March 2026 and joined a company in April were born between 2 April 2007 and 1 April 2008. Even at a year-end party in December 2026 they are 18 or 19, and they turn 20 in April 2027 or later.',
        'Don’t assume “adult” means “can drink”; keep age in mind.' ] },
      { h: 'Organizer’s preparation', p: [
        'Add “under-20s: soft drinks please” to the invitation, and when choosing an all-you-can-drink plan, ask whether the restaurant has a soft-drink plan.',
        'You can also charge non-drinkers a little less (see our article on non-drinkers).' ] },
    ],
    tips: [
      { h: 'What became possible at 18, and what didn’t', p: 'Contracts without parental consent (phones, loans and so on) became possible at 18. Drinking, smoking and public betting remain at 20. Since 2022, “adult” and “old enough to drink” are different things.' },
      { h: 'Classmates turn 20 on different days', p: 'Even in the same school year, birthdays mean people turn 20 up to about a year apart. At a welcome party or a year-end party, “same intake” does not mean “same age”.' },
    ],
    faq: [
      { q: 'Can an 18-year-old new hire drink alcohol?', a: 'No. The age of majority is 18, but the drinking age remains 20.' },
      { q: 'When did the age of majority change?', a: 'On 1 April 2022. The Civil Code reform lowered it from 20 to 18.' },
      { q: 'What should the organizer do for a welcome party?', a: 'Note in the invitation that under-20s should have soft drinks, and check that the restaurant has a soft-drink plan.' },
    ],
    sources: ['Ministry of Justice: Lowering the age of majority (public relations magazine, Japanese)', 'Hiroshima Prefecture: Lowering the age of majority (Japanese)'],
  },
  {
    slug: 'kaihi-takasugi',
    title: 'How to Check Whether Your Party Fee Is Too High｜Multiples of the Base Price, Survey Figures, and What to Write in the Invitation',
    description: 'A way to check whether a party fee is too high by asking “how many times the base price is it?”, with worked examples. Also a company-party survey and what to put in your invitation.',
    lead: 'When an organizer adds a profit or a discount, everyone else’s amount creeps up a little. Here is how to check, with numbers, whether it has gone too far.',
    sections: [
      { h: 'Judge “too high” by the ratio to the base price', p: [
        'Here, the total cost divided by the total number of people is called the “base price”. Looking at how many times the base price each guest pays shows the size of the markup at a glance.',
        'Kanji Warikan shows a notice when this multiple reaches 1.2 or more. This is a guideline we set ourselves, not a legal or survey standard.' ] },
      { h: 'Example: ¥30,000, 10 people, changing the profit', p: [
        'For ¥30,000 and 10 people (1 organizer), the base price is ¥30,000 ÷ 10 = ¥3,000. If the organizer is free and the profit is ¥0, ¥3,000 or ¥6,000, each guest pays ¥3,400, ¥3,700 or ¥4,000 (rounded up to ¥100).',
        'The multiples are 3,400 ÷ 3,000 ≈ 1.13, 3,700 ÷ 3,000 ≈ 1.23 and 4,000 ÷ 3,000 ≈ 1.33. Even with zero profit, making the organizer free raises everyone else’s amount to about 1.13 times.' ] },
      { h: 'Survey figures help too', p: [
        'In a 2018 survey by pring, the average “desirable” fee for a company party was reported as ¥2,636 for regular employees and ¥16,186 for department heads and above. The survey also pointed out a large gap from what people actually paid.',
        'It was also reported that over 30% of people were dissatisfied with the payment at company parties. However, the survey is about eight years old and varies by type of party. It is not today’s going rate, so treat it as one reference.' ] },
      { h: 'Write the breakdown in the invitation', p: [
        'Hearing only the amount makes it feel expensive. Adding one line about the organizer’s discount or what the surplus will be used for makes people more likely to accept it.',
        'The “message for participants” in Kanji Warikan (Japanese version) automatically writes in the organizer discount, the rounding unit and how much more than the cost is collected.' ] },
    ],
    tips: [
      { h: 'The same profit weighs more with fewer people', p: 'Splitting a ¥3,000 profit among 9 guests is about ¥333 each, but among 4 it is ¥750. In small parties the same profit gives a larger multiple, so check the multiple first.' },
      { h: 'The multiple is a “watch out” guide, not a ban', p: 'Going over 1.2 times does not mean you cannot do it. If you explained the reason beforehand and everyone agrees, it is fine. What matters is explaining before you collect.' },
    ],
    faq: [
      { q: 'Up to what multiple is acceptable?', a: 'There is no fixed standard. Kanji Warikan shows a notice at 1.2 or more, but that is a guideline. Explaining the reason beforehand is what matters.' },
      { q: 'What is the base price?', a: 'The total cost divided by the total number of people. Kanji Warikan rounds it up to a unit such as ¥100 and uses it to work out the multiple.' },
      { q: 'How much profit is normal?', a: 'There is no set figure. Calculate with ¥0 profit first, then check how many times the base price the markup makes.' },
    ],
    sources: ['Survey report on company drinking parties (pring, 2018, via @Press, Japanese)'],
  },
];
