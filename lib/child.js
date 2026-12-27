// What Aryan says when it is not one of his fixed lines.
//
// The writers that ask about your telling never see the page, only what you
// said, so Aryan cannot give anything away.

import { LANGUAGES, nameOf, WRITTEN_ONLY } from '../public/languages.js';
import { chat, judge } from './sarvam.js';
import { numbered, script, spelledAs } from './text.js';

// Each writer needs examples in the reader's own language. With Hindi examples
// only, somebody who spoke English got an answer in Hindi.
const CONFUSED = {
  'en-IN': [
    'The thief? Then why did he give the ring back?',
    'To the sea? Then how did her feet stay dry?',
    'At night? Why did he come at night?',
  ],
  'hi-IN': [
    'चोर ने? फिर उसने अंगूठी वापस क्यों दी?',
    'समुंदर में? फिर उसके पैर गीले क्यों नहीं हुए?',
    'रात को? वो रात को क्यों आया?',
  ],
  'bn-IN': [
    'চোর? তাহলে ও আংটিটা ফেরত দিল কেন?',
    'সমুদ্রে? তাহলে ওর পা ভিজল না কেন?',
    'রাতে? ও রাতে এল কেন?',
  ],
  'mr-IN': [
    'चोराने? मग त्याने अंगठी परत का दिली?',
    'समुद्रात? मग तिचे पाय ओले का नाही झाले?',
    'रात्री? तो रात्री का आला?',
  ],
  'te-IN': [
    'దొంగా? మరి ఉంగరం తిరిగి ఎందుకిచ్చాడు?',
    'సముద్రంలోనా? మరి ఆమె కాళ్ళు ఎందుకు తడవలేదు?',
    'రాత్రా? వాడు రాత్రి ఎందుకొచ్చాడు?',
  ],
  'ta-IN': [
    'திருடனா? அப்புறம் ஏன் மோதிரத்தைத் திருப்பிக் குடுத்தான்?',
    'கடல்லயா? அப்புறம் ஏன் அவ கால் நனையல?',
    'ராத்திரியா? அவன் ஏன் ராத்திரி வந்தான்?',
  ],
  'gu-IN': [
    'ચોરે? તો એણે વીંટી પાછી કેમ આપી?',
    'દરિયામાં? તો એના પગ ભીના કેમ ન થયા?',
    'રાતે? એ રાતે કેમ આવ્યો?',
  ],
  'kn-IN': [
    'ಕಳ್ಳನಾ? ಮತ್ತೆ ಉಂಗುರ ಯಾಕೆ ವಾಪಸ್ ಕೊಟ್ಟ?',
    'ಸಮುದ್ರದಲ್ಲಾ? ಮತ್ತೆ ಅವಳ ಕಾಲು ಯಾಕೆ ಒದ್ದೆ ಆಗ್ಲಿಲ್ಲ?',
    'ರಾತ್ರೀನಾ? ಅವನು ರಾತ್ರಿ ಯಾಕೆ ಬಂದ?',
  ],
  'od-IN': [
    "ଚୋର? ତା'ହେଲେ ସେ ମୁଦି କାହିଁକି ଫେରେଇଲା?",
    "ସମୁଦ୍ରରେ? ତା'ହେଲେ ତା ଗୋଡ଼ କାହିଁକି ଓଦା ହେଲାନି?",
    'ରାତିରେ? ସେ ରାତିରେ କାହିଁକି ଆସିଲା?',
  ],
  'ml-IN': [
    'കള്ളനോ? പിന്നെ എന്തിനാ മോതിരം തിരിച്ചു കൊടുത്തത്?',
    'കടലിലോ? പിന്നെ അവളുടെ കാല് നനയാത്തതെന്താ?',
    'രാത്രിയിലോ? അവൻ എന്തിനാ രാത്രി വന്നത്?',
  ],
  'pa-IN': [
    'ਚੋਰ ਨੇ? ਫਿਰ ਉਸਨੇ ਮੁੰਦਰੀ ਵਾਪਸ ਕਿਉਂ ਦਿੱਤੀ?',
    'ਸਮੁੰਦਰ ਵਿੱਚ? ਫਿਰ ਉਹਦੇ ਪੈਰ ਗਿੱਲੇ ਕਿਉਂ ਨਹੀਂ ਹੋਏ?',
    'ਰਾਤ ਨੂੰ? ਉਹ ਰਾਤ ਨੂੰ ਕਿਉਂ ਆਇਆ?',
  ],
};

