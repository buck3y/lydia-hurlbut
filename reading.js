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
  const KEY = { "Angelic Protection": "P", Compassion: "C", "Holy Love": "H", "Opportunity and Change": "O", "Signs and Reminders": "S", Surrender: "U", "Take a Step Back": "T", "Vulnerability and Freedom": "V", "Ask and Receive": "A", "Blessings and Abundance": "B", "Clear, Cancel and Release": "X", "Divine Timing": "D", "Earth and Ground": "E", "Expect Miracles": "M", "Inner Child Healing": "I", "Power and Intention": "W", "Raise Your Vibration": "R", "Romance and Connection": "N", "Sacred Plan": "L", "Self-Acceptance": "F", "Spiritual Growth": "G", "Strength and Guidance": "K", Transformation: "Z", "Trust the Universe": "J", "Yes!": "Y" };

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
      A: "People want to help and don’t know how. Give one of them a job.",
      B: "What did {who:they} leave you that isn’t a thing?",
      X: "You can give away the coat and keep the person.",
      D: "There’s no date when you’re supposed to be better.",
      E: "Eat something. Go outside for ten minutes. That counts as today.",
      M: "If something makes you laugh this week, let it.",
      I: "A loss can wake up the older ones. This may not all be about now.",
      W: "You can’t change what happened. You can decide about the photos, the birthday, the chair.",
      R: "Play the song {who:they} loved. Loud, if you can stand it.",
      N: "Find someone else who knew {who:them}, and swap stories.",
      L: "This doesn’t have to mean anything. You’re allowed to hate that it happened.",
      F: "However you’re doing this is how it’s done.",
      G: "You know something now that you’d have given back in a second.",
      K: "Ask someone who’s a few years further on how they did the first one.",
      Z: "You won’t be exactly who you were before. You don’t have to know yet who that leaves.",
      J: "You did what you could with what you knew then.",
      Y: "Say yes to the next person who offers to sit with you.",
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
      A: "Write your questions down before the next appointment, and take someone in with you.",
      B: "Who turned up for you? Start counting there.",
      X: "Cancel something this week without giving a reason.",
      D: "Waiting for results is its own kind of hard. Plan something small for the hours in between.",
      E: "Feet on the floor. What can you hear right now?",
      M: "You can hope and still do everything your doctors say. They go together fine.",
      I: "Being looked after can make you feel about six. That’s allowed.",
      W: "You still get to decide some of this. Who visits, what’s on, who hears what.",
      R: "What made you laugh last? More of that.",
      N: "Let someone hold your hand without talking about it.",
      L: "You didn’t cause this by thinking the wrong thoughts.",
      F: "This body is doing a hard job. Be on its side.",
      G: "You’ve had to learn a language you never wanted. Be proud of that, and furious, both.",
      K: "Somebody on your care team would like you to ask. Nurses are good at this.",
      Z: "You get to be a person this week as well as a patient.",
      J: "You’ve handed some of this to people who do it every day. Let them have it.",
      Y: "Say yes to one offer of help today.",
    },
    // someone they love is ill
    caring: {
      P: "You’re standing guard. Who’s standing guard over you?",
      C: "You can be worn out by this and still love {who:them}.",
      H: "Sitting in the room counts as doing something.",
      O: "The plan keeps changing. You only need today’s.",
      S: "You know {who:them} better than the chart does. If something seems off, tell the nurse.",
      U: "You can’t do this part for {who:them}. You can keep them company.",
      T: "Go home and sleep. Someone else can hold the phone tonight.",
      V: "If you’re scared, you could tell {who:them}. They may be waiting to say it too.",
      A: "When people say “let me know”, let them know. Give them something to carry.",
      B: "What was the best ten minutes this week?",
      X: "Drop something. The party, the spreadsheet, the brave face.",
      D: "Waiting rooms make time go strange. Bring a book, and don’t expect to read it.",
      E: "When did you last eat a real meal, sitting down?",
      M: "Hope for what you like. You don’t have to defend it to anyone.",
      I: "Some part of you may want a grown-up to arrive and take over. Fair enough.",
      W: "Ask {who:them} what they want today, then do exactly that.",
      R: "Bring something silly to the next visit.",
      N: "Talk about something else for an hour. They’re still the person you know.",
      L: "It isn’t a lesson. It’s just hard.",
      F: "You’re probably doing this better than it feels.",
      G: "You’re steadier at this than you were at the start.",
      K: "There are groups for people doing exactly what you’re doing. One of them might help.",
      Z: "If you’ve had to be the calm one, you can hand that back sometimes.",
      J: "Other people are carrying some of this with you. Let their part be theirs.",
      Y: "Say yes the next time someone offers dinner.",
    },
    love: {
      P: "Look at how you feel an hour after you’ve been together. That tells you plenty.",
      C: "You can understand someone completely and still need something from them.",
      H: "You shouldn’t have to audition for this.",
      O: "If something between you has changed, one of you will have to say it first.",
      S: "Look at what keeps happening, more than what keeps being said.",
      U: "You can’t do both halves of this.",
      T: "Picture a friend telling you this exact story. What would you say to them?",
      V: "If there’s a sentence you keep practicing in the shower, that’s the one.",
      A: "Have you said it to {who:them}, in words?",
      B: "What do they do that you’ve stopped thanking them for?",
      X: "If there’s an argument you both keep going back to, one of you can stop.",
      D: "If you’re counting the days between messages, notice that you’re counting.",
      E: "Forget what it could be. What was last Tuesday like?",
      M: "You’re allowed to want this to go well.",
      I: "You may be asking {who:them} for something you needed long before you met.",
      W: "If you’re waiting to be chosen, remember that you get to choose too.",
      R: "Who are you when you’re with them? Do you like that person?",
      N: "Go first. A small thing, said plainly.",
      L: "Stop working out what it all means. What do you want?",
      F: "Would you still want this on a day you liked yourself?",
      G: "What you used to put up with may not suit you now.",
      K: "If there’s a friend you’ve been avoiding this subject with, ask yourself why.",
      Z: "It was never going to stay the way it was at the beginning.",
      J: "You can’t check on this often enough to make it safe.",
      Y: "Something in you had an answer before you finished typing.",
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
      A: "Tell {who:them} what you need in one sentence, and stop there.",
      B: "What did you get from them that you’d want to pass on?",
      X: "If there’s an old story about you that stopped being true, you can stop answering to it.",
      D: "They may come around. You don’t have to sit by the phone in the meantime.",
      E: "Who was in the room, and what did they really say?",
      M: "People do surprise you. Leave the door unlocked.",
      I: "How old do you feel when you’re with {who:them}?",
      W: "You’re allowed to leave after an hour.",
      R: "Call the one who makes you laugh.",
      N: "Do something ordinary with {who:them}. Dishes, a drive, the dog.",
      L: "You didn’t pick your place in this family. You can pick what you do from it.",
      F: "You don’t have to be the good one today.",
      G: "If they’re still talking to the old version of you, introduce the new one.",
      K: "You’re allowed to get help with this from someone outside the family.",
      Z: "Somebody has to do it differently first. Is it you?",
      J: "You can worry about {who:them} all night, and it’ll still be morning.",
      Y: "Say yes to the next invitation, or say no and mean it.",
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
      A: "Nobody can say yes to a thing you haven’t asked for.",
      B: "Name one thing about it you’d miss.",
      X: "What are you still doing there out of habit?",
      D: "Are you waiting for the right time, or just waiting?",
      E: "Look at the real number. It’s better to know.",
      M: "Picture it going well, in detail, for a whole minute. What did you see?",
      I: "Whose voice is it that says you should have done better by now?",
      W: "What’s one part of this you could change by Friday?",
      R: "When did you last lose track of time doing something?",
      N: "This gets easier with one good person beside you. Who’s yours?",
      L: "The odd jobs you’ve had might have something in common. What is it?",
      F: "You don’t have to feel ready. Hardly anyone does.",
      G: "You may have learned everything this one had to teach you.",
      K: "Buy coffee for someone who’s already done it.",
      Z: "What you do for money can change, and you’ll still be you.",
      J: "You sent it, you said it, you did it. Leave it alone now.",
      Y: "Think of the message you’ve left open in another tab.",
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
      A: "Who could tell you what it’s really like? Ask them this week.",
      B: "What would you keep, whichever way you go?",
      X: "Are you keeping one of these just because you’ve had it a long time?",
      D: "What happens if you decide a month from now? If the answer is nothing, take the month.",
      E: "Write down what each one costs, in money and in mornings.",
      M: "What if it goes well? Have you planned for that one?",
      I: "Who taught you to be this careful?",
      W: "You have the deciding vote. Have you been acting like it?",
      R: "Say each one, and notice whether your shoulders go up or down.",
      N: "Who do you want beside you when you tell the story of this?",
      L: "You can’t see the whole road. You can see the next turn.",
      F: "You’ll be the same person afterward, with different furniture.",
      G: "If one of these feels too big for you, is it the one you keep looking at?",
      K: "You’ve made a hard choice before. What helped then?",
      Z: "There’s a stretch in the middle where nothing fits. That’s part of it.",
      J: "Choose, and then let it be chosen.",
      Y: "Yes to which one? You just thought of it.",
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
      A: "Ask for one thing today. Make it small.",
      B: "Find one good thing you can see from here.",
      X: "Cross something off tomorrow’s list without doing it.",
      D: "You’re not behind. Who drew up that schedule?",
      E: "Put both feet on the floor, and breathe out for longer than you breathe in.",
      M: "It doesn’t have to get better all at once. A slightly better hour will do.",
      I: "What did you do when you were nine and sad? Try that.",
      W: "You can’t fix it today. You can wash your face.",
      R: "Put on one song. Stay for all of it.",
      N: "Text someone “rough day”. That’s the whole message.",
      L: "You don’t need to find the meaning in this while you’re in it.",
      F: "You can be a mess and still be good company.",
      G: "Being this worn out doesn’t mean you’ve gone backward.",
      K: "Let somebody help. It isn’t a debt.",
      Z: "This isn’t who you are now. It’s where you are.",
      J: "You can stop keeping an eye on everything. It’ll hold till morning.",
      Y: "Say yes to going to bed.",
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
      A: "What would you ask for if you knew they’d say yes?",
      B: "Who have you been meaning to thank?",
      X: "Think of something you own and don’t like. Why is it still there?",
      D: "What have you been waiting for?",
      E: "Look up. What’s the nearest thing you can touch? Start from there.",
      M: "If this week went better than you expect, what would be the first sign of it?",
      I: "What did you love doing before anyone graded you on it?",
      W: "What’s one thing that only happens if you do it?",
      R: "What were you doing the last time you forgot to check the clock?",
      N: "Whose name came up just now?",
      L: "Look back five years. What only made sense later?",
      F: "What would you do today if nobody was going to have an opinion?",
      G: "What do you understand now that you didn’t last winter?",
      K: "Who do you call first? When did you last call?",
      Z: "What’s ended that you haven’t said out loud yet?",
      J: "What are you still checking on that’s already finished?",
      Y: "You thought of something when you saw this card. That one.",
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

  // the other pairs, by what kind of cards they are: held, release, look, move, open
  const KIND = { h: "PHCBKE", r: "XUJD", l: "STLFI", m: "OWAYZG", o: "RNVM" };
  const KINDS = {
    hh: ["Both of these are about being looked after. Is that easy for you, or hard?", "Two steady cards. Nothing here is asking you to hurry."],
    hr: ["One card holds on and the other lets go. Which one were you hoping for?", "It’s easier to put something down when there’s somewhere safe to put it."],
    hl: ["One card keeps you company while the other has a look around.", "Get comfortable first. Then look at it."],
    hm: ["Take what’s steady with you when you move.", "One card says go, and the other says eat something first."],
    ho: ["Somebody has to feel safe before anybody opens up. That includes you.", "There’s warmth in both of these. Which one was easier to read?"],
    rr: ["Both cards are telling you to loosen your grip.", "Two cards about letting go. You only need to start with one thing."],
    rl: ["You’ll see it better once you’ve stopped holding it so close to your face.", "Look at it properly, and then let it be."],
    rm: ["Something has to be put down before you can pick the next thing up.", "One card finishes something and the other starts something. Do them in that order."],
    ro: ["Drop the armor first. The rest is a conversation.", "What would you say if you’d already stopped worrying how it would go?"],
    ll: ["Both cards are asking you to look. What have you been looking past?", "Two cards about noticing. You may already have most of the information."],
    lm: ["Look, then go. Which of those two do you usually skip?", "One of these cards is a window and the other one is a door."],
    lo: ["Somebody needs to say what they’ve noticed. It may be you.", "What do you see when you look at it kindly?"],
    mm: ["Two cards with their shoes on. Where were you about to go?", "Both of these want something from you this week."],
    mo: ["The brave part here is small. It’s probably one sentence long.", "Go toward the person, or the thing, that you keep thinking about."],
    oo: ["Both cards are wide open. How does that feel?", "This pair is about letting something good get close."],
  };
  function pairLine(a, b) {
    const kind = (c) => Object.keys(KIND).find((k) => KIND[k].includes(c));
    const [x, y] = [kind(a), kind(b)];
    return PAIR[a + b] || PAIR[b + a] || (KINDS[x + y] || KINDS[y + x])[(a.charCodeAt(0) + b.charCodeAt(0)) % 2];
  }

  const ASKS = {
    grief: "What would you like {who:them} to know?",
    illness: "What would make the next hour easier?",
    caring: "What does {who:they} need today, and what do you?",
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
      const who = quiet ? null : whoIn(text), found = quiet ? "tired" : themeOf(text);
      const own = /\bi (have|had|am|got|need)\b|\bi['’](ve|m)\b|\bmy (cancer|diagnosis|treatment|surgery|scan|biopsy|results|chemo|tumou?r|body)\b/i.test(text);
      const theme = found === "illness" && who && !own ? "caring" : found;
      const k = titles.map((t) => KEY[t]);
      const pair = pairLine(k[0], k[1]);
      if (quiet) return { theme, who, quiet, says: k.map((c) => SAYS.tired[c]), lines: ["You don’t have to do anything with these."], ask: "Who could sit with you for a while today?", about: (title) => SAYS.tired[KEY[title]] };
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
    // mark the third card as saved, by number only
    seal(no) { const all = recall(); if (all[0]) { all[0].s = no; try { localStorage.setItem(STORE, JSON.stringify(all)); } catch (e) {} } },
    latest: () => recall().find((p) => new Date(p.d).toDateString() === new Date().toDateString()),
    // cards already drawn today stay out of the deck
    today: () => recall().filter((p) => new Date(p.d).toDateString() === new Date().toDateString()).flatMap((p) => p.t),
  };
})();
