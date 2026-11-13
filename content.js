// Weekly lecture content. Fill in each week after its guest lecture.
// Any field left out falls back to the [bracketed] placeholder in DEFAULTS.
// Optional: bio (a "Meet the guest speaker" card) and chain (a numbered step diagram).
// Leave quiz: [] to show "Still brewing…". A quiz is 5 questions shaped like:
//   { q: 'Question?', options: ['A', 'B', 'C', 'D'], answer: 0, why: 'Short explanation.' }
window.COFFEE_CONTENT = {
  1: {
    date: '9 October 2026',
    speaker: 'Yibo, Nirvan & Rishabh',
    role: 'LaunchLab',
    title: 'Vibe Coding: Claude Design, Claude Code, GitHub and Vercel',
    bio: {
      label: 'MEET THE GUEST SPEAKERS',
      initials: 'LL',
      photo: {
        src: 'assets/week1-launchlab.jpg',
        alt: 'Yibo, Nirvan and Rishabh presenting the LaunchLab session at the front of the ESSEC lecture room',
        caption: 'Yibo, Nirvan and Rishabh presenting LaunchLab to our class',
      },
      tagline: 'Three young builders teaching us to go from idea to live website in one session',
      roles: ['Yibo', 'Nirvan', 'Rishabh'],
      cols: [
        { label: 'Part 1 · Design and build', text: 'Design the front end in Claude Design, prompt it properly, then hand it off to Claude Code to build the real site.' },
        { label: 'Part 2 · Store and ship', text: 'Put the code on GitHub, connect the repo to Vercel, and every push updates the live site.' },
        { label: 'Part 3 · Give it a memory', text: 'Why a plain site forgets every visitor, how logging in works, and how Supabase adds users and a database.' },
        { label: 'Examples they showed', text: 'What you can build this way: Snapiq, a screenshot Chrome extension for students, and Doq.world, a competition finder for high school students.' },
      ],
      focus: ['Claude Design', 'Claude Code', 'GitHub', 'Vercel', 'Supabase'],
    },
    chainTitle: 'From idea to live site',
    chain: [
      { role: 'Design', job: 'Describe the look in Claude Design, no code' },
      { role: 'Hand off', job: 'Share → Handoff to Claude Code' },
      { role: 'Build', job: 'Claude Code writes, runs and debugs the files' },
      { role: 'Push', job: 'Commit and push the code to GitHub' },
      { role: 'Deploy', job: 'Vercel turns the repo into a live link' },
    ],
    takeaways: [
      'Design the front end first. Claude Design builds the visual shell of a site from a description, without writing any code.',
      'A vague prompt gets a vague site. A strong prompt gives a role, a goal, a target audience, the pages you need, the design style, the output you want and the key features.',
      'Hand off, don’t rebuild. Share → Handoff to Claude Code sends the finished design straight into Claude Code, which reads the whole project, runs commands and fixes its own errors.',
      'GitHub stores, shares and lets a team collaborate. A commit saves a snapshot on your computer, a push sends it to GitHub, and a pull request lets teammates review changes before they are merged.',
      'GitHub holds the code but is not a website yet. Vercel connects to the repo once, rebuilds the live site on every push, and gives every pull request its own preview link.',
      'Three files to remember: index.html for the words and structure, styles.css for the look, and script.js for what happens when someone clicks.',
      'A plain site forgets everyone and only knows its own files. Logging in is just an API call, and Supabase adds sign-ups, logins and a database.',
    ],
    reflection: 'This was the most hands-on session so far. In one session, three young builders took us from describing a website in plain English to having it live on the internet. Their point about prompting stuck with me most: when the result is bad, it is often the prompt and not the model. The structured prompt they showed reads a lot like a creative brief, with a role, a goal, an audience and the deliverables, which made the whole thing feel familiar as a marketer. I also liked that they were honest about the limits. A site built this way looks finished but forgets everyone the moment they close the tab, and real products need a backend for that.',
    connection: 'This website is my homework from this session. I designed it in Claude Design, handed it off to Claude Code, and it now lives on GitHub, following the same design, build and push steps they showed us. At Cycle Pure Agarbatti I kept our Shopify storefront updated, and Shopify quietly handled the hosting, logins and checkout. This session showed me what sits underneath a platform like that.',
    question: 'If anyone can ship a working website in an afternoon, what makes one brand’s site stand out: the idea, the prompt, or the taste behind the design?',
    quote: '“From now on, you never upload anything again.” On connecting GitHub to Vercel, so every push updates the live site.',
    quiz: [
      { q: 'In Claude Design, which option sends your finished design to Claude Code?', options: ['Export as PDF', 'Send to Canva', 'Handoff to Claude Code', 'Duplicate as template'], answer: 2, why: 'It sits in the Share menu and is the bridge that turns your design into a real, working site.' },
      { q: 'What does a commit do?', options: ['Publishes the site to a public link', 'Saves a snapshot of your changes on your computer', 'Asks teammates to review your code', 'Copies someone else’s repo to your account'], answer: 1, why: 'A commit saves locally, not on GitHub. You need a push to send it up.' },
      { q: 'What is the difference between GitHub and Vercel?', options: ['They do the same thing', 'GitHub hosts the live site, Vercel stores the code', 'GitHub stores the code, Vercel builds it and hosts it at a public link', 'Vercel is only for pull requests'], answer: 2, why: 'GitHub keeps every file and version. Vercel reads the repo and turns it into a website that updates on every push.' },
      { q: 'Which file do you open to make your main button orange?', options: ['index.html', 'styles.css', 'script.js', 'README.md'], answer: 1, why: 'styles.css holds the look: colours, fonts, spacing and how it changes on a phone.' },
      { q: 'Your Wordle clone forgets every player when they close the tab. What did the speakers suggest?', options: ['Add more pages', 'Use a bigger font', 'Add a backend like Supabase for logins and a database', 'Push to GitHub more often'], answer: 2, why: 'A plain site only knows its own files. Supabase adds sign-ups, logins and a database to remember users.' },
    ],
  },

  2: {
    date: '30 October 2026',
    speaker: 'Nick Goh',
    role: 'CEO, INSPIRO Consulting · CMO, Yellow Pages Singapore',
    title: 'Building an AI Marketing Team',
    bio: {
      initials: 'NG',
      photo: {
        src: 'assets/week2-class.jpg',
        alt: 'Nick Goh taking a selfie with the Digital Platforms class in the lecture room',
        caption: 'Nick Goh with our Digital Platforms class',
      },
      tagline: 'Marketing strategist · Business leader · AI practitioner & educator',
      roles: ['CEO, INSPIRO Consulting', 'CMO, Yellow Pages Singapore', 'Marketing Lead, YP Academy'],
      cols: [
        { label: 'Career experience', text: 'Agency leadership across Lowe & Partners, Euro RSCG (now Havas) and local agencies.' },
        { label: 'Selected brands', text: 'SAP · Red Hat · Prudential · UOB · Singapore International Foundation · Habitat for Humanity' },
        { label: 'Credentials & education', text: 'MSc in Marketing (Distinction), King’s College London. Fellow, Chartered Institute of Marketing (UK). ACTA & DACE certified. Trainer at SMU Academy, SUTD Academy, Singapore Business Federation and the ASEAN x ROK MSME Women’s Programme.' },
        { label: 'Industry recognition', text: 'Judge and juror: Singapore Media Awards, Effie Awards Singapore, Next Gen, Prestige Brand Awards and Made in Singapore Brand Awards.' },
      ],
      focus: ['Brand Strategy', 'Consumer Behaviour', 'Digital Marketing', 'AI Solutions'],
    },
    chain: [
      { role: 'Brief Writer', job: 'Drafts the brief' },
      { role: 'Brief Validator', job: 'New chat, fresh eyes' },
      { role: 'Strategist', job: 'Digests the brief, shapes the Big Idea' },
      { role: 'You', job: 'Approve and save to the knowledge base', me: true },
      { role: 'Designer + Copywriter', job: 'KVs via Higgsfield, plus channel messaging' },
      { role: 'Reviewer', job: 'Checks brand voice' },
    ],
    takeaways: [
      'Build a fictitious brand team as one Project (here, LVMH and the LV Terra launch). Context is the knowledge base, so every step works from the same brief, brand guide and research.',
      'Six agents, one handoff chain: Brief Writer → Brief Validator → Strategist → you (approve and save to the knowledge base) → Designer + Copywriter → Reviewer.',
      'Each conversation is one team member, and each role is a reusable Claude Skill with its own overview and contents.',
      'Prompt with CRAFT: Context, Role, Activity, Format, Test.',
      'A messaging hierarchy is how you get what you want from your creative team.',
      'The workflow starts with an email: a scheduled task (Marketing Brief Builder, daily at 6:48 PM) picks up the brief from Gmail and drafts it.',
      'Validate in a fresh chat. The Brief Validator gets fresh eyes, and anything it cannot verify stays marked [to verify] instead of being invented.',
      'Production went beyond Claude: Higgsfield (Cinema Studio) was connected to create the storytelling scene, and ChatGPT came in alongside it.',
      'Score the work like an agency. A Creative Review Scorer rated each execution through BBH, Ogilvy and McCann lenses: the hand-on-the-clasp close-up (6.7/10) beat the desert Story (5.7) and the feed post (4.3).',
    ],
    reflection: 'What stayed with me is that the AI did not replace the marketing team, it mirrored one. Nick split the work the way an agency would, gave every role one clear job and one output, and kept a human checkpoint in the middle of the chain. The opening headlines, with companies shifting jobs toward AI and WPP folding Ogilvy, VML and AKQA into a single creative banner, made it clear that agency structures are changing. The marketers who can design and direct workflows like this will matter more than those who only produce assets. I also liked that the system was honest about its limits: unverified claims stayed flagged, and the scorer was tough on its own work.',
    connection: 'At Cycle Pure Agarbatti I used AI to create lifestyle imagery for 70+ products and kept our Shopify storefront updated, but every step was a separate, one-off prompt. This talk showed me how to chain those steps: a brief skill, a validator, a visual concept skill and a reviewer that checks brand voice, so the output stays consistent instead of starting from zero each time.',
    question: 'If an AI scorer trained on agency lenses grades the work, who decides when the lower-scoring idea is actually the braver one?',
    quote: '“Nothing to explain.” The Big Idea the AI team built for the fictional LV Terra launch.',
    quiz: [
      { q: 'In the handoff chain, which agent critiques the draft brief in a fresh chat?', options: ['Strategist', 'Brief Validator', 'Reviewer', 'Copywriter'], answer: 1, why: 'It checks objective, audience, message and metric with fresh eyes, then gives a verdict and top fixes.' },
      { q: 'Where does the human sit in the six-step chain?', options: ['Only at the very end', 'Nowhere, it is fully automated', 'Step 4: approve and save to the knowledge base', 'Step 1: writing the brief by hand'], answer: 2, why: 'After the Strategist shapes the Big Idea, you approve it and save it before production starts.' },
      { q: 'What kicked off the workflow automatically?', options: ['A Slack message', 'A scheduled task reading an emailed brief', 'A Google Form', 'A manual prompt every morning'], answer: 1, why: 'The Marketing Brief Builder ran daily at 6:48 PM and picked up the brief from Gmail.' },
      { q: 'Which tool did the production team use to create the key visuals?', options: ['Canva', 'Higgsfield', 'Photoshop', 'Figma'], answer: 1, why: 'The Designer / Art Director used connectors such as Higgsfield (Cinema Studio) to generate KV concepts.' },
      { q: 'Which execution got the highest creativity score?', options: ['The 3-frame desert Story', 'The full-length feed post', 'The hand-on-the-clasp close-up', 'The TikTok video'], answer: 2, why: 'It scored 6.7/10; the moment just before she opens the bag carries desire and invites you to see Terra.' },
    ],
  },

  3: { quiz: [] },
  4: { quiz: [] },
};