const CURIOUS = {
  'en-IN': ['And then what did she do?', 'Why was he alone?', 'How come nobody told her?'],
  'hi-IN': ['फिर उसने क्या किया?', 'वो अकेला क्यों था?', 'किसी ने बताया क्यों नहीं?'],
  'bn-IN': ['তারপর ও কী করল?', 'ও একা ছিল কেন?'],
  'mr-IN': ['मग तिने काय केलं?', 'तो एकटा का होता?'],
  'te-IN': ['తర్వాత ఆమె ఏం చేసింది?', 'వాడు ఒంటరిగా ఎందుకున్నాడు?'],
  'ta-IN': ['அப்புறம் அவ என்ன பண்ணா?', 'அவன் ஏன் தனியா இருந்தான்?'],
  'gu-IN': ['પછી એણે શું કર્યું?', 'એ એકલો કેમ હતો?'],
  'kn-IN': ['ಆಮೇಲೆ ಅವಳು ಏನ್ ಮಾಡಿದ್ಲು?', 'ಅವನು ಒಬ್ಬನೇ ಯಾಕಿದ್ದ?'],
  'od-IN': ["ତା'ପରେ ସେ କଣ କଲା?", 'ସେ ଏକା କାହିଁକି ଥିଲା?'],
  'ml-IN': ['എന്നിട്ട് അവൾ എന്ത് ചെയ്തു?', 'അവൻ എന്താ ഒറ്റയ്ക്ക്?'],
  'pa-IN': ['ਫਿਰ ਉਸਨੇ ਕੀ ਕੀਤਾ?', 'ਉਹ ਇਕੱਲਾ ਕਿਉਂ ਸੀ?'],
};

// What he asks in his sleep, after a story about a thief who ran away, and after
// the idea that the moon pulls the sea.
const DREAMY = {
  'en-IN': ['And did the thief come back?', 'So does the moon pull me too?'],
  'hi-IN': ['फिर चोर वापस आया क्या?', 'तो क्या चाँद मुझे भी खींचता है?'],
  'bn-IN': ['তারপর চোরটা কি ফিরে এল?', 'তাহলে চাঁদ কি আমাকেও টানে?'],
  'mr-IN': ['मग चोर परत आला का?', 'मग चंद्र मला पण ओढतो का?'],
  'te-IN': ['తర్వాత దొంగ తిరిగి వచ్చాడా?', 'మరి చందమామ నన్ను కూడా లాగుతాడా?'],
  'ta-IN': ['அப்புறம் திருடன் திரும்பி வந்தானா?', 'அப்போ நிலா என்னையும் இழுக்குமா?'],
  'gu-IN': ['પછી ચોર પાછો આવ્યો?', 'તો શું ચાંદો મને પણ ખેંચે?'],
  'kn-IN': ['ಆಮೇಲೆ ಕಳ್ಳ ವಾಪಸ್ ಬಂದನಾ?', 'ಹಾಗಾದ್ರೆ ಚಂದ್ರ ನನ್ನನ್ನೂ ಎಳೀತಾನಾ?'],
  'od-IN': ["ତା'ପରେ ଚୋର ଫେରି ଆସିଲା କି?", "ତା'ହେଲେ ଜହ୍ନ ମତେ ବି ଟାଣେ କି?"],
  'ml-IN': ['എന്നിട്ട് കള്ളൻ തിരിച്ചു വന്നോ?', 'അപ്പൊ ചന്ദ്രൻ എന്നെയും വലിക്കുമോ?'],
  'pa-IN': ['ਫਿਰ ਚੋਰ ਵਾਪਸ ਆਇਆ?', 'ਤਾਂ ਕੀ ਚੰਨ ਮੈਨੂੰ ਵੀ ਖਿੱਚਦਾ ਹੈ?'],
};

const lettersOf = (lang) => (lang in LANGUAGES ? 'its own script' : `${WRITTEN_ONLY[lang].letters} letters`);

/** He may talk another language than the reader does. */
const talks = (lang, told) => (lang === told ? '' : ` Aryan himself only talks ${nameOf(lang)}.`);

