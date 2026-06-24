// data.js — the customized question + probe bank. This is what makes Panel
// Tal's, not generic. `substrate` and `probes` are fed to Claude so it can
// probe intelligently and catch drift; they are NEVER shown to the user.
// `questions[]` are panel-phrased variants — pick one at random when asking.

const QUESTION_BANK = [
  {
    id: "A1", competency: "Analytical / problem-solving", story: "A1", burnGroup: "reporting",
    questions: [
      "Tell me about a complex problem you solved.",
      "Tell me about a time you had to figure something out on your own.",
      "Tell me about a time you worked with data to answer a question.",
      "Describe a time you developed a new approach to something."
    ],
    substrate: "At a nonprofit using a CRM, there were two donation streams (one-off and monthly recurring). The platform had no way to report the recurring figure, and different people were pulling different, unreconciled numbers; senior management wanted one trustworthy figure. He experimented, realized the figure had to be derived from the transactions themselves, built a combination of transaction filters in the CRM, then validated by exporting CSVs to Excel and matching, and got the accountant's confirmation. It became the organization's standard monthly recurring figure; he wrote it up step by step and trained staff. This was his entry into data work.",
    probes: [
      "What exactly were the filters / how did you define the recurring set?",
      "How did you validate it was correct?",
      "Why couldn't the platform report it directly?",
      "What was the figure used for, and who relied on it?",
      "What would you have done if your number hadn't matched the accountant's?"
    ]
  },
  {
    id: "A2", competency: "Conflict / being wrong", story: "A2", burnGroup: "being-wrong",
    questions: [
      "Tell me about a time you disagreed with your manager.",
      "Tell me about a conflict with a coworker or manager.",
      "Tell me about a time you were wrong.",
      "Tell me about a time you changed your mind about something."
    ],
    substrate: "On a small team where he helped with hiring, he advocated for a candidate with no experience (seemed hardworking, ran a YouTube channel), arguing he could train him. His manager pushed back on hiring someone with no experience. He cited his own no-experience start. The hire went through; one of the new hire's early reports was off by ~$10,000 (caught before it went out); the person left the org soon after. Looking back, he concluded he misjudged it — his manager was weighing reliability and risk across multiple angles while he was looking only at potential, and he was mistaking optimism for potential.",
    probes: [
      "Exactly what did you disagree on, and how did you raise it?",
      "Why do you think she allowed it after objecting?",
      "What specifically did you take away from it?",
      "Would you make the same call again? What would you do differently?"
    ]
  },
  {
    id: "A3", competency: "Priorities / time / stress", story: "A3", burnGroup: null,
    questions: [
      "Tell me about a time you had competing priorities.",
      "How do you handle multiple deadlines at once?",
      "Tell me about a time you had to manage your time under pressure.",
      "How do you handle stress?"
    ],
    substrate: "For three years his Centennial program and full-time Frito-Lay delivery route overlapped. On a midterm day with a fixed exam time, he had a full route. The route schedule publishes the day before, so he planned ahead: the first store opened late (receiving at 7), the second and third had night receiving, so he reordered the load to hit stores 2 and 3 before store 1 opened, buying hours. He finished early enough to make the exam, texted his manager for a longer break (trust was there from running routes efficiently), and deferred anything without a customer-facing deadline. He also coped by narrowing his horizon to just today and tomorrow, because holding the whole calendar in mind generated noise.",
    probes: [
      "How did you decide what could be deferred and what couldn't?",
      "Did anything slip? How did you handle that?",
      "How did you manage the conversation with your manager?",
      "Is narrowing the horizon a deliberate method for you, or just that day?"
    ]
  },
  {
    id: "A4", competency: "Stakeholder translation", story: "A4", burnGroup: "media",
    questions: [
      "Tell me about a time you worked with a non-technical stakeholder.",
      "Tell me about a time you translated someone's need into a technical solution.",
      "Tell me about a time a user wasn't sure what they actually needed.",
      "Tell me about a time you went beyond what was literally asked."
    ],
    substrate: "Covering a media coordinator role, the executive director wanted ceiling-mounted cameras that rotate between angles; the team was stuck and tense. He volunteered to visit professional camera stores and studios in person and bring back options. He learned the literal request wasn't really doable — pro multi-angle is a whole workflow (equipment, lighting, positioning), and ceiling-mounting isn't how it's done. One studio offered a ~$30k custom build, but it meant replacing equipment they already had. He came back with no obvious next step — until a casual conversation surfaced that the ED really wanted it 'done properly,' a real professional setup (he mentioned cables everywhere, the hazard, the look). That reframed it. He built a setup using two existing cameras at different angles with switching, routed cables behind structures with cable management, and added studio lighting. Approved, unchanged after.",
    probes: [
      "How did you figure out what he actually wanted versus what he asked for?",
      "Why not just attempt the literal request?",
      "What did the final solution cost versus the $30k option?",
      "How did you handle bringing 'this isn't doable as asked' back to the room?"
    ]
  },
  {
    id: "A5", competency: "Initiative / data privacy", story: "A5", burnGroup: null,
    questions: [
      "Tell me about a time you took initiative outside your role.",
      "Tell me about a time you acted on something without being asked.",
      "Tell me about a time you handled sensitive data.",
      "Tell me about a time you identified a risk others had missed."
    ],
    substrate: "As a caller at a small nonprofit (~2019, his first computer-work job), he had full CRM access from day one — donor records, financials, everything — which felt off, but he wasn't sure it was his place to act. After moving into CRM administration there, the org began hiring ~20 callers for a campaign, all slated for the same full access. He remembered the concern, checked what the permission settings allowed, and proposed to his manager role-based restrictions matching what each role needed: no visibility into donations/finances, and donor-list access limited to each caller's assigned list, not the full database. Manager agreed it had to be in place before onboarding; the tech team implemented his spec; restrictions applied to new and existing callers. He also later walked the MD through concrete broad-access risks, and data security got taken more seriously there.",
    probes: [
      "What were the exact restrictions you proposed?",
      "How did you get your manager's buy-in?",
      "What specifically could have gone wrong with the original setup?",
      "How did you balance security against making callers' work harder?"
    ]
  },
  {
    id: "A6", competency: "Mistake / accountability", story: "A6", burnGroup: null,
    questions: [
      "Tell me about a mistake you made.",
      "Tell me about a time something went wrong on your watch.",
      "Tell me about a time you took ownership of a problem.",
      "Tell me about a time you improved a process after something went wrong."
    ],
    substrate: "He coordinated a weekly newsletter (100k+ subscribers) and had standing approval to send without sign-off. One issue included a graphic telling people to mark their calendars for a large event; the date on the graphic was wrong, he missed it in review, and sent it. It reached him through his manager (he's unsure whether she caught it or senior management flagged it). He acknowledged it immediately, apologized, proposed a corrected version, got approval, marked the subject 'Corrected,' and resent. Root cause: he was leaving too much of the review to the end. He fixed it by breaking the review into stages — content before it went to the designer, the graphic as soon as it returned, the full newsletter before sending.",
    probes: [
      "How did you discover the mistake?",
      "What exactly did you change in your process?",
      "Did the new process get tested — did it work?",
      "How did you own it in the moment?"
    ]
  },
  {
    id: "A7", competency: "Adaptability / learning fast", story: "A7", burnGroup: "media",
    questions: [
      "Tell me about a time you had to learn a new technology or system quickly.",
      "Tell me about a time you took on something outside your comfort zone.",
      "Tell me about a time you stepped into a role you had no background for."
    ],
    substrate: "Asked to cover a media coordinator role with no media background (they couldn't find a dedicated hire). The scope was large: cameras, microphones, the mixer, the streaming platform, working out angles, building setups. He learned it from professionals — went to equipment shops and studios, asked how they'd approach each piece, compared answers — then iterated: set up, see where it fell short, adjust, run again, until each part held. He documented everything as he went (to avoid redoing work and to leave something for the next person); that became the actual equipment/workflow documentation. The streaming setup ran the rest of his tenure and the docs became the next person's training.",
    probes: [
      "How did you actually learn each piece?",
      "What was the hardest part to get working?",
      "Walk me through the test-and-adjust loop on one component.",
      "What did the documentation you left cover?"
    ]
  },
  {
    id: "A8", competency: "Service orientation / compassion under a line", story: "A8", burnGroup: "interpretation",
    questions: [
      "Tell me about a time you dealt with a difficult person while holding a policy line.",
      "Tell me about a time you served someone while having to enforce a rule.",
      "Tell me about a time you balanced doing right by a person with following the standard."
    ],
    substrate: "As a certified interpreter, in a session with a Toronto police division, interpreting for a woman in her language. He set ground rules at the start: everything translated exactly, no side conversations — what keeps the interpreter impartial and the record accurate. Through the session she kept trying to talk to him directly (understandable — he was likely the only one who spoke her language, in an uncomfortable setting); he translated each comment out loud per the standard. After it ended she tried to continue personally; he had to decline, but how mattered. A blunt 'I'm not allowed' would wall her off when she was already vulnerable; he said 'this will get both of us in trouble,' framing it as two people in the same situation rather than her being shut down by an institution. She took it well. His reflection: the job isn't only impartiality — you can hold the line completely and still treat the person like a person.",
    probes: [
      "How do you keep impartiality in a charged setting like that?",
      "Why phrase it as 'both of us'?",
      "Was there a risk in saying that? How did you weigh it?",
      "How do you treat the person while still holding the standard?"
    ]
  },
  {
    id: "A8b", competency: "Integrity / ethical dilemma", story: "A8b", burnGroup: "interpretation",
    questions: [
      "Tell me about a time your integrity was tested.",
      "Tell me about a time you were pressured to cut a corner.",
      "Tell me about an ethical dilemma you faced at work."
    ],
    substrate: "Interpreting in a criminal court session. The person he was interpreting for was describing a physical object, and one detail wasn't coming through clearly; he was asked to repeat it several times, got frustrated, and made personal, off-topic comments to the interpreter. The standard is everything translated as said, without modification — so he translated all of it, including the side comments, to the judge. The backup interpreter on the case suggested he clean up the unclear parts to move things along. That would be outside the standard, so he declined: it would have been smoother for everyone, but the record has to be what was actually said — the entire reason an interpreter is in the room; if he starts improving people's words, nobody (including the court) can rely on the record. The session ran longer, and the record stayed accurate.",
    probes: [
      "Why decline the backup interpreter's suggestion — it would've helped everyone?",
      "What exactly was at stake if you'd smoothed it over?",
      "What did holding the line cost you in that moment?"
    ]
  },
  {
    id: "A9", competency: "Teamwork / leadership / coaching", story: "A9", burnGroup: "coaching",
    questions: [
      "Tell me about a time you led a team.",
      "Tell me about a time you coached someone who was struggling.",
      "Tell me about a time you motivated others.",
      "Tell me about a project you managed end to end."
    ],
    substrate: "He led a nonprofit's annual donor calling campaign one year — ~20 part-time callers, mostly new, reporting up to the managing director. Cold-calling for donations and getting rejected most of the time is hard, and several callers were struggling and discouraged early. He focused on the ones having the hardest time: sat with them, listened to their calls, diagnosed where it went sideways — for some it was the opening (losing the person in the first seconds), for others the ask itself (softening it until it disappeared). He showed them what was working for the strong callers, adjusted their approach, had them try it next round. Most came around; some of the early strugglers became among the strongest; the campaign hit its target. His reflection: what moved it wasn't his own calls, it was getting the strugglers to where they could do it themselves.",
    probes: [
      "How did you coach them specifically — what did you change?",
      "What exactly were you diagnosing in their calls?",
      "How many improved, and what was the campaign result?",
      "How would you describe your leadership style from that?"
    ]
  },
  {
    id: "A10", competency: "Training / knowledge transfer", story: "A10", burnGroup: "reporting",
    questions: [
      "Tell me about a time you trained or instructed someone.",
      "Tell me about a time you developed training or documentation.",
      "How do you transfer knowledge so it doesn't depend on you?"
    ],
    substrate: "He'd built a monthly reporting methodology that initially lived only in his head, producing a financial figure reported to senior management — so it couldn't stay tacit; the number had to come out right if he was away or left. He wrote it up step by step, in the order you actually do it, with what each step is FOR (not just what to click) — important because the method had spots where the intuitive move produces a wrong number, so people needed the 'why' or they'd drift back. He trained staff live, had them produce the figure themselves while he watched, then run it without him and match his result. It became the standard, reproducible without him. This became a habit — caller training, written procedures for handoffs; he tried to leave anything he ran in a runnable state.",
    probes: [
      "How did you verify they actually retained it?",
      "What made the documentation good versus just present?",
      "How many people did you train, across what functions?"
    ]
  },
  {
    id: "A11", competency: "Being wrong / external vendor", story: "A11", burnGroup: "being-wrong",
    questions: [
      "Tell me about a time you received difficult feedback.",
      "Tell me about a time you worked with an external vendor or contractor.",
      "Tell me about a time you managed scope with someone you'd hired.",
      "Tell me about a time you were wrong about something at work."
    ],
    substrate: "Running his e-commerce business, he hired a freelance web developer to build the site (homepage, product pages, purchase flow). With no technical background then, he gave design/feature direction and kept rejecting her delivered versions over several rounds — briefly wondering if he'd hired the wrong person. What turned it: she asked what websites he liked; he sent Apple and Samsung plus a feature list. Instead of trying to build that, she walked him through what those sites actually are — team sizes, what individual features cost, that big companies have whole departments for things he was listing as line items. He immediately understood the gap was his own understanding of what he was asking for at his budget. They restructured: she led on technical feasibility/budget, he led on content/look/message; it came together fast. She used the site as a portfolio piece and stayed available. Now he's usually on the other side — gathering requirements from people who don't know what they're asking for — and being that person makes him more patient.",
    probes: [
      "What specifically were you getting wrong?",
      "How did she reframe it for you?",
      "How did you restructure the working relationship?",
      "What did you carry forward from being on that side?"
    ]
  },
  {
    id: "A12", competency: "Changed approach / recent analytical work", story: "A12", burnGroup: null,
    questions: [
      "Tell me about a recent time you learned something that changed your work.",
      "Tell me about a time you had to change your approach mid-project.",
      "Walk me through one of your recent projects.",
      "Tell me about a time you caught a problem in your own work."
    ],
    substrate: "A personal GIS project: spatial analysis of cycling-infrastructure access in London using the City's open data. Original plan: access buffers around the bike network at 200/400/800m, measuring how much of the city has comfortable infrastructure within reach. Right before committing, he tried to defend the distances out loud and realized the honest source was 'posts I read online' — uncitable. Rather than build on an indefensible foundation, he stopped. Over the next days he checked two questions: had anyone used those distances for cycling specifically (basically no — they come from walking research applied loosely), and was there a Canadian standard (yes — Can-BICS, adopted by Statistics Canada, and already applied to London specifically, so not theoretical). He followed citations to the source papers and the classification guide, rebuilt his tiers around the standard, and replaced his buffer distances with supported ones. He caught a parallel scope problem — three more analysis angles queued, each needing data he didn't have — the same 'building on unchecked foundations' mistake at scale — so he split the project into a phase one on data already in hand, with the rest sequenced by data availability. The methodology is now defensible (every number has a citation), and the 'defend my own numbers out loud before anyone else can' check stuck as a habit.",
    probes: [
      "What is Can-BICS, and why did it settle the buffer question?",
      "Where did the original 200/400/800 come from, and why was that a problem?",
      "How did you split the scope, and why?",
      "What did you find about the open data itself?"
    ]
  }
];
