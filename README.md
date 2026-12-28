# Phir Kya Hua?

[![Aryan looks over his quilt at night and asks: Phir kya hua?](https://phir-kya-hua.vercel.app/api/picture)](https://phir-kya-hua.vercel.app)

**Read a page. Close the book. Tell Aryan about it.**

[**Tell him one now: phir-kya-hua.vercel.app**](https://phir-kya-hua.vercel.app), on your phone or your laptop. If you have no book beside you, there are two short pages in it: a story and an idea.

Aryan is six, and he should be asleep. Instead he wants to know what you read tonight. You tell him in your own words and your own language, and he keeps asking the question every Indian child asks: *phir kya hua?* Then what happened?

Any book will do: a novel, a story, history, theory, philosophy. If what you tell him is an idea and not a story, he asks *kyun?* Why?

If you mix something up, he does not say "wrong". He gets confused:

> **You:** Hamid ne mele mein khilauna kharida. Ghar aaya toh Dadi ro padin.
> **Aryan:** Khilauna? Phir Dadi ro kyun padin?

Then the app opens your page again with every light off except one: the paragraph that answers him. You read those few lines once more, close the book, and tell him again. "Ohh, ab samjha!"

He ends every night with two reasons to come back.

- In his sleep he still asks one thing that only the next page can answer: "Phir Dadi ki ungliyan jalni band huin kya?" So you **read on**.
- The next evening he has forgotten something, and it is the very bit that you mixed up. "Arre, main toh bhool gaya! Hamid ne mele mein kya kharida?" So you remind him, and you **remember it** too.

Most of what we read is gone in a week, because we never have to bring it back to mind. In [a 2006 study](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf), people who practised recalling a passage still knew 61% of it a week later. People who only read it again knew 40%. Telling somebody is recalling, and a six-year-old is the easiest somebody to tell.

## How a night goes

1. **Read** a page or two, on paper or on a screen.
2. **Show him the page**, so that he can follow: a photo of the book, or a screenshot. On a computer you can also paste the picture or drop it. Then close the book.
3. **Tell him**, for up to half a minute at a time, or type to him if the room is quiet. He asks what happened next, or why. If your connection breaks, he keeps what you said: tap **Send it again**.
4. **Look back, once.** If you mix something up, or you tell him that you don't remember, one paragraph lights up on your own page.
5. **He falls asleep** when you reach the end of the page, or after five turns. The page is sewn into his quilt, with its first letter on the patch, so you can see how much you have read. Touch the patch on any other day, and you can read it the way you told it.
6. **In his sleep he asks one more thing** that you have not told him. His question waits for you until you have read on.
7. **Tomorrow he has forgotten a bit.** You remind him from memory. If you have forgotten it too, the paragraph lights up again. He asks once more after three days, and after a week. **Remind me tomorrow** puts it in your phone's calendar, so that you come back.

To see step 7 without waiting a day, tap **Skip to tomorrow** when he has fallen asleep.

## Languages

- **The book** can be in English or in any of the 22 scheduled languages of India.
- **You** can tell him in any of them too. It need not be the language of the book, so you can read in English and tell him in Tamil. If you type, English letters are fine: "Hamid ne chimta kharida".
- **Aryan** talks in the language you pick on the first screen. If you pick nothing, he answers in the one you speak. He speaks 11 of these: Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Odia, Malayalam, Punjabi and English. Sarvam has no voice for the other 12 yet, so there he says his line in Hindi, and you read it in your own language and letters: Assamese, Bodo, Dogri, Kashmiri, Konkani, Maithili, Manipuri, Nepali, Sanskrit, Santali, Sindhi and Urdu.

## What does what

| Step | Sarvam model |
| --- | --- |
| Reads your page and finds where each paragraph is | Sarvam Vision (Document Intelligence) |
| Hears the telling, in the words you used | Saaras v4 |
| Names the language, if you type in English letters | Sarvam Language Identification |
| Names the language, if you type in any other letters | Sarvam Prism |
| Decides if anything got mixed up, and picks the paragraph to light up | Sarvam Prism |
| Looks for the places that may be mixed up | Sarvam 105B |
| Writes what Aryan asks: tonight, in his sleep, and tomorrow | Sarvam 105B Conversations |
| Picks the better of two questions, the one that goes with your telling | Sarvam Prism |
| Speaks as Aryan | Bulbul v3 |

One telling, from your words to his:

```mermaid
%%{init: {"flowchart": {"rankSpacing": 34, "nodeSpacing": 44, "padding": 12}}}%%
flowchart TD
    tell(["You tell him what you read"]) --> hear["Saaras v4 writes<br/>down your words"]
    hear --> whole{{"Prism: can all of it be true<br/>if the page is true?"}}
    whole -->|yes| next["105B Conversations<br/>asks what happened next"]
    whole -->|no| find["Two 105B models look for<br/>the places that don't fit"]
    find --> weigh{{"Prism: four questions<br/>about every place"}}
    weigh -->|not all agree| next
    weigh -->|all agree| light["He gets confused, and<br/>one paragraph lights up"]
    next --> speak(["Bulbul v3 speaks as Aryan"])
    light --> speak
    classDef lamp fill:#ffe2a0,stroke:#c98a1b,color:#231a1d
    class light lamp
```

The two 105B models start looking before Prism has answered, so that a mix-up does not take longer to find. Most tellings are right, and then nobody waits for them.

### Why he rarely doubts you when you are right

A child who doubts a right telling is just annoying, so the check leans towards believing you.

- Prism reads the telling as a whole and answers one question: is anything in it impossible if the page is true? Usually nothing is, and he just asks what happened next.
- If something is, that alone is not enough. Two other models each propose places that *may* be mixed up, and Prism answers four separate questions about every place, two about the page and two about the telling. All four have to agree.
- So you can add an opinion, or something you know from an earlier chapter, and he still believes you.
- A short answer is checked together with his question and with what you told him before. On its own, nobody knows who "he brought them for her" is about.
- The check uses the words as you spoke them. In an English translation, the tongs in the story turned into "a pan" and "a small knife".
- The model that writes Aryan's lines never sees the page, so he cannot give the answer away. It writes every confused question twice, and Prism keeps the one that uses only what you told him.

### What he asks in his sleep

The questions from the middle of the night will not do here. They look back at what you have just told him, and nobody turns a page for that. So the last one has a writer of its own. After a story it asks what became of the person or the thing that mattered most in it. After an idea it asks if that is true for Aryan as well. When he had heard that a chariot is only a name for all its parts, he asked: "So am I just a name too?"

It writes two, and Prism keeps the better one: it has to fit your telling, and you must not have answered it yet. If neither will do, he asks what he always asks.

### What he forgets

He does not forget at random. If something sent you back to the page tonight, that is what he asks about tomorrow. If nothing did, two facts are picked that you told him and that the page confirms, such as why somebody did something, and he forgets the first one. Two models put the question into your language, and Prism keeps the one that still means the same.

### How well it works

`tests/tellings.json` holds 112 tellings of seven short pages, in 11 languages: four stories, and pages of science, history and philosophy. He caught 51 of the 52 mix-ups and doubted none of the 60 right tellings. It also holds 56 short answers to things he had forgotten, and he took 54 of them the right way. All of them were written for this project, and the cut-offs were chosen on them, so expect a little less from real life. If you say one short sentence and no more, he has less to go by: there he caught 14 of 18 mix-ups, and doubted none of 6 right ones. What he asks in his sleep has no score: it was only read through, after 14 tellings in seven languages.

For the 12 languages he cannot speak, a model translated 48 tellings of one page. He doubted none of the 24 right ones, and caught 18 of the 24 mix-ups. Native speakers have not gone over his lines yet, in any language.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.12 or newer and a key from [dashboard.sarvam.ai](https://dashboard.sarvam.ai). There is nothing to install and nothing to build.

1. Copy `.env.example` to `.env` and put your key in it.
2. Run `npm start`.
3. Open http://localhost:3000 and allow the microphone.

| Command | What it does |
| --- | --- |
| `npm start` | Runs the app |
| `npm test` | Runs the tests that need no key |
| `npm run tellings` | Tries 24 tellings on Aryan and prints the score. It uses about ₹2 of credit. |
| `npm run tellings short` | Tries 24 tellings of one sentence each. It uses about ₹1. |
| `npm run tellings written` | Tries the 48 tellings in the languages he cannot speak. It uses about ₹4. |
| `npm run tellings reminders` | Tries the 56 answers to things he has forgotten. It costs less than ₹1. |

## Put your own copy online

Import the repository in [Vercel](https://vercel.com/new), add `SARVAM_API_KEY` under Environment Variables, and deploy. The settings are in `vercel.json`. The functions run in Mumbai, close to Sarvam, because he answers faster from there.

## Where things are

```
public/    the page itself: Aryan's face, his quilt, the microphone, his voice, his memory
api/       page.js reads your page, tell.js hears a telling, speak.js speaks a line,
           wonder.js asks one more thing in his sleep, tomorrow.js picks what he
           forgets, remind.js hears your reminder, calendar.js makes the calendar entry,
           picture.js draws the picture on top of this page
lib/       the calls to Sarvam, the check, what Aryan says, and that picture
scripts/   the local server and the telling test
tests/     tests, and the tellings
```

## Privacy

The key stays on the server. The app has no accounts and no database. A photo or a recording goes to Sarvam to be read or heard, and the app itself keeps neither. Your patches with what you told him, the language you picked, what he still wants to know, and what he will ask you tomorrow with the text of that page are kept in your own browser. The microphone is on only while you are telling him something.

## Credits

Both pages in the app are new, short retellings, written for this project: the end of Premchand's *Idgah* (1933), and the king's chariot from the *Milinda Panha*, which is about 2,000 years old. The fonts are the [Baloo 2](https://fonts.google.com/?query=baloo) family by Ek Type, [Tiro Devanagari Hindi](https://fonts.google.com/specimen/Tiro+Devanagari+Hindi) by Tiro Typeworks, and Google's [Noto](https://fonts.google.com/noto) for Urdu, Kashmiri, Santali and Manipuri.
