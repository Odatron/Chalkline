import type { AlbertaCourse } from './albertaCoursesHighSchool';

export const ALBERTA_K9_COURSES: AlbertaCourse[] = [
  // ============================================================================
  // ELEMENTARY — KINDERGARTEN TO GRADE 3 (New Alberta K–6 Curriculum)
  // ============================================================================
  {
    id: 'ab_k_core',
    name: 'Kindergarten (ELAL, Math, Science & Social)',
    gradeLabel: 'Kindergarten',
    band: 'elementary',
    subject: 'Early Years (K–3)',
    units: [
      {
        title: 'ELAL: Oral Language, Phonological Awareness & Letter-Sound Foundations',
        outcomes: [
          'Listening, speaking, storytelling, and participating in shared reading',
          'Rhyming, syllables, initial sounds, and matching uppercase/lowercase letters to sounds',
          'Concepts of print and expressing ideas through drawings and emergent writing',
        ],
      },
      {
        title: 'Mathematics: Number Sense (0–10), Patterns & Shapes',
        outcomes: [
          'Subitizing, counting forward/backward to 10, and comparing quantities (more, fewer, same)',
          'Recognizing and creating repeating AB/ABC patterns and sorting 2D/3D shapes',
          'Direct comparison of length, mass, and capacity using everyday objects',
        ],
      },
      {
        title: 'Science & Social Studies: Senses, Environment & Community',
        outcomes: [
          'Exploring properties of everyday objects, movement, and seasonal changes in Alberta',
          'Being unique, belonging in family/classroom communities, and caring for shared spaces',
        ],
      },
    ],
  },
  {
    id: 'ab_gr1_elal',
    name: 'ELAL 1 (English Language Arts & Literature)',
    gradeLabel: 'Grade 1',
    band: 'elementary',
    subject: 'English Language Arts',
    units: [
      {
        title: 'Phonics, Word Decoding & Fluency',
        outcomes: [
          'Blending/segmenting phonemes, consonant digraphs, short/long vowels, and high-frequency words',
          'Reading decodable texts aloud with growing accuracy and expression',
        ],
      },
      {
        title: 'Reading Comprehension & Story Elements',
        outcomes: [
          'Identifying characters, setting, beginning/middle/end, and making predictions in stories',
          'Distinguishing fiction from informational texts and retelling key details',
        ],
      },
      {
        title: 'Writing Sentences & Conventions',
        outcomes: [
          'Writing complete simple sentences with capital letters, finger spaces, and end punctuation',
          'Organizing personal narratives and simple informational facts',
        ],
      },
    ],
  },
  {
    id: 'ab_gr1_math',
    name: 'Mathematics 1',
    gradeLabel: 'Grade 1',
    band: 'elementary',
    subject: 'Mathematics',
    units: [
      {
        title: 'Number & Addition/Subtraction to 20',
        outcomes: [
          'Counting to 100 (by 1s, 2s, 5s, 10s), subitizing, and composing/decomposing numbers to 20',
          'Addition and subtraction within 20 using number lines, ten frames, and word stories',
        ],
      },
      {
        title: 'Fractions, Patterns & Equality',
        outcomes: [
          'Partitioning shapes into halves (½) and understanding equal shares',
          'Extending repeating patterns and understanding "=" as balance/equality',
        ],
      },
      {
        title: 'Measurement, Time, Shapes & Data',
        outcomes: [
          'Measuring length with non-standard units, days/months/seasons, and sorting 2D/3D shapes',
          'Collecting class data and interpreting concrete pictographs',
        ],
      },
    ],
  },
  {
    id: 'ab_gr1_sci',
    name: 'Science 1',
    gradeLabel: 'Grade 1',
    band: 'elementary',
    subject: 'Science',
    units: [
      {
        title: 'Matter: Properties of Objects & Materials',
        outcomes: [
          'Observing and describing materials by texture, colour, hardness, and flexibility',
          'Sorting objects by observable properties and testing absorbency or strength',
        ],
      },
      {
        title: 'Energy: Movement & Direction',
        outcomes: [
          'Exploring pushes, pulls, and pathways (straight, curved, zigzag, rolling, sliding)',
          'Investigating how ramps, friction, and surface texture affect object speed and distance',
        ],
      },
      {
        title: 'Earth Systems: Seasonal Changes in Alberta',
        outcomes: [
          'Observing daily weather, temperature, and daylight changes across the four seasons',
          'How Alberta plants, animals (migration, hibernation), and people adapt to seasonal cycles',
        ],
      },
      {
        title: 'Living Systems: Needs of Plants & Animals',
        outcomes: [
          'Identifying basic needs of living things (food, water, air, shelter, space)',
          'Recognizing ways humans care for plants, animals, and local natural environments',
        ],
      },
    ],
  },
  {
    id: 'ab_gr1_soc',
    name: 'Social Studies 1',
    gradeLabel: 'Grade 1',
    band: 'elementary',
    subject: 'Social Studies',
    units: [
      {
        title: 'My World: Home, School & Community',
        outcomes: [
          'Roles, responsibilities, cooperation, and decision making in families and classrooms',
          'Geographic landmarks, simple maps, and community helpers in Alberta',
        ],
      },
      {
        title: 'Moving Forward with the Past',
        outcomes: [
          'Exploring family stories, heritage, and First Nations/Métis/Inuit connections to place',
          'Comparing how daily life, schools, and local communities have changed over time',
        ],
      },
    ],
  },
  {
    id: 'ab_gr2_elal',
    name: 'ELAL 2',
    gradeLabel: 'Grade 2',
    band: 'elementary',
    subject: 'English Language Arts',
    units: [
      {
        title: 'Phonics, Morphology & Reading Fluency',
        outcomes: [
          'Decoding vowel teams, r-controlled vowels, compound words, and common prefixes/suffixes',
          'Reading aloud smoothly with phrasing, self-correction, and expression',
        ],
      },
      {
        title: 'Comprehension: Fiction, Poetry & Non-Fiction',
        outcomes: [
          'Identifying main idea, story problem/solution, sequence of events, and making inferences',
          'Using non-fiction text features (headings, captions, bold words, glossaries) to locate facts',
        ],
      },
      {
        title: 'Writing Paragraphs & Language Conventions',
        outcomes: [
          'Writing connected paragraphs with topic sentences, supporting details, and endings',
          'Using nouns, verbs, adjectives, capitals, and end/comma punctuation accurately',
        ],
      },
    ],
  },
  {
    id: 'ab_gr2_math',
    name: 'Mathematics 2',
    gradeLabel: 'Grade 2',
    band: 'elementary',
    subject: 'Mathematics',
    units: [
      {
        title: 'Place Value & Addition/Subtraction to 100',
        outcomes: [
          'Place value to 1000 (hundreds, tens, ones), even/odd numbers, and skip counting',
          'Fluency with addition and subtraction facts to 20 and two-digit algorithms with regrouping',
        ],
      },
      {
        title: 'Unit Fractions, Patterns & Geometry',
        outcomes: [
          'Comparing unit fractions (½, ⅓, ¼) and creating increasing/repeating patterns',
          'Identifying attributes of 2D polygons and 3D solids; measuring length in centimetres',
        ],
      },
      {
        title: 'Time & Data Representation',
        outcomes: [
          'Telling time on analog/digital clocks and relating days, weeks, months, and years',
          'Collecting first-hand data and creating/interpreting bar graphs and pictographs',
        ],
      },
    ],
  },
  {
    id: 'ab_gr2_sci',
    name: 'Science 2',
    gradeLabel: 'Grade 2',
    band: 'elementary',
    subject: 'Science',
    units: [
      {
        title: 'Matter: Properties & Suitability of Materials',
        outcomes: [
          'Comparing natural vs. processed materials and their observable properties',
          'Selecting and combining materials to design and test functional objects',
        ],
      },
      {
        title: 'Energy: Light & Sound',
        outcomes: [
          'Natural vs. artificial light sources, shadows, and transparent/translucent/opaque materials',
          'How vibrations produce sound and how pitch and volume can be changed',
        ],
      },
      {
        title: 'Earth Systems: Landforms & Bodies of Water',
        outcomes: [
          'Identifying major Earth landforms (mountains, plains, valleys) and bodies of water',
          'Investigating how moving water and wind slowly weather and shape landscapes',
        ],
      },
      {
        title: 'Living Systems: Plant & Animal Life Cycles',
        outcomes: [
          'Comparing life cycles of insects, amphibians, mammals, and flowering plants',
          'Recognizing similarities and differences between parents and offspring',
        ],
      },
    ],
  },
  {
    id: 'ab_gr2_soc',
    name: 'Social Studies 2',
    gradeLabel: 'Grade 2',
    band: 'elementary',
    subject: 'Social Studies',
    units: [
      {
        title: 'Canada’s Dynamic Communities (Iqaluit, Meteghan, Saskatoon)',
        outcomes: [
          'Comparing physical geography, climate, and natural resources of Iqaluit, Meteghan, and Saskatoon',
          'Exploring Inuit, Acadian, and Prairie cultural traditions, languages, and daily life',
        ],
      },
      {
        title: 'A Community in the Past',
        outcomes: [
          'Investigating Indigenous and settler origins and how local Alberta communities developed',
          'Comparing past and present work, transportation, and community traditions',
        ],
      },
    ],
  },
  {
    id: 'ab_gr3_elal',
    name: 'ELAL 3',
    gradeLabel: 'Grade 3',
    band: 'elementary',
    subject: 'English Language Arts',
    units: [
      {
        title: 'Word Study, Vocabulary & Fluency',
        outcomes: [
          'Decoding multisyllabic words using root words, prefixes, suffixes, and syllable patterns',
          'Applying synonyms, antonyms, homophones, and context clues to build vocabulary',
        ],
      },
      {
        title: 'Reading Comprehension & Text Analysis',
        outcomes: [
          'Summarizing key ideas, inferring character motivation, and identifying cause and effect',
          'Distinguishing fact from opinion and recognizing basic figurative language in poetry',
        ],
      },
      {
        title: 'Writing Process & Grammar Conventions',
        outcomes: [
          'Planning, drafting, revising, and editing narratives, opinion pieces, and informational paragraphs',
          'Subject-verb agreement, verb tenses, apostrophes, quotation marks, and compound sentences',
        ],
      },
    ],
  },
  {
    id: 'ab_gr3_math',
    name: 'Mathematics 3',
    gradeLabel: 'Grade 3',
    band: 'elementary',
    subject: 'Mathematics',
    units: [
      {
        title: 'Place Value & Addition/Subtraction to 1000',
        outcomes: [
          'Place value up to 100 000, comparing/ordering numbers, rounding, and estimation',
          'Multi-digit addition and subtraction algorithms with regrouping and word problems',
        ],
      },
      {
        title: 'Multiplication, Division & Fractions',
        outcomes: [
          'Multiplication and related division facts up to 10 × 10 using arrays, groups, and word problems',
          'Representing and comparing fractions with common denominators on number lines',
        ],
      },
      {
        title: 'Algebra, Geometry, Measurement & Data',
        outcomes: [
          'Solving missing-value equations and extending numerical/geometric patterns',
          'Classifying polygons/angles, measuring perimeter/length (mm, cm, m), time, and bar graphs',
        ],
      },
    ],
  },
  {
    id: 'ab_gr3_sci',
    name: 'Science 3',
    gradeLabel: 'Grade 3',
    band: 'elementary',
    subject: 'Science',
    units: [
      {
        title: 'Matter: States & Changes of State',
        outcomes: [
          'Comparing properties of solids, liquids, and gases in everyday materials',
          'Investigating heating and cooling changes (melting, freezing, evaporation, condensation)',
        ],
      },
      {
        title: 'Energy: Contact Forces & Simple Machines',
        outcomes: [
          'Exploring contact forces (applied force, friction, elastic force) on objects',
          'How levers, wheels/axles, inclined planes, and pulleys change force or direction',
        ],
      },
      {
        title: 'Earth Systems: Rocks, Minerals, Soil & Fossils',
        outcomes: [
          'Classifying rocks and minerals by observable properties and examining soil layers',
          'Interpreting what Alberta fossils reveal about ancient organisms and environments',
        ],
      },
      {
        title: 'Living Systems: Plant & Animal Interactions',
        outcomes: [
          'Food chains, pollination, seed dispersal, and interdependence in local ecosystems',
          'Indigenous knowledge and stewardship practices for caring for local plants and animals',
        ],
      },
    ],
  },
  {
    id: 'ab_gr3_soc',
    name: 'Social Studies 3',
    gradeLabel: 'Grade 3',
    band: 'elementary',
    subject: 'Social Studies',
    units: [
      {
        title: 'Communities in the World (India, Tunisia, Ukraine, Peru)',
        outcomes: [
          'Comparing geography, climate, and natural resources in India, Tunisia, Ukraine, and Peru',
          'Exploring traditions, cultural celebrations, goods/services, and quality of life across communities',
        ],
      },
      {
        title: 'Global Citizenship',
        outcomes: [
          'Understanding international trade (imports/exports) and how communities connect globally',
          'Exploring children’s rights, civic responsibilities, and international cooperation',
        ],
      },
    ],
  },

  // ============================================================================
  // ELEMENTARY — GRADES 4–6 (Complete Explicit Outcomes)
  // ============================================================================
  {
    id: 'ab_ela_4',
    name: 'ELAL 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'English Language Arts',
    units: [
      {
        title: 'Reading Comprehension & Text Forms',
        outcomes: [
          'Identifying main idea, supporting details, cause/effect, and text structure in fiction & non-fiction',
          'Making inferences supported by evidence directly from the passage',
        ],
      },
      {
        title: 'Vocabulary, Morphology & Word Study',
        outcomes: [
          'Analyzing Greek and Latin roots, prefixes, and suffixes to decode unfamiliar words',
          'Using context clues, dictionaries, synonyms, and precise word choice in reading & writing',
        ],
      },
      {
        title: 'Paragraph & Multi-Paragraph Writing',
        outcomes: [
          'Organizing narrative, persuasive, and informational texts with clear topic sentences and transitions',
          'Revising drafts for clarity, vivid detail, organization, and strong conclusions',
        ],
      },
      {
        title: 'Grammar, Punctuation & Conventions',
        outcomes: [
          'Applying capitalization, commas in lists/clauses, and dialogue quotation marks accurately',
          'Using coordinating conjunctions, verb tenses, and complete sentences without fragments/run-ons',
        ],
      },
      {
        title: 'Poetry, Story Elements & Figurative Language',
        outcomes: [
          'Identifying simile, metaphor, personification, alliteration, and onomatopoeia in texts',
          'Analyzing plot structure, character traits, setting, and central theme in stories and poems',
        ],
      },
    ],
  },
  {
    id: 'ab_math_4',
    name: 'Mathematics 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'Mathematics',
    units: [
      {
        title: 'Place Value, Addition & Subtraction (Decimals to Hundredths)',
        outcomes: [
          'Place value of whole numbers and decimals to hundredths; rounding and estimation',
          'Standard algorithms for multi-digit addition and subtraction including money/decimals',
        ],
      },
      {
        title: 'Multiplication & Division Strategies',
        outcomes: [
          'Fluency with multiplication/division facts up to 12 × 12 and prime/composite numbers',
          'Multiplying 2-/3-digit by 1-digit numbers and dividing with remainders',
        ],
      },
      {
        title: 'Fractions, Percentages & Equivalence',
        outcomes: [
          'Generating equivalent fractions and comparing/ordering fractions on number lines',
          'Relating tenths and hundredths across fractions, decimals, and percentages',
        ],
      },
      {
        title: 'Patterns, Algebra & Order of Operations',
        outcomes: [
          'Evaluating numerical expressions using order of operations (brackets, ×/÷, +/−)',
          'Representing patterns with tables/rules and solving one-step equations with unknowns',
        ],
      },
      {
        title: 'Area, Angles, Time & Geometry',
        outcomes: [
          'Measuring/classifying acute, right, obtuse, straight angles and calculating area of rectangles',
          '24-hour/12-hour elapsed time and classifying geometric properties of polygons',
        ],
      },
      {
        title: 'Data & Graphing',
        outcomes: [
          'Formulating survey questions and collecting organized data sets',
          'Constructing and interpreting many-to-one pictographs and bar graphs',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_4',
    name: 'Science 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'Science',
    units: [
      {
        title: 'Matter & Waste Management',
        outcomes: [
          'Comparing natural decomposition vs. human-made waste and landfill impacts',
          'Evaluating waste reduction strategies (reduce, reuse, recycle, compost) in Alberta communities',
        ],
      },
      {
        title: 'Energy & Non-Contact Forces',
        outcomes: [
          'Investigating gravity as a non-contact force affecting objects on Earth',
          'Exploring magnetism: magnetic poles, attraction/repulsion, magnetic fields, and everyday uses',
        ],
      },
      {
        title: 'Earth Systems & Conservation of Resources',
        outcomes: [
          'Describing interactions among Earth’s four spheres (geosphere, hydrosphere, atmosphere, biosphere)',
          'Evaluating conservation and responsible stewardship of water, forests, and soil',
        ],
      },
      {
        title: 'Living Systems: Organisms & Structures',
        outcomes: [
          'Analyzing external structures of plants and animals that support survival and reproduction',
          'Exploring how sensory organs help organisms detect and respond to environmental changes',
        ],
      },
      {
        title: 'Space: Objects in Space',
        outcomes: [
          'Describing stars, constellations, planets, moons, and apparent sky movement',
          'Exploring how diverse cultures (including Indigenous knowledge) observe and track celestial patterns',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_4',
    name: 'Social Studies 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'Social Studies',
    units: [
      {
        title: 'Alberta: A Sense of the Land & Natural Regions',
        outcomes: [
          'Comparing Alberta’s six natural regions (Rocky Mountains, Foothills, Grassland, Parkland, Boreal, Canadian Shield)',
          'Alberta’s natural resources, provincial parks, fossils (Royal Tyrrell Museum), and stewardship',
        ],
      },
      {
        title: 'The Stories, Histories & Peoples of Alberta',
        outcomes: [
          'First Nations, Métis, Francophone, and immigrant histories that shaped Alberta',
          'Fur Trade, Numbered Treaties (6, 7, 8), NWMP, railway, and homesteading',
        ],
      },
      {
        title: 'Alberta: Celebrations, Challenges & Growth',
        outcomes: [
          'Alberta joining Confederation (1905), provincial symbols, and civic pride',
          'Growth of agriculture, oil & gas (Leduc No. 1), urbanization, and environmental stewardship',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_5',
    name: 'ELAL 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'English Language Arts',
    units: [
      {
        title: 'Fiction & Character/Theme Analysis',
        outcomes: [
          'Analyzing character traits, internal/external conflict, and point of view (1st vs. 3rd person)',
          'Inferring central themes and supporting interpretations with text evidence',
        ],
      },
      {
        title: 'Informational Texts & Summarizing',
        outcomes: [
          'Summarizing key ideas and distinguishing essential details from minor facts',
          'Using text features (diagrams, indices, glossaries) and evaluating source credibility',
        ],
      },
      {
        title: 'Narrative & Opinion Writing',
        outcomes: [
          'Crafting multi-paragraph narratives with pacing, dialogue, and descriptive word choice',
          'Writing organized opinion/persuasive essays supported by clear reasons and evidence',
        ],
      },
      {
        title: 'Sentence Structure, Grammar & Editing',
        outcomes: [
          'Combining simple, compound, and complex sentences for smoother writing flow',
          'Applying pronouns, adverbs, prepositions, commas, and proofreading conventions',
        ],
      },
      {
        title: 'Poetry & Figurative Language',
        outcomes: [
          'Interpreting metaphor, simile, hyperbole, idiom, and sensory imagery in poetry and prose',
          'Analyzing speaker mood, rhythm, and poetic form',
        ],
      },
    ],
  },
  {
    id: 'ab_math_5',
    name: 'Mathematics 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'Mathematics',
    units: [
      {
        title: 'Place Value to Millions & Operations',
        outcomes: [
          'Place value up to 10 000 000 and decimals to thousandths; multi-digit multiplication and division',
          'Divisibility rules (2, 3, 5, 9, 10) and estimating quotients/products',
        ],
      },
      {
        title: 'Fractions, Ratios & Decimals',
        outcomes: [
          'Improper fractions and mixed numbers; adding/subtracting fractions with common denominators',
          'Expressing ratios and connecting fractions to decimals',
        ],
      },
      {
        title: 'Algebra, Coordinate Grids & Transformations',
        outcomes: [
          'Evaluating algebraic expressions and solving one-step linear equations',
          'Plotting ordered pairs in Quadrant I and describing translations/reflections',
        ],
      },
      {
        title: 'Area, Perimeter & Symmetry',
        outcomes: [
          'Calculating area and perimeter of rectangles and composite rectilinear shapes',
          'Identifying lines of symmetry and rotational symmetry in 2D polygons',
        ],
      },
      {
        title: 'Statistics, Mode/Frequency & Graphing',
        outcomes: [
          'Designing closed vs. open survey questions and organizing frequency tables',
          'Determining mode and constructing/interpreting double bar graphs',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_5',
    name: 'Science 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'Science',
    units: [
      {
        title: 'Matter & Particle Model of Matter',
        outcomes: [
          'Using the particle model to explain properties of solids, liquids, gases, and thermal expansion',
          'Distinguishing reversible physical changes from irreversible chemical changes',
        ],
      },
      {
        title: 'Energy: Forces & Renewable Energy Resources',
        outcomes: [
          'Investigating internal and external forces (buoyancy, friction, tension, compression)',
          'Comparing renewable (solar, wind, hydro) vs. non-renewable energy resources in Alberta',
        ],
      },
      {
        title: 'Earth Systems: Weather, Climate & Agriculture',
        outcomes: [
          'Measuring weather with instruments (barometer, anemometer, hygrometer) and air masses',
          'Distinguishing climate from weather and explaining how climate supports Alberta agriculture',
        ],
      },
      {
        title: 'Living Systems: Human Body Systems',
        outcomes: [
          'Identifying structures and functions of the digestive, respiratory, circulatory, and musculoskeletal systems',
          'Explaining how body systems interact to deliver nutrients/oxygen and maintain health',
        ],
      },
      {
        title: 'Space: Astronomical Phenomena',
        outcomes: [
          'Explaining day/night and seasons through Earth’s rotation, revolution, and axial tilt',
          'Modeling moon phases, solar/lunar eclipses, and auroras (Northern Lights)',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_5',
    name: 'Social Studies 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'Social Studies',
    units: [
      {
        title: 'Physical Geography of Canada',
        outcomes: [
          'Locating Canada’s provinces, territories, capitals, and major geographic regions',
          'Connecting regional climate, landforms, and natural resources to quality of life',
        ],
      },
      {
        title: 'Histories & Stories of Ways of Life in Canada',
        outcomes: [
          'Exploring First Nations, Inuit, and Métis ways of life and contributions across Canada',
          'Examining New France, British settlers, Loyalists, Fur Trade, and diverse immigration stories',
        ],
      },
      {
        title: 'Canada: Shaping an Identity & Citizenship',
        outcomes: [
          'Confederation (1867), the Famous Five, and milestones in Canadian human rights',
          'Canadian Charter of Rights, multiculturalism, official bilingualism, and national symbols',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_6',
    name: 'ELAL 6 (PAT)',
    gradeLabel: 'Grade 6',
    band: 'elementary',
    subject: 'English Language Arts',
    examNote: 'Align with Grade 6 Alberta ELA PAT reading comprehension and writing conventions.',
    units: [
      {
        title: 'Fiction & Short Story Comprehension (PAT Prep)',
        outcomes: [
          'Analyzing plot arc, internal/external conflict, character motivation, and central theme',
          'Answering literal and inferential PAT Part B multiple-choice questions using text clues',
        ],
      },
      {
        title: 'Non-Fiction, Articles & Functional Reading',
        outcomes: [
          'Identifying main idea, supporting details, text structure, and author bias in articles',
          'Interpreting functional texts: charts, diagrams, schedules, and procedural instructions',
        ],
      },
      {
        title: 'Poetry & Figurative Language',
        outcomes: [
          'Interpreting metaphor, simile, personification, symbolism, and sensory imagery',
          'Identifying speaker tone, mood, and meaning shifts across stanzas',
        ],
      },
      {
        title: 'Narrative & News Article Writing (PAT Part A)',
        outcomes: [
          'Writing developed stories with clear plot arc, setting, dialogue, and vivid word choice',
          'Drafting objective newspaper articles using headline, lead, 5W+H facts, and quotes',
        ],
      },
      {
        title: 'Grammar, Usage & Editing Conventions',
        outcomes: [
          'Using independent/dependent clauses, sentence variety, and consistent verb tenses',
          'Editing for punctuation (commas, apostrophes, quotation marks), spelling, and homophones',
        ],
      },
    ],
  },
  {
    id: 'ab_math_6',
    name: 'Mathematics 6 (PAT)',
    gradeLabel: 'Grade 6',
    band: 'elementary',
    subject: 'Mathematics',
    examNote: 'Align with Grade 6 Alberta PAT Part A/B problem-solving style.',
    units: [
      {
        title: 'Integers & Order of Operations',
        outcomes: [
          'Representing and comparing positive/negative integers on number lines and in real contexts',
          'Adding/subtracting integers and evaluating expressions using BEDMAS (order of operations)',
        ],
      },
      {
        title: 'Fractions, Ratios, Rates & Percentages',
        outcomes: [
          'Adding/subtracting fractions with unlike denominators, multiplying fractions by whole numbers',
          'Equivalent ratios, unit rates, and solving percent problems (discounts, tax)',
        ],
      },
      {
        title: 'Algebraic Expressions & Equations',
        outcomes: [
          'Simplifying and evaluating algebraic expressions with variables',
          'Preserving equality to solve one- and two-step equations and verifying solutions',
        ],
      },
      {
        title: 'Geometry, Area, Volume & Cartesian Plane',
        outcomes: [
          'Area of parallelograms/triangles, volume of right rectangular prisms, and 4-quadrant Cartesian plane',
          'Congruence, translations, reflections, and rotations on coordinate grids',
        ],
      },
      {
        title: 'Statistics & Data Representation',
        outcomes: [
          'Calculating relative frequency and interpreting line graphs, dot plots, and tables',
          'Evaluating data collection methods and spotting misleading scales or visual bias',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_6',
    name: 'Science 6 (PAT)',
    gradeLabel: 'Grade 6',
    band: 'elementary',
    subject: 'Science',
    examNote: 'Align with Grade 6 Alberta Provincial Achievement Test (PAT) style.',
    units: [
      {
        title: 'Matter: Heating, Cooling & Particle Changes',
        outcomes: [
          'Explaining how heating and cooling alter particle speed, spacing, and volume (expansion/contraction)',
          'Connecting particle motion to phase changes (melting, freezing, vaporization, condensation, sublimation)',
        ],
      },
      {
        title: 'Energy: Forces, Flight & Energy Resources',
        outcomes: [
          'Applying the four forces of flight (lift, thrust, drag, weight) and Bernoulli’s principle to aircraft/birds',
          'Evaluating renewable/non-renewable energy resources and responsible energy management',
        ],
      },
      {
        title: 'Earth Systems: Climate Change & Interactions',
        outcomes: [
          'Distinguishing natural climate factors from human-influenced greenhouse gas impacts',
          'Analyzing extreme weather events and practical climate stewardship actions in Alberta',
        ],
      },
      {
        title: 'Living Systems: Ecosystems & Biodiversity',
        outcomes: [
          'Explaining photosynthesis, energy transfer, and biotic/abiotic interdependence in ecosystems',
          'Evaluating threats to biodiversity and conservation practices (including Indigenous stewardship)',
        ],
      },
      {
        title: 'Space: Solar System & Exploration',
        outcomes: [
          'Comparing planets, moons, asteroids, comets, gravity, and orbits in the solar system',
          'Exploring space exploration technologies, satellites, and Canadian contributions to space science',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_6',
    name: 'Social Studies 6 (PAT)',
    gradeLabel: 'Grade 6',
    band: 'elementary',
    subject: 'Social Studies',
    examNote: 'Align with Grade 6 Alberta Provincial Achievement Test (PAT) style.',
    units: [
      {
        title: 'Citizens, Democracy & Decision Making',
        outcomes: [
          'Four pillars of democracy (justice, equity, freedoms, representation) in daily civic life',
          'Comparing direct democracy, representative democracy, majority rule, and consensus decision making',
        ],
      },
      {
        title: 'Local & Provincial Government in Alberta',
        outcomes: [
          'Municipal councils, mayors, school boards, local services, and passing bylaws',
          'Provincial MLAs, Premier, cabinet ministers, Lieutenant Governor, elections, and passing bills',
        ],
      },
      {
        title: 'Canadian Charter of Rights and Freedoms',
        outcomes: [
          'Individual rights (fundamental, democratic, mobility, legal, equality) and civic responsibilities',
          'Collective rights in Canada and historical foundations such as the Treaty of La Grande Paix (1701)',
        ],
      },
      {
        title: 'Historical Models of Democracy: Ancient Athens',
        outcomes: [
          'Social structure of Ancient Athens (male citizens, women, metics, enslaved people) and equity',
          'Structure of Athenian direct democracy: Assembly, Boule (Council of 500), and citizen courts',
        ],
      },
      {
        title: 'Historical Models of Democracy: Iroquois Confederacy',
        outcomes: [
          'Haudenosaunee Six Nations, Great Law of Peace, Wampum belts, and consensus decision making',
          'Roles of Clan Mothers, Hoyaneh (chiefs), Men’s/Women’s Councils, and the Grand Council',
        ],
      },
    ],
  },

  // ============================================================================
  // JUNIOR HIGH (Grades 7–9) — Complete Core + Health/PE/FSL
  // ============================================================================
  {
    id: 'ab_ela_7',
    name: 'ELA 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'English Language Arts',
    units: [
      {
        title: 'Short Stories & Plot/Character Analysis',
        outcomes: [
          'Analyzing plot diagram, internal/external conflict, and direct/indirect characterization',
          'Identifying narrative point of view, setting impact, and central theme',
        ],
      },
      {
        title: 'Novel Study & Theme Exploration',
        outcomes: [
          'Tracking character arcs, foreshadowing, and cause-and-effect turning points',
          'Writing structured literary responses citing specific textual evidence',
        ],
      },
      {
        title: 'Poetry & Figurative Language',
        outcomes: [
          'Identifying metaphor, simile, personification, imagery, and sound devices',
          'Analyzing rhyme scheme, rhythm, speaker attitude, and poetic mood',
        ],
      },
      {
        title: 'Non-Fiction, Media & Visual Texts',
        outcomes: [
          'Identifying main ideas, supporting arguments, and text organization in informational texts',
          'Evaluating persuasive techniques, media bias, and visual text features',
        ],
      },
      {
        title: 'Grammar, Sentence Fluency & Conventions',
        outcomes: [
          'Strengthening paragraph unity, transition words, and varied sentence openings',
          'Fixing run-ons/fragments, punctuation, dialogue formatting, and active verb choice',
        ],
      },
    ],
  },
  {
    id: 'ab_math_7',
    name: 'Mathematics 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'Mathematics',
    units: [
      {
        title: 'Divisibility, Decimals & Percents',
        outcomes: [
          'N1–N2 Applying divisibility rules (2–10) and operating (+, −, ×, ÷, BEDMAS) with decimals',
          'N3 Solving real-world percent problems (1%–100%), discounts, tips, and GST',
        ],
      },
      {
        title: 'Operations with Integers',
        outcomes: [
          'N6 Adding positive and negative integers using integer tiles, number lines, and zero pairs',
          'N6 Subtracting positive and negative integers symbolically and in temperature/elevation problems',
        ],
      },
      {
        title: 'Operations with Fractions',
        outcomes: [
          'N4 Converting between terminating/repeating decimals and fractions and ordering rational values',
          'N5 Adding and subtracting positive fractions and mixed numbers with unlike denominators',
        ],
      },
      {
        title: 'Patterns, Linear Relations & Equations',
        outcomes: [
          'PR1–PR2 Representing linear relations with oral rules, tables of values, and graphs',
          'PR3–PR7 Preserving equality to solve one- and two-step linear equations (ax + b = c)',
        ],
      },
      {
        title: 'Circles, Area & Geometric Constructions',
        outcomes: [
          'SS1–SS2 Radius, diameter, circumference, and area of circles, triangles, and parallelograms',
          'SS3–SS5 Perpendicular/angle bisectors, 4-quadrant Cartesian plane, and geometric transformations',
        ],
      },
      {
        title: 'Central Tendency, Circle Graphs & Probability',
        outcomes: [
          'SP1–SP3 Mean, median, mode, range, effect of outliers, and constructing/reading circle graphs',
          'SP4–SP6 Expressing probabilities and calculating outcomes of two independent events',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_7',
    name: 'Science 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'Science',
    units: [
      {
        title: 'Unit A: Interactions and Ecosystems',
        outcomes: [
          'Biotic/abiotic needs, adaptations, symbiosis, food webs, energy pyramids, ecological succession',
          'Human footprint, bioaccumulation, and environmental monitoring',
        ],
      },
      {
        title: 'Unit B: Plants for Food and Fibre',
        outcomes: [
          'Plant structures (roots, stems, leaves), photosynthesis, cellular respiration, and transpiration',
          'Pollination, seed dispersal, soil health, pest management, and selective breeding in Alberta',
        ],
      },
      {
        title: 'Unit C: Heat and Temperature',
        outcomes: [
          'Particle Model of Matter, thermal expansion/contraction, and phase changes',
          'Heat transfer (conduction, convection, radiation), insulation, and sustainable heating technologies',
        ],
      },
      {
        title: 'Unit D: Structures and Forces',
        outcomes: [
          'Frame, shell, and solid structures; dead/live loads, center of gravity, and stability',
          'Internal forces (tension, compression, shear, torsion), structural failure, and margin of safety',
        ],
      },
      {
        title: 'Unit E: Planet Earth',
        outcomes: [
          'Mineral properties, rock cycle (igneous, sedimentary, metamorphic), and weathering/erosion',
          'Plate tectonics, earthquakes, volcanoes, mountain building, geologic time, and Alberta fossils',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_7',
    name: 'Social Studies 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'Social Studies',
    units: [
      {
        title: '7.1 Toward Confederation',
        outcomes: [
          '7.1.3 Diverse First Nations societies (Mi’kmaq, Anishinabe, Haudenosaunee) prior to European contact',
          '7.1.4 Fur Trade economics, New France (seigneurial system, coureurs de bois), and British Thirteen Colonies',
          '7.1.5–7.1.6 Struggle for North America (Acadian Deportation, Plains of Abraham, Royal Proclamation, Quebec Act, War of 1812)',
          '7.1.6 Rebellions of 1837–38, Responsible Government, and Confederation (BNA Act 1867)',
        ],
      },
      {
        title: '7.2 Following Confederation: Canadian Expansions',
        outcomes: [
          '7.2.4 Red River Resistance, Manitoba Act (1870), Louis Riel, and North-West Resistance (1885)',
          '7.2.5 Numbered Treaties, NWMP, Canadian Pacific Railway (CPR), National Policy, and Chinese railway workers',
          '7.2.6–7.2.7 Western immigration (Clifford Sifton), Alberta/Saskatchewan (1905), urbanization, and women’s suffrage',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_8',
    name: 'ELA 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'English Language Arts',
    units: [
      {
        title: 'Short Fiction & Literary Devices',
        outcomes: [
          'Analyzing situational/dramatic/verbal irony, symbolism, foreshadowing, and suspense',
          'Evaluating complex characterization and inferring theme across short stories',
        ],
      },
      {
        title: 'Novel Study & Point of View',
        outcomes: [
          'Evaluating narrative perspective, character growth, and social issues in longer fiction',
          'Drafting evidence-based literary paragraphs with embedded quotations',
        ],
      },
      {
        title: 'Poetry & Tone/Imagery',
        outcomes: [
          'Interpreting figurative language, extended imagery, allusion, and poetic form',
          'Distinguishing author tone from reader mood across varied poems',
        ],
      },
      {
        title: 'Informational Text, Journalism & Media Literacy',
        outcomes: [
          'Distinguishing fact from opinion and spotting persuasive bias in news & advertising',
          'Evaluating source credibility, visual rhetoric, and digital media messages',
        ],
      },
      {
        title: 'Essay Structure, Grammar & Conventions',
        outcomes: [
          'Structuring multi-paragraph essays (thesis, topic sentences, supporting evidence, conclusion)',
          'Mastering clauses, active vs. passive voice, punctuation, and self-editing conventions',
        ],
      },
    ],
  },
  {
    id: 'ab_math_8',
    name: 'Mathematics 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'Mathematics',
    units: [
      {
        title: 'Square Roots & Pythagorean Theorem',
        outcomes: [
          'N1–N2 Perfect squares, square roots, and estimating non-perfect square roots',
          'SS1 Applying the Pythagorean theorem (a² + b² = c²) to solve right-triangle problems',
        ],
      },
      {
        title: 'Integers & Operations with Fractions',
        outcomes: [
          'N7 Multiplying and dividing positive and negative integers (including BEDMAS)',
          'N6 Multiplying and dividing positive fractions and mixed numbers in word problems',
        ],
      },
      {
        title: 'Percents, Ratios & Rates',
        outcomes: [
          'N3 Representing and solving percent problems ≥ 0% (including >100% and fractional percents)',
          'N4–N5 Comparing part-to-part/part-to-whole ratios, unit rates, and proportional reasoning',
        ],
      },
      {
        title: 'Linear Relations & Solving Two-Step Equations',
        outcomes: [
          'PR1 Graphing and analyzing two-variable linear relations from tables and equations',
          'PR2 Solving linear equations of the forms ax = b, x/a = b, ax + b = c, and a(x + b) = c',
        ],
      },
      {
        title: 'Surface Area & Volume of Prisms and Cylinders',
        outcomes: [
          'SS2–SS3 Drawing nets and calculating surface area of right prisms and cylinders',
          'SS4 Calculating volume of right rectangular prisms, triangular prisms, and cylinders',
        ],
      },
      {
        title: '3D Views, Tessellations & Probability',
        outcomes: [
          'SS5–SS6 Interpreting top/front/side views of 3D objects and identifying tessellations',
          'SP1–SP2 Critiquing misleading graphs and calculating probability of independent compound events',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_8',
    name: 'Science 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'Science',
    units: [
      {
        title: 'Unit A: Mix and Flow of Matter',
        outcomes: [
          'WHMIS, Particle Model of Matter, pure substances vs. mixtures, and solubility/saturation',
          'Viscosity, density (D = m/V), buoyancy (Archimedes’ principle), and fluid pressure (Pascal’s law)',
        ],
      },
      {
        title: 'Unit B: Cells and Systems',
        outcomes: [
          'Characteristics of living things, microscope parts, plant vs. animal cells, and osmosis/diffusion',
          'Organ systems (digestive, respiratory, circulatory, excretory, nervous) and body health',
        ],
      },
      {
        title: 'Unit C: Light and Optical Systems',
        outcomes: [
          'Law of reflection, plane/concave/convex mirrors, and ray diagrams',
          'Refraction, convex/concave lenses, human eye vs. camera, and vision correction (myopia/hyperopia)',
        ],
      },
      {
        title: 'Unit D: Mechanical Systems',
        outcomes: [
          'Simple machines, levers (Class 1/2/3), gears, mechanical advantage (MA), and speed ratio (SR)',
          'Work (W = Fd), efficiency (%), hydraulics (P = F/A), pneumatics, and subsystem design',
        ],
      },
      {
        title: 'Unit E: Freshwater and Saltwater Systems',
        outcomes: [
          'Global water distribution, continental divides, watersheds, glaciers, and erosion/deposition',
          'Ocean currents, tides, aquatic adaptations, water quality testing, and human watershed impacts',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_8',
    name: 'Social Studies 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'Social Studies',
    units: [
      {
        title: '8.1 From Isolation to Adaptation: Japan',
        outcomes: [
          '8.1.5 Edo period feudalism (Shogun, Samurai, Daimyo), geography, and isolationist policies (Sakoku)',
          '8.1.6 Commodore Perry, Meiji Restoration, rapid modernization, and balancing tradition with Westernization',
        ],
      },
      {
        title: '8.2 Origins of a Western Worldview: Renaissance Europe',
        outcomes: [
          '8.2.4 Rise of Italian city-states, Silk Road trade, humanism, art, science, and the printing press',
          '8.2.4 Age of Exploration, imperialism, expansionism, and shifting European worldviews',
        ],
      },
      {
        title: '8.3 Worldviews in Conflict: The Spanish and the Aztecs',
        outcomes: [
          '8.3.4 Aztec worldview: Tenochtitlan, religion, chinampas, military/tribute system, and social hierarchy',
          '8.3.4 Spanish Reconquista worldview, Hernán Cortés, Moctezuma, conquest, and cultural legacies in Mexico',
        ],
      },
    ],
  },
  {
    id: 'ab_ela_9',
    name: 'ELA 9 (PAT)',
    gradeLabel: 'Grade 9',
    band: 'junior_high',
    subject: 'English Language Arts',
    examNote:
      'Align with Grade 9 Alberta ELA PAT Part A (Narrative/Essay & Business Letter) and Part B reading comprehension.',
    units: [
      {
        title: 'Short Story & Fiction Analysis (PAT Part B)',
        outcomes: [
          'Inferring tone, irony, character motivation, and conflict in PAT-style fiction passages',
          'Analyzing symbolism, narrative structure, and theme supported by textual evidence',
        ],
      },
      {
        title: 'Novel & Drama Study',
        outcomes: [
          'Analyzing character foils, dramatic tension, motif, and point of view',
          'Defending literary interpretations with integrated quotations and analysis',
        ],
      },
      {
        title: 'Poetry & Figurative Language',
        outcomes: [
          'Interpreting extended metaphor, allusion, imagery, paradox, and sound devices',
          'Tracking speaker attitude, mood, and thematic shifts across stanzas',
        ],
      },
      {
        title: 'Non-Fiction, Media & Visual Literacy',
        outcomes: [
          'Evaluating author purpose, rhetorical appeal, and persuasive bias in articles',
          'Interpreting editorial cartoons, photographs, visual symbolism, and functional texts',
        ],
      },
      {
        title: 'Functional & Narrative/Essay Writing (PAT Part A)',
        outcomes: [
          'Crafting clear business letters (audience, format, persuasive tone) and developed essays/narratives',
          'Mastering sentence variety, parallel structure, punctuation, and editing conventions',
        ],
      },
    ],
  },
  {
    id: 'ab_math_9',
    name: 'Mathematics 9 (PAT)',
    gradeLabel: 'Grade 9',
    band: 'junior_high',
    subject: 'Mathematics',
    examNote: 'Align with Grade 9 Alberta PAT problem-solving and algebraic reasoning.',
    units: [
      {
        title: 'Rational Numbers & Square Roots',
        outcomes: [
          'N3 Comparing, ordering, and operating (+, −, ×, ÷) with positive/negative fractions and decimals',
          'N5–N6 Square roots of perfect square rational numbers and estimating non-perfect square roots',
        ],
      },
      {
        title: 'Powers and Exponent Laws',
        outcomes: [
          'N1–N2 Powers with integral bases, order of operations (BEDMAS), and zero exponent',
          'N2 Product, quotient, power-of-a-power, power-of-a-product, and power-of-a-quotient laws',
        ],
      },
      {
        title: 'Polynomials',
        outcomes: [
          'PR5–PR6 Identifying degree, terms, coefficients, and adding/subtracting polynomials',
          'PR7 Multiplying and dividing polynomials by monomials (algebraic & algebra tiles)',
        ],
      },
      {
        title: 'Linear Relations, Equations & Inequalities',
        outcomes: [
          'PR1–PR2 Linear relations: tables, equations, graphs, interpolation, and extrapolation',
          'PR3 Solving multi-step linear equations with rational coefficients and variables on both sides',
          'PR4 Solving and graphing single-variable linear inequalities',
        ],
      },
      {
        title: 'Scale Factors, Similarity & Circle Geometry',
        outcomes: [
          'SS3–SS4 Scale diagrams, enlargements/reductions, and similar polygons',
          'SS1 Circle geometry properties: tangent-radius, chord bisector, central vs. inscribed angles',
          'SS2 & SS5 Surface area of composite 3D objects and line/rotational symmetry',
        ],
      },
      {
        title: 'Probability & Statistics in Society',
        outcomes: [
          'SP1–SP3 Bias, use of language, ethics, population vs. sample, and sampling methods in surveys',
          'SP4 Evaluating probability claims and assumptions in real-world media/society',
        ],
      },
    ],
  },
  {
    id: 'ab_sci_9',
    name: 'Science 9 (PAT)',
    gradeLabel: 'Grade 9',
    band: 'junior_high',
    subject: 'Science',
    examNote:
      'Align with Grade 9 Alberta Provincial Achievement Test (PAT) outcomes and question stems.',
    units: [
      {
        title: 'Unit A: Biological Diversity',
        outcomes: [
          'A1 Ecosystem, species, and genetic diversity; niches, symbiosis, and competition',
          'A2 Sexual vs. asexual reproduction, continuous vs. discrete variation, heritable vs. non-heritable traits',
          'A3 DNA, chromosomes, genes, mitosis vs. meiosis, and dominant/recessive inheritance',
          'A4 Natural vs. artificial selection, biotechnology, extinction risks, and conservation',
        ],
      },
      {
        title: 'Unit B: Matter and Chemical Change',
        outcomes: [
          'B1 WHMIS safety, physical vs. chemical properties/changes, and conservation of mass',
          'B2 Atomic models (Dalton to Bohr), periodic table groups/periods, metals/non-metals/metalloids',
          'B3 Ionic vs. molecular compounds: properties, naming, and chemical formulas',
          'B4 Reaction types (combustion, corrosion, respiration), endothermic/exothermic, reaction rate factors',
        ],
      },
      {
        title: 'Unit C: Environmental Chemistry',
        outcomes: [
          'C1 Nutrients, fertilizers, organic vs. inorganic compounds, and nutrient uptake',
          'C2 Acids, bases, pH scale, neutralization, acid rain, and LD50 toxicity measurements',
          'C3 Monitoring air & water quality (biological indicators, ppm/ppb, dissolved oxygen, heavy metals)',
          'C4 Transport of pollutants, dilution, biodegradation, and biomagnification',
        ],
      },
      {
        title: 'Unit D: Electrical Principles and Technologies',
        outcomes: [
          'D1 Static electricity, current, voltage, resistance, conductors/insulators, electrochemical cells',
          'D2 Circuit diagrams, series vs. parallel circuits, and Ohm’s Law (V = IR)',
          'D3 Electrical power (P = IV), energy (E = Pt), EnerGuide ratings, and efficiency (%)',
          'D4 Renewable vs. non-renewable electricity generation, motors, generators, sustainability',
        ],
      },
      {
        title: 'Unit E: Space Exploration',
        outcomes: [
          'E1 Frames of reference, azimuth & altitude, geocentric vs. heliocentric models, planetary orbits',
          'E2 Telescopes (refracting, reflecting, radio), triangulation/parallax, spectroscopy/Doppler shift',
          'E3 Rockets, satellites (geosynchronous vs. low-Earth orbit), GPS, space hazards/life support',
        ],
      },
    ],
  },
  {
    id: 'ab_soc_9',
    name: 'Social Studies 9 (PAT)',
    gradeLabel: 'Grade 9',
    band: 'junior_high',
    subject: 'Social Studies',
    examNote: 'Align with Grade 9 Alberta PAT source-analysis and multiple-choice style.',
    units: [
      {
        title: '9.1 Federal Governance & Political Systems',
        outcomes: [
          '9.1.4 Executive, Legislative (House of Commons & Senate), and Judicial branches of Canada’s government',
          '9.1.4 How a bill becomes law, political parties, ridings, and parliamentary accountability',
          '9.1.5 Role of media, lobby groups, and citizens in shaping federal decisions',
        ],
      },
      {
        title: '9.1 Youth Criminal Justice Act (YCJA)',
        outcomes: [
          '9.1.5 Purpose and principles of the YCJA vs. the Criminal Code of Canada',
          '9.1.5 Extrajudicial measures, sentencing factors, youth justice committees, and citizen jury duty',
        ],
      },
      {
        title: '9.1 Charter of Rights, Collective Rights & Immigration',
        outcomes: [
          '9.1.6 Individual rights & freedoms under the Canadian Charter of Rights and Freedoms',
          '9.1.7 Collective rights of First Nations (Treaties, Indian Act), Métis, Inuit, and Official Language Minorities',
          '9.1.8 Canadian immigration policy (IRPA), point system, refugees, and Provincial Nominee Program',
        ],
      },
      {
        title: '9.2 Economic Systems in Canada & the United States',
        outcomes: [
          '9.2.4 Scarcity, supply & demand, competition, and comparing Canada’s mixed economy with the US market economy',
          '9.2.5 Consumerism, marketing, boycott power, and quality-of-life impacts',
          '9.2.6 Social programs, taxation (GST, income tax), political-economic platforms, and labour unions',
        ],
      },
    ],
  },
  {
    id: 'ab_health_pe_7_9',
    name: 'Health & Life Skills / Physical Education (Grades 7–9)',
    gradeLabel: 'Grades 7–9',
    band: 'junior_high',
    subject: 'Health, PE & Languages',
    units: [
      {
        title: 'Wellness Choices & Personal Health',
        outcomes: [
          'Mental health literacy, stress management, sleep hygiene, and balanced nutrition',
          'Digital citizenship, online safety, and substance/vaping risk prevention',
        ],
      },
      {
        title: 'Relationship Choices & Communication',
        outcomes: [
          'Building healthy friendships, personal boundaries, empathy, and assertive communication',
          'Conflict resolution, bystander intervention, and navigating peer pressure',
        ],
      },
      {
        title: 'Life Learning Choices & Physical Literacy',
        outcomes: [
          'Study skills, SMART goal setting, volunteerism, and exploring future career clusters',
          'Fitness principles (FITT), active living safety, fair play, and teamwork strategies',
        ],
      },
    ],
  },
  {
    id: 'ab_fsl_7_9',
    name: 'French as a Second Language (FSL 7–9)',
    gradeLabel: 'Grades 7–9',
    band: 'junior_high',
    subject: 'Health, PE & Languages',
    units: [
      {
        title: 'School, Family, Friends & Hobbies',
        outcomes: [
          'Introducing self and others, describing school schedules, family, and leisure preferences',
          'Conjugating present-tense regular (-er/-ir/-re) and key irregular verbs (être, avoir, aller, faire)',
        ],
      },
      {
        title: 'Food, Clothing, Weather & Community',
        outcomes: [
          'Ordering food, shopping, giving directions, and discussing Alberta weather/seasons',
          'Using partitive articles (du/de la/des), adjectives, and near future (aller + infinitive)',
        ],
      },
      {
        title: 'Travel, Culture & Past Events (FSL 9)',
        outcomes: [
          'Narrating past events accurately using passé composé with avoir and être',
          'Exploring Franco-Albertan, Québécois, and global Francophone traditions and media',
        ],
      },
    ],
  },
];