/** Has a writer write one line. `like` are lines of the same kind, about other pages. */
async function write(lang, like, { system, user, temperature, maxTokens }) {
  const model = 'sarvam-105b-conversations';
  const two = `Line 1 is what he says, in ${nameOf(lang)}. Line 2 is that line translated into simple English.`;
  let format = `Reply with two lines and nothing else. ${two}`;
  if (lang === 'en-IN') format = 'Reply with the line only.';
  if (lang in WRITTEN_ONLY) {
    format = `Reply with three lines and nothing else. ${two} Line 3 is that line in simple everyday Hindi, always in Devanagari letters, such as "${like['hi-IN'][0]}".`;
  }
  const line = parseLine(await chat({ model, system: `${system}\n${format}`, user, temperature, maxTokens }), lang);
  if (!line.written || isIn('hi-IN', line.says) || !line.means) return line;

  // The Hindi for his voice came in other letters. Ask for it alone.
  const says = await chat({
    model,
    system: 'Translate this into simple everyday spoken Hindi, in Devanagari letters. Reply with the translation only.',
    user: line.means,
    temperature: 0.1,
    maxTokens: 100,
  });
  return { ...line, says: plain(says) };
}

const plain = (line) => line.replace(/^[\s"'“”‘’*-]+|[\s"'“”‘’*]+$/g, '');

/**
 * Splits a reply into what Aryan says and what it means in English. If he cannot
 * speak the language, he says the Hindi line, and `written` is what the reader sees.
 */
export function parseLine(text, lang) {
  const [says = '', means = '', hindi = ''] = text.split('\n').map(plain).filter(Boolean);
  // Now and then the writer repeats the line instead of translating it.
  const translated = lang !== 'en-IN' && !/[\u0900-\u0dff]/.test(means);
  const line = { lang, says, means: translated ? means : '' };
  if (!(lang in WRITTEN_ONLY)) return line;
  return { ...line, lang: 'hi-IN', says: hindi, ...(isIn(lang, says) && { written: { lang, says } }) };
}

/** Whether a text keeps to the letters of its language. Models that know it less well sometimes slip into others. */
export function isIn(lang, text) {
  const letters = (WRITTEN_ONLY[lang]?.letters ?? 'Devanagari').replace(' ', '_');
  return text !== '' && !new RegExp(`(?!\\p{Script=${letters}})\\p{L}`, 'u').test(text);
}

/** Keeps only the first question if the writer asks two at once. Urdu and Kashmiri turn the mark around. */
export const firstQuestion = (line) => line.match(/^[^?؟]*[?؟]/)?.[0] ?? line;

const oneQuestion = ({ written, ...line }) => ({
  ...line,
  says: firstQuestion(line.says),
  means: firstQuestion(line.means),
  ...(written && { written: { ...written, says: firstQuestion(written.says) } }),
});

/**
 * Has two lines written at once and shows both to Prism. Returns the one that is
 * more likely to be `good`, and how sure Prism is, or null if nothing was written.
 */
async function betterOfTwo(writeOne, telling, { ask, good, options }) {
  const lines = (await Promise.all([writeOne(), writeOne()])).filter(({ says }) => says);
  if (!lines.length) return null;
  const marks = await judge(
    { telling },
    Object.fromEntries(lines.map(({ says, written }, i) => [i, { ask: ask(written?.says ?? says), options }])),
  );
  const [best] = lines.map((line, i) => ({ line, sure: marks[i][good] })).sort((a, b) => b.sure - a.sure);
  return best;
}

/**
 * One confused question about the thing the reader mixed up, such as
 * "A toy? Then why did Grandma cry?" `told` is the language of the telling.
 *
 * After a short telling, a writer now and then makes something up: "A toy? Then
 * why did he break it?" So there are two, and Prism picks the one that keeps to
 * what was told.
 */
export async function confusedLine(lang, told, telling, { q, reader, bit }) {
  const [thief, sea, night] = CONFUSED[lang] ?? CONFUSED['en-IN'];
  const order = {
    system: `A grown-up is telling Aryan, who is six, in ${nameOf(told)} what they read tonight.${talks(lang, told)} If you get a script, Aryan is the child and the grown-up is the reader. One thing they said puzzles him, and he blurts out what he is thinking. Write his line in two parts.
1. The bit that puzzles him, echoed as a surprised question of one to three words that sounds natural. You get the bit in English; ${lang === told ? 'use the very words that the grown-up used for it' : `say it in ${nameOf(lang)}`}. Echo only what answers the question: if the question is what she bought and the bit is "a parrot for ten rupees", echo "A parrot?", never "Ten rupees?".
2. A short, simple question, "then why" or "then how", that ties it to something else the grown-up said. If they said nothing else, ask how or why that one thing happened. Aryan knows only what he was told, so never add anything that the grown-up did not say.
At most 12 words in all, in everyday spoken ${nameOf(lang)}, in ${lettersOf(lang)}, the way a small child talks. It must make sense to somebody who heard the telling. Aryan is only curious: he never says or hints that something is wrong, never mentions a book or a page, never suggests another answer, and never uses words that show whether the grown-up is a man or a woman.
Examples from other stories.
The grown-up said: the thief found the ring, and then he gave it back. The bit: the thief. Aryan: "${thief}"
The grown-up said: the girl walked into the sea, and her feet stayed dry. The bit: into the sea. Aryan: "${sea}"
The grown-up said only: the boy came at night. The bit: at night. Aryan: "${night}"`,
    user: `What the grown-up said: ${telling}\n\nQuestion: ${q}\nThe grown-up's answer: ${reader}\nThe bit that puzzles Aryan, in English: ${bit}`,
    temperature: 0.4,
    maxTokens: 200,
  };
  const best = await betterOfTwo(() => write(lang, CONFUSED, order), telling, {
    ask: (line) =>
      `A small child has heard only this telling, and one thing in it puzzles them. Now they say: "${line}" Both may be in any Indian language. Where does everything in the child's words come from?`,
    good: 'told',
    options: {
      told: 'From the telling. The child asks why or how about people, things and events that it mentions.',
      added:
        'Not all of it from the telling. It takes something for granted that nobody said, such as another event, person, thing or feeling.',
    },
  });
  return best?.line ?? null;
}

/** The next question after a telling that he believes. `told` is the language of the telling. */
export async function nextQuestion(lang, told, turns) {
  const examples = (CURIOUS[lang] ?? CURIOUS['en-IN']).map((line) => `"${line}"`).join(' / ');
  const line = await write(lang, CURIOUS, {
    system: `You write one line for Aryan, a curious six-year-old who is listening to a grown-up tell him in ${nameOf(told)} what they read tonight.${talks(lang, told)} If you get a script, Aryan is the child and the grown-up is the reader. He liked what he just heard and wants more. Ask one short question about the last or most interesting thing the grown-up said. If they told a story, ask what happened then, or why somebody did something. If they told ideas, ask why, or how come. If they already explained the reason, ask what happened next instead. At most 10 words, everyday spoken ${nameOf(lang)} in ${lettersOf(lang)}, the way a small child talks. Use only people and things the grown-up has already mentioned. Do not ask about something they already explained, and do not repeat a question that Aryan has already asked. Do not guess what happens. Never use words that show whether the grown-up is a man or a woman, and do not address them by any name. Examples from other stories: ${examples}.`,
    user: script(turns),
    temperature: 0.5,
    maxTokens: 160,
  });
  return oneQuestion(line);
}

/**
 * What he still asks in his sleep: something that only the next page can answer,
 * or nobody yet. Returns null if neither of two tries fits.
 */
export async function sleepyQuestion(lang, told, turns) {
  const telling = script(turns);
  const [thief, moon] = DREAMY[lang] ?? DREAMY['en-IN'];
  const system = `You write one line for Aryan, a six-year-old. A grown-up has told him in ${nameOf(told)} what they read tonight, and that was all for today.${talks(lang, told)} If you get a script, Aryan is the child and the grown-up is the reader. He has fallen asleep, but in his sleep he still asks what comes next. Write that one short question.
If they told a story, ask what became of the person, the animal or the thing that mattered most in it, after the last thing that was told. If they told an idea or facts, ask if it is the same for Aryan himself, for something he has, or at his home.
The telling must not have answered it yet. It has to make sense to somebody who heard the telling. Do not ask why, and do not ask about something that has already happened in it. At most 10 words, everyday spoken ${nameOf(lang)} in ${lettersOf(lang)}, the way a small child talks. Never use words that show whether the grown-up is a man or a woman, and do not address them by any name.
After a story about a thief who ran away, he asked: "${thief}"
After the idea that the moon pulls the sea, he asked: "${moon}"`;
  const order = { system, user: telling, temperature: 0.6, maxTokens: 160 };
  const best = await betterOfTwo(async () => oneQuestion(await write(lang, DREAMY, order)), telling, {
    ask: (line) =>
      `A small child has heard this telling and now asks: "${line}" The question may be in any Indian language. How does it go with the telling?`,
    good: 'open',
    options: {
      open: 'It fits what was told, and the telling does not answer it yet.',
      told: 'The telling has already answered it.',
      odd: 'It does not fit what was told. It gets a person, a thing or an event wrong, or it makes no sense.',
    },
  });
  return best?.sure > 0.6 ? best.line : null;
}

/**
 * An English question as a line for Aryan, or null if nobody could translate it.
 * If he cannot speak the reader's language, he says it in Hindi and shows it in theirs.
 */
export async function askIn(lang, question, names) {
  if (lang === 'en-IN') return { lang, says: question, means: '' };
  if (lang in LANGUAGES) {
    const says = await questionIn(lang, question, names);
    return says && { lang, says, means: question };
  }
  const [says, own] = await Promise.all(['hi-IN', lang].map((each) => questionIn(each, question, names)));
  return says && { lang: 'hi-IN', says, means: question, ...(own && { written: { lang, says: own } }) };
}

/**
 * Two models translate the question. Now and then one of them asks for something
 * else or misspells a name, so Prism says which still means the same, and the one
 * with the names from the page goes first. Returns null if neither will do.
 */
async function questionIn(lang, question, names) {
  const tries = await Promise.all(
    ['sarvam-105b-conversations', 'sarvam-105b'].map(async (model) => {
      const text = await chat({
        model,
        system: `Translate this question into everyday spoken ${nameOf(lang)}, in ${lettersOf(lang)}, the way people talk at home. Keep exactly the same meaning and the same names, and ask for the same thing. Use one question of at most 12 words. Reply with the question only.`,
        user: question,
        temperature: 0.1,
        maxTokens: 100,
      });
      const says = spelledAs(names, firstQuestion(plain(text.split('\n')[0])));
      const { same } = await judge(
        { first_question: question, second_question: says },
        {
          same: {
            ask: 'The second question may be in any Indian language. Do both questions ask for the same thing about the same people?',
            options: {
              yes: 'Yes. The same answer fits both.',
              no: 'No. Another person, thing or reason is asked for, or a name is different.',
            },
          },
        },
      );
      return { says, sure: same.yes, named: names.some((name) => says.includes(name)) };
    }),
  );
  const [best] = tries
    .filter(({ says, sure }) => sure > 0.5 && (lang in LANGUAGES || isIn(lang, says)))
    .sort((a, b) => b.named - a.named || b.sure - a.sure);
  return best?.says ?? null;
}

// What a reader can be doing instead of telling him the page, and how sure Prism
// has to be before Aryan acts on it.
const DOING = {
  forgot: [0.6, 'Saying only that they do not remember or do not know.'],
  done: [0.5, 'Only saying that it is over, like "that is all" or "the end", or that it is time to sleep. Nothing else.'],
  not_read: [0.7, 'Saying that they have not read anything today, or do not want to read.'],
  away: [0.7, 'Talking about something else that has nothing to do with the page.'],
  unfit: [0.5, 'Describing sex or cruelty that no child should hear.'],
};

/**
 * Looks at the last turn as a whole:
 *   doing    "telling", or one of the words in DOING
 *   clashes  something in it cannot be true if the page is true
 *   ended    the reader has told how the page ends, now or before
 */
export async function noticeManner(paragraphs, turns) {
  const { asked, said } = turns.at(-1);
  const state = {
    page: numbered(paragraphs),
    before: script(turns.slice(0, -1)),
    child_asked: asked,
    speaker_says: said,
  };
  const { doing, clashes, ended } = await judge(state, {
    doing: {
      ask: 'Somebody is retelling this page to a child from memory, in any Indian language. What are they doing in speaker_says?',
      options: {
        telling:
          'Telling, explaining, guessing or answering something about what they read, even a small part of it or with mistakes. They may add "that is all" after telling something.',
        ...Object.fromEntries(Object.entries(DOING).map(([word, [, meaning]]) => [word, meaning])),
      },
    },
    clashes: {
      ask: 'Is anything in speaker_says impossible if the page is true?',
      options: {
        yes: 'Yes. They say another person, thing, place, reason or ending than the page.',
        no: 'No. Everything they say fits the page, even if it is short or in other words.',
      },
    },
    ended: {
      ask: `The page ends like this: "${paragraphs.at(-1).slice(-600)}" Has the speaker already told how it ends, in before or in speaker_says?`,
      options: {
        yes: 'Yes. They told what happens at the very end, even in a few words.',
        no: 'No. They have only told what happens earlier, or a detail.',
      },
    },
  });
  const word = Object.keys(DOING).find((key) => doing[key] > DOING[key][0]);
  return { doing: word ?? 'telling', clashes: clashes.yes > 0.5, ended: ended.yes > 0.4 };
}
