export interface AlbertaUnit {
  title: string;
  outcomes: string[];
}

export type AlbertaGradeBand = 'elementary' | 'junior_high' | 'high_school' | 'custom';

export interface AlbertaCourse {
  id: string;
  name: string;
  gradeLabel: string;
  band: Exclude<AlbertaGradeBand, 'custom'>;
  subject: string;
  examNote?: string;
  units: AlbertaUnit[];
}

export const ALBERTA_HIGH_SCHOOL_COURSES: AlbertaCourse[] = [
  // ============================================================================
  // SOCIAL STUDIES (10-1, 10-2, 10-4, 20-1, 20-2, 20-4, 30-1, 30-2)
  // ============================================================================
  {
    id: 'ab_soc_10_1',
    name: 'Social Studies 10-1',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Social Studies 10-1 academic stream: emphasize critical perspective analysis and source interpretation.',
    units: [
      {
        title: 'Related Issue 1: Should globalization shape identity?',
        outcomes: [
          '1.1–1.4 Individual & collective identity: traditions, language, beliefs, and relationship to the land',
          '1.5 Dimensions of globalization: economic, social, political, and environmental forces',
          '1.6 Media, communications technology, and transnational corporations shaping identity',
          '1.7 Challenges to identity: assimilation, homogenization, marginalization, and accommodation',
          '1.8–1.9 Opportunities for identity: hybridization, cultural revitalization, and Francophone/Indigenous languages',
        ],
      },
      {
        title: 'Related Issue 2: Should contemporary society respond to legacies of historical globalization?',
        outcomes: [
          '2.1–2.5 Foundations of historical globalization: Silk Road, mercantilism, capitalism, Industrial Revolution',
          '2.6–2.7 Imperialism, Eurocentrism, and cultural contact between Indigenous peoples and Europeans',
          '2.8–2.9 Historical globalization in Canada: Fur Trade, Numbered Treaties, and the Indian Act',
          '2.10–2.11 Residential schools, Sixties Scoop, and intergenerational legacies on Indigenous peoples',
          '2.12–2.13 Contemporary responses: TRC Calls to Action, land claims, and global legacies (e.g., Rwanda)',
        ],
      },
      {
        title: 'Related Issue 3: Does globalization contribute to sustainable prosperity for all people?',
        outcomes: [
          '3.1–3.4 Contemporary economic globalization: Bretton Woods, IMF, World Bank, GATT/WTO',
          '3.5–3.6 Economic thinkers & policies: Keynes vs. Hayek/Friedman, trade liberalization, privatization',
          '3.7 Impacts on workers, outsourcing, containerization, and transnational corporations',
          '3.8–3.9 Ecological footprint, resource stewardship, climate change, and prosperity indicators (GDP vs. HDI)',
        ],
      },
      {
        title: 'Related Issue 4: Should I, as a citizen, respond to globalization?',
        outcomes: [
          '4.1–4.4 Quality of life, human rights, and democratization (UDHR, Charter of Rights & Freedoms)',
          '4.5–4.7 Impacts of globalization on women, children, labour standards, and global inequality',
          '4.8–4.9 Global citizenship, civic responsibilities, consumer activism, and NGOs',
          '4.10–4.11 Evaluating individual, corporate, and government responses to global issues',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_10_2',
    name: 'Social Studies 10-2',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Social Studies 10-2 stream: clear, accessible source analysis grounded in concrete real-world examples.',
    units: [
      {
        title: 'Related Issue 1: Should globalization shape identity? (Living in a Globalizing World)',
        outcomes: [
          '1.1–1.4 Expressing personal and group identities through language, traditions, and community',
          '1.5 Everyday examples of globalization in clothing, food, music, sports, and social media',
          '1.6 How media and global brands influence local cultures and youth identity',
          '1.7–1.9 Protecting and revitalizing Francophone, First Nations, Métis, Inuit, and multicultural identities',
        ],
      },
      {
        title: 'Related Issue 2: Should people in Canada respond to legacies of historical globalization?',
        outcomes: [
          '2.1–2.5 Early global trade, European expansion, and imperialism in North America',
          '2.6–2.8 First contact, the Fur Trade, Numbered Treaties, and the Indian Act',
          '2.9–2.10 Residential schools and lasting impacts on Indigenous families and communities',
          '2.11–2.12 Reconciliation, apologies, land claims, and rebuilding Indigenous languages',
        ],
      },
      {
        title: 'Related Issue 3: Does globalization contribute to sustainable prosperity for all people?',
        outcomes: [
          '3.1–3.4 Free trade, outsourcing, global supply chains, WTO, World Bank, and IMF',
          '3.5–3.6 Winners and losers of economic globalization: consumers, workers, developing nations',
          '3.7–3.9 Environmental impacts, ecological footprint, fair trade, and balancing growth with sustainability',
        ],
      },
      {
        title: 'Related Issue 4: Should I, as a citizen, respond to globalization?',
        outcomes: [
          '4.1–4.4 Human rights, quality of life, and comparing living standards worldwide',
          '4.5–4.7 Global issues affecting youth, workers, and access to clean water/education',
          '4.8–4.10 Taking responsible civic action as consumers, volunteers, and Canadian citizens',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_10_4',
    name: 'Social Studies 10-4 (K&E)',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Knowledge & Employability (10-4): direct, accessible language and practical everyday connections.',
    units: [
      {
        title: '10-4.1 Globalization & Personal/Community Identity',
        outcomes: [
          'Personal & community identity: family, language, interests, and Alberta heritage',
          'How global brands, social media, and pop culture connect people worldwide',
          'Respecting diverse cultures and preserving local traditions',
        ],
      },
      {
        title: '10-4.2 Impacts of Historical Globalization in Canada',
        outcomes: [
          'Early contact, the Fur Trade, and cultural exchange in Canada',
          'Numbered Treaties, residential schools, and why reconciliation matters today',
        ],
      },
      {
        title: '10-4.3 Economic Globalization & Everyday Life',
        outcomes: [
          'Where everyday products come from: global supply chains and local jobs',
          'Smart consumer choices, fair trade, and protecting the local environment',
        ],
      },
      {
        title: '10-4.4 Active Citizenship & Community Roles',
        outcomes: [
          'Basic human rights, Canadian rights & responsibilities, and community involvement',
          'Practical ways young citizens can respond to local and global issues',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_20_1',
    name: 'Social Studies 20-1',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Social Studies 20-1 academic stream: analytical stems, historical case studies, and national perspectives.',
    units: [
      {
        title: 'Related Issue 1: To what extent should nation be the foundation of identity?',
        outcomes: [
          '1.1–1.4 Understandings of nation vs. nation-state (linguistic, ethnic, cultural, religious, geographic, civic)',
          '1.5–1.6 Shaping of nationalism: French Revolution (Estates-General, Reign of Terror, Napoleon)',
          '1.7–1.8 Expressions of nationalism in Canada (Québécois, First Nations, Métis, civic Canadian)',
          '1.9–1.11 Contending nationalist and non-nationalist loyalties (regionalism, religion, environment, globalism)',
        ],
      },
      {
        title: 'Related Issue 2: To what extent should national interest be pursued?',
        outcomes: [
          '2.1–2.4 National interest, foreign policy, and domestic policy (prosperity, security, beliefs/values)',
          '2.5–2.6 Nationalism & WWI / Interwar period: Treaty of Versailles, League of Nations, appeasement',
          '2.7–2.8 Ultranationalism, propaganda, indoctrination, and totalitarian regimes (Nazi Germany, Japan, USSR)',
          '2.9 Crimes against humanity and genocide (Holocaust, Holodomor, Armenian Genocide, Rwanda)',
          '2.10–2.11 Self-determination and decolonization (India, Quebec sovereignty, Indigenous self-government, Nunavut)',
        ],
      },
      {
        title: 'Related Issue 3: To what extent should internationalism be pursued?',
        outcomes: [
          '3.1–3.4 Motives for internationalism (peace & security, economic stability, humanitarianism, self-determination)',
          '3.5–3.6 Spectrum of foreign policy: unilateralism, bilateralism, multilateralism, supranationalism',
          '3.7–3.8 International organizations (UN, WHO, NATO, EU, WTO, Arctic Council, La Francophonie)',
          '3.9 Contemporary global challenges: climate change, poverty, debt, disease, conflict, human rights',
        ],
      },
      {
        title: 'Related Issue 4: To what extent should individuals and groups in Canada embrace a national identity?',
        outcomes: [
          '4.1–4.4 Historical visions of Canada (Confederation, Responsible Government, CPR, Official Bilingualism)',
          '4.5–4.6 Multiculturalism, reasonable accommodation, Charter of Rights, and pluralistic civic identity',
          '4.7–4.8 Francophone perspectives (Quiet Revolution, Bill 101, Meech Lake) and Western alienation',
          '4.9 Indigenous perspectives on Canadian identity, treaties, sovereignty, and reconciliation',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_20_2',
    name: 'Social Studies 20-2',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Social Studies 20-2 stream: clear vocabulary, accessible case examples, and structured perspective comparison.',
    units: [
      {
        title: 'Related Issue 1: Should nation be the foundation of identity?',
        outcomes: [
          '1.1–1.4 What makes a nation: shared language, culture, land, history, and civic values',
          '1.5–1.6 The French Revolution and the birth of modern nationalism',
          '1.7–1.9 Competing loyalties: balancing regional, cultural, religious, and national loyalties',
        ],
      },
      {
        title: 'Related Issue 2: Should nations pursue national interest?',
        outcomes: [
          '2.1–2.4 National interest: security, economy, and values in government decisions',
          '2.5–2.7 From nationalism to ultranationalism: WWI, Treaty of Versailles, rise of dictatorships',
          '2.8–2.9 Ultranationalism, propaganda, and crimes against humanity (Holocaust, Rwanda, Holodomor)',
          '2.10 National self-determination case studies in Canada and worldwide',
        ],
      },
      {
        title: 'Related Issue 3: Should internationalism be pursued?',
        outcomes: [
          '3.1–3.4 Why countries cooperate: peacekeeping, trade, disaster relief, and global health',
          '3.5–3.7 International organizations: UN, NATO, EU, WHO, and NGOs (Red Cross, MSF)',
          '3.8–3.9 Evaluating successes and limits of internationalism on global issues',
        ],
      },
      {
        title: 'Related Issue 4: Should individuals and groups in Canada embrace a national identity?',
        outcomes: [
          '4.1–4.5 Symbols, institutions, and competing visions of Canadian national identity',
          '4.6–4.8 Perspectives of Indigenous peoples, Francophones, immigrants, and Western Canada',
          '4.9 Building an inclusive national identity in a diverse country',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_20_4',
    name: 'Social Studies 20-4 (K&E)',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Knowledge & Employability (20-4): accessible reading level with clear civic and Canadian identity contexts.',
    units: [
      {
        title: '20-4.1 Understandings of Nation & Identity',
        outcomes: [
          'Shared symbols, languages, geography, and civic values that unite communities',
          'Personal, community, and national loyalties in everyday Canadian life',
        ],
      },
      {
        title: '20-4.2 Pursuit of National Interest',
        outcomes: [
          'How governments balance jobs, safety, and values when making national decisions',
          'How extreme nationalism and propaganda lead to conflict and human rights abuses',
        ],
      },
      {
        title: '20-4.3 International Cooperation & Global Connections',
        outcomes: [
          'Canada’s role in peacekeeping, humanitarian aid, trade, and the United Nations',
          'Working with other nations on shared challenges like climate and health',
        ],
      },
      {
        title: '20-4.4 Canadian National Identity & Diversity',
        outcomes: [
          'Official bilingualism, multiculturalism, and regional identities across Canada',
          'First Nations, Métis, and Inuit perspectives on Canadian identity and citizenship',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_30_1',
    name: 'Social Studies 30-1 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Align strictly with Alberta Social Studies 30-1 Diploma Exam standards: complex source analysis, political/economic thinkers, and ideological evaluation.',
    units: [
      {
        title: 'Related Issue 1: To what extent should ideology be the foundation of identity?',
        outcomes: [
          '1.1–1.4 Factors shaping beliefs, values, and ideology (culture, class, religion, environment, media)',
          '1.5–1.6 Individualism vs. collectivism: rule of law, private property, economic freedom vs. cooperation, public property, collective responsibility',
          '1.7 Classical liberalism & thinkers (Hobbes, Locke, Montesquieu, Adam Smith, John Stuart Mill)',
          '1.8 Evolution from classical to modern liberalism: Industrial Revolution, labour unions, welfare state, universal suffrage',
          '1.9–1.10 Contemporary challenges to liberalism (Indigenous perspectives, environmentalism, neo-conservatism)',
        ],
      },
      {
        title: 'Related Issue 2: To what extent is resistance to liberalism justified?',
        outcomes: [
          '2.1–2.5 Early reactions to classical liberalism: Luddites, Chartists, Utopian Socialists, Marxism, Classical Conservatism (Burke)',
          '2.6–2.7 Totalitarian rejection of liberalism: Communism in the USSR (Lenin, Stalin) & Fascism in Nazi Germany (Hitler)',
          '2.8 Techniques of dictatorship: propaganda, terror, scapegoating, single-party rule, censorship, controlled participation',
          '2.9–2.10 Cold War conflict: containment, Truman Doctrine, Marshall Plan, NATO/Warsaw Pact, proxy wars, deterrence, détente',
          '2.11–2.13 Mixed economies & democratic socialism (Keynesianism, Great Depression, New Deal, Hayek/Friedman, Reaganomics/Thatcherism)',
        ],
      },
      {
        title: 'Related Issue 3: To what extent are the principles of liberalism viable?',
        outcomes: [
          '3.1–3.4 Direct vs. representative democracy, parliamentary vs. presidential systems, electoral systems (FPTP vs. PR)',
          '3.5–3.6 Economic spectrum in practice: free market, welfare capitalism, mixed economy, command economy',
          '3.7–3.8 Illiberal practices in liberal democracies: War Measures Act, internment camps, Indian Act, Patriot Act',
          '3.9–3.10 Contemporary challenges: climate change, pandemics, terrorism, poverty, and digital privacy',
        ],
      },
      {
        title: 'Related Issue 4: To what extent should my actions as a citizen be shaped by an ideology?',
        outcomes: [
          '4.1–4.5 Rights, roles, and responsibilities of citizens in liberal democracies',
          '4.6–4.7 Respecting minority & collective rights (Charter, Official Languages, Indigenous rights)',
          '4.8–4.10 Civic engagement, civil disobedience, anti-war/civil rights movements, and humanitarian action',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_30_2',
    name: 'Social Studies 30-2 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Align strictly with Alberta Social Studies 30-2 Diploma Exam standards: accessible source-based stems and clear comparisons of ideologies.',
    units: [
      {
        title: 'Related Issue 1: Should ideology be the foundation of identity?',
        outcomes: [
          '1.1–1.4 Beliefs, values, and factors that shape personal and group ideologies',
          '1.5–1.6 Individualism vs. collectivism: core principles and real-world examples',
          '1.7–1.9 Roots of liberalism and how classical liberalism shifted toward modern liberalism',
        ],
      },
      {
        title: 'Related Issue 2: Is resistance to liberalism justified?',
        outcomes: [
          '2.1–2.5 Responses to Industrial Revolution capitalism: socialism, labour unions, welfare capitalism',
          '2.6–2.8 Communism (USSR) and Fascism (Nazi Germany): totalitarian methods and rejection of liberal freedoms',
          '2.9–2.10 Cold War tensions: spheres of influence, containment, Berlin Wall, Cuban Missile Crisis, détente',
          '2.11–2.12 Comparing free-market, mixed, and command economies (Keynes vs. Hayek)',
        ],
      },
      {
        title: 'Related Issue 3: Are the values of liberalism viable?',
        outcomes: [
          '3.1–3.4 How democracies work: elections, political parties, interest groups, and accountability',
          '3.5–3.7 Balancing individual freedoms with public safety (Emergencies Act, Charter limits, historical internment)',
          '3.8–3.9 Modern challenges: healthcare, environment, inequality, and human rights',
        ],
      },
      {
        title: 'Related Issue 4: Should my actions as a citizen be shaped by an ideology?',
        outcomes: [
          '4.1–4.5 Roles and responsibilities of citizens in Canada',
          '4.6–4.8 Active citizenship: voting, advocacy, community action, and protecting human rights',
        ],
      },
    ],
  },

  // ============================================================================
  // ENGLISH LANGUAGE ARTS (10-1, 10-2, 10-4, 20-1, 20-2, 20-4, 30-1, 30-2)
  // ============================================================================
  {
    id: 'ab_ela_10_1',
    name: 'ELA 10-1',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Alberta ELA 10-1 academic stream: literary analysis, close reading, and critical essay foundations.',
    units: [
      {
        title: 'Short Stories & Literary Elements',
        outcomes: [
          'GO2.1–2.2 Plot structure, conflict types, point of view, and characterization (direct vs. indirect)',
          'GO2.2 Symbolism, irony (verbal, situational, dramatic), foreshadowing, and theme statements',
        ],
      },
      {
        title: 'Novel Study & Thematic Analysis',
        outcomes: [
          'GO2.2–2.3 Tracking character development, motif, setting/atmosphere, and socio-historical context',
          'GO4.1 Integrating textual evidence and formulating thesis-driven literary paragraphs',
        ],
      },
      {
        title: 'Shakespearean Drama (e.g., Romeo & Juliet / Macbeth)',
        outcomes: [
          'GO2.1 Elizabethan dramatic conventions: soliloquy, aside, iambic pentameter, and dramatic irony',
          'GO2.2 Tragic flaw, character foil, and interpreting figurative language in verse',
        ],
      },
      {
        title: 'Poetry & Poetic Devices',
        outcomes: [
          'GO2.2 Imagery, metaphor, simile, personification, allusion, tone, mood, and sound devices',
          'GO2.1 Analyzing poetic structure, shifts (volta), and speaker perspective',
        ],
      },
      {
        title: 'Non-Fiction, Rhetoric & Visual Literacy',
        outcomes: [
          'GO2.1 Author’s purpose, tone, audience, bias, and rhetorical appeals (ethos, pathos, logos)',
          'GO2.2 Visual composition, contrast, symbolism, and juxtaposition in photographs/editorial cartoons',
        ],
      },
      {
        title: 'Critical Essay & Grammar Conventions',
        outcomes: [
          'GO4.1 Thesis construction, ICE quotation integration, transitions, and paragraph unity',
          'GO4.2 Sentence variety, fixing comma splices/fragments, active voice, and MLA conventions',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_10_2',
    name: 'ELA 10-2',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Alberta ELA 10-2 stream: accessible literature, visual/media texts, and practical/personal communication.',
    units: [
      {
        title: 'Short Fiction & Personal Response',
        outcomes: [
          'GO1–GO2 Identifying plot, conflict, character traits, and main theme in accessible short fiction',
          'GO2.3 Connecting literary situations to personal experiences and real-world choices',
        ],
      },
      {
        title: 'Novel / Film Study & Character Connections',
        outcomes: [
          'GO2.2 Tracking character growth, turning points, and setting in a novel or feature film',
          'GO2.2 Analyzing film techniques: camera angles, lighting, music, and editing',
        ],
      },
      {
        title: 'Modern Drama & Dialogue',
        outcomes: [
          'GO2.1 Reading stage directions, dramatic structure, and subtext in modern plays',
          'GO2.2 Analyzing dialogue, character motivation, and interpersonal conflict',
        ],
      },
      {
        title: 'Poetry & Everyday Imagery',
        outcomes: [
          'GO2.2 Interpreting imagery, simile, metaphor, and figurative language in poems & song lyrics',
          'GO2.2 Identifying speaker attitude, mood, and everyday themes in poetry',
        ],
      },
      {
        title: 'Visual Literacy, Advertising & Non-Fiction',
        outcomes: [
          'GO2.1 Identifying main idea, supporting evidence, and author purpose in articles',
          'GO2.2 Analyzing target audience, persuasive techniques, and bias in ads & visual media',
        ],
      },
      {
        title: 'Functional Writing & Editing Skills',
        outcomes: [
          'GO4.1 Writing clear paragraphs, workplace emails, and structured business letters',
          'GO4.2 Editing for sentence boundaries, verb tense consistency, punctuation, and spelling',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_10_4',
    name: 'ELA 10-4 (K&E)',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Alberta Knowledge & Employability ELA 10-4: workplace reading, clear everyday writing, and practical comprehension.',
    units: [
      {
        title: 'Workplace & Functional Reading (Forms, Manuals, Schedules)',
        outcomes: [
          'Skimming, scanning, and extracting key details from workplace instructions, safety sheets, and schedules',
          'Understanding workplace vocabulary, abbreviations, and form fields accurately',
        ],
      },
      {
        title: 'Everyday Stories & Comprehension Strategies',
        outcomes: [
          'Predicting, summarizing main events, and identifying character motives in accessible narratives',
          'Using context clues to decode unfamiliar words',
        ],
      },
      {
        title: 'Visual & Media Messages',
        outcomes: [
          'Interpreting workplace signs, charts, infographics, and social media posts',
          'Distinguishing fact from opinion and spotting persuasive tactics in advertising',
        ],
      },
      {
        title: 'Clear Sentences, Emails & Practical Writing',
        outcomes: [
          'Writing polite workplace emails, short reports, and clear step-by-step instructions',
          'Editing for capitalization, punctuation, verb tense, and complete sentences',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_20_1',
    name: 'ELA 20-1',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Alberta ELA 20-1 academic stream: rigorous close reading, Shakespearean analysis, and Diploma-style literary essays.',
    units: [
      {
        title: 'Short Prose & Complex Narrative Technique',
        outcomes: [
          'GO2.1–2.2 Analyzing narrative perspective, unreliable narrators, irony, juxtaposition, and structural shifts',
          'GO2.2 Close reading for diction, connotation, subtext, and thematic tension',
        ],
      },
      {
        title: 'Novel Study & Critical Perspectives',
        outcomes: [
          'GO2.2–2.3 Evaluating recurring motifs, character foils, social critique, and historical/cultural context',
          'GO4.1 Drafting analytical essays with complex theses and integrated literary quotations',
        ],
      },
      {
        title: 'Shakespearean Drama (e.g., Macbeth / Othello)',
        outcomes: [
          'GO2.2 Analyzing ambition, tragic flaw, paradox, imagery chains, and soliloquy rhetoric',
          'GO2.1 Interpreting blank verse, dramatic irony, and shifting power dynamics',
        ],
      },
      {
        title: 'Poetry, Tone & Extended Metaphor',
        outcomes: [
          'GO2.2 Explicating extended metaphors, paradox, allusion, syntax, and tonal shifts across stanzas',
          'GO2.3 Comparing thematic treatments across paired poems',
        ],
      },
      {
        title: 'Essays, Rhetoric & Persuasive Non-Fiction',
        outcomes: [
          'GO2.1–2.2 Analyzing rhetorical strategies, satire, analogies, and audience appeal in essays',
          'GO2.2 Evaluating argument structure, tone, evidence quality, and logical fallacies',
        ],
      },
      {
        title: 'Film / Visual Text Interpretation',
        outcomes: [
          'GO2.2 Evaluating cinematography, framing, lighting, sound, and editing choices',
          'GO2.2 Interpreting visual motif, symbolism, and implicit arguments in film and photography',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_20_2',
    name: 'ELA 20-2',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Alberta ELA 20-2 stream: clear thematic connections, persuasive writing, and visual/film analysis.',
    units: [
      {
        title: 'Short Stories & Theme Connections',
        outcomes: [
          'GO2.1–2.2 Analyzing conflict, character choices, and irony in contemporary short stories',
          'GO2.3 Identifying central themes and connecting them to real-world experiences',
        ],
      },
      {
        title: 'Novel & Feature Film Study',
        outcomes: [
          'GO2.2 Comparing literary and film techniques (setting, pacing, framing, symbolism)',
          'GO2.3 Examining character resilience, turning points, and human issues across texts',
        ],
      },
      {
        title: 'Modern Drama & Conflict',
        outcomes: [
          'GO2.1 Interpreting dialogue, subtext, and stage directions in modern plays',
          'GO2.2 Analyzing dramatic tension, character relationships, and resolution of conflict',
        ],
      },
      {
        title: 'Poetry & Song Lyrics Analysis',
        outcomes: [
          'GO2.2 Interpreting figurative language, imagery, tone, and mood in poetry',
          'GO2.3 Analyzing personal and social commentary in poems and song lyrics',
        ],
      },
      {
        title: 'Persuasive & Functional Writing',
        outcomes: [
          'GO4.1–4.2 Writing persuasive letters/speeches tailored to audience, purpose, and role (30-2 prep)',
          'GO4.1 Organizing Literary Exploration responses with clear examples and controlling ideas',
        ],
      },
      {
        title: 'Visual & Media Analysis',
        outcomes: [
          'GO2.2 Interpreting photographs, editorial cartoons, posters, and composition choices',
          'GO4.1 Crafting structured Visual Reflection responses with a clear unifying idea',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_20_4',
    name: 'ELA 20-4 (K&E)',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Alberta Knowledge & Employability ELA 20-4: career communication, reading workplace documents, and practical literacy.',
    units: [
      {
        title: 'Career Documents (Resumes, Cover Letters, Safety Guides)',
        outcomes: [
          'Drafting clean resumes, job applications, and tailored cover letters',
          'Interpreting workplace policies, WHMIS labels, and standard operating procedures',
        ],
      },
      {
        title: 'Informational & Media Reading',
        outcomes: [
          'Identifying main ideas, supporting facts, and practical takeaways in news articles',
          'Evaluating source reliability, bias, and online misinformation',
        ],
      },
      {
        title: 'Short Fiction & Personal Reflections',
        outcomes: [
          'Comprehending plot, conflict, and character decisions in accessible stories and films',
          'Writing clear personal reflections connected to teamwork and life choices',
        ],
      },
      {
        title: 'Oral & Written Workplace Communication',
        outcomes: [
          'Practicing job interview responses, active listening, and professional phone etiquette',
          'Writing clear incident reports, shift logs, and workplace messages',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_30_1',
    name: 'ELA 30-1 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Align strictly with Alberta ELA 30-1 Diploma Exam Part A (PRT/CART) and Part B close-reading multiple choice standards.',
    units: [
      {
        title: 'Short Fiction & Literary Craft (Part B Prep)',
        outcomes: [
          'Close-reading Part B stems: inferring tone, subtext, irony, and psychological motivation',
          'Evaluating structural choices, unreliable narrators, symbolism, and juxtaposed perspectives',
        ],
      },
      {
        title: 'Shakespearean Drama (e.g., Hamlet / King Lear)',
        outcomes: [
          'Analyzing tragic hero arc, dramatic foils, thematic imagery, and soliloquy rhetoric',
          'Connecting Shakespearean texts to Alberta Diploma Critical/Analytical Response (CART) prompts',
        ],
      },
      {
        title: 'Modern Novel / Modern Drama Study',
        outcomes: [
          'Complex thematic synthesis, social critique, motif development, and narrative framing',
          'Supporting original literary arguments with nuanced textual references',
        ],
      },
      {
        title: 'Poetry & Complex Figurative Language',
        outcomes: [
          'Extended metaphor, paradox, oxymoron, ambiguity, allusion, and shifts in tone/perspective',
          'Comparing paired poems or prose-poem thematic connections (Diploma Part B style)',
        ],
      },
      {
        title: 'Non-Fiction Essays, Rhetoric & Visual Texts',
        outcomes: [
          'Rhetorical strategies, satire, understatement, diction, and syntax effects in essays',
          'Interpreting symbolic layers, framing, and implicit arguments in visual texts',
        ],
      },
      {
        title: 'Personal & Critical/Analytical Essay Writing (Part A Prep)',
        outcomes: [
          'Personal Response to Texts (PRT): prose form selection, unifying idea, and weaving prompt texts',
          'Critical/Analytical Response to Literary Texts (CART): insightful thesis, blueprint, and literary analysis',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_30_2',
    name: 'ELA 30-2 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Align strictly with Alberta ELA 30-2 Diploma Exam Part A (Visual Reflection, Literary Exploration, Persuasive Writing in Context) and Part B reading standards.',
    units: [
      {
        title: 'Short Fiction & Comprehension (Part B Prep)',
        outcomes: [
          'Literal and inferential reading comprehension, character motivation, and conflict resolution',
          'Context-clue vocabulary, tone identification, and author’s main purpose',
        ],
      },
      {
        title: 'Modern Drama & Film Study',
        outcomes: [
          'Analyzing stage directions, dialogue subtext, and dramatic conflict in modern plays',
          'Evaluating camera angles, lighting, sound, editing, and thematic craft in film',
        ],
      },
      {
        title: 'Novel Study & Human Experience',
        outcomes: [
          'Tracking character choices, turning points, and internal/external conflict',
          'Connecting studied novels to personal, historical, and real-world human themes',
        ],
      },
      {
        title: 'Poetry & Visual Text Interpretation',
        outcomes: [
          'Interpreting figurative language, imagery, mood, and speaker attitude in poetry',
          'Analyzing visual composition, symbolism, and persuasive intent in visual texts',
        ],
      },
      {
        title: 'Persuasive Writing in Context & Literary Exploration (Part A Prep)',
        outcomes: [
          'Visual Reflection: crafting a clear thesis and unified response to visual prompts',
          'Literary Exploration: blending studied literature with personal/historical examples',
          'Persuasive Writing in Context: audience-aware tone, role/format (letter/speech), and balanced reasoning',
        ],
      },
    ],
  },

  // ============================================================================
  // MATHEMATICS (10C, 10-3, 10-4, 20-1, 20-2, 20-3, 20-4, 30-1, 30-2, 30-3, 31)
  // ============================================================================
  {
    id: 'ab_math_10c',
    name: 'Mathematics 10C',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Math 10C combined pathway: algebraic fluency, exact values, and multi-step problem solving.',
    units: [
      {
        title: 'Measurement (SI & Imperial, Surface Area & Volume)',
        outcomes: [
          'M1–M2 Linear measurement & unit conversions between SI (metric) and Imperial systems',
          'M3 Surface area of right prisms, cylinders, pyramids, cones, spheres, and composite 3D objects',
          'M3 Volume of right prisms, cylinders, pyramids, cones, spheres, and composite 3D objects',
        ],
      },
      {
        title: 'Right-Triangle Trigonometry',
        outcomes: [
          'M4 Primary trigonometric ratios (sine, cosine, tangent) for finding unknown side lengths',
          'M4 Inverse trigonometric ratios for finding unknown acute angles',
          'M4 Multi-triangle problems, angles of elevation and depression',
        ],
      },
      {
        title: 'Exponents & Radicals',
        outcomes: [
          'AN1 Prime factorization, GCF, LCM, square roots, and cube roots',
          'AN2 Irrational numbers, converting entire radicals to mixed radicals and vice versa',
          'AN3 Integral and rational exponents: applying exponent laws to simplify expressions',
        ],
      },
      {
        title: 'Polynomials & Factoring',
        outcomes: [
          'AN4 Multiplying polynomials (monomials, binomials, trinomials, special products)',
          'AN5 Common factoring and factoring trinomials of the form x² + bx + c and ax² + bx + c',
          'AN5 Factoring differences of squares and perfect square trinomials',
        ],
      },
      {
        title: 'Relations & Functions',
        outcomes: [
          'RF1–RF2 Interpreting graphs of relations and identifying functions vs. non-functions',
          'RF1 Domain and range using set notation, interval notation, and number lines',
          'RF8 Function notation f(x): evaluating inputs/outputs and interpreting real-world context',
        ],
      },
      {
        title: 'Linear Functions (Slope, Equations & Graphing)',
        outcomes: [
          'RF3–RF4 Slope of a line segment, rate of change, parallel and perpendicular slopes',
          'RF5–RF6 Slope-intercept (y = mx + b), point-slope, and general form (Ax + By + C = 0)',
          'RF7 Graphing linear relations using intercepts, slope-intercept, and table of values',
        ],
      },
      {
        title: 'Systems of Linear Equations',
        outcomes: [
          'RF9 Solving linear systems graphically and classifying number of solutions (1, 0, infinite)',
          'RF9 Solving linear systems algebraically by substitution and elimination',
          'RF9 Modeling and solving word problems using two-variable linear systems',
        ],
      },
    ],
  },
  {
    id: 'ab_math_10_3',
    name: 'Mathematics 10-3',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Math 10-3 trades/apprenticeship pathway: practical workplace, consumer, and measurement calculations.',
    units: [
      {
        title: 'Unit Pricing & Currency Exchange',
        outcomes: [
          'N1 Proportional reasoning, unit pricing, and best-buy comparisons',
          'N1 Markups, discounts, sales tax (GST/PST), and percent change',
          'N1 Currency exchange calculations using buy/sell exchange rates',
        ],
      },
      {
        title: 'Earning an Income (Wages, Overtime, Deductions)',
        outcomes: [
          'N2 Gross pay: hourly wages, overtime, piecework, salary, commission, and tips',
          'N2 Net pay & deductions: CPP, EI, federal/Alberta income tax, and union dues',
        ],
      },
      {
        title: 'Length, Area & Volume (SI & Imperial)',
        outcomes: [
          'M1–M2 Measuring and converting linear units in SI and Imperial (inches, feet, yards, miles)',
          'M3–M4 Area of 2D shapes, composite shapes, and surface area/volume of 3D shop objects',
        ],
      },
      {
        title: 'Mass, Temperature & Volume Conversions',
        outcomes: [
          'M1 Converting mass/weight (grams, kilograms, ounces, pounds, tons)',
          'M1 Converting temperatures between Celsius and Fahrenheit',
        ],
      },
      {
        title: 'Angles & Parallel Lines',
        outcomes: [
          'G1 Estimating, measuring, bisecting, and classifying angles',
          'G2 Parallel lines cut by a transversal: corresponding, alternate interior, co-interior angles',
        ],
      },
      {
        title: 'Similarity of Figures & Right-Triangle Trigonometry',
        outcomes: [
          'G3 Similar polygons, scale factors, and indirect measurement',
          'G4 Pythagorean theorem and primary trig ratios (sin, cos, tan) in workplace triangles',
        ],
      },
    ],
  },
  {
    id: 'ab_math_10_4',
    name: 'Mathematics 10-4 (K&E)',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Knowledge & Employability Math 10-4: practical everyday numeracy, budgeting, and hands-on measurement.',
    units: [
      {
        title: 'Whole Numbers, Decimals & Practical Estimation',
        outcomes: [
          'Rounding, mental estimation, and verifying calculator results in everyday workplace tasks',
          'Operations (+, −, ×, ÷) with whole numbers and decimals in money and measurement',
        ],
      },
      {
        title: 'Fractions, Ratios & Everyday Percents',
        outcomes: [
          'Working with common fractions (½, ¼, ¾, ⅛) in recipes and measuring tapes',
          'Calculating ratios, unit rates, sales discounts, tips, and 5% Alberta GST',
        ],
      },
      {
        title: 'Measurement & Reading Tools/Rulers',
        outcomes: [
          'Reading metric (mm, cm, m) and imperial (inches, feet) rulers, thermometers, and scales',
          'Estimating and converting common length, mass, capacity, and time units',
        ],
      },
      {
        title: 'Consumer Math, Discounts & Making Change',
        outcomes: [
          'Comparing unit prices and calculating sale discounts, coupons, and 5% GST',
          'Making change accurately, verifying receipts, and budgeting everyday purchases',
        ],
      },
      {
        title: '2D Shapes, Perimeter & Area',
        outcomes: [
          'Calculating perimeter of polygons and circumference of circles in practical tasks',
          'Calculating area of rectangles, triangles, and composite shapes (fencing, flooring, paint)',
        ],
      },
    ],
  },
  {
    id: 'ab_math_20_1',
    name: 'Mathematics 20-1',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Math 20-1 pre-calculus pathway: rigorous algebraic manipulation and exact trigonometric/radical solutions.',
    units: [
      {
        title: 'Sequences and Series (Arithmetic & Geometric)',
        outcomes: [
          'RF9 Arithmetic sequences (tₙ = t₁ + (n−1)d) and arithmetic series sums',
          'RF10 Geometric sequences (tₙ = t₁rⁿ⁻¹), finite geometric series, and infinite geometric series (|r| < 1)',
        ],
      },
      {
        title: 'Trigonometry (Standard Position, Sine & Cosine Laws)',
        outcomes: [
          'T1 Angles in standard position (0°–360°), reference angles, and exact trig ratios (30°/45°/60°)',
          'T2 Solving trigonometric equations over 0° ≤ θ < 360° using CAST rule',
          'T3 Sine Law (including the ambiguous SSA case) and Cosine Law for oblique triangles',
        ],
      },
      {
        title: 'Quadratic Functions (Vertex & Standard Form)',
        outcomes: [
          'RF3 Vertex form y = a(x − p)² + q: vertex, axis of symmetry, direction, domain, range',
          'RF4 Standard form y = ax² + bx + c: completing the square and max/min optimization problems',
        ],
      },
      {
        title: 'Quadratic Equations (Factoring, Formula & Discriminant)',
        outcomes: [
          'RF5 Solving quadratic equations by factoring, graphing, and completing the square',
          'RF5 Using the quadratic formula and discriminant (b² − 4ac) to determine nature of roots',
        ],
      },
      {
        title: 'Radical Expressions & Equations',
        outcomes: [
          'AN2 Operations with radicals: adding, subtracting, multiplying, and rationalizing denominators',
          'AN3 Solving radical equations algebraically and checking for extraneous roots and restrictions',
        ],
      },
      {
        title: 'Rational Expressions & Equations',
        outcomes: [
          'AN4 Non-permissible values (NPVs) and simplifying rational expressions by factoring',
          'AN5 Multiplying, dividing, adding, and subtracting rational expressions',
          'AN6 Solving rational equations and modeling work/rate/motion word problems',
        ],
      },
      {
        title: 'Absolute Value & Reciprocal Functions',
        outcomes: [
          'AN1 & RF2 Evaluating absolute value, graphing y = |f(x)|, and solving absolute value equations',
          'RF11 Graphing reciprocal functions y = 1/f(x): vertical/horizontal asymptotes and invariant points',
        ],
      },
      {
        title: 'Systems of Equations & Linear/Quadratic Inequalities',
        outcomes: [
          'RF6 Solving linear-quadratic and quadratic-quadratic systems graphically and algebraically',
          'RF7–RF8 Graphing two-variable linear/quadratic inequalities and solving 1-variable quadratic inequalities',
        ],
      },
    ],
  },
  {
    id: 'ab_math_20_2',
    name: 'Mathematics 20-2',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Math 20-2 foundations pathway: contextual problem solving, reasoning, statistics, and modeling.',
    units: [
      {
        title: 'Inductive & Deductive Reasoning',
        outcomes: [
          'LR1 Making conjectures using inductive reasoning and disproving with counterexamples',
          'LR1 Proving algebraic/geometric properties using deductive reasoning and spotting reasoning errors',
          'LR2 Solving puzzles and games involving spatial and numerical logic',
        ],
      },
      {
        title: 'Properties of Angles & Triangles',
        outcomes: [
          'G1 Parallel lines and transversals, angle proofs in triangles and polygons',
          'G2 Proving triangle congruence (SSS, SAS, ASA, AAS) and applying geometric reasoning',
        ],
      },
      {
        title: 'Acute & Oblique Triangle Trigonometry',
        outcomes: [
          'G3 Applying the Sine Law to solve acute and obtuse triangle problems',
          'G4 Applying the Cosine Law to find unknown sides and angles in real-world contexts',
        ],
      },
      {
        title: 'Radicals (Simplifying & Solving)',
        outcomes: [
          'N3 Simplifying mixed/entire radicals and performing operations (+, −, ×, ÷) with radicals',
          'N4 Solving radical equations and identifying restrictions and extraneous roots',
        ],
      },
      {
        title: 'Statistical Reasoning (Normal Distribution, Z-Scores & Confidence Intervals)',
        outcomes: [
          'S1 Mean, median, mode, standard deviation, and interpreting data dispersion',
          'S2 Normal distribution, empirical rule (68–95–99.7), z-scores, and normal probability tables',
          'S3 Confidence intervals, margin of error, and confidence levels in survey data',
        ],
      },
      {
        title: 'Quadratic Functions & Equations',
        outcomes: [
          'RF1 Characteristics of quadratic functions (vertex, intercepts, domain/range) from graphs and tables',
          'RF2 Solving quadratic equations by graphing, factoring, and quadratic formula in contextual models',
        ],
      },
      {
        title: 'Proportional Reasoning (Rates, Scale Diagrams & Area/Volume)',
        outcomes: [
          'M1 Rates, unit analysis, and interpreting rate-of-change graphs',
          'M2–M3 Scale diagrams and scale factors (k, k², k³) for length, area, surface area, and volume',
        ],
      },
    ],
  },
  {
    id: 'ab_math_20_3',
    name: 'Mathematics 20-3',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Math 20-3 trades/workplace pathway: applied shop geometry, graphs, and personal banking/credit.',
    units: [
      {
        title: 'Slope & Rate of Change',
        outcomes: [
          'A1 Slope as rise/run, roof pitch, road grade (% slope), and angle of elevation',
          'A1 Rate of change and proportional linear models in workplace contexts',
        ],
      },
      {
        title: 'Graphical Representations (Bar, Line, Circle, Histograms)',
        outcomes: [
          'S1 Creating and interpreting broken-line, bar, histogram, and circle graphs',
          'S1 Detecting misleading graphs and selecting appropriate visual displays',
        ],
      },
      {
        title: 'Surface Area, Volume & Capacity',
        outcomes: [
          'M1 Surface area of prisms, cylinders, cones, spheres, and composite 3D workplace objects',
          'M2 Volume and capacity conversions (litres, millilitres, cubic units, gallons)',
        ],
      },
      {
        title: 'Trigonometry of Right Triangles (Multi-Triangle Problems)',
        outcomes: [
          'G1 Solving right triangles with sine, cosine, tangent, and the Pythagorean theorem',
          'G1 Multi-step 2D and 3D right-triangle problems (angles of elevation/depression)',
        ],
      },
      {
        title: 'Scale Representations & 3D Views/Exploded Diagrams',
        outcomes: [
          'G2 Calculating scale factors and drawing/interpreting scale models and blueprints',
          'G2 Orthographic views (top/front/side), isometric drawings, and exploded diagrams',
        ],
      },
      {
        title: 'Financial Services (Banking, Simple & Compound Interest, Credit)',
        outcomes: [
          'N2 Bank accounts, service fees, simple interest (I = Prt), and compound interest',
          'N3 Credit cards, payday loans, installment buying, and calculating total borrowing cost',
        ],
      },
      {
        title: 'Personal Budgets',
        outcomes: [
          'N4 Categorizing income, fixed expenses, and variable expenses into a monthly budget',
          'N4 Balancing a budget, planning savings goals, and adjusting for unexpected costs',
        ],
      },
    ],
  },
  {
    id: 'ab_math_20_4',
    name: 'Mathematics 20-4 (K&E)',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Knowledge & Employability Math 20-4: applied personal finance, workplace measurement, and everyday data.',
    units: [
      {
        title: 'Workplace Calculations, Wages & Pay Stubs',
        outcomes: [
          'Calculating regular hours, overtime pay, shift premiums, and reading net pay deductions on pay stubs',
          'Solving practical multi-step job-site number problems with calculators and estimation',
        ],
      },
      {
        title: 'Budgeting, Banking & Smart Purchasing',
        outcomes: [
          'Managing chequing/savings accounts, debit/credit costs, simple interest, and monthly budgets',
          'Comparing unit costs, financing offers, and living expenses (rent, groceries, utilities)',
        ],
      },
      {
        title: 'Practical Measurement, Area & Volume',
        outcomes: [
          'Measuring and converting length, mass, capacity, and temperature (SI & Imperial)',
          'Calculating perimeter, area, surface area, and volume for trades and household tasks',
        ],
      },
      {
        title: 'Reading Schedules, Maps, Charts & Graphs',
        outcomes: [
          'Interpreting transit/shift schedules, timetables, and scale maps',
          'Reading tables, bar/line/circle graphs, and calculating simple everyday probability',
        ],
      },
    ],
  },
  {
    id: 'ab_math_30_1',
    name: 'Mathematics 30-1 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Align strictly with Alberta Mathematics 30-1 Diploma Exam standards: analytical functions, exact trig identities, and combinatorics.',
    units: [
      {
        title: 'Function Transformations & Operations',
        outcomes: [
          'RF2–RF5 Translations, reflections, stretches (y = a·f(b(x − h)) + k), and mapping notation',
          'RF6 Inverse functions f⁻¹(x): graphing, algebraic inverse, and restricting domains',
          'RF1 Operations on functions (f + g, f − g, f·g, f/g) and composite functions f(g(x))',
        ],
      },
      {
        title: 'Radical, Polynomial & Rational Functions',
        outcomes: [
          'RF13 Graphing radical functions y = √f(x) and solving radical equations graphically',
          'RF11–RF12 Remainder theorem, factor theorem, synthetic division, and graphing polynomial functions',
          'RF14 Graphing rational functions: vertical/horizontal asymptotes and points of discontinuity (holes)',
        ],
      },
      {
        title: 'Exponential & Logarithmic Functions',
        outcomes: [
          'RF7–RF9 Exponential functions, logarithmic ↔ exponential form, and logarithm laws',
          'RF10 Solving exponential/logarithmic equations and modeling growth, decay, pH, and decibels',
        ],
      },
      {
        title: 'Trigonometry & the Unit Circle',
        outcomes: [
          'T1–T2 Radian measure, arc length (a = θr), coterminal angles, and exact unit circle coordinates',
          'T3 Exact values of all six trigonometric ratios (sin, cos, tan, csc, sec, cot)',
        ],
      },
      {
        title: 'Trigonometric Functions, Equations & Identities',
        outcomes: [
          'T4 Graphing sinusoidal functions y = a·sin(b(x − c)) + d: amplitude, period, phase shift, vertical shift',
          'T5 Solving first- and second-degree trigonometric equations algebraically and graphically',
          'T6 Proving trig identities: reciprocal, quotient, Pythagorean, sum/difference, and double-angle identities',
        ],
      },
      {
        title: 'Permutations, Combinations & Binomial Theorem',
        outcomes: [
          'PC1 Fundamental Counting Principle and permutations (with/without repetition & restrictions)',
          'PC2–PC3 Combinations (nCr) and pathway/case-work counting problems',
          'PC4 Binomial Theorem: expanding (x + y)ⁿ and finding specific terms',
        ],
      },
    ],
  },
  {
    id: 'ab_math_30_2',
    name: 'Mathematics 30-2 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Align strictly with Alberta Mathematics 30-2 Diploma Exam standards: contextual modeling, set logic, probability, and regression.',
    units: [
      {
        title: 'Set Theory & Logical Reasoning',
        outcomes: [
          'LR1–LR2 Set notation, subsets, unions, intersections, complements, and 2-/3-circle Venn diagrams',
          'LR3 Conditional statements (if-then), converse, inverse, contrapositive, and biconditionals',
        ],
      },
      {
        title: 'Counting Methods (Permutations & Combinations)',
        outcomes: [
          'P4 Fundamental Counting Principle, factorial notation, and permutations with restrictions/identical objects',
          'P5–P6 Combinations (nCr) and distinguishing permutation vs. combination problems',
        ],
      },
      {
        title: 'Probability (Independent, Dependent & Conditional)',
        outcomes: [
          'P1–P2 Experimental vs. theoretical probability, odds in favour/against, and mutually exclusive events',
          'P3 Independent vs. dependent events, conditional probability P(B|A), and counting-based probabilities',
        ],
      },
      {
        title: 'Rational Expressions & Equations',
        outcomes: [
          'RF1 Non-permissible values and simplifying/operating on rational expressions',
          'RF2–RF3 Solving rational equations and contextual rate/mixture/work word problems',
        ],
      },
      {
        title: 'Polynomial Functions & Regression Modeling',
        outcomes: [
          'RF6 Characteristics of degree 0–3 polynomial graphs (end behaviour, intercepts, turning points)',
          'RF6 Fitting linear, quadratic, and cubic regression models to real-world data',
        ],
      },
      {
        title: 'Exponential & Logarithmic Functions',
        outcomes: [
          'RF4 Characteristics of exponential and logarithmic functions and applying logarithm laws',
          'RF5 Solving exponential/logarithmic equations and modeling growth, decay, pH, and Richter scale',
        ],
      },
      {
        title: 'Sinusoidal Functions',
        outcomes: [
          'RF7 Interpreting sinusoidal graphs: amplitude, period, midline, domain, range, and max/min',
          'RF8 Modeling periodic phenomena (tides, Ferris wheels, daylight hours) with sinusoidal regression',
        ],
      },
    ],
  },
  {
    id: 'ab_math_30_3',
    name: 'Mathematics 30-3',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Math 30-3 trades/workplace pathway: precision measurement, vehicle/small-business finance, and applied statistics.',
    units: [
      {
        title: 'Linear Relations & Scatterplots',
        outcomes: [
          'A1 Creating scatterplots and describing linear trends and correlation',
          'A1 Determining lines of best fit and using interpolation and extrapolation',
        ],
      },
      {
        title: 'Limits to Measurement (Precision, Accuracy & Tolerance)',
        outcomes: [
          'M1 Distinguishing precision, measurement uncertainty, and accuracy of tools',
          'M1 Calculating tolerance limits (±), minimum/maximum acceptable dimensions in trades',
        ],
      },
      {
        title: 'Statistics (Central Tendency, Percentile Rank & Trimmed Mean)',
        outcomes: [
          'S1 Mean, median, mode, weighted mean, trimmed mean, and impact of outliers',
          'S2 Percentile rank and interpreting standardized workplace/test scores',
        ],
      },
      {
        title: 'Probability & Odds',
        outcomes: [
          'P1 Expressing experimental and theoretical probability as fractions, decimals, percents, and odds',
          'P1 Evaluating expected value and risk in everyday and workplace decisions',
        ],
      },
      {
        title: 'Properties of Geometric Figures & Transformations',
        outcomes: [
          'G1 Properties of polygons (triangles, quadrilaterals, regular polygons) in design/carpentry',
          'G3 Translations, reflections, rotations, and dilations on the coordinate plane',
        ],
      },
      {
        title: 'Trigonometry (Sine & Cosine Laws)',
        outcomes: [
          'G2 Applying the Sine Law to solve oblique triangle problems in surveying and trades',
          'G2 Applying the Cosine Law to determine unknown lengths and angles in oblique triangles',
        ],
      },
      {
        title: 'Owning a Small Business & Vehicle Finance (Buy vs. Lease)',
        outcomes: [
          'N1 Vehicle finance: comparing buying new/used, financing, leasing, and operating costs',
          'N2 Small business viability: startup costs, revenue, expenses, break-even point, and profit',
        ],
      },
    ],
  },
  {
    id: 'ab_math_31',
    name: 'Mathematics 31 (Calculus)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Mathematics 31 Calculus: rigorous limit, differentiation, optimization, and integration problems.',
    units: [
      {
        title: 'Pre-Calculus Review & Limits of Functions',
        outcomes: [
          'Evaluating limits algebraically (factoring, rationalizing, trig limits) and limits at infinity',
          'One-sided limits, continuity, and slope of a tangent line via first principles (difference quotient)',
        ],
      },
      {
        title: 'Derivatives & Differentiation Rules',
        outcomes: [
          'Power rule, constant multiple, sum/difference, product rule, and quotient rule',
          'Chain rule, implicit differentiation, and higher-order derivatives',
        ],
      },
      {
        title: 'Applications of Derivatives: Curve Sketching & Related Rates',
        outcomes: [
          'First & second derivative tests: increasing/decreasing intervals, local extrema, concavity, inflection points',
          'Related rates problems (expanding spheres, sliding ladders, conical tanks) and motion (v, a)',
        ],
      },
      {
        title: 'Optimization Problems',
        outcomes: [
          'Setting up objective and constraint equations for geometric, distance, and revenue models',
          'Applying first/second derivative tests and closed-interval endpoints to find absolute extrema',
        ],
      },
      {
        title: 'Derivatives of Trigonometric, Exponential & Logarithmic Functions',
        outcomes: [
          'Differentiating trigonometric functions (sin, cos, tan, csc, sec, cot) with chain/product rules',
          'Differentiating exponential (eˣ, aˣ) and logarithmic (ln x, logₐ x) functions & logarithmic differentiation',
        ],
      },
      {
        title: 'Indefinite & Definite Integrals (Area & Volumes of Revolution)',
        outcomes: [
          'Antiderivatives, u-substitution, Riemann sums, and the Fundamental Theorem of Calculus',
          'Area between curves and volumes of solids of revolution (disk/washer method)',
        ],
      },
    ],
  },

  // ============================================================================
  // SCIENCES (Science 10, 14, 10-4, 20, 24, 20-4, 30, Bio/Chem/Phys 20 & 30)
  // ============================================================================
  {
    id: 'ab_sci_10',
    name: 'Science 10',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Science',
    units: [
      {
        title: 'Unit A: Energy and Matter in Chemical Change',
        outcomes: [
          'A1 WHMIS 2015, lab safety, classification of matter, and physical vs. chemical changes',
          'A2 Atomic models, periodic table trends, ionic vs. molecular compounds, and IUPAC naming/formulas',
          'A2 Properties of acids, bases, and water (polarity & solubility rules)',
          'A3 Balancing equations, conservation of mass, and 5 reaction types',
          'A3 The mole concept (n = m/M) and molar mass calculations',
        ],
      },
      {
        title: 'Unit B: Energy Flow in Technological Systems',
        outcomes: [
          'B1 Uniform motion, average speed/velocity, acceleration, and d–t / v–t graph analysis',
          'B2 Force, work (W = Fd), gravitational potential energy (Eₚ = mgh), and kinetic energy (Eₖ = ½mv²)',
          'B3 Laws of thermodynamics, conservation of mechanical energy, and energy efficiency (%)',
        ],
      },
      {
        title: 'Unit C: Cycling of Matter in Living Systems',
        outcomes: [
          'C1 Cell theory, microscopy (magnification & field of view), and prokaryotic vs. eukaryotic organelles',
          'C2 Cell membrane structure, diffusion, osmosis, tonicity, active transport, and SA:V ratio',
          'C3 Plant tissues, stomata/guard cells, xylem/phloem transport, and tropisms',
        ],
      },
      {
        title: 'Unit D: Energy Flow in Global Systems',
        outcomes: [
          'D1 Solar radiation, net radiation budget, albedo, angle of incidence, and greenhouse effect',
          'D2 Thermal energy transfer (conduction, convection, radiation), specific heat (Q = mcΔT), latent heat',
          'D3 Global wind patterns (Coriolis effect), ocean currents, biomes, and climatographs',
          'D4 Climate change evidence, anthropogenic greenhouse gases, and mitigation strategies',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_14',
    name: 'Science 14',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Science',
    examNote: 'Alberta Science 14 stream: practical everyday science, clear vocabulary, and applied household/environmental examples.',
    units: [
      {
        title: 'Unit A: Investigating Properties of Matter',
        outcomes: [
          'WHMIS hazard symbols, household chemical safety, and SDS interpretation',
          'Pure substances vs. mixtures (solutions, suspensions, colloids) and separation techniques',
          'Properties of acids and bases, pH scale, and everyday neutralization reactions',
        ],
      },
      {
        title: 'Unit B: Understanding Energy Transfer Technologies',
        outcomes: [
          'Conduction, convection, and radiation in home heating, cooling, and insulation (R-value)',
          'Simple machines, mechanical advantage, work, and reducing friction/energy loss',
        ],
      },
      {
        title: 'Unit C: Investigating Matter and Energy in Living Systems',
        outcomes: [
          'Basic cell structures, microscope use, and photosynthesis vs. cellular respiration',
          'Digestive system, nutrition labels, and circulatory system transporting nutrients/oxygen',
        ],
      },
      {
        title: 'Unit D: Investigating Matter and Energy in the Environment',
        outcomes: [
          'Producers, consumers, decomposers, food webs, and energy pyramids',
          'Carbon and water cycles, human impacts on habitats, and waste reduction',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_10_4',
    name: 'Science 10-4 (K&E)',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Science',
    examNote: 'Alberta Knowledge & Employability Science 10-4: accessible language with everyday safety and practical workplace science.',
    units: [
      {
        title: 'Unit A: Investigating Properties of Matter & WHMIS',
        outcomes: [
          'Identifying WHMIS/HHPS symbols and handling household/workplace chemicals safely',
          'Recognizing mixtures, solutions, acids, bases, and safe separation/cleaning practices',
        ],
      },
      {
        title: 'Unit B: Understanding Energy Transfer Technologies',
        outcomes: [
          'Heat transfer (conduction, convection, radiation) in home insulation and appliances',
          'Using levers, pulleys, ramps, and simple machines safely to reduce effort',
        ],
      },
      {
        title: 'Unit C: Matter & Energy in Living Systems',
        outcomes: [
          'Basic plant and animal cell structures and how organisms obtain energy',
          'Healthy nutrition, digestion, respiration, and blood circulation in humans',
        ],
      },
      {
        title: 'Unit D: Matter & Energy in the Environment',
        outcomes: [
          'Food chains, producers/consumers/decomposers, and Alberta habitats',
          'Waste reduction, recycling, composting, and protecting local water quality',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_20',
    name: 'Science 20',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Science',
    units: [
      {
        title: 'Unit A: Chemical Changes',
        outcomes: [
          'A1 Aqueous solutions, molar concentration (C = n/V), dilution, and dissociation',
          'A2 Oxidation-reduction (redox) reactions, metal activity series, and corrosion prevention',
          'A3 Organic hydrocarbons (alkanes, alkenes, alkynes, alcohols, carboxylic acids, esters) & petrochemicals',
        ],
      },
      {
        title: 'Unit B: Changes in Motion',
        outcomes: [
          'B1 Uniform and accelerated motion equations and graphical kinematics',
          'B2 Newton’s 1st, 2nd (F = ma), and 3rd laws of motion and friction',
          'B3 Momentum (p = mv), impulse (FΔt = Δp), conservation of momentum, and vehicle safety',
        ],
      },
      {
        title: 'Unit C: The Changing Earth',
        outcomes: [
          'C1 Plate tectonics, earthquakes, seismic waves, volcanoes, and mountain building (Rockies)',
          'C2 Rock cycle, strata, relative vs. radiometric dating, and Alberta’s fossil record (Burgess Shale, Drumheller)',
          'C3 Glaciation, ice ages, and long-term Earth climate history',
        ],
      },
      {
        title: 'Unit D: Changes in Living Systems',
        outcomes: [
          'D1 Biogeochemical cycles (carbon, nitrogen, water) and energy flow in ecosystems',
          'D2 Population dynamics, carrying capacity, ecological succession, and Alberta ecosystems',
          'D3 Mechanisms of evolution: natural selection, variation, speciation, and fossil/DNA evidence',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_24',
    name: 'Science 24',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Science',
    examNote: 'Alberta Science 24 stream: accessible applied science covering everyday chemistry, energy, health, and road safety.',
    units: [
      {
        title: 'Unit A: Applications of Matter and Chemical Change',
        outcomes: [
          'Everyday chemical reactions: cleaning products, baking, combustion, and rust/corrosion',
          'Conservation of mass, word equations, exothermic vs. endothermic reactions, and WHMIS safety',
        ],
      },
      {
        title: 'Unit B: Understanding Common Energy Conversion Systems',
        outcomes: [
          'Energy transformations in fossil fuel, hydro, wind, solar, and nuclear power plants',
          'Electrical power (P = IV), energy consumption (kWh), EnerGuide labels, and efficiency calculations',
        ],
      },
      {
        title: 'Unit C: Disease Defense and Human Health',
        outcomes: [
          'Bacteria, viruses, fungi, transmission pathways, and food/water safety',
          'Immune system lines of defense, vaccines, antibiotics, and antibiotic resistance',
          'DNA basics, inherited traits, and lifestyle factors in human health',
        ],
      },
      {
        title: 'Unit D: Motion, Change and Transportation Safety',
        outcomes: [
          'Speed, reaction distance, braking distance, and total stopping distance under road conditions',
          'Momentum, force of impact, seatbelts, airbags, crumple zones, and helmet safety',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_20_4',
    name: 'Science 20-4 (K&E)',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Science',
    examNote: 'Alberta Knowledge & Employability Science 20-4: practical everyday applications, clear vocabulary, and safety focus.',
    units: [
      {
        title: 'Unit A: Everyday Chemical Reactions & Safety',
        outcomes: [
          'Recognizing everyday chemical reactions (rusting, combustion, cooking, cleaning products)',
          'Preventing chemical hazards using WHMIS labels, SDS sheets, and safe storage',
        ],
      },
      {
        title: 'Unit B: Energy Conversions & Electrical Safety',
        outcomes: [
          'Reading EnerGuide labels, calculating electricity cost, and conserving energy',
          'Understanding fuses, circuit breakers, grounding, and workplace electrical safety',
        ],
      },
      {
        title: 'Unit C: Disease Defense & Human Health',
        outcomes: [
          'Preventing infection through hand hygiene, safe food handling, and sanitation',
          'How the immune system, vaccines, and healthy daily habits protect against illness',
        ],
      },
      {
        title: 'Unit D: Motion & Transportation Safety',
        outcomes: [
          'Reaction time, braking distance, winter road conditions, and distracted driving risks',
          'How seatbelts, airbags, helmets, and crumple zones reduce impact forces',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_30',
    name: 'Science 30 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Science',
    examNote: 'Align strictly with Alberta Science 30 Diploma Exam interdisciplinary context and data-booklet calculations.',
    units: [
      {
        title: 'Unit A: Living Systems (Circulation, Immunity, Genetics)',
        outcomes: [
          'A1 Circulatory system: heart anatomy, blood vessels, blood pressure, cardiovascular health',
          'A2 Immune system: non-specific defenses, B/T cells, antibodies, vaccines, autoimmune disorders',
          'A3 Mendelian & non-Mendelian genetics, pedigree charts, DNA replication, mutations, biotechnology',
        ],
      },
      {
        title: 'Unit B: Chemistry and the Environment',
        outcomes: [
          'B1 Acid deposition (SOₓ, NOₓ), pH/pOH calculations, titrations, buffers, and liming lakes',
          'B2 Organic compounds (alcohols, carboxylic acids, esters, halogenated hydrocarbons, CFCs, PCBs, pesticides)',
          'B3 Air & water quality monitoring: ground-level ozone, smog, heavy metals, biomagnification, BOD',
        ],
      },
      {
        title: 'Unit C: Electromagnetic Energy',
        outcomes: [
          'C1 Electric, magnetic, and gravitational fields and field-line representations',
          'C2 Electric circuits, Ohm’s law, power, AC/DC, transformers, electric motors, and generators',
          'C3 Electromagnetic spectrum, wave equation (v = fλ), spectroscopy, and astronomy/Doppler shift',
        ],
      },
      {
        title: 'Unit D: Energy and the Environment',
        outcomes: [
          'D1 Global energy demand, fossil fuel combustion (ΔH calculations), refining, carbon emissions',
          'D2 Nuclear fission vs. fusion, mass-energy equivalence (E = mc²), half-life, CANDU reactors',
          'D3 Solar, wind, hydroelectric, geothermal, tidal, biomass, and sustainable energy planning',
        ],
      },
    ],
  },

  // --- Biology (20, 30) ---
  {
    id: 'ab_bio_20',
    name: 'Biology 20',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Biology',
    units: [
      {
        title: 'Unit A: Energy and Matter Exchange in the Biosphere',
        outcomes: [
          'A1 Solar energy flow, trophic levels, ecological pyramids (numbers, biomass, energy), 10% rule',
          'A2 Hydrologic cycle, properties of water, and carbon/oxygen cycles',
          'A3 Nitrogen cycle (fixation, nitrification, denitrification) and phosphorus cycle; eutrophication',
        ],
      },
      {
        title: 'Unit B: Ecosystems and Population Change',
        outcomes: [
          'B1 Biotic/abiotic factors, niches, terrestrial/aquatic ecosystems, and limiting factors',
          'B2 Taxonomy, binomial nomenclature, dichotomous keys, and cladistics',
          'B3 Mechanisms of evolution: Darwin vs. Lamarck, natural selection, adaptations, speciation, evidence',
        ],
      },
      {
        title: 'Unit C: Photosynthesis and Cellular Respiration',
        outcomes: [
          'C1 Chloroplast structure, light-dependent reactions (photolysis, ATP/NADPH), and Calvin cycle',
          'C2 Aerobic cellular respiration: glycolysis, Krebs cycle, and electron transport chain (chemiosmosis)',
          'C3 Anaerobic respiration: lactic acid vs. alcoholic fermentation & ATP yield comparisons',
        ],
      },
      {
        title: 'Unit D: Human Systems',
        outcomes: [
          'D1 Digestive system: macromolecules, enzymes (amylase, pepsin, trypsin, lipase), absorption, accessory organs',
          'D2 Respiratory system: mechanics of breathing, gas exchange at alveoli, hemoglobin transport',
          'D3 Circulatory & immune defense: heart pathway, cardiac cycle, blood pressure, ABO/Rh, blood clotting',
          'D4 Excretory system: nephron filtration, reabsorption, secretion, and ADH/aldosterone water balance',
          'D5 Muscular system: sliding filament model (actin/myosin), ATP/creatine phosphate, muscle fatigue',
        ],
      },
    ],
  },
  {
    id: 'ab_bio_30',
    name: 'Biology 30 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Biology',
    examNote: 'Align strictly with Alberta Biology 30 Diploma Exam standards and scenario-based data analysis.',
    units: [
      {
        title: 'Unit A: Nervous and Endocrine Systems',
        outcomes: [
          'A1 Neuron anatomy, resting/action potential (depolarization/repolarization), synaptic transmission',
          'A2 Central vs. peripheral nervous systems (brain lobes, reflex arc, sympathetic vs. parasympathetic)',
          'A3 Sensory reception: eye anatomy/photoreceptors and ear anatomy (hearing & equilibrium)',
          'A4 Endocrine system: hypothalamus-pituitary axis, negative feedback (TSH, insulin/glucagon, cortisol, ADH)',
        ],
      },
      {
        title: 'Unit B: Reproduction and Development',
        outcomes: [
          'B1 Male & female reproductive anatomy and hormonal regulation (FSH, LH, testosterone, estrogen, progesterone)',
          'B2 Menstrual cycle phases, fertilization, implantation, and hCG/placental hormones',
          'B3 Embryonic & fetal development (cleavage, gastrulation, germ layers, teratogens), parturition, lactation',
          'B4 Reproductive technologies (IVF, contraception, ultrasound, amniocentesis) and STI prevention',
        ],
      },
      {
        title: 'Unit C: Cell Division, Genetics and Molecular Biology',
        outcomes: [
          'C1 Cell cycle, mitosis, meiosis (crossing over, independent assortment), nondisjunction, karyotyping',
          'C2 Classical genetics: monohybrid/dihybrid, incomplete/codominance, multiple alleles, sex-linked, gene mapping',
          'C3 Pedigree analysis and probability calculations for autosomal and X-linked inheritance',
          'C4 Molecular genetics: DNA replication, transcription, translation, mutations, CRISPR/PCR/gel electrophoresis',
        ],
      },
      {
        title: 'Unit D: Population and Community Dynamics',
        outcomes: [
          'D1 Hardy-Weinberg equilibrium (p + q = 1, p² + 2pq + q² = 1) and agents of microevolution',
          'D2 Community interactions: symbiosis, competition, predation, mimicry, and ecological succession',
          'D3 Population growth equations (ΔN, r, dN/dt), J vs. S curves, carrying capacity, and r/K selection',
        ],
      },
    ],
  },

  // --- Chemistry (20, 30) ---
  {
    id: 'ab_chem_20',
    name: 'Chemistry 20',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Chemistry',
    units: [
      {
        title: 'Unit A: The Diversity of Matter and Chemical Bonding',
        outcomes: [
          'A1 Periodic trends, electronegativity, valence electrons, and Lewis dot diagrams',
          'A2 Ionic, covalent (polar/nonpolar), and metallic bonding; VSEPR 3D molecular shapes',
          'A3 Intermolecular forces (London dispersion, dipole-dipole, hydrogen bonding) and boiling points',
        ],
      },
      {
        title: 'Unit B: Forms of Matter: Gases',
        outcomes: [
          'B1 Kinetic Molecular Theory, pressure conversions (kPa, atm, mmHg), and Kelvin scale',
          'B2 Boyle’s, Charles’s, Gay-Lussac’s, and Combined Gas Laws',
          'B3 Avogadro’s law, molar volume at STP/SATP, and Ideal Gas Law (PV = nRT)',
        ],
      },
      {
        title: 'Unit C: Matter as Solutions, Acids and Bases',
        outcomes: [
          'C1 Solubility, dissociation/ionization equations, electrolytes, and concentration (mol/L, ppm, % W/V)',
          'C2 Dilution calculations (C₁V₁ = C₂V₂) and preparing standard solutions',
          'C3 Arrhenius vs. modified Arrhenius acids/bases, pH/pOH calculations, indicators, strong vs. weak acids',
        ],
      },
      {
        title: 'Unit D: Quantitative Relationships in Chemical Changes (Stoichiometry)',
        outcomes: [
          'D1 Mole-to-mole, gravimetric (mass), gas, and solution stoichiometry',
          'D2 Limiting and excess reagents, theoretical yield, and percent yield',
          'D3 Acid-base titration analysis and precipitation titration curves',
        ],
      },
    ],
  },
  {
    id: 'ab_chem_30',
    name: 'Chemistry 30 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Chemistry',
    examNote: 'Align strictly with Alberta Chemistry 30 Diploma Exam calculations, IUPAC naming, and conceptual standards.',
    units: [
      {
        title: 'Unit A: Thermochemical Changes',
        outcomes: [
          'A1 Endothermic vs. exothermic reactions, enthalpy (ΔH), and potential energy diagrams',
          'A2 Calorimetry (Q = mcΔT, nΔH = mcΔT) and molar enthalpy calculations',
          'A3 Hess’s Law, standard enthalpies of formation (ΔfH°), and activation energy / catalysts',
        ],
      },
      {
        title: 'Unit B: Electrochemical Changes',
        outcomes: [
          'B1 Oxidation numbers, half-reactions, and balancing redox equations in acidic solutions',
          'B2 Predicting spontaneity using the Alberta redox table and redox titrations',
          'B3 Voltaic cells: anode/cathode, salt bridge, cell notation, and standard cell potential (E°cell)',
          'B4 Electrolytic cells, electroplating, corrosion prevention, and Faraday’s law (n = It/F)',
        ],
      },
      {
        title: 'Unit C: Chemical Changes of Organic Compounds',
        outcomes: [
          'C1 IUPAC naming & structural isomers: alkanes, alkenes, alkynes, cycloalkanes, aromatics',
          'C2 Functional groups & properties: organic halides, alcohols, carboxylic acids, esters',
          'C3 Organic reactions: combustion, substitution, addition, elimination, esterification, polymerization',
          'C4 Fractional distillation, catalytic cracking, and Alberta petrochemical applications',
        ],
      },
      {
        title: 'Unit D: Chemical Equilibrium Focusing on Acid-Base Systems',
        outcomes: [
          'D1 Dynamic equilibrium, Le Châtelier’s Principle, and equilibrium constant Kc / ICE tables',
          'D2 Brønsted-Lowry acid-base theory, conjugate pairs, amphiprotic species, predicting reactions',
          'D3 Weak acid/base equilibrium (Ka, Kb, Kw = Ka·Kb), pH/pOH, and percent ionization',
          'D4 Acid-base titration curves (strong/weak, polyprotic), indicators, equivalence points, buffers',
        ],
      },
    ],
  },

  // --- Physics (20, 30) ---
  {
    id: 'ab_phys_20',
    name: 'Physics 20',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Physics',
    units: [
      {
        title: 'Unit A: Kinematics (1D & 2D Vectors, Projectiles)',
        outcomes: [
          'A1 Scalar vs. vector quantities, d–t and v–t graphical analysis, uniform acceleration equations',
          'A2 2D vector addition (components & trig) and relative velocity (riverboat/airplane problems)',
          'A3 Horizontal and angled projectile motion (range, max height, time of flight)',
        ],
      },
      {
        title: 'Unit B: Dynamics (Newton’s Laws, Friction & Inclines)',
        outcomes: [
          'B1 Free-body diagrams (FBDs) and Newton’s 1st, 2nd (Fₙₑₜ = ma), and 3rd laws',
          'B2 Static vs. kinetic friction (Ff = μFN), inclined planes, and pulley/Atwood systems',
          'B3 Universal Law of Gravitation (Fg = Gm₁m₂/r²) and gravitational field strength (g = Gm/r²)',
        ],
      },
      {
        title: 'Unit C: Circular Motion, Work and Energy',
        outcomes: [
          'C1 Uniform circular motion: centripetal acceleration (aᶜ = v²/r), centripetal force, orbits',
          'C2 Work (W = Fd cos θ), power, kinetic energy, gravitational & elastic potential energy',
          'C3 Conservation of mechanical energy and work-energy theorem with friction',
        ],
      },
      {
        title: 'Unit D: Oscillatory Motion and Mechanical Waves',
        outcomes: [
          'D1 Simple harmonic motion: Hooke’s law (F = −kx), mass-spring systems, simple pendulums',
          'D2 Transverse vs. longitudinal waves, wave equation (v = fλ), reflection, refraction, diffraction',
          'D3 Superposition, standing waves, open/closed air columns, beats, and Doppler effect',
        ],
      },
    ],
  },
  {
    id: 'ab_phys_30',
    name: 'Physics 30 (Diploma)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Physics',
    examNote: 'Align strictly with Alberta Physics 30 Diploma Exam vector, graphical, and quantitative reasoning standards.',
    units: [
      {
        title: 'Unit A: Momentum and Impulse',
        outcomes: [
          'A1 Linear momentum (p = mv), impulse (FΔt = mΔv), and force-time graph area analysis',
          'A2 Conservation of momentum in 1D elastic, inelastic, and explosion interactions',
          'A3 Conservation of momentum in 2D collisions using x/y vector components',
        ],
      },
      {
        title: 'Unit B: Forces and Fields (Electrostatics & Magnetism)',
        outcomes: [
          'B1 Electrostatic charging (friction, conduction, induction) and Coulomb’s Law (Fe = kq₁q₂/r²)',
          'B2 Electric fields (point charges & parallel plates), potential difference (V = ΔE/q), Millikan oil drop',
          'B3 Magnetic fields, hand rules, motor effect (Fm = IlB & qvB), mass spectrometry / velocity selectors',
          'B4 Electromagnetic induction, Lenz’s Law, Faraday’s Law, and AC/DC generators',
        ],
      },
      {
        title: 'Unit C: Electromagnetic Radiation (Optics & Wave-Particle Duality)',
        outcomes: [
          'C1 Nature of EMR, Maxwell’s concepts, Michelson speed-of-light experiment, EMR spectrum',
          'C2 Curved mirrors (1/f = 1/dₒ + 1/dᵢ), Snell’s law, total internal reflection, thin lenses',
          'C3 Diffraction gratings, Young’s double-slit interference (λ = xd/nl), and polarization',
          'C4 Photoelectric effect (E = hf, Ek_max = hf − W), Compton scattering, de Broglie waves',
        ],
      },
      {
        title: 'Unit D: Atomic Physics (Quantum Models, Nuclear Decay & Particles)',
        outcomes: [
          'D1 Thomson’s e/m ratio, Rutherford gold foil experiment, Bohr model (emission/absorption spectra)',
          'D2 Quantum mechanical model, Heisenberg uncertainty, energy-level photon transitions',
          'D3 Mass defect, binding energy (E = mc²), alpha/beta/gamma decay, half-life, fission & fusion',
          'D4 Standard Model of particle physics: quarks, leptons, conservation laws, bubble-chamber tracks',
        ],
      },
    ],
  },

  // ============================================================================
  // CALM, PHYSICAL EDUCATION & ABORIGINAL STUDIES
  // ============================================================================
  {
    id: 'ab_calm_20',
    name: 'CALM (Career & Life Management)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CALM & Wellness',
    units: [
      {
        title: 'General Outcome 1: Personal Choices',
        outcomes: [
          'P1–P4 Dimensions of wellness (physical, emotional, social, spiritual, intellectual) & stress management',
          'P5–P9 Healthy relationships, communication skills, boundaries, consent, and personal safety',
          'P10–P14 Informed decision making regarding mental health, substances, and community supports',
        ],
      },
      {
        title: 'General Outcome 2: Resource Choices (Financial Literacy)',
        outcomes: [
          'R1–R3 Personal values, financial goal setting, income/pay stubs, and creating a monthly budget',
          'R4–R6 Banking, debit vs. credit cards, credit scores, compound interest, and avoiding debt traps',
          'R7–R9 Independent living: renting/leases, Alberta tenant rights, insurance, taxes, consumer fraud',
        ],
      },
      {
        title: 'General Outcome 3: Career and Life Choices',
        outcomes: [
          'C1–C3 Self-assessment of interests, skills, transferable competencies, Alberta labour market trends',
          'C4–C6 Resumes, cover letters, interview preparation, networking, and workplace rights/OH&S',
          'C7–C9 Post-secondary pathways: apprenticeships/trades, college, university, scholarships',
        ],
      },
    ],
  },
  {
    id: 'ab_pe_10',
    name: 'Physical Education 10',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'CALM & Wellness',
    units: [
      {
        title: 'GO A: Activity (Movement & Skill Transfer)',
        outcomes: [
          'A10-1 to A10-5 Applying locomotor, nonlocomotor, and manipulative skills across diverse physical activities',
          'A10-7 to A10-13 Dance, games, gymnastics, individual activities, and alternative-environment/outdoor pursuits',
        ],
      },
      {
        title: 'GO B: Benefits Health (Fitness & Wellness)',
        outcomes: [
          'B10-1 to B10-3 Functional fitness principles (FITT, overload, progression) and designing personal fitness plans',
          'B10-4 to B10-8 Nutrition, hydration, body image, stress reduction, and lifelong health benefits of activity',
        ],
      },
      {
        title: 'GO C: Cooperation (Teamwork & Leadership)',
        outcomes: [
          'C10-1 to C10-3 Effective communication, fair play, sportsmanship, and officiating etiquette',
          'C10-4 to C10-6 Leadership roles, conflict resolution, and inclusive teamwork strategies',
        ],
      },
      {
        title: 'GO D: Do It Daily… For Life! (Safety & Active Living)',
        outcomes: [
          'D10-1 to D10-5 Warm-up/cool-down routines, injury prevention, equipment safety, and personal goal setting',
          'D10-6 to D10-9 Accessing local Alberta recreational facilities and sustaining active lifestyles',
        ],
      },
    ],
  },
  {
    id: 'ab_pe_20_30',
    name: 'Physical Education 20 / 30',
    gradeLabel: 'Grades 11–12',
    band: 'high_school',
    subject: 'CALM & Wellness',
    units: [
      {
        title: 'GO A: Activity (Advanced Strategy & Biomechanics)',
        outcomes: [
          'Refining sport-specific tactics, biomechanical efficiency, and transferable movement strategies',
          'Leading and participating in lifetime individual, dual, team, and outdoor activities',
        ],
      },
      {
        title: 'GO B: Benefits Health (Training Principles & Exercise Science)',
        outcomes: [
          'Energy systems (aerobic/anaerobic), periodization, target heart rate zones, and recovery/sleep',
          'Evaluating fitness trends, performance supplements, and holistic personal wellness',
        ],
      },
      {
        title: 'GO C & D: Leadership, Coaching & Lifelong Active Living',
        outcomes: [
          'Coaching, tournament organization, officiating, conflict resolution, and inclusive leadership',
          'Risk management, outdoor safety planning, and creating a post-high-school active living plan',
        ],
      },
    ],
  },
  {
    id: 'ab_aboriginal_10',
    name: 'Aboriginal Studies 10',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Aboriginal Studies',
    units: [
      {
        title: 'Theme I: Origin and Settlement Patterns',
        outcomes: [
          'Indigenous creation stories, oral histories, and archaeological perspectives on origins',
          'Traditional territories, linguistic families, and seasonal land-use patterns in Alberta and Canada',
        ],
      },
      {
        title: 'Theme II: Aboriginal Worldviews',
        outcomes: [
          'Interconnectedness, reciprocity, stewardship of the land, and Medicine Wheel / holistic teachings',
          'Role of Elders, ceremony, oral tradition, and kinship responsibilities',
        ],
      },
      {
        title: 'Theme III: Political and Economic Organization',
        outcomes: [
          'Traditional consensus governance, hereditary/clan structures, and Confederacy models',
          'Traditional trade networks, resource sharing, and economic impacts of the Fur Trade',
        ],
      },
      {
        title: 'Theme IV: Aboriginal Symbolism and Expression',
        outcomes: [
          'Traditional visual arts, beadwork, storytelling, music, and ceremonial dance',
          'Contemporary Indigenous artists, authors, filmmakers, and cultural revitalization',
        ],
      },
    ],
  },
  {
    id: 'ab_aboriginal_20',
    name: 'Aboriginal Studies 20',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Aboriginal Studies',
    units: [
      {
        title: 'Theme I: The Métis — Conflict and Cultural Change',
        outcomes: [
          'Emergence of the Métis Nation, Red River Settlement, buffalo hunt governance, and Louis Riel',
          'Red River Resistance (1869–70), North-West Resistance (1885), Métis Scrip & Alberta Métis Settlements',
        ],
      },
      {
        title: 'Theme II: Treaties and Cultural Change',
        outcomes: [
          'Royal Proclamation (1763), Peace & Friendship Treaties, spirit and intent of Numbered Treaties (6, 7, 8)',
          'Differing oral vs. written interpretations of treaty promises and ongoing treaty obligations',
        ],
      },
      {
        title: 'Theme III: Legislation, Policies and Cultural Change',
        outcomes: [
          'The Indian Act (1876), pass system, enfranchisement, band councils, and Bill C-31',
          'Impacts of federal assimilation policies on First Nations, Métis, and Inuit communities',
        ],
      },
      {
        title: 'Theme IV: Schooling and Cultural Change',
        outcomes: [
          'Traditional Indigenous education vs. residential school system and day schools',
          'Truth and Reconciliation Commission (TRC) Calls to Action and Indigenous-led education today',
        ],
      },
    ],
  },
  {
    id: 'ab_aboriginal_30',
    name: 'Aboriginal Studies 30',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Aboriginal Studies',
    units: [
      {
        title: 'Theme I: Aboriginal Rights and Self-Government',
        outcomes: [
          'Section 35 of the Constitution Act (1982), inherent right to self-government, landmark Supreme Court cases',
          'Models of Indigenous self-governance in Canada (modern treaties, band governance, Nunavut, Métis)',
        ],
      },
      {
        title: 'Theme II: Aboriginal Land Claims',
        outcomes: [
          'Comprehensive vs. specific land claims, duty to consult, and resource co-management agreements',
          'Case studies: Calder, Delgamuukw, Tsilhqot’in, and Alberta treaty land entitlement settlements',
        ],
      },
      {
        title: 'Theme III: Aboriginal Peoples in Canadian Society',
        outcomes: [
          'Demographic trends, urban Indigenous communities, health/justice disparities, Indigenous entrepreneurship',
          'Reconciliation, media representation, and collaborative partnerships across Canada',
        ],
      },
      {
        title: 'Theme IV: Aboriginal World Issues',
        outcomes: [
          'UN Declaration on the Rights of Indigenous Peoples (UNDRIP) and global Indigenous rights movements',
          'Comparing Indigenous experiences in Canada, Australia, New Zealand, Scandinavia (Sámi), and the Americas',
        ],
      },
    ],
  },

  // ============================================================================
  // LANGUAGES (FSL, FLA, Spanish)
  // ============================================================================
  {
    id: 'ab_fsl_10_30',
    name: 'French as a Second Language (FSL 10 / 20 / 30-3Y)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'Languages',
    units: [
      {
        title: 'Everyday Communication, School & Community',
        outcomes: [
          'Oral & written interaction: introductions, daily routines, school life, hobbies, and invitations',
          'Present, near future (futur proche), and passé composé grammar accuracy',
        ],
      },
      {
        title: 'Travel, Food, Health & Francophone Culture',
        outcomes: [
          'Navigating restaurants, travel, directions, health, and media in authentic Francophone contexts',
          'Exploring Franco-Albertan, Québécois, and international Francophone cultural traditions',
        ],
      },
      {
        title: 'Opinions, Future Plans & Complex Tenses (FSL 20/30)',
        outcomes: [
          'Imparfait vs. passé composé, futur simple, conditionnel, and object pronouns (le/la/les/lui/leur/y/en)',
          'Expressing and defending opinions on global/youth issues in French reading & writing',
        ],
      },
    ],
  },
  {
    id: 'ab_fla_30',
    name: 'French Language Arts (FLA 10 / 20 / 30-1)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'Languages',
    examNote: 'Align with Alberta French Language Arts (Immersion) Program of Studies and FLA 30-1 Diploma standards.',
    units: [
      {
        title: 'Compréhension et analyse littéraire (Roman, Nouvelle, Poésie)',
        outcomes: [
          'Analyser les thèmes, la structure narrative, les personnages et les figures de style en français',
          'Interpréter des textes littéraires franco-albertains, québécois et francophones',
        ],
      },
      {
        title: 'Production écrite : texte argumentatif et critique (Partie A)',
        outcomes: [
          'Formuler une thèse claire, développer des arguments nuancés et intégrer des citations',
          'Maîtriser la syntaxe, les accords, les temps verbaux (subjonctif, conditionnel) et le registre soutenu',
        ],
      },
      {
        title: 'Communication orale, médias et identité francophone',
        outcomes: [
          'Présenter, argumenter et débattre de façon structurée à l’oral en français',
          'Analyser des textes médiatiques, publicitaires et visuels liés à la francophonie',
        ],
      },
    ],
  },
  {
    id: 'ab_spanish_10_30',
    name: 'Spanish Language & Culture (10 / 20 / 30-3Y)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'Languages',
    units: [
      {
        title: 'Foundations, Identity & Daily Life (Spanish 10)',
        outcomes: [
          'Greetings, family, school life, weather, food, and everyday conversational vocabulary',
          'Ser vs. estar, noun-adjective agreement, and regular/stem-changing present tense verbs',
        ],
      },
      {
        title: 'Travel, Health, Storytelling & Past Tenses (Spanish 20)',
        outcomes: [
          'Narrating past experiences using preterite vs. imperfect verb tenses accurately',
          'Reflexive verbs, direct/indirect object pronouns, and authentic travel/health scenarios',
        ],
      },
      {
        title: 'Global Perspectives, Culture & Advanced Grammar (Spanish 30)',
        outcomes: [
          'Future, conditional, and introductory subjunctive moods in complex sentences',
          'Exploring Hispanic literature, music, film, and cultural diversity across Spanish-speaking countries',
        ],
      },
    ],
  },

  // ============================================================================
  // SOCIAL SCIENCES & HUMANITIES ELECTIVES (Psychology, Sociology, Legal Studies)
  // ============================================================================
  {
    id: 'ab_psych_20',
    name: 'Psychology 20 (Personal & General)',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Social Sciences & Law',
    units: [
      {
        title: 'Foundations, Research Methods & Perspectives',
        outcomes: [
          'Major schools of psychology: psychoanalytic, behavioural, humanistic, cognitive, biological, sociocultural',
          'Research ethics, experiments (IV/DV/controls), correlation vs. causation, surveys, and case studies',
        ],
      },
      {
        title: 'Biological Bases, Sensation, Perception & Consciousness',
        outcomes: [
          'Brain structures, neurotransmitters, split-brain studies, and sensory/perceptual illusions',
          'Sleep stages, dreams, circadian rhythms, and altered states of consciousness',
        ],
      },
      {
        title: 'Personality, Identity, Stress & Conflict',
        outcomes: [
          'Personality theories (Freud, Maslow, Rogers, Big Five) and defense mechanisms',
          'Stressors, General Adaptation Syndrome, coping strategies, and interpersonal communication',
        ],
      },
    ],
  },
  {
    id: 'ab_psych_30',
    name: 'Psychology 30 (Experimental & Abnormal)',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'Social Sciences & Law',
    units: [
      {
        title: 'Learning, Conditioning & Memory',
        outcomes: [
          'Classical conditioning (Pavlov), operant conditioning (Skinner reinforcement/punishment), observational learning (Bandura)',
          'Information processing model: sensory, working/short-term, long-term memory, forgetting, and eyewitness accuracy',
        ],
      },
      {
        title: 'Cognition, Intelligence & Lifespan Development',
        outcomes: [
          'Problem solving, heuristics, cognitive biases, language acquisition, and theories of intelligence',
          'Developmental stages: Piaget (cognitive), Erikson (psychosocial), Kohlberg (moral), and attachment',
        ],
      },
      {
        title: 'Psychological Disorders & Evidence-Based Therapies',
        outcomes: [
          'Understanding diagnostic frameworks, anxiety/mood/neurodevelopmental disorders, and reducing stigma',
          'Comparing therapeutic approaches: CBT, psychodynamic, humanistic, and biomedical treatments',
        ],
      },
    ],
  },
  {
    id: 'ab_law_cts',
    name: 'Legal Studies (CTS 10 / 20 / 30 — High School Law)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'Social Sciences & Law',
    units: [
      {
        title: 'Canadian Legal Foundations & Charter Rights (LGS1010/1020)',
        outcomes: [
          'Sources of Canadian law, rule of law, court hierarchy in Alberta, and division of powers',
          'Charter of Rights and Freedoms, Section 1 Oakes Test, and legal rights upon arrest/detention',
        ],
      },
      {
        title: 'Criminal Law & Youth Justice (LGS2010/2020)',
        outcomes: [
          'Actus reus, mens rea, summary vs. indictable offences, criminal trial procedure, and legal defenses',
          'Youth Criminal Justice Act (YCJA), sentencing principles, and restorative justice',
        ],
      },
      {
        title: 'Civil, Family, Employment & Tort Law (LGS2050/3010)',
        outcomes: [
          'Negligence, intentional torts, contracts, consumer protection, and Alberta employment/tenancy law',
          'Family law basics: marriage, separation, custody/best interests of the child, and mediation',
        ],
      },
    ],
  },

  // ============================================================================
  // FINE ARTS (Art, Drama, Music 10–30)
  // ============================================================================
  {
    id: 'ab_art_10_30',
    name: 'Art 10 / 20 / 30',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'Fine Arts',
    units: [
      {
        title: 'Drawings & Composition (Elements & Principles of Design)',
        outcomes: [
          'Elements of art (line, shape, value, colour theory, texture, space) & principles (balance, contrast, unity, rhythm)',
          'Observational drawing, perspective (1-/2-/3-point), proportion, and compositional focal points',
        ],
      },
      {
        title: 'Encounters & Art History / Critique',
        outcomes: [
          'Formal critique process: describe, analyze, interpret, and evaluate historical and contemporary artworks',
          'Comparing Indigenous, Canadian, Renaissance, Modern, and Contemporary art movements',
        ],
      },
      {
        title: 'Studio Media, Portfolio & Concept Development',
        outcomes: [
          'Developing original visual concepts, thumbnail sketches, and compositional studies',
          'Experimenting with painting, printmaking, sculpture, or digital media and writing artist statements',
        ],
      },
    ],
  },
  {
    id: 'ab_drama_10_30',
    name: 'Drama 10 / 20 / 30',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'Fine Arts',
    units: [
      {
        title: 'Movement, Speech & Improvisation',
        outcomes: [
          'Vocal projection, breath control, articulation, and expressive stage movement/blocking',
          'Ensemble trust, "Yes, And" improvisation fundamentals, and spontaneous scene building',
        ],
      },
      {
        title: 'Acting, Script Analysis & Characterization',
        outcomes: [
          'Analyzing objectives, obstacles, tactics, beats, and subtext in dramatic scripts',
          'Developing believable physical and vocal characterization for monologues and scene work',
        ],
      },
      {
        title: 'Technical Theatre, Directing & Theatre History',
        outcomes: [
          'Stage types (proscenium, thrust, arena), lighting, sound, set, and costume design',
          'Directorial vision, rehearsal process, and historical/global theatre traditions',
        ],
      },
    ],
  },
  {
    id: 'ab_music_10_30',
    name: 'Music 10 / 20 / 30 (Band / Choral / General)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'Fine Arts',
    units: [
      {
        title: 'Music Theory, Notation & Ear Training',
        outcomes: [
          'Reading treble/bass clefs, key signatures, major/minor scales, intervals, triads, and chord progressions',
          'Rhythm, metre (simple & compound time), dynamics, articulation, and aural interval/melody recognition',
        ],
      },
      {
        title: 'Ensemble Performance & Musicality',
        outcomes: [
          'Tone production, breath/bowing technique, intonation, balance, and blend in ensembles',
          'Musical phrasing, expressive interpretation, sight-reading, and rehearsal etiquette',
        ],
      },
      {
        title: 'Music History, Styles & Composition',
        outcomes: [
          'Comparing Baroque, Classical, Romantic, Jazz, Indigenous, and contemporary musical eras',
          'Analyzing musical form (binary, ternary, rondo, sonata) and composing/arranging short phrases',
        ],
      },
    ],
  },

  // ============================================================================
  // CTS — CAREER & TECHNOLOGY STUDIES (Alberta High School Modules)
  // ============================================================================
  {
    id: 'ab_cts_cse',
    name: 'Computing Science (CSE 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS (Career & Tech)',
    units: [
      {
        title: 'CSE1110–1120 Structured Programming 1 & 2 (Intro)',
        outcomes: [
          'Variables, data types, input/output, arithmetic/boolean expressions, and debugging',
          'Conditionals (if/elif/else), loops (for/while), and decomposing problems with flowcharts/pseudocode',
        ],
      },
      {
        title: 'CSE2110–2140 Procedural Programming, Data Structures & Web',
        outcomes: [
          'Functions, parameters, return values, scope, and modular program design',
          'Arrays/lists, dictionaries, string manipulation, file I/O, and HTML/CSS/JavaScript fundamentals',
        ],
      },
      {
        title: 'CSE3110–3130 Algorithms, Recursion & Object-Oriented Programming',
        outcomes: [
          'Searching (linear, binary) and sorting algorithms (selection, insertion, bubble, merge) & efficiency',
          'Classes, objects, encapsulation, inheritance, polymorphism, and recursive problem solving',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_foods',
    name: 'Foods & Culinary Arts (CTS FOD 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS (Career & Tech)',
    units: [
      {
        title: 'FOD1010 Food Basics, Kitchen Safety & Sanitation',
        outcomes: [
          'Foodborne illness prevention, cross-contamination, safe temperature danger zone (4°C–60°C), knife safety',
          'Measuring ingredients accurately, recipe conversions, and kitchen equipment usage',
        ],
      },
      {
        title: 'FOD1020–2060 Baking, Cooking Methods & Nutrition',
        outcomes: [
          'Dry-heat vs. moist-heat cooking methods, quick breads, yeast doughs, and emulsification/sauces',
          'Canada’s Food Guide, macronutrients/micronutrients, reading nutrition labels, and dietary accommodations',
        ],
      },
      {
        title: 'FOD3010–3080 Regional Cuisine, Food Science & Hospitality',
        outcomes: [
          'Culinary chemistry: Maillard reaction, caramelization, gluten development, and leavening agents',
          'Regional/global cuisines, menu costing, portion control, and plating presentation',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_fin',
    name: 'Financial Management & Accounting (CTS FIN 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS (Career & Tech)',
    units: [
      {
        title: 'FIN1010–1020 Personal Financial Information & Accounting Cycle',
        outcomes: [
          'Personal budgeting, banking, credit management, taxes, and avoiding consumer debt',
          'Accounting equation (Assets = Liabilities + Equity), debits/credits, journal entries, and T-accounts',
        ],
      },
      {
        title: 'FIN2020–2030 Financial Statements & Merchandise Accounting',
        outcomes: [
          'Preparing trial balances, income statements, balance sheets, and adjusting/closing entries',
          'GST tracking, inventory valuation, payroll calculations, and internal financial controls',
        ],
      },
      {
        title: 'FIN3010–3080 Investments, Ratios & Corporate Finance',
        outcomes: [
          'Risk vs. return, stocks, bonds, ETFs, mutual funds, compound growth, and RRSP/TFSA/FHSA accounts',
          'Financial statement ratio analysis (liquidity, profitability, solvency) and corporate ethics',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_sports_med',
    name: 'Sports Medicine (CTS REC / HCS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS (Career & Tech)',
    units: [
      {
        title: 'Musculoskeletal Anatomy & Anatomical Terminology',
        outcomes: [
          'Anatomical position, planes of motion, directional terms, and joint movement terminology',
          'Identifying major bones, joints, ligaments, tendons, and skeletal muscle groups',
        ],
      },
      {
        title: 'Injury Prevention, Assessment & Emergency Action Plans',
        outcomes: [
          'Acute vs. chronic athletic injuries (sprains, strains, fractures, dislocations, concussions)',
          'Primary/secondary assessment, PRICE / PEACE & LOVE protocols, and Emergency Action Plans (EAP)',
        ],
      },
      {
        title: 'Athletic Taping, Rehabilitation & Sport Nutrition',
        outcomes: [
          'Ankle, wrist, thumb, and arch taping principles and rehabilitation progression phases',
          'Hydration, macronutrient timing, recovery, and evidence-based fueling for athletic performance',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_trades',
    name: 'Construction, Mechanics & Design (CTS CON / MEC / DES)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS (Career & Tech)',
    units: [
      {
        title: 'Shop Safety, OH&S & Precision Measurement',
        outcomes: [
          'Alberta OH&S worker rights/responsibilities, PPE, WHMIS, lockout/tagout, and tool/machine safety',
          'Reading imperial/metric tapes, calipers, blueprints, orthographic drawings, and material cut lists',
        ],
      },
      {
        title: 'Construction & Joinery / Framing Fundamentals',
        outcomes: [
          'Wood species, grain properties, joinery techniques, fasteners, and safe finishing methods',
          'Basic structural framing layout, square/plumb/level principles, and board-foot material estimating',
        ],
      },
      {
        title: 'Mechanics & Automotive / Small Engine Systems',
        outcomes: [
          'Four-stroke internal combustion engine cycle, fuel/ignition, cooling, and lubrication systems',
          'Electrical diagnostics, braking/suspension inspection, and preventative vehicle maintenance',
        ],
      },
      {
        title: 'Design Studies & Communication Technology (CAD / Media)',
        outcomes: [
          'Applying the design thinking process, technical sketching, and 2D/3D CAD modeling',
          'Visual composition, typography, photography, audio/video editing, and digital media production',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_cos',
    name: 'Cosmetology (CTS COS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS (Career & Tech)',
    examNote:
      'Alberta CTS Cosmetology (COS) pathway: emphasize Alberta salon health & safety standards, infection control, client consultation, and industry-accurate terminology.',
    units: [
      {
        title: 'COS1010: Personal & Professional Practices (Intro)',
        outcomes: [
          'Personal grooming, professional image as communication, workplace ergonomics, and salon etiquette',
          'Alberta health & safety regulations, infection control, cleaning vs. disinfection vs. sterilization, and WHMIS',
          'Workplace ethics, basic client consultation, and exploring cosmetology & apprenticeship career pathways',
        ],
      },
      {
        title: 'COS1020: Long Hair Design 1 (Intro)',
        outcomes: [
          'Safe hair handling, brushing, combing, sectioning, parting, and thermal/styling tool safety',
          'Foundational long hair design techniques: braids, ropes, knots, twists, and basic finishing methods',
        ],
      },
      {
        title: 'COS2000: Salon Design (Intermediate)',
        outcomes: [
          'Salon floor-plan layout, workstation ergonomics, lighting, ventilation, and efficient client traffic flow',
          'Planning reception, dispensary, shampoo, and styling areas in compliance with Alberta health & safety codes',
        ],
      },
      {
        title: 'COS2010: Long Hair Design 2 (Intermediate)',
        outcomes: [
          'Applying design elements & principles (balance, proportion, line, texture) and facial shape analysis to styling',
          'Intermediate long hair construction: multi-strand braids, pinning, backcombing, curls, and structured updos',
        ],
      },
      {
        title: 'COS2210: Client Services & Sales 1 (Intermediate)',
        outcomes: [
          'Conducting structured client consultations, active listening, appointment scheduling, and client record cards',
          'Matching retail hair-care products to client needs, ethical product recommendations, and point-of-sale service',
        ],
      },
      {
        title: 'COS3000: The Science of Cosmetology (Advanced)',
        outcomes: [
          'Human anatomy & physiology for cosmetology: integumentary, skeletal, muscular, circulatory, and nervous systems',
          'Hair histology (cuticle, cortex, medulla), growth cycle (anagen, catagen, telogen), porosity, elasticity, and scalp disorders',
          'Cosmetology chemistry: pH scale, chemical bonds (hydrogen, salt, disulfide), and evaluating product ingredients safely',
        ],
      },
      {
        title: 'COS3010: Professional Relationships (Advanced)',
        outcomes: [
          'Cosmetology industry sectors, current trends, Alberta Apprenticeship (AIT) pathways, and career transition planning',
          'Professional conduct, salon team dynamics, conflict resolution, workplace legislation, and portfolio development',
        ],
      },
      {
        title: 'COS3020: Long Hair Design 3 (Advanced)',
        outcomes: [
          'Designing and executing complex symmetrical and asymmetrical long hair graphics for formal, bridal, and editorial looks',
          'Integrating hairpieces/ornaments, creative texture manipulation, and adapting designs to client hair density and features',
        ],
      },
      {
        title: 'COS3280: Client Services & Sales 2 (Advanced)',
        outcomes: [
          'Advanced salon operations, client retention strategies, service recovery, and professional handling of client feedback',
          'Merchandising, inventory management, service booking efficiency, and ethical salon sales leadership',
        ],
      },
      {
        title: 'Hair & Scalp Care, Cutting & Chemical Services (COS / HSA Pathway)',
        outcomes: [
          'Hair & scalp analysis, proper draping, shampooing, conditioning treatments, and wet/thermal styling foundations',
          'Haircutting fundamentals: head form reference points, elevation/overdirection angles, shear/razor/clipper safety',
          'Chemical texturizing (permanent waving/relaxing) and hair colour theory: strand/patch testing and safe processing',
        ],
      },
      {
        title: 'COS Projects & Practicum (COS1910 / 2910–2950 / 3910–3950)',
        outcomes: [
          'Planning, executing, and evaluating self-directed cosmetology projects aligned to personal career goals',
          'Demonstrating workplace readiness, sanitation compliance, time management, and client service logs in practicum settings',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_est',
    name: 'Esthetics (CTS EST 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS (Career & Tech)',
    examNote:
      'Alberta CTS Esthetics (EST) pathway: emphasize skin/nail anatomy, contraindications, Alberta Personal Services infection control standards, and client consultation.',
    units: [
      {
        title: 'EST1020 & EST1025: Skin Care Practices & Client Services (Intro)',
        outcomes: [
          'Basic structures and functions of human skin (epidermis, dermis, subcutaneous tissue, sebaceous & sudoriferous glands)',
          'Analyzing skin types (normal, dry, oily, combination, sensitive) and identifying common conditions & contraindications',
          'Performing foundational skin care routines (cleansing, toning, exfoliating, moisturizing, UV protection) and client home-care advice',
        ],
      },
      {
        title: 'EST1070: Manicuring 1 (Intro)',
        outcomes: [
          'Natural nail anatomy (plate, bed, matrix, cuticle, lunula), nail shapes, and recognizing nail disorders/contraindications',
          'Sanitation and disinfection of implements, safe cuticle care, nail filing/shaping, hand massage, and plain manicure polish',
        ],
      },
      {
        title: 'EST1140: Theatrical Make-up 1 (Intro)',
        outcomes: [
          'Foundations of theatrical make-up design, stage lighting & colour theory, and strict cosmetic hygiene/sanitation',
          'Basic character make-up application: highlight/shadow contouring, age lines, and safe skin prep & removal',
        ],
      },
      {
        title: 'EST2030 & EST2035: Facials & Client Services (Intermediate)',
        outcomes: [
          'Client intake forms, comprehensive skin analysis (magnifying lamp), screening contraindications, and customizing treatment plans',
          'Complete facial protocol: cleansing, exfoliation, safe steaming, facial massage movements (effleurage, petrissage, tapotement), masks, and finishing care',
        ],
      },
      {
        title: 'EST2050 & EST2055: Make-up & Client Services (Intermediate)',
        outcomes: [
          'Facial proportions, skin undertones, colour harmony, cosmetic product chemistry, and single-use/sanitized applicator protocols',
          'Executing day, evening, bridal, and corrective make-up applications tailored to client preferences and lighting',
        ],
      },
      {
        title: 'EST2070, EST2075 & EST2090: Manicuring 2–3 & Nail Art (Intermediate)',
        outcomes: [
          'Intermediate manicuring services: paraffin/hot-oil hand treatments, French polish, arm/hand massage, and client consultations',
          'Nail art design principles, freehand line work, dotting/blending techniques, embellishments, and durable topcoat sealing',
        ],
      },
      {
        title: 'EST2140: Theatrical Make-up 2 (Intermediate)',
        outcomes: [
          'Script analysis, character make-up charts, and intermediate 3D techniques using wax, liquid latex, and crepe hair',
          'Creating realistic stage effects (bruises, scars, period/fantasy designs) with safe adhesive application and skin aftercare',
        ],
      },
      {
        title: 'EST3010 & EST3030: Spa Awareness & Body Therapy (Advanced)',
        outcomes: [
          'Spa industry categories, wellness philosophies, client ambiance, Alberta Personal Services health regulations, and spa operations',
          'Body therapy treatments: body exfoliation/scrubs, body wraps, hydrotherapy safety, contraindications, and professional draping',
        ],
      },
      {
        title: 'EST3040 & EST3045: Hair Removal & Client Services (Advanced)',
        outcomes: [
          'Hair growth phases, temporary epilation methods (hard wax, soft strip wax, sugaring, tweezing), and eyebrow mapping/shaping',
          'Wax temperature checks, strict sanitation (no double-dipping), skin contraindications, and calming post-epilation aftercare',
        ],
      },
      {
        title: 'EST3060: Facial & Body Adornment (Advanced)',
        outcomes: [
          'Lash & brow tinting, lash enhancement fundamentals, temporary body art (henna/airbrush), and allergy patch-testing protocols',
          'Client consultation, eye/skin safety precautions, infection control, and maintenance aftercare instructions',
        ],
      },
      {
        title: 'EST3070 & EST3075: Pedicuring & Client Services (Advanced)',
        outcomes: [
          'Lower-leg & foot anatomy, common foot/nail conditions, diabetic & circulatory contraindications, and footbath disinfection',
          'Complete pedicure procedure: foot soak, exfoliation/callus care, safe nail trimming, cuticle work, lower-leg massage, and polish',
        ],
      },
      {
        title: 'EST3090, EST3100 & EST3105: Nail Enhancements — Gel, Acrylic & Client Services (Advanced)',
        outcomes: [
          'Nail enhancement chemistry (UV/LED gels, liquid monomer & polymer powder), ventilation/SDS safety, and natural nail prep',
          'Tip/form application, building proper apex/arch structure, safe e-file/hand filing, fills/rebalancing, and damage-free removal',
        ],
      },
      {
        title: 'EST3115, EST3140–3145 & EST3150: Advanced Client Services, Theatrical Make-up 3–4 & Competition',
        outcomes: [
          'Delivering comprehensive multi-service esthetics appointments with professional timing, charting, and client communication',
          'Advanced theatrical make-up production (EST3140/3145) and Skills Alberta / competition esthetics standards (EST3150)',
        ],
      },
      {
        title: 'EST Projects & Practicum (EST1910 / 2910–2950 / 3910–3950)',
        outcomes: [
          'Planning, executing, and evaluating self-directed esthetics projects and work-experience practicum competencies',
          'Documenting client service hours, Alberta infection-control compliance, and career/spa portfolio materials',
        ],
      },
    ],
  },
];
