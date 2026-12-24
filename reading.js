// The reading.
//
// It pays attention. Everything it says about the visitor is something that
// really happened: the words they chose, what they deleted, how long they took,
// the card they kept going back to, the hour where they are, a card that has
// come up for them before. Anything it can't know is asked, never claimed.
// It makes no predictions and gives no medical advice.
//
// It all runs in the browser. Nothing typed is sent or stored.
(function () {
  const KEY = { "Angelic Protection": "P", Compassion: "C", "Holy Love": "H", "Opportunity and Change": "O", "Signs and Reminders": "S", Surrender: "U", "Take a Step Back": "T", "Vulnerability and Freedom": "V" };

  // What each card says to each kind of question. {who:them} becomes the
  // person they named, or the word after the colon.
  const SAYS = {
    grief: {
      P: "The love in this is still doing something for you. It didn’t stop when everything else did.",
      C: "You’re allowed to have a good day without checking whether it’s too soon.",
      H: "This is as big as it is because of what you had.",
      O: "When life starts moving again it can feel like leaving someone behind. You can bring them with you.",
      S: "If there’s been a song, or a smell, or a number, you don’t have to explain it to anyone.",
      U: "You can stop holding it together for one evening. Nobody is marking you on this.",
      T: "Everything looks like the loss when you’re this close to it. Give yourself an hour where it isn’t the subject.",
      V: "Say the name out loud to someone this week.",
    },
    illness: {
      P: "Let other people be the wall for a while. Has someone offered already?",
      C: "Try talking about this body the way you’d talk about a friend who was ill.",
      H: "You’re still you on the days that are all appointments.",
      O: "The plan has changed, and it might change again. Today only needs today’s part.",
      S: "Write down what you notice, the good hours as well as the bad. It helps you, and it helps your doctors.",
      U: "Some of this belongs to the people treating it. Let them carry their share.",
      T: "You don’t have to read one more article tonight.",
      V: "Tell one person how it really is. Skip the brave version.",
    },
    love: {
      P: "Look at how you feel an hour after you’ve been together. That tells you plenty.",
      C: "You can understand someone completely and still need something from them.",
      H: "You shouldn’t have to audition for this.",
      O: "If something between you has changed, one of you will have to say it first.",
      S: "Look at what keeps happening, more than what keeps being said.",
      U: "You can’t do both halves of this.",
      T: "Picture a friend telling you this exact story. What would you say to them?",
      V: "If there’s a sentence you keep practising in the shower, that’s the one.",
    },
    family: {
      P: "If you’re the one who looks after everybody, ask who does it for you.",
      C: "They learned it from someone too. That explains it, and you still don’t have to put up with it.",
      H: "You can love them and still leave the room.",
      O: "You don’t have to sit in the seat you had at that table when you were twelve.",
      S: "Most families have a thing nobody says. Notice who changes the subject.",
      U: "You can’t want it for {who:them} more than they want it.",
      T: "Answer tomorrow. It’ll be a better answer.",
      V: "Ask {who:them} the question you’ve always guessed the answer to.",
    },
    work: {
      P: "A closed door is information. So is how you felt when it closed.",
      C: "Would you let a friend work under the conditions you’ve set for yourself?",
      H: "You were worth something before anyone paid you for it.",
      O: "If you’ve already pictured yourself somewhere else, pay attention to where.",
      S: "Look at the task you keep putting off. It’s usually telling you something.",
      U: "Do your part well, then let the rest be somebody else’s problem.",
      T: "Take the money out of it for a minute and see what you’d choose. Then put the money back.",
      V: "Ask for the number, the help, or the day off. Whichever one made your stomach drop just now.",
    },
    change: {
      P: "Ask what you’re protecting, and whether it still needs you to.",
      C: "You’ll be kinder about this choice in a year. You could start now.",
      H: "Neither choice makes you a better person or a worse one.",
      O: "You may have decided already, and be looking for permission.",
      S: "Think about who you’ve avoided telling. What do you think they’d say?",
      U: "It doesn’t have to be the perfect choice. Make it, then look after it.",
      T: "Imagine it’s done. Which version of you just breathed out?",
      V: "Say both choices out loud. Your voice will do something different on one of them.",
    },
    tired: {
      P: "You got through today. Something in you knows how to do this.",
      C: "If a friend sounded the way you do, you’d send them to bed.",
      H: "Rest counts, even on days when you don’t think you’ve earned it.",
      O: "Start with the smallest thing. A glass of water is a start.",
      S: "What has your body been trying to tell you today?",
      U: "Put one thing down tonight. It’ll still be there tomorrow, and you’ll be less tired.",
      T: "This is how it looks from the end of a long stretch. Look again in the morning.",
      V: "The next time someone asks how you are, try telling them.",
    },
    open: {
      P: "Think about the thing that almost happened this year, and didn’t.",
      C: "Who did you think of just now? Start with them.",
      H: "Think of the last time you felt completely at ease. Who was there?",
      O: "Something came to mind when this card turned over. Go with that one.",
      S: "What have you seen twice this week?",
      U: "Unclench your jaw. Now think about what it was holding.",
      T: "If this were happening to someone you love, what would you see straight away?",
      V: "Think of the last message you wrote and didn’t send.",
    },
  };

  const PAIR = {
    PC: "Protection and Compassion together: it might be your turn to be looked after.",
    PH: "One card stands guard and the other holds on. You can lean on this pair.",
    PO: "There’s a door in front of you, and something steady behind you while you look at it.",
    PS: "Something keeps repeating. It may be trying to keep you out of trouble.",
    PU: "One card has its shield up and the other puts everything down. People only put things down where they feel safe, so start there.",
    PT: "Stepping back is one way of looking after yourself. Nobody has to approve it.",
    PV: "One card holds a shield. The other has nothing in the way at all. You’re somewhere between the two.",
    CH: "Both of these are about love, and neither one asks you to do anything.",
    CO: "Change goes easier when you stop telling yourself off.",
    CS: "Whatever keeps coming back may only want some kindness from you.",
    CU: "You can put this down gently. It doesn’t have to be a fight.",
    CT: "Give everyone some room in this, and give yourself the same amount.",
    CV: "This time the kind thing and the honest thing may be the same thing.",
    HO: "Whatever changes next, you don’t have to earn your place in it.",
    HS: "If you’ve wanted a sign that you’re loved, look at who keeps turning up.",
    HU: "You can let go of this and still love it.",
    HT: "Love looks different from a few steps away. Go and stand there for a minute.",
    HV: "Both cards have open hands. What would it take for yours to open?",
    OS: "The change and the sign are pointing the same way.",
    OU: "One hand opens the door. The other has to put something down first.",
    OT: "The door is open, and you’re being told to wait a minute. Both can be true.",
    OV: "This pair is about going first.",
    SU: "One card says you’ve had the message. The other says you can stop looking for another one.",
    ST: "You’ll see the pattern better from further away.",
    SV: "What keeps repeating is often the thing that hasn’t been said.",
    UT: "Both of these say the same thing. Stop pushing.",
    UV: "Put the weight down first. Then say what you need to say.",
    TV: "Step back far enough to be honest. Then come close again.",
  };

  const ASKS = {
    grief: "What would you like {who:them} to know?",
    illness: "What would make the next hour easier?",
    love: "What do you wish {who:they} would ask you?",
    family: "What do you wish {who:they} understood?",
    work: "What would you do on Monday if nobody could be disappointed in you?",
    change: "Which answer were you hoping for?",
    tired: "What can wait until tomorrow?",
    open: "What came to mind first? Start there.",
  };

  const THEMES = [
    ["grief", /\b(died|dead|death|dying|passed( away)?|funeral|miss(ing)? (him|her|them|my|you)|i miss|miscarr\w*|lost (him|her|them|my (?!job|work|keys|phone|money|house|home|way|mind|temper|passion|confidence|faith))|widow\w*|grie\w+|mourn\w*|anniversary of)\b/gi],
    ["illness", /\b(cancer|diagnos\w*|chemo\w*|sick|illness|surgery|hospital|treatment|tumou?r|biopsy|disease|symptom\w*|scan|remission|dementia|alzheimer\w*|stroke)\b/gi],
    ["love", /\b(love|relationship|marri\w+|divorc\w*|dating|break ?up|broke up|husband|wife|boyfriend|girlfriend|partner|my ex|cheat\w*|soulmate|single|crush|wedding)\b/gi],
    ["work", /\b(jobs?|work\w*|career|boss|business|money|debt|rent|quit|fired|laid off|promotion|interview|school|college|degree|clients?|salary)\b/gi],
    ["family", /\b(mom|mum|mother|dad|father|sister|brother|son|daughter|kids?|child(ren)?|family|parents?|grand\w+|aunt|uncle|cousin|baby|pregnan\w*)\b/gi],
    ["tired", /\b(tired|exhaust\w*|anxi\w*|worr\w+|stress\w*|overwhelm\w*|burn(ed|t)? ?out|stuck|lonely|alone|afraid|scared|sad|depress\w*|numb|lost)\b/gi],
    ["change", /\b(should|decid\w*|decision|choos\w*|choice|mov(e|ing)|leav(e|ing)|stay|start\w*|chang\w*|next|or|future|path)\b/gi],
  ];

  const KIN = /\bmy (late )?(mom|mum|mother|dad|father|sister|brother|husband|wife|partner|boyfriend|girlfriend|ex|son|daughter|kids|children|baby|family|parents|grandma|grandmother|grandpa|grandfather|aunt|uncle|cousin|friend|best friend|boss|dog|cat|mother in law|mother-in-law)\b/i;
  const NOTNAMES = /^(I|I['’]m|I['’]ve|I['’]ll|God|Reiki|Lydia|Christmas|Hanukkah|Thanksgiving|Easter|January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|California|Thousand|Oaks|Los|Angeles|LA|Will|Should|What|When|Why|How|Who|Where|Is|Am|Are|Do|Does|Did|Can|Could|Would|My|The|A|An|If|Love|Money|Work|Career|Health|Family|Help|Peace|Healing|Clarity|Hope|Anxiety|Grief|Change|Yes|No|Please|Thank|Thanks|Hi|Hello|Whether|Or|And|But|To|In|On|It|This|That|He|She|They|We|You)$/;

  function whoIn(text) {
    const k = text.match(KIN);
    if (k) return { label: "your " + (k[1] || "") + k[2].toLowerCase(), said: k[0] };
    const words = text.split(/\s+/).map((w) => w.replace(/[^\p{L}'’-]/gu, "").replace(/['’]s$/, ""));
    const i = words.findIndex((w, n) => /^\p{Lu}\p{Ll}+$/u.test(w) && !NOTNAMES.test(w) && !/^(to|in|from|at|near|of|around|visit|visiting)$/i.test(words[n - 1] || "") && (n > 0 || words.filter(Boolean).length <= 2));
    return i < 0 ? null : { label: words[i], said: words[i] };
  }

  function themeOf(text) {
    let best = "open", top = 0;
    THEMES.forEach(([name, re], i) => {
      const n = (text.match(re) || []).length;
      const score = n && n * 2 + (THEMES.length - i) * 0.55;
      if (score > top) { top = score; best = name; }
    });
    return best;
  }

  // People in real trouble get a person, not a card.
  function careFor(text) {
    if (/\b(suicid\w*|kill(ing)? myself|end (my life|it all)|want to die|wanna die|better off dead|(don['’]?t|do not) want to (be here|live|wake up|be alive)|no reason to live|self[- ]?harm\w*|hurt(ing)? myself|cutting myself)\b/i.test(text)) return "crisis";
    if (/\b(hits? me|beats? me|hurts me|chok(es|ed) me|abus(es|ed|ive|ing)|afraid (of|to go home to) (him|her|my (husband|wife|partner|boyfriend|girlfriend|dad|father|mom|mother)))\b/i.test(text)) return "unsafe";
    return null;
  }

  const clean = (s) => s.replace(/^(to|whether to|if i should|should i|do i|i)\s+/i, "").replace(/[?.!,]+$/, "").trim();

  // The small words people don't notice themselves using
  function fromWords(text, who, erased) {
    const t = text.trim();
    const words = t.split(/\s+/).filter(Boolean);
    const has = (w) => new RegExp(`\\b${w}\\b`, "i").test(t);
    const out = [];
    if (!t) {
      out.push(erased
        ? "You typed something, then deleted it and left the line blank. You still know what it said."
        : "You left the line blank. Sometimes you know what it’s about and would rather not see it written down.");
      return out;
    }
    if (erased) out.push("You typed something else first and took it back. That was part of the question too.");

    const pick = t.match(/(?:\bshould i\b|\bdo i\b|\bwhether to\b|\bto\b)?\s*([\w'’ -]{2,28}?)\s+or\s+([\w'’ -]{2,28})/i);
    const alone = who && t.replace(/[^\p{L}\s'’-]/gu, "").trim().toLowerCase() === who.said.toLowerCase();
    const self = /\b(i|i['’]m|i['’]ve|i['’]ll|i['’]d|me|myself|mine)\b/i.test(t);

    if (alone) out.push(`You wrote “${who.said}” and nothing else.`);
    else if (pick && !/^(not|so|more|two|something|whatever)$/i.test(clean(pick[2])) && clean(pick[1]).split(" ").length < 5) out.push(`You gave it two choices, “${clean(pick[1])}” and “${clean(pick[2])}”. Notice which one you put first.`);
    else if (words.length === 1) out.push(`You gave it one word, “${clean(t)}”.`);
    else if (who && !self) out.push(`You asked about ${who.label}. You didn’t mention yourself.`);

    const tells = [
      ["but", "There’s a “but” in what you wrote. The part after it is usually the real question."],
      ["should", "You wrote “should”. People don’t often say that about something they already want."],
      ["still", "You wrote “still”. That’s a small word for something that’s gone on this long."],
      ["again", "You wrote “again”, so this isn’t the first time."],
      ["anymore", "You wrote “anymore”. Some part of you has already noticed the change."],
      ["just", "You wrote “just”, as if it were a small thing to ask."],
      ["always", "You wrote “always”. Is it always, or is it lately?"],
      ["never", "You wrote “never”. Is it never, or not yet?"],
      ["finally", "You wrote “finally”. You’ve been waiting on this."],
      ["maybe", "You wrote “maybe”. How sure are you really?"],
      ["when", "You asked when. Cards are bad with dates, so read this as what comes first."],
      ["why", "You asked why. That’s often a question about something that’s already happened."],
      ["will", "You asked what will happen. No card can promise you that. This is about what you do in the meantime."],
    ];
    const tell = tells.find(([w]) => has(w));
    if (tell) out.push(tell[1]);
    if (out.length < 2 && words.length > 24) out.push("You wrote a lot. This has been building up.");
    return out.slice(0, 2);
  }

  const secs = (ms) => Math.round(ms / 1000);
  function fromHands({ first, second, picks, total }) {
    const [a, b] = picks;
    if (second > 5000 && second > first * 1.6) return `The first card was easy. You took ${secs(second)} seconds over the second.`;
    if (first > 4000 && second < 1300) return `You spent ${secs(first)} seconds choosing the first card, and almost none choosing the second.`;
    if (first > 9000) return `You looked at the cards for ${secs(first)} seconds before you touched one.`;
    if (first + second < 3400) return `You took both cards in ${first + second < 2000 ? "under two" : "about three"} seconds. You weren’t weighing it up.`;
    if (Math.abs(a - b) === 1) return "Out of the whole spread, you took two that were lying side by side.";
    if (Math.min(a, b) === 0 && Math.max(a, b) === total - 1) return "You took one from each end and left everything in between.";
    return null;
  }

  // days since new moon, 0 to 29.5
  function moonAge(d) { const m = 29.530588853; return ((((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % m) + m) % m; }
  function fromMoment(d, theme) {
    const h = d.getHours();
    const clock = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (h < 5) return `It’s ${clock} where you are. Not many small questions get asked at this hour.`;
    const age = moonAge(d), dark = h >= 17 || h < 5;
    if (Math.abs(age - 14.765) < 1) return `The moon is full ${dark ? "tonight" : "today"}. Traditionally that’s when things show themselves.`;
    if (age < 1 || age > 28.53) return `There’s no moon ${dark ? "tonight" : "today"}. Traditionally that’s the time to begin something.`;
    if (d.getMonth() === 11 && d.getDate() > 19 && (theme === "grief" || theme === "family" || theme === "love")) return "It’s the end of December, too, which has a way of bringing people up.";
    if (d.getMonth() === 11 && d.getDate() > 25) return "It’s the last few days of the year, too. People take stock around now.";
    if (d.getDay() === 0 && h >= 17) return "It’s Sunday evening, too, when the week ahead starts asking for things.";
    if (h < 7) return `It’s ${clock}. You came here before the day got hold of you.`;
    if (h >= 22) return `It’s ${clock}. This is what was left when the day went quiet.`;
    return null;
  }

  const STORE = "lydia-pulls"; // card titles and dates only, never the question
  const recall = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (e) { return []; } };
  function remember(titles, d) { try { localStorage.setItem(STORE, JSON.stringify([{ t: titles, d: +d }, ...recall()].slice(0, 12))); } catch (e) {} }
  function fromBefore(titles, d, past) {
    for (const p of past) {
      const same = titles.filter((t) => p.t.includes(t));
      if (!same.length) continue;
      const days = Math.floor((new Date(d).setHours(0, 0, 0, 0) - new Date(p.d).setHours(0, 0, 0, 0)) / 864e5);
      const when = days < 1 ? "earlier today" : days === 1 ? "yesterday" : days < 7 ? "on " + new Date(p.d).toLocaleDateString([], { weekday: "long" }) : "on " + new Date(p.d).toLocaleDateString([], { day: "numeric", month: "long" });
      return same.length === 2 ? `You drew these same two cards ${when}.` : `${same[0]} came to you ${when} as well.`;
    }
    return null;
  }

  const fill = (s, who) => s.replace(/\{who:(\w+)\}/g, (_, alt) => (who ? who.label : alt)).replace(/^\w/, (c) => c.toUpperCase());

  window.Reading = {
    careFor, themeOf, whoIn, moonAge,
    // quiet: someone who has just been shown a helpline and chose to carry on.
    // Gentle lines only, and nothing about what they typed or how they behaved.
    compose({ text = "", erased = false, titles, hands, now = new Date(), past = recall(), quiet = false }) {
      const who = quiet ? null : whoIn(text), theme = quiet ? "tired" : themeOf(text);
      const k = titles.map((t) => KEY[t]);
      const pair = PAIR[k[0] + k[1]] || PAIR[k[1] + k[0]];
      if (quiet) return { theme, who, quiet, says: k.map((c) => SAYS.tired[c]), lines: [pair], ask: "Who could sit with you for a while today?", about: (title) => SAYS.tired[KEY[title]] };
      const words = fromWords(text, who, erased);
      return {
        theme, who,
        says: k.map((c) => fill(SAYS[theme][c], who)),
        lines: [...words, fromBefore(titles, now, past), hands && fromHands(hands), pair, fromMoment(now, theme)].filter(Boolean),
        ask: fill(ASKS[theme], who),
        about: (title) => fill(SAYS[theme][KEY[title]], who),
      };
    },
    remember,
  };
})();
