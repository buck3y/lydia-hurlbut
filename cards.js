/* ============================================================
   The decks Lydia reads from, credited to the people who made them.
   The free pull has its own list, LYDIA_PULL, at the end of this file.

   Lydia: "meaning" and "life" are drafts in your voice. Please make
   them yours. To list cards for another deck, add them to its
   "cards" using the titles printed on the real cards.
   ============================================================ */

window.LYDIA_CARDS = [
  {
    id: "rebels",
    by: "© 2014 Alana Fairchild & Autumn Skye Morrison, Blue Angel Publishing. 44 cards.",
    name: "Sacred Rebels Oracle",
    author: "Alana Fairchild & Autumn Skye Morrison",
    publisher: "Blue Angel Publishing",
    year: 2014,
    count: 44,
    buy: "https://blueangelonline.com/shop/card-decks/oracle-cards/sacred-rebels-oracle/",
    art: "images/rebels-cover.webp",
    blurb: "For when you’re tired of being who everyone expects you to be.",
    credit:
      "The Sacred Rebels Oracle © 2014 Alana Fairchild & Autumn Skye Morrison, Blue Angel Publishing",
    cards: []
  },
  {
    id: "angels",
    name: "The Angel Guide Oracle",
    author: "Kyle Gray",
    artist: "Jennifer Hawkyard",
    publisher: "Hay House",
    year: 2020,
    count: 44,
    art: "images/ag-cover.webp",
    buy: "https://www.hayhouse.com/the-angel-guide-oracle-card-deck",
    blurb: "Gentle, and more direct than you’d expect. The free pull on this site borrows its card names, with our own drawings.",
    credit:
      "The Angel Guide Oracle © Kyle Gray, artwork by Jennifer Hawkyard, Hay House, 2020.",
    cards: [
      {
        title: "Angelic Protection",
        art: "images/ag-angelic-protection.webp",
        light: ["#e8994a", "#8a4a6a", "#2f3f8a", "#140f38"],
        meaning: "Something has been looking after you, probably in ways you only noticed later. A plan that fell through. Someone who didn’t turn up.",
        life: "Think of one thing this week that went better than it should have.",
      },
      {
        title: "Compassion",
        art: "images/ag-compassion.webp",
        light: ["#6fc7a0", "#2f7f7a", "#1f4a6b", "#10163a"],
        meaning: "You’ve been kind to everybody else lately. This card is asking where you come in.",
        life: "Talk to yourself today the way you’d talk to a friend in a waiting room.",
      },
      {
        title: "Holy Love",
        art: "images/ag-holy-love.webp",
        light: ["#f0b08a", "#b5527f", "#5a3590", "#1c1040"],
        meaning: "You’re loved right now, as you are, on a bad day, with the dishes still in the sink. You don’t have to earn it.",
        life: "Let someone do something for you this week, even if they do it badly.",
      },
      {
        title: "Opportunity and Change",
        art: "images/ag-opportunity-and-change.webp",
        light: ["#d98a9a", "#8a3a78", "#3a2a6a", "#10203a"],
        meaning: "Something is shifting, and you felt it before you could name it. Of course you’re nervous. Go and look anyway.",
        life: "Say yes to one small thing that scares you a little.",
      },
      {
        title: "Signs and Reminders",
        art: "images/ag-signs-and-reminders.webp",
        light: ["#f2a27a", "#b0508a", "#56349a", "#1d1248"],
        meaning: "The same song, the same number, the same name coming up. If it keeps finding you, pay attention.",
        life: "Keep a list on your phone of whatever repeats this week. Read it back on Sunday.",
      },
      {
        title: "Surrender",
        art: "images/ag-surrender.webp",
        light: ["#e59a7a", "#7a4a9a", "#2c3f9a", "#130f3c"],
        meaning: "You’ve been holding this very tightly, and you’re tired. Some of it was never yours to carry.",
        life: "Pick one thing and put it down, just for tonight.",
      },
      {
        title: "Take a Step Back",
        art: "images/ag-take-a-step-back.webp",
        light: ["#c8a4ec", "#7a55c0", "#3f2c90", "#170f40"],
        meaning: "You’re standing too close to this to see it properly. Give it some room before you decide.",
        life: "Sleep on it once before you answer.",
      },
      {
        title: "Vulnerability and Freedom",
        art: "images/ag-vulnerability-and-freedom.webp",
        light: ["#8fd08a", "#2f8570", "#2c2f7a", "#120f38"],
        meaning: "You’ve been careful for a long time, and you had good reasons. It might be safe to open up a little now.",
        life: "Tell one person you trust the thing you keep leaving out.",
      }
    ]
  },
  {
    id: "priestess",
    by: "Channeled by Earth Moon Magick. 52 cards.",
    name: "The Priestess Oracle",
    author: "Earth Moon Magick",
    publisher: "Earth Moon Magick",
    year: null,
    count: 52,
    art: "images/priestess-cover.webp",
    buy: "https://earthmoonmagick.com/products/priestess-oracle-deck",
    blurb: "Rooted in the priestesses of ancient Egypt. Good company for endings and beginnings.",
    credit: "The Priestess Oracle, channeled by Earth Moon Magick",
    cards: []
  }
];
/* The free pull. Card names are from The Angel Guide Oracle by Kyle Gray (25 of
   its 44, checked against the publisher). The drawings are ours, in
   images/cards/. To add a missing card: its printed title, a drawing, four
   colours, a meaning here, and its lines in reading.js. */
