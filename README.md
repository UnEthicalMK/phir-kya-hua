# Phir Kya Hua?

**Read a page. Close the book. Tell Aryan the story.**

Aryan is six, and he should be asleep. Instead he wants to know what you read tonight. You tell him in your own words and your own language, and he keeps asking the question every Indian child asks: *phir kya hua?* Then what happened?

If you mix something up, he does not say "wrong". He gets confused:

> **You:** Hamid ne mele mein khilauna kharida. Ghar aaya toh Dadi ro padin.
> **Aryan:** Khilauna? Phir Dadi ro kyun padin?

Then the app opens your page again with every light off except one: the paragraph that answers him. You read those few lines once more, close the book, and tell him again. "Ohh, ab samjha!"

The next evening he has forgotten something, and it is the very bit that you mixed up. "Arre, main toh bhool gaya! Hamid ne mele mein kya kharida?" Now you have to remind him.

Most of what we read is gone in a week, because we never have to bring it back to mind. In [a 2006 study](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf), people who practised recalling a passage still knew 61% of it a week later. People who only read it again knew 40%. Telling somebody is recalling, and a six-year-old is the easiest somebody to tell.

## How a night goes

1. **Read.** Two pages of any printed book, or the short story in the app.
2. **Take a photo** of the page, so that Aryan can follow. Then close the book.
3. **Tell him**, for up to half a minute at a time, or type to him if the room is quiet. He asks what happened next, or why.
4. **Look back, once.** If you mix something up, or you tell him that you don't remember, one paragraph lights up on your own photo.
5. **He falls asleep** when you reach the end of the page, or after five turns. The page is sewn into his quilt, with its first letter on the patch, so you can see how much you have read.
6. **Tomorrow he has forgotten a bit.** You remind him from memory. If you have forgotten it too, the paragraph lights up again. He asks once more after three days, and after a week.

To see step 6 without waiting a day, tap **Skip to tomorrow** when he has fallen asleep.

## Languages

- **The book** can be in English or in any of the 22 scheduled languages of India.
- **You** can tell him the story in any of them too. It need not be the language of the book, so you can read in English and tell him in Tamil. If you type, English letters are fine: "Hamid ne chimta kharida".
- **Aryan** talks in the language you pick on the first screen. If you pick nothing, he answers in the one you speak. He speaks 11 of these: Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Odia, Malayalam, Punjabi and English. If you talk one of the other 12, he understands you and answers in Hindi.

## What does what

| Step | Sarvam model |
| --- | --- |
| Reads the photo and finds where each paragraph is | Sarvam Vision (Document Intelligence) |
| Hears the telling, in the words you used | Saaras v4 |
| Names the language, if you type | Sarvam Language Identification |
| Decides if anything got mixed up, and picks the paragraph to light up | Sarvam Prism |
| Looks for the places that may be mixed up | Sarvam 105B |
| Writes what Aryan asks, tonight and tomorrow | Sarvam 105B Conversations |
| Speaks as Aryan | Bulbul v3 |

### Why he rarely doubts you when you are right

A child who doubts a right telling is just annoying, so the check leans towards believing you.

- Prism reads the telling as a whole and answers one question: is anything in it impossible if the page is true? Usually nothing is, and he just asks what happened next.
- If something is, that alone is not enough. Two other models each propose places that *may* be mixed up, and Prism answers four separate questions about every place, two about the page and two about the telling. All four have to agree.
- So you can add an opinion, or something you know from an earlier chapter, and he still believes you.
- A short answer is checked together with his question and with what you told him before. On its own, nobody knows who "he brought them for her" is about.
- The check uses the words as you spoke them. In an English translation, the tongs in the story turned into "a pan" and "a small knife".
- The model that writes Aryan's lines never sees the page, so he cannot give the answer away.

### What he forgets

He does not forget at random. If something sent you back to the page tonight, that is what he asks about tomorrow. If nothing did, two facts are picked that you told him and that the page confirms, such as why somebody did something, and he forgets the first one. Two models put the question into your language, and Prism keeps the one that still means the same.

### How well it works

`tests/tellings.json` holds 104 tellings of six short pages, in 11 languages. He caught 47 of the 48 mix-ups and doubted none of the 56 right tellings. It also holds 56 short answers to things he had forgotten, and he took 54 of them the right way. All of them were written for this project, and the cut-offs were chosen on them, so expect a little less from real life.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.12 or newer and a key from [dashboard.sarvam.ai](https://dashboard.sarvam.ai). There is nothing to install and nothing to build.

1. Copy `.env.example` to `.env` and put your key in it.
2. Run `npm start`.
3. Open http://localhost:3000 and allow the microphone.

| Command | What it does |
| --- | --- |
| `npm start` | Runs the app |
| `npm test` | Runs the tests that need no key |
| `npm run tellings` | Tells Aryan 24 stories and prints the score. It uses about ₹2 of credit. |
| `npm run tellings reminders` | Tries the 56 answers to things he has forgotten. It costs less than ₹1. |

## Put it online

Import the repository in [Vercel](https://vercel.com/new), add `SARVAM_API_KEY` under Environment Variables, and deploy. The settings are in `vercel.json`. The functions run in Mumbai, close to Sarvam, because he answers faster from there.

## Where things are

```
public/    the page itself: Aryan's face, his quilt, the microphone, his voice, his memory
api/       page.js reads a photo, tell.js hears a telling, speak.js speaks a line,
           tomorrow.js picks what he forgets, remind.js hears your reminder
lib/       the calls to Sarvam, the check, and what Aryan says
scripts/   the local server and the telling test
tests/     tests, and the tellings
```

## Privacy

The key stays on the server. The app has no accounts and no database. A photo or a recording goes to Sarvam to be read or heard, and the app itself keeps neither. Your patches, the language you picked, and what he will ask you tomorrow with the text of that page are kept in your own browser. The microphone is on only while you are telling the story.

## Credits

The story in the app is a new, short retelling of the end of Premchand's *Idgah* (1933), written for this project. The fonts are the [Baloo 2](https://fonts.google.com/?query=baloo) family by Ek Type and [Tiro Devanagari Hindi](https://fonts.google.com/specimen/Tiro+Devanagari+Hindi) by Tiro Typeworks.
