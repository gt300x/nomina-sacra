// The playable cases. Every clue comes from the reviewed lead of the same id in data/leads.json.
export type Side = "yes" | "no" | "neither";
export type Clue = { text: string; side: Side; why: string };
export type Case = {
  id: string; lead: string; question: string; short: string; object: string; yes: string; no: string;
  text?: string; compare?: { label: string; text: string };
  table?: { heads: [string, string]; rows: [string, string, string][] };
  clues: Clue[]; answer: "yes" | "no" | null; ending: string;
};

export const cases: Case[] = [
  {
    id: "fever", lead: "61652", question: "Is this fever charm quoting a gospel?", short: "A charm for Ioannia", yes: "Quote", no: "Coincidence",
    object: "Healing charm, Oxyrhynchus, 401–500 CE",
    text: "Deliver your slave Ioannia, whom Anastasia also called Euphemia bore, from every evil. In the beginning was the Word, and the Word was with God, and the Word was God. All things came into being through him …",
    compare: { label: "John 1:1–3", text: "In the beginning was the Word, and the Word was with God, and the Word was God. … All things came into being through him …" },
    clues: [
      { text: "The gospel of John opens with the same words.", side: "yes", why: "A long run of the same words in the same order is strong evidence of copying." },
      { text: "The charm was found folded tightly and tied with string.", side: "neither", why: "That tells you how it was worn. It says nothing about where the words came from." },
      { text: "It leaves out one of John’s sentences, “He was in the beginning with God”.", side: "no", why: "It’s a real difference, though a small one. The writer may have skipped a line by accident." },
    ],
    answer: "yes", ending: "The charm copies the start of John to protect a woman from fever. Its first editor spotted that in 1911.",
  },
  {
    id: "will", lead: "39851", question: "Did a bishop quote Paul in his will?", short: "A bishop’s will", yes: "Quote", no: "Coincidence",
    object: "Will of Abraham, Thebes, about 610 CE",
    text: "… this will … being valid and firm, produced everywhere and read out before every office and authority and power, lawful and strong …",
    compare: { label: "Ephesians 1:21", text: "… far above every office and authority and power and lordship …" },
    clues: [
      { text: "“Every office and authority and power” comes in the same order in Paul’s letter.", side: "yes", why: "Same words, same order. That’s why our program flagged it." },
      { text: "The line is about where the will can be read out.", side: "no", why: "The words are doing a legal job here. Nothing in the line is about heaven or Christ." },
      { text: "At least a dozen other contracts say “before every office and authority”.", side: "no", why: "If notaries wrote it all the time, the bishop didn’t need Paul to find it." },
      { text: "None of those contracts adds “and power”.", side: "yes", why: "It’s the one part that legal habit doesn’t explain." },
    ],
    answer: "no", ending: "It’s stock legal wording. A faint echo of Paul in “and power” can’t be ruled out, but a notary piling up synonyms explains it just as well.",
  },
  {
    id: "curse", lead: "372070", question: "Is this racing curse quoting Matthew?", short: "A curse on the Blue team", yes: "Quote", no: "Coincidence",
    object: "Curse, Oxyrhynchus, 301–500 CE",
    text: "… that you may throw down, cause to fall and bind the […] Parthaon, Didyme, Strabos, Nymphike … I adjure you by the god of gods …",
    compare: { label: "Matthew 26:63", text: "“I adjure you by the living God …”" },
    clues: [
      { text: "Both say “I adjure you by” God.", side: "yes", why: "The overlap is real, but it’s short." },
      { text: "Parthaon, Didyme and the others are horses.", side: "neither", why: "It’s the best detail in the text, but it doesn’t help with the quotation." },
      { text: "The gods it goes on to name are Egyptian, such as Osiris.", side: "no", why: "This writer’s “god of gods” isn’t the God of Matthew’s line." },
      { text: "“I adjure you by” was the normal way to start a command in a spell.", side: "no", why: "Matthew uses the formula too, because it was the formula." },
    ],
    answer: "no", ending: "Both writers used the same standard formula. The curse was probably made for a racing fan or a gambler who wanted the Blue team’s horses to fall.",
  },
  {
    id: "days", lead: "32660", question: "Is this monk quoting a letter by Paul?", short: "“The days are evil”", yes: "Quote", no: "Coincidence",
    object: "Letter from Dorotheus, Oxyrhynchus area, 326–375 CE",
    text: "“Making the most of the time”, proclaims the thrice-blessed apostle, “because the days are evil.”",
    compare: { label: "Ephesians 5:16", text: "“… making the most of the time, because the days are evil.”" },
    clues: [
      { text: "Our program scored this match slightly lower than the bishop’s will.", side: "neither", why: "The score only counts rare words. This is why we read every match ourselves." },
      { text: "He credits “the thrice-blessed apostle”.", side: "yes", why: "He is telling you it’s a quotation." },
      { text: "Paul’s sentence is split in two, with other words in the middle.", side: "no", why: "It makes the match look weaker, but the words in the middle turn out to be the credit." },
      { text: "Put back together, the two halves match Ephesians 5:16.", side: "yes", why: "The same thought in nearly the same words, down to the “because”." },
    ],
    answer: "yes", ending: "He quotes Ephesians and says so. The first editor identified the verse in 1924.",
  },
  {
    id: "iamgod", lead: "749353", question: "“I am God.” Is he quoting a psalm?", short: "A strange letter from Kellis", yes: "Quote", no: "Coincidence",
    object: "Letter from Theodoros, Kellis, 301–400 CE",
    text: "… having with difficulty remembered that I am God, crucified, begotten, unbegotten … and that in my own kingdom I suffer these things, I do not know what to say.",
    compare: { label: "Psalm 45:11 in Greek (46:10 in English Bibles)", text: "“Be still, and know that I am God …”" },
    clues: [
      { text: "Both have the words “that I am God”.", side: "yes", why: "It matches, but it’s only a few very common words." },
      { text: "In the psalm, God is speaking. In the letter, Theodoros is talking about himself.", side: "no", why: "The same words are making a very different claim." },
      { text: "The letter mentions scripture in other places.", side: "yes", why: "He knew the Bible, so a quotation is possible. It doesn’t show that this is one." },
      { text: "The psalm has nothing like “crucified, begotten, unbegotten”.", side: "no", why: "The next words go somewhere else entirely." },
    ],
    answer: "no", ending: "The words are too few and too common to pin on a psalm. The letter also demands the return of golden carriages, dishes and robes. Nobody knows what to make of Theodoros.",
  },
  {
    id: "onesiphorus", lead: "18004", question: "Did this writer know Second Timothy?", short: "The house of Onesiphorus", yes: "Quote", no: "Coincidence",
    object: "Letter, findspot unknown, 306–337 CE",
    text: "[May the Lord give mercy to the] house of [Onesi]phorus, because often [he refreshed me] …",
    compare: { label: "2 Timothy 1:16", text: "“May the Lord give mercy to the house of Onesiphorus, because he often refreshed me …”" },
    clues: [
      { text: "The words in square brackets are missing. An editor filled them in.", side: "no", why: "About two thirds of the matching letters are guesses, so the match looks stronger than it is." },
      { text: "“House of”, most of “Onesiphorus”, and “because often” do survive.", side: "yes", why: "An unusual name in the same phrase is hard to put down to chance." },
      { text: "The papyrus was bought at Giza in 1899.", side: "neither", why: "It’s useful for tracing the object, but it doesn’t help with the wording." },
    ],
    answer: "yes", ending: "The name gives it away. The first editor noted the echo of 2 Timothy in 1934.",
  },
  {
    id: "hermas", lead: "p093", question: "Is the borrower also the tenant?", short: "Hermas, twice", yes: "Same man", no: "Two men",
    object: "A loan and a farm lease, Fayum",
    table: { heads: ["The borrower", "The tenant"], rows: [["Name", "Hermas", "Hermas"], ["Father", "Heron", "Heron"], ["Grandfather", "Hermas", "Hermas"], ["Year", "146", "151"]] },
    clues: [
      { text: "Son, father and grandfather all match.", side: "yes", why: "Three matching names are much stronger than one." },
      { text: "Boys were often named after their grandfathers.", side: "no", why: "Names came round again, so a cousin could have the same three." },
      { text: "Both papers put him in the same quarter of the city.", side: "yes", why: "That narrows it down to one neighbourhood." },
      { text: "The papers are only five years apart.", side: "yes", why: "One adult could easily appear in both." },
    ],
    answer: "yes", ending: "He’s the same man. The editor of the lease had already worked it out.",
  },
  {
    id: "barys", lead: "33599", question: "Did Barys have Paul’s letter in mind?", short: "A favour for Horos", yes: "Echo", no: "Coincidence",
    object: "Letter from Barys, Oxyrhynchus, 301–400 CE",
    text: "Knowing your love and the piety that you have toward us, my lord father, for this very reason I wrote to you … This then I ask of you, not giving an order, about Horos …",
    compare: { label: "Philemon 5", text: "“… hearing of your love and of the faith that you have toward the Lord Jesus …”" },
    clues: [
      { text: "Eight Greek words match Philemon 5, in the same order.", side: "yes", why: "That’s a lot of shared wording for one short line." },
      { text: "He writes “piety” where Paul has “faith”, and “us” where Paul has “the Lord Jesus”.", side: "no", why: "The words that matter most to Paul are the ones that differ." },
      { text: "Barys says he is “not giving an order” as he pleads for Horos. Paul says he could give one, but would rather ask, as he pleads for Onesimus.", side: "yes", why: "The situation matches, as well as the words." },
      { text: "“Which you have toward” was polite Greek long before Paul.", side: "no", why: "That part of the match could come from ordinary good manners." },
      { text: "We found “not giving an order” in no other papyrus out of 58,420.", side: "yes", why: "It wasn’t a stock phrase in letters, as far as we can tell." },
    ],
    answer: null, ending: "Our AI reviewers called it a plausible echo that can’t be proved. We found nobody who has pointed it out, but there are two books we couldn’t open.",
  },
  {
    id: "mother", lead: "77998", question: "Was this son quoting Paul to his mother?", short: "A son’s letter home", yes: "Echo", no: "Coincidence",
    object: "Letter to a mother, Fayum, 301–400 CE",
    text: "So I had great joy, because […]. Glory to God that you have come in good health, my lady mother. All those with me greet you. Greet those who love us […]",
    compare: { label: "Philemon 7", text: "“For I had great joy and comfort in your love, because …”" },
    clues: [
      { text: "“I had great joy, because” is nearly word for word Philemon 7. We found it in no other papyrus.", side: "yes", why: "It’s rare in letters, and close to Paul." },
      { text: "It’s a short, plain thing to say.", side: "no", why: "Anyone with good news might write it." },
      { text: "The greetings come in the same order as in Titus 3:15.", side: "yes", why: "Two passages of Paul in one letter would be more than luck." },
      { text: "“Everyone with me greets you” is common in ordinary letters.", side: "no", why: "Greetings alone prove nothing." },
      { text: "The letter ends with a blessing Paul uses. Scholars already knew that.", side: "yes", why: "This writer did know Paul’s letters, or prayers based on them." },
    ],
    answer: null, ending: "Scholars know the ending comes from Paul. We found no mention of the joy line, but we couldn’t open the book this letter was published in.",
  },
  {
    id: "pakysis", lead: "p102", question: "One Pakysis, or two?", short: "Taxed and in debt", yes: "Same man", no: "Two men",
    object: "A tax roll and a loan, Karanis, 172 CE",
    table: { heads: ["The taxpayer", "The man on the loan"], rows: [["Name", "Pakysis", "Pakysis"], ["Father", "Onnophris", "Onnophris"], ["Grandfather", "Satabous", "Satabous"], ["Year", "172", "172"], ["Mother", "Soeris", "Not given"], ["Age", "Not given", "About 20"]] },
    clues: [
      { text: "Three generations, the village and the year all match.", side: "yes", why: "That’s as much agreement as most papers can give." },
      { text: "All three names were common in Karanis.", side: "no", why: "Common names make a lucky match more likely." },
      { text: "At about 20, he was old enough to pay the tax.", side: "yes", why: "It doesn’t prove anything, but it fits." },
      { text: "The loan doesn’t name his mother.", side: "no", why: "Her name could have helped to settle it. Without it, there’s a gap." },
      { text: "The tax rolls only ever show one man with these names.", side: "yes", why: "We saw no second Pakysis with this father and grandfather." },
    ],
    answer: null, ending: "Our AI reviewers lean towards one man, but they couldn’t read the published notes on the tax roll.",
  },
  {
    id: "priest", lead: "p110", question: "Is this one young priest, or two?", short: "Harpagathes", yes: "Same man", no: "Two men",
    object: "A birth notice and a legal paper, Soknopaiou Nesos",
    table: { heads: ["The new father", "The relative"], rows: [["Name", "Harpagathes", "Harpagathes"], ["Father", "Herieus", "Herieus"], ["Grandfather", "Harpagathes", "Harpagathes"], ["Year", "149", "159"], ["Age", "Not given", "About 30"], ["Mother", "Taphiomis", "Not given"]] },
    clues: [
      { text: "Three generations and the village match.", side: "yes", why: "It’s a good start, as with Pakysis." },
      { text: "A man of 30 in 159 was about 20 in 149, so he’d have become a father at about 18.", side: "no", why: "It’s possible, but early." },
      { text: "Families in this village used the same names again and again.", side: "no", why: "A cousin with the same three names is a real possibility." },
      { text: "The people around him in both papers share the same family names.", side: "yes", why: "He seems to move in the same circle." },
    ],
    answer: null, ending: "Our AI reviewers couldn’t settle it. The ages fit, but only just.",
  },
];
export const caseById = new Map(cases.map((c) => [c.id, c]));
export const caseByLead = new Map(cases.map((c) => [c.lead, c]));