window.LYDIA_PULL = [
  {"title":"Angelic Protection","sym":"protection","light":["#eb9d5a","#5d55a9","#412d73","#1f1840"],"meaning":"Something has been looking after you, probably in ways you only noticed later. A plan that fell through. Someone who didn’t turn up."},
  {"title":"Ask and Receive","sym":"ask","light":["#d5aa48","#007780","#004b5c","#1f1840"],"meaning":"You’ve been hinting. It’s hard for anyone to give you what you haven’t asked for."},
  {"title":"Blessings and Abundance","sym":"blessings","light":["#dfa54d","#137738","#004e24","#1f1840"],"meaning":"There’s more here than you’ve been counting. Some of it is so ordinary you’ve stopped seeing it."},
  {"title":"Clear, Cancel and Release","sym":"release","light":["#21c9ca","#3e5fad","#2b3578","#1f1840"],"meaning":"Something is finished and still taking up room. You can let it go without a ceremony."},
  {"title":"Compassion","sym":"compassion","light":["#69c88e","#00709a","#00446f","#1f1840"],"meaning":"You’ve been kind to everybody else lately. This card is asking where you come in."},
  {"title":"Divine Timing","sym":"timing","light":["#e4a250","#6f4fa1","#4e286a","#1f1840"],"meaning":"This is taking longer than you wanted. Slow and stuck can look the same from the inside."},
  {"title":"Earth and Ground","sym":"earth","light":["#97c169","#974d00","#622d00","#1f1840"],"meaning":"Come back to the plain facts for a minute: where you are, what’s in front of you, what you had for breakfast."},
  {"title":"Expect Miracles","sym":"miracles","light":["#cab049","#5658ab","#3c2f75","#1f1840"],"meaning":"You’ve been bracing for the worst so long that it feels like good sense. Leave some room for being wrong."},
  {"title":"Holy Love","sym":"love","light":["#f69088","#973f6e","#691b3d","#1f1840"],"meaning":"You’re loved right now, as you are, on a bad day, with the dishes still in the sink. You don’t have to earn it."},
  {"title":"Inner Child Healing","sym":"child","light":["#ee9b5f","#006aa5","#003f75","#1f1840"],"meaning":"Part of this is old. How big it feels may have more to do with then than now."},
  {"title":"Opportunity and Change","sym":"door","light":["#dba84a","#834791","#5b215b","#1f1840"],"meaning":"Something is shifting, and you felt it before you could name it. Of course you’re nervous. Go and look anyway."},
  {"title":"Power and Intention","sym":"candle","light":["#e79f55","#a03e43","#6d1c17","#1f1840"],"meaning":"You have more say in this than you’ve been using."},
  {"title":"Raise Your Vibration","sym":"bell","light":["#d0ad48","#8b4486","#611f52","#1f1840"],"meaning":"Go toward whatever makes you feel lighter, even if you can’t say why yet."},
  {"title":"Romance and Connection","sym":"rings","light":["#f5937a","#92417a","#651c48","#1f1840"],"meaning":"This one is about letting somebody closer. It might be someone who’s already here."},
  {"title":"Sacred Plan","sym":"plan","light":["#4bbff1","#5658ab","#3c2f75","#1f1840"],"meaning":"It doesn’t look like a plan from where you’re standing. It hardly ever does until later."},
  {"title":"Self-Acceptance","sym":"mirror","light":["#de93d7","#6a51a4","#4a296e","#1f1840"],"meaning":"You keep waiting to be a slightly better version of yourself before you begin. This one will do."},
  {"title":"Signs and Reminders","sym":"feather","light":["#f09866","#7a4b9a","#552463","#1f1840"],"meaning":"The same song, the same number, the same name coming up. If it keeps finding you, pay attention."},
  {"title":"Spiritual Growth","sym":"sprout","light":["#85c577","#007974","#004d53","#1f1840"],"meaning":"You’ve outgrown something, and it’s been uncomfortable for a while. That’s usually how you can tell."},
  {"title":"Strength and Guidance","sym":"lantern","light":["#e4a250","#9e4421","#6a2300","#1f1840"],"meaning":"You don’t have to work this out by yourself. Someone near you knows a piece of it."},
  {"title":"Surrender","sym":"surrender","light":["#27c6dd","#2863ab","#1b3978","#1f1840"],"meaning":"You’ve been holding this very tightly, and you’re tired. Some of it was never yours to carry."},
  {"title":"Take a Step Back","sym":"mountains","light":["#bd9ef5","#4f5aac","#373176","#1f1840"],"meaning":"You’re standing too close to this to see it properly. Give it some room before you decide."},
  {"title":"Transformation","sym":"moth","light":["#f2966c","#7a4b9a","#552463","#1f1840"],"meaning":"You’re in the middle part, where the old way has stopped working and the new one hasn’t started."},
  {"title":"Trust the Universe","sym":"moon","light":["#67b9fb","#5d55a9","#412d73","#1f1840"],"meaning":"You’ve done your share of this. What’s left was never in your hands."},
  {"title":"Vulnerability and Freedom","sym":"cage","light":["#55ca9d","#1666aa","#0f3b78","#1f1840"],"meaning":"You’ve been careful for a long time, and you had good reasons. It might be safe to open up a little now."},
  {"title":"Yes!","sym":"sun","light":["#d5aa48","#9d4616","#692500","#1f1840"],"meaning":"Whatever you were about to talk yourself out of: yes."}
];