// Books a case is waiting on. "look" says exactly what to check.
export const books = [
  { id: "blumell-wayment", case: "barys", title: "Christian Oxyrhynchus", by: "Lincoln Blumell and Thomas Wayment, 2015", look: "Turn to no. 151, page 567. Do the notes mention Philemon (or “Phlm”, “Phm”)?" },
  { id: "benaki", case: "mother", title: "Greek Papyri in the Benaki Museum", by: "Eleni Papapolychroniou, 2000", look: "Turn to papyrus no. 5. Do the notes mention Philemon, or only the blessing at the end?" },
  { id: "lettered", case: "barys", title: "Lettered Christians", by: "Lincoln Blumell, 2012", look: "Look up P.Oxy. 56 3858 in the index. Does any page link it to Philemon?" },
  { id: "womens-letters", case: "mother", title: "Women’s Letters from Ancient Egypt", by: "Roger Bagnall and Raffaella Cribiore, 2006", look: "Turn to page 326. Does it say anything about Paul or Philemon?" },
] as const;

const ANSWERS = { case: ["yes", "no", "unsure"], book: ["mentions", "absent", "unsure"] };
/** Is this a task we asked about, with an answer we offered? */
export function validAnswer(task: string, answer: string) {
  const [kind, id] = task.split(":");
  if (kind === "case") return caseById.has(id) && ANSWERS.case.includes(answer);
  if (kind === "book") return books.some((b) => b.id === id) && ANSWERS.book.includes(answer);
  return false;
}
