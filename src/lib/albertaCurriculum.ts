import type { QuestionType } from '../types';

export type AlbertaGradeBand = 'elementary' | 'junior_high' | 'high_school' | 'custom';

export interface AlbertaCourse {
  id: string;
  name: string;
  gradeLabel: string;
  band: Exclude<AlbertaGradeBand, 'custom'>;
  subject: string;
  examNote?: string;
  units: string[];
}

export const ALBERTA_COURSES: AlbertaCourse[] = [
  // ============================================================================
  // ELEMENTARY (Grades 4–6)
  // ============================================================================
  {
    id: 'ab_ela_4',
    name: 'ELA 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'English Language Arts',
    units: [
      'Reading Comprehension & Text Forms',
      'Vocabulary, Morphology & Word Study',
      'Paragraph Writing & Organization',
      'Grammar, Punctuation & Conventions',
      'Poetry, Story Elements & Figurative Language',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_math_4',
    name: 'Mathematics 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'Mathematics',
    units: [
      'Place Value, Addition & Subtraction to 10 000',
      'Multiplication & Division Facts and Strategies',
      'Fractions, Decimals & Tenths/Hundredths',
      'Patterns & Introductory Algebra',
      'Time, Area, Angles & 2D/3D Geometry',
      'Data & Pictographs/Bar Graphs',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_sci_4',
    name: 'Science 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'Science',
    units: [
      'Matter & Waste Management',
      'Energy & Non-Contact Forces',
      'Earth Systems & Conservation of Resources',
      'Living Systems: Organisms & Structures',
      'Space: Objects in Space',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_soc_4',
    name: 'Social Studies 4',
    gradeLabel: 'Grade 4',
    band: 'elementary',
    subject: 'Social Studies',
    units: [
      'Alberta: A Sense of the Land & Natural Regions',
      'The Stories, Histories & Peoples of Alberta',
      'Alberta: Celebrations, Challenges & Growth',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_ela_5',
    name: 'ELA 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'English Language Arts',
    units: [
      'Fiction & Character/Theme Analysis',
      'Informational Texts & Summarizing',
      'Narrative & Opinion Writing',
      'Sentence Structure, Grammar & Editing',
      'Poetry & Figurative Language',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_math_5',
    name: 'Mathematics 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'Mathematics',
    units: [
      'Place Value to Millions & Operations',
      'Fractions, Equivalent Fractions & Decimals',
      'Algebraic Expressions & Coordinate Grids',
      'Area, Perimeter & Symmetry',
      'Statistics, Mean/Median & Frequency',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_sci_5',
    name: 'Science 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'Science',
    units: [
      'Matter & Particle Model of Matter',
      'Energy: Forces & Renewable Energy Resources',
      'Earth Systems: Weather, Climate & Agriculture',
      'Living Systems: Human Body Systems',
      'Space: Astronomical Phenomena',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_soc_5',
    name: 'Social Studies 5',
    gradeLabel: 'Grade 5',
    band: 'elementary',
    subject: 'Social Studies',
    units: [
      'Physical Geography of Canada',
      'Histories & Stories of Ways of Life in Canada',
      'Canada: Shaping an Identity & Citizenship',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_ela_6',
    name: 'ELA 6 (PAT)',
    gradeLabel: 'Grade 6',
    band: 'elementary',
    subject: 'English Language Arts',
    examNote: 'Align with Grade 6 Alberta ELA PAT reading comprehension and writing conventions.',
    units: [
      'Fiction & Short Story Comprehension',
      'Non-Fiction, Articles & Functional Reading',
      'Poetry & Figurative Language',
      'Narrative & News Article Writing',
      'Grammar, Usage & Editing Conventions',
      'Full Course / PAT Practice',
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
      'Integers & Order of Operations',
      'Fractions, Ratios, Rates & Percentages',
      'Algebraic Expressions & Equations',
      'Geometry, Angles, Area & Cartesian Plane',
      'Statistics & Data Representation',
      'Full Course / PAT Practice',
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
      'Matter: Heating, Cooling & Particle Changes',
      'Energy: Forces, Flight & Energy Resources',
      'Earth Systems: Climate Change & Interactions',
      'Living Systems: Ecosystems & Biodiversity',
      'Space: Solar System & Exploration',
      'Full Course / PAT Practice',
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
      'Citizens, Democracy & Decision Making',
      'Local & Provincial Government in Alberta',
      'Canadian Charter of Rights and Freedoms',
      'Historical Models of Democracy: Ancient Athens',
      'Historical Models of Democracy: Iroquois Confederacy',
      'Full Course / PAT Practice',
    ],
  },

  // ============================================================================
  // JUNIOR HIGH (Grades 7–9)
  // ============================================================================
  {
    id: 'ab_ela_7',
    name: 'ELA 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'English Language Arts',
    units: [
      'Short Stories & Plot/Character Analysis',
      'Novel Study & Theme Exploration',
      'Poetry & Figurative Language',
      'Non-Fiction, Media & Visual Texts',
      'Grammar, Sentence Fluency & Conventions',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_math_7',
    name: 'Mathematics 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'Mathematics',
    units: [
      'Divisibility, Decimals & Percents',
      'Operations with Integers',
      'Operations with Fractions',
      'Patterns, Linear Relations & Equations',
      'Circles, Area & Parallel/Perpendicular Lines',
      'Central Tendency, Circle Graphs & Probability',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_sci_7',
    name: 'Science 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'Science',
    units: [
      'Unit A: Interactions and Ecosystems',
      'Unit B: Plants for Food and Fibre',
      'Unit C: Heat and Temperature',
      'Unit D: Structures and Forces',
      'Unit E: Planet Earth',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_soc_7',
    name: 'Social Studies 7',
    gradeLabel: 'Grade 7',
    band: 'junior_high',
    subject: 'Social Studies',
    units: [
      '7.1 Toward Confederation (First Nations, Fur Trade, British & French Colonies)',
      '7.2 Following Confederation: Canadian Expansions (Red River, Treaties, CPR, Immigration)',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_ela_8',
    name: 'ELA 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'English Language Arts',
    units: [
      'Short Fiction & Literary Devices',
      'Novel Study & Point of View',
      'Poetry & Tone/Imagery',
      'Informational Text, Journalism & Media Literacy',
      'Essay Structure, Grammar & Conventions',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_math_8',
    name: 'Mathematics 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'Mathematics',
    units: [
      'Square Roots & Pythagorean Theorem',
      'Integers & Operations with Fractions',
      'Percents, Ratios & Rates',
      'Linear Relations & Solving Two-Step Equations',
      'Surface Area & Volume of Prisms and Cylinders',
      'Tessellations, 3D Views & Probability',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_sci_8',
    name: 'Science 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'Science',
    units: [
      'Unit A: Mix and Flow of Matter',
      'Unit B: Cells and Systems',
      'Unit C: Light and Optical Systems',
      'Unit D: Mechanical Systems',
      'Unit E: Freshwater and Saltwater Systems',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_soc_8',
    name: 'Social Studies 8',
    gradeLabel: 'Grade 8',
    band: 'junior_high',
    subject: 'Social Studies',
    units: [
      '8.1 From Isolation to Adaptation: Japan',
      '8.2 Origins of a Western Worldview: Renaissance Europe',
      '8.3 Worldviews in Conflict: The Spanish and the Aztecs',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_ela_9',
    name: 'ELA 9 (PAT)',
    gradeLabel: 'Grade 9',
    band: 'junior_high',
    subject: 'English Language Arts',
    examNote: 'Align with Grade 9 Alberta ELA PAT Part B reading comprehension skills.',
    units: [
      'Short Story & Fiction Analysis',
      'Novel & Drama Study',
      'Poetry & Figurative Language',
      'Non-Fiction, Media & Visual Literacy',
      'Grammar, Conventions & Sentence Craft',
      'Full Course / PAT Reading Prep',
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
      'Rational Numbers & Square Roots',
      'Powers and Exponent Laws',
      'Polynomials',
      'Linear Relations, Equations & Inequalities',
      'Scale Factors, Similarity & Circle Geometry',
      'Probability & Statistics in Society',
      'Full Course / PAT Practice',
    ],
  },
  {
    id: 'ab_sci_9',
    name: 'Science 9 (PAT)',
    gradeLabel: 'Grade 9',
    band: 'junior_high',
    subject: 'Science',
    examNote: 'Align with Grade 9 Alberta Provincial Achievement Test (PAT) outcomes and question stems.',
    units: [
      'Unit A: Biological Diversity',
      'Unit B: Matter and Chemical Change',
      'Unit C: Environmental Chemistry',
      'Unit D: Electrical Principles and Technologies',
      'Unit E: Space Exploration',
      'Full Course / PAT Practice',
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
      '9.1 Issues for Canadians: Federal Governance & Political Systems',
      '9.1 Issues for Canadians: Youth Criminal Justice Act (YCJA)',
      '9.1 Issues for Canadians: Charter of Rights, Collective Rights & Immigration',
      '9.2 Economic Systems in Canada & the United States (Market vs. Mixed, Consumerism, Quality of Life)',
      'Full Course / PAT Practice',
    ],
  },

  // ============================================================================
  // HIGH SCHOOL (Grades 10–12) — Split by Exact Course & Stream
  // ============================================================================

  // --- Social Studies (10-1, 10-2, 10-4, 20-1, 20-2, 20-4, 30-1, 30-2) ---
  {
    id: 'ab_soc_10_1',
    name: 'Social Studies 10-1',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Social Studies 10-1 academic stream: emphasize critical perspective analysis and source interpretation.',
    units: [
      'Related Issue 1: Should globalization shape identity?',
      'Related Issue 2: Should contemporary society respond to legacies of historical globalization?',
      'Related Issue 3: Does globalization contribute to sustainable prosperity for all people?',
      'Related Issue 4: Should I, as a citizen, respond to globalization?',
      'Full Course / Final Review',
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
      'Related Issue 1: Should globalization shape identity? (Living in a Globalizing World)',
      'Related Issue 2: Should people in Canada respond to legacies of historical globalization?',
      'Related Issue 3: Does globalization contribute to sustainable prosperity for all people?',
      'Related Issue 4: Should I, as a citizen, respond to globalization?',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_soc_10_4',
    name: 'Social Studies 10-4 (K&E)',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Knowledge & Employability (10-4): use direct, accessible language and practical everyday connections.',
    units: [
      '10-4.1 Globalization & Personal/Community Identity',
      '10-4.2 Impacts of Historical Globalization in Canada',
      '10-4.3 Economic Globalization & Everyday Life',
      '10-4.4 Active Citizenship & Community Roles',
      'Full Course / Review',
    ],
  },
  {
    id: 'ab_soc_20_1',
    name: 'Social Studies 20-1',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Social Studies',
    examNote: 'Alberta Social Studies 20-1 academic stream: analytical stems, historical case studies, and ideological/national perspectives.',
    units: [
      'Related Issue 1: To what extent should nation be the foundation of identity?',
      'Related Issue 2: To what extent should national interest be pursued?',
      'Related Issue 3: To what extent should internationalism be pursued?',
      'Related Issue 4: To what extent should individuals and groups in Canada embrace a national identity?',
      'Full Course / Final Review',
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
      'Related Issue 1: Should nation be the foundation of identity?',
      'Related Issue 2: Should nations pursue national interest?',
      'Related Issue 3: Should internationalism be pursued?',
      'Related Issue 4: Should individuals and groups in Canada embrace a national identity?',
      'Full Course / Final Review',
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
      '20-4.1 Understandings of Nation & Identity',
      '20-4.2 Pursuit of National Interest',
      '20-4.3 International Cooperation & Global Connections',
      '20-4.4 Canadian National Identity & Diversity',
      'Full Course / Review',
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
      'Related Issue 1: To what extent should ideology be the foundation of identity? (Classical & Modern Liberalism)',
      'Related Issue 2: To what extent is resistance to liberalism justified? (Communism, Fascism, Cold War)',
      'Related Issue 3: To what extent are the principles of liberalism viable? (Democracy, Economics, Rights)',
      'Related Issue 4: To what extent should my actions as a citizen be shaped by an ideology?',
      'Full Course / 30-1 Diploma Prep',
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
      'Related Issue 1: Should ideology be the foundation of identity?',
      'Related Issue 2: Is resistance to liberalism justified?',
      'Related Issue 3: Are the values of liberalism viable?',
      'Related Issue 4: Should my actions as a citizen be shaped by an ideology?',
      'Full Course / 30-2 Diploma Prep',
    ],
  },

  // --- English Language Arts (10-1, 10-2, 10-4, 20-1, 20-2, 20-4, 30-1, 30-2) ---
  {
    id: 'ab_ela_10_1',
    name: 'ELA 10-1',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'English Language Arts',
    examNote: 'Alberta ELA 10-1 academic stream: literary analysis, close reading, and critical essay foundations.',
    units: [
      'Short Stories & Literary Elements',
      'Novel Study & Thematic Analysis',
      'Shakespearean Drama (e.g., Romeo & Juliet / Macbeth)',
      'Poetry & Poetic Devices',
      'Non-Fiction, Rhetoric & Visual Literacy',
      'Critical Essay & Grammar Conventions',
      'Full Course / Final Review',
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
      'Short Fiction & Personal Response',
      'Novel / Film Study & Character Connections',
      'Modern Drama & Dialogue',
      'Poetry & Everyday Imagery',
      'Visual Literacy, Advertising & Non-Fiction',
      'Functional Writing & Editing Skills',
      'Full Course / Final Review',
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
      'Workplace & Functional Reading (Forms, Manuals, Schedules)',
      'Everyday Stories & Comprehension Strategies',
      'Visual & Media Messages',
      'Clear Sentences, Emails & Practical Writing',
      'Full Course / Review',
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
      'Short Prose & Complex Narrative Technique',
      'Novel Study & Critical Perspectives',
      'Shakespearean Drama (e.g., Macbeth / Othello)',
      'Poetry, Tone & Extended Metaphor',
      'Essays, Rhetoric & Persuasive Non-Fiction',
      'Film / Visual Text Interpretation',
      'Full Course / Final Review',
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
      'Short Stories & Theme Connections',
      'Novel & Feature Film Study',
      'Modern Drama & Conflict',
      'Poetry & Song Lyrics Analysis',
      'Persuasive & Functional Writing',
      'Visual & Media Analysis',
      'Full Course / Final Review',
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
      'Career Documents (Resumes, Cover Letters, Safety Guides)',
      'Informational & Media Reading',
      'Short Fiction & Personal Reflections',
      'Oral & Written Workplace Communication',
      'Full Course / Review',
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
      'Short Fiction & Literary Craft (Part B Prep)',
      'Shakespearean Drama (e.g., Hamlet / King Lear)',
      'Modern Novel / Modern Drama Study',
      'Poetry & Complex Figurative Language',
      'Non-Fiction Essays, Rhetoric & Visual Texts',
      'Personal & Critical/Analytical Essay Writing (Part A Prep)',
      'Full Course / 30-1 Diploma Prep',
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
      'Short Fiction & Comprehension (Part B Prep)',
      'Modern Drama & Film Study',
      'Novel Study & Human Experience',
      'Poetry & Visual Text Interpretation',
      'Persuasive Writing in Context & Literary Exploration (Part A Prep)',
      'Full Course / 30-2 Diploma Prep',
    ],
  },

  // --- Mathematics (10C, 10-3, 10-4, 20-1, 20-2, 20-3, 20-4, 30-1, 30-2, 30-3, 31) ---
  {
    id: 'ab_math_10c',
    name: 'Mathematics 10C',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Mathematics',
    examNote: 'Alberta Math 10C combined pathway: algebraic fluency, exact values, and multi-step problem solving.',
    units: [
      'Measurement (SI & Imperial, Surface Area & Volume)',
      'Right-Triangle Trigonometry',
      'Exponents & Radicals',
      'Polynomials & Factoring',
      'Relations & Functions',
      'Linear Functions (Slope, Equations & Graphing)',
      'Systems of Linear Equations',
      'Full Course / Final Review',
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
      'Unit Pricing & Currency Exchange',
      'Earning an Income (Wages, Overtime, Deductions)',
      'Length, Area & Volume (SI & Imperial)',
      'Mass, Temperature & Volume Conversions',
      'Angles & Parallel Lines',
      'Similarity of Figures & Right-Triangle Trigonometry',
      'Full Course / Final Review',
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
      'Whole Numbers, Decimals & Practical Estimation',
      'Fractions, Ratios & Everyday Percents',
      'Measurement & Reading Tools/Rulers',
      'Consumer Math, Discounts & Making Change',
      '2D Shapes, Perimeter & Area',
      'Full Course / Review',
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
      'Sequences and Series (Arithmetic & Geometric)',
      'Trigonometry (Standard Position, Sine & Cosine Laws)',
      'Quadratic Functions (Vertex & Standard Form)',
      'Quadratic Equations (Factoring, Formula & Discriminant)',
      'Radical Expressions & Equations',
      'Rational Expressions & Equations',
      'Absolute Value & Reciprocal Functions',
      'Systems of Equations & Linear/Quadratic Inequalities',
      'Full Course / Final Review',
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
      'Inductive & Deductive Reasoning',
      'Properties of Angles & Triangles',
      'Acute & Oblique Triangle Trigonometry',
      'Radicals (Simplifying & Solving)',
      'Statistical Reasoning (Normal Distribution, Z-Scores & Confidence Intervals)',
      'Quadratic Functions & Equations',
      'Proportional Reasoning (Rates, Scale Diagrams & Area/Volume)',
      'Full Course / Final Review',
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
      'Slope & Rate of Change',
      'Graphical Representations (Bar, Line, Circle, Histograms)',
      'Surface Area, Volume & Capacity',
      'Trigonometry of Right Triangles (Multi-Triangle Problems)',
      'Scale Representations & 3D Views/Exploded Diagrams',
      'Financial Services (Banking, Simple & Compound Interest, Credit)',
      'Personal Budgets',
      'Full Course / Final Review',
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
      'Workplace Calculations, Wages & Pay Stubs',
      'Budgeting, Banking & Smart Purchasing',
      'Practical Measurement, Area & Volume',
      'Reading Schedules, Maps, Charts & Graphs',
      'Full Course / Review',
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
      'Function Transformations & Operations',
      'Radical, Polynomial & Rational Functions',
      'Exponential & Logarithmic Functions',
      'Trigonometry & the Unit Circle',
      'Trigonometric Functions, Equations & Identities',
      'Permutations, Combinations & Binomial Theorem',
      'Full Course / 30-1 Diploma Prep',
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
      'Set Theory & Logical Reasoning',
      'Counting Methods (Permutations & Combinations)',
      'Probability (Independent, Dependent & Conditional)',
      'Rational Expressions & Equations',
      'Polynomial Functions & Regression Modeling',
      'Exponential & Logarithmic Functions',
      'Sinusoidal Functions',
      'Full Course / 30-2 Diploma Prep',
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
      'Linear Relations & Scatterplots',
      'Limits to Measurement (Precision, Accuracy & Tolerance)',
      'Statistics (Measures of Central Tendency, Percentile Rank & Trimmed Mean)',
      'Probability & Odds',
      'Properties of Geometric Figures & Transformations',
      'Trigonometry (Sine & Cosine Laws)',
      'Owning a Small Business & Vehicle Finance (Buy vs. Lease)',
      'Full Course / Final Review',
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
      'Pre-Calculus Review & Limits of Functions',
      'Derivatives & Differentiation Rules (Product, Quotient, Chain, Implicit)',
      'Applications of Derivatives: Curve Sketching & Related Rates',
      'Optimization Problems',
      'Derivatives of Trigonometric, Exponential & Logarithmic Functions',
      'Indefinite & Definite Integrals (Area & Volumes of Revolution)',
      'Full Course / Final Review',
    ],
  },

  // --- General Sciences (Science 10, 14, 10-4, 20, 24, 20-4, 30) ---
  {
    id: 'ab_sci_10',
    name: 'Science 10',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'Science',
    units: [
      'Unit A: Energy and Matter in Chemical Change',
      'Unit B: Energy Flow in Technological Systems',
      'Unit C: Cycling of Matter in Living Systems',
      'Unit D: Energy Flow in Global Systems',
      'Full Course / Final Review',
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
      'Unit A: Investigating Properties of Matter (WHMIS, Mixtures, Acids/Bases)',
      'Unit B: Understanding Energy Transfer Technologies (Heat, Insulation, Simple Machines)',
      'Unit C: Investigating Matter and Energy in Living Systems (Cells, Digestion, Circulation)',
      'Unit D: Investigating Matter and Energy in the Environment (Food Chains, Biomes, Conservation)',
      'Full Course / Final Review',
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
      'Unit A: Investigating Properties of Matter & Workplace Safety (WHMIS)',
      'Unit B: Understanding Energy Transfer Technologies',
      'Unit C: Matter & Energy in Living Systems',
      'Unit D: Matter & Energy in the Environment',
      'Full Course / Review',
    ],
  },
  {
    id: 'ab_sci_20',
    name: 'Science 20',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'Science',
    units: [
      'Unit A: Chemical Changes (Solutions, Stoichiometry, Organic & Redox)',
      'Unit B: Changes in Motion (Kinematics, Newton’s Laws, Momentum & Collisions)',
      'Unit C: The Changing Earth (Plate Tectonics, Rock Cycle, Fossils & Geologic Time)',
      'Unit D: Changes in Living Systems (Ecosystems, Nutrient Cycles & Evolution)',
      'Full Course / Final Review',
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
      'Unit A: Applications of Matter and Chemical Change (Household Chemistry & Corrosion)',
      'Unit B: Understanding Common Energy Conversion Systems (Electrical Power & Efficiency)',
      'Unit C: Disease Defense and Human Health (Pathogens, Immunity & Genetics)',
      'Unit D: Motion, Change and Transportation Safety (Speed, Stopping Distance & Seatbelts)',
      'Full Course / Final Review',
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
      'Unit A: Everyday Chemical Reactions & Safety',
      'Unit B: Energy Conversions & Electrical Safety',
      'Unit C: Disease Defense & Human Health',
      'Unit D: Motion & Transportation Safety',
      'Full Course / Review',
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
      'Unit A: Living Systems (Circulation, Immunity, Genetics)',
      'Unit B: Chemistry and the Environment (Acids/Bases, Organic Compounds, Environmental Monitoring)',
      'Unit C: Electromagnetic Energy (Fields, Motors/Generators, EMR Spectrum)',
      'Unit D: Energy and the Environment (Fossil Fuels, Renewables, Nuclear & Sustainability)',
      'Full Course / 30 Diploma Prep',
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
      'Unit A: Energy and Matter Exchange in the Biosphere',
      'Unit B: Ecosystems and Population Change',
      'Unit C: Photosynthesis and Cellular Respiration',
      'Unit D: Human Systems (Digestive, Respiratory, Circulatory, Excretory, Muscular)',
      'Full Course / Final Review',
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
      'Unit A: Nervous and Endocrine Systems',
      'Unit B: Reproduction and Development',
      'Unit C: Cell Division, Genetics and Molecular Biology',
      'Unit D: Population and Community Dynamics',
      'Full Course / 30 Diploma Prep',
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
      'Unit A: The Diversity of Matter and Chemical Bonding',
      'Unit B: Forms of Matter: Gases',
      'Unit C: Matter as Solutions, Acids and Bases',
      'Unit D: Quantitative Relationships in Chemical Changes (Stoichiometry)',
      'Full Course / Final Review',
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
      'Unit A: Thermochemical Changes',
      'Unit B: Electrochemical Changes',
      'Unit C: Chemical Changes of Organic Compounds',
      'Unit D: Chemical Equilibrium Focusing on Acid-Base Systems',
      'Full Course / 30 Diploma Prep',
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
      'Unit A: Kinematics (1D & 2D Vectors, Projectiles)',
      'Unit B: Dynamics (Newton’s Laws, Friction & Inclines)',
      'Unit C: Circular Motion, Work and Energy',
      'Unit D: Oscillatory Motion and Mechanical Waves',
      'Full Course / Final Review',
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
      'Unit A: Momentum and Impulse',
      'Unit B: Forces and Fields (Electrostatics & Magnetism)',
      'Unit C: Electromagnetic Radiation (Optics & Wave-Particle Duality)',
      'Unit D: Atomic Physics (Quantum Models, Nuclear Decay & Particles)',
      'Full Course / 30 Diploma Prep',
    ],
  },

  // --- CALM & Aboriginal Studies ---
  {
    id: 'ab_calm_20',
    name: 'CALM (Career & Life Management)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CALM & Studies',
    units: [
      'General Outcome 1: Personal Choices (Wellness, Relationships & Decision Making)',
      'General Outcome 2: Resource Choices (Budgeting, Credit, Taxes & Independent Living)',
      'General Outcome 3: Career and Life Choices (Resumes, Interviews & Post-Secondary Pathways)',
      'Full Course / Cumulative Review',
    ],
  },
  {
    id: 'ab_aboriginal_10',
    name: 'Aboriginal Studies 10',
    gradeLabel: 'Grade 10',
    band: 'high_school',
    subject: 'CALM & Studies',
    units: [
      'Theme I: Origin and Settlement Patterns',
      'Theme II: Aboriginal Worldviews',
      'Theme III: Political and Economic Organization',
      'Theme IV: Aboriginal Symbolism and Expression',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_aboriginal_20',
    name: 'Aboriginal Studies 20',
    gradeLabel: 'Grade 11',
    band: 'high_school',
    subject: 'CALM & Studies',
    units: [
      'Theme I: The Métis — Conflict and Cultural Change',
      'Theme II: Treaties and Cultural Change',
      'Theme III: Legislation, Policies and Cultural Change',
      'Theme IV: Schooling and Cultural Change',
      'Full Course / Final Review',
    ],
  },
  {
    id: 'ab_aboriginal_30',
    name: 'Aboriginal Studies 30',
    gradeLabel: 'Grade 12',
    band: 'high_school',
    subject: 'CALM & Studies',
    units: [
      'Theme I: Aboriginal Rights and Self-Government',
      'Theme II: Aboriginal Land Claims',
      'Theme III: Aboriginal Peoples in Canadian Society',
      'Theme IV: Aboriginal World Issues',
      'Full Course / Final Review',
    ],
  },
];

export interface AlbertaPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  cognitiveRigor: string;
  questionCount: number;
  questionTypes: QuestionType[];
  includeTrueFalse: boolean;
  includeFeedback: boolean;
  ellFriendly: boolean;
  scenarioBased: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

const QUESTION_TYPE_DESCRIPTIONS: Record<QuestionType, string> = {
  multiple_choice: 'Multiple Choice (4 options A–D, exactly 1 correct answer)',
  checkbox: 'Multi-Select Checkboxes (4–5 options A–E, 2–3 correct answers; include "(Select all that apply)" in the prompt)',
  short_answer: 'Short Answer (1–3 concise acceptable terms/phrases separated by semicolons)',
  paragraph: 'Written / Paragraph Response (open-ended synthesis question with a brief grading rubric note)',
};

function formatTargetOutcomeLines(outcomes?: string[]): string[] {
  const clean = (outcomes || []).map((o) => o.trim()).filter(Boolean);
  if (clean.length === 0) return [];
  if (clean.length === 1) {
    return [`- Target Alberta Outcome: ${clean[0]}`];
  }
  return [
    `- Target Alberta Specific Outcomes (cover ONLY these outcomes):`,
    ...clean.map((o) => `  • ${o}`),
  ];
}

function appendSourceMaterialBlock(lines: string[], sourceNotes?: string): void {
  if (!sourceNotes || sourceNotes.trim().length === 0) return;
  const trimmedNotes = sourceNotes.trim();
  const MAX_CHARS = 24000;
  const clipped = trimmedNotes.length > MAX_CHARS;
  lines.push(
    '',
    `GROUND ALL CONTENT IN THESE TEACHER CLASS MATERIALS (slides, PDF, or notes — stay faithful to the concepts taught below):`,
    '---',
    clipped
      ? `${trimmedNotes.slice(0, MAX_CHARS)}\n[...excerpt trimmed at ${MAX_CHARS.toLocaleString()} characters...]`
      : trimmedNotes,
    '---'
  );
}

export function buildAlbertaQuizPrompt(config: AlbertaPromptConfig): string {
  const typeLines = config.questionTypes.map(
    (qt) => `- ${QUESTION_TYPE_DESCRIPTIONS[qt]}`
  );
  if (config.includeTrueFalse) {
    typeLines.push(
      '- True / False (prefix prompt with "True or False:" and provide Answer: True or Answer: False)'
    );
  }

  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a ready-to-use quiz aligned strictly to the Alberta Program of Studies with the following specifications:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Reading Level: ${config.readingLevel}`,
    `- Cognitive Rigor: ${config.cognitiveRigor}`,
    ...(config.examNote ? [`- Assessment Alignment: ${config.examNote}`] : []),
    '',
    `QUIZ STRUCTURE:`,
    `- Total Questions: Exactly ${config.questionCount} distinct, non-repetitive questions`,
    `- Include a balanced mix of ONLY these question formats:`,
    ...typeLines,
    `- Write clear, fair distractors with no "all of the above" or trick wording.`,
    ...(config.ellFriendly
      ? [
          `- ELL & Accessibility Support: Keep sentence structure direct and clear, define non-target academic words in context, and avoid idioms or unnecessary wordiness while preserving Alberta curriculum accuracy.`,
        ]
      : []),
    ...(config.scenarioBased
      ? [
          `- Context & Application: Include realistic classroom scenarios, data snippets, or brief quotes/case examples where appropriate (similar to Alberta PAT / Diploma questions).`,
        ]
      : []),
    `- PRIVACY RULE: Never include questions asking for student names, student emails, student IDs, or personal information.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline imports it into Google Forms automatically):`,
    `- Put the quiz title on Line 1 (plain text, no markdown bolding or bullets).`,
    `- Number every question as "1.", "2.", "3.", etc.`,
    `- For Multiple Choice and Checkboxes, list choices on separate lines starting with "A.", "B.", "C.", "D."`,
    `- Put the answer key right below each question as "Answer: B" (or "Answer: A, C" for Checkboxes, or "Answer: Chlorophyll; chlorophyll a" for Short Answer).`,
    ...(config.includeFeedback
      ? [
          `- Put a concise 1-sentence explanation or rubric note right after the Answer line starting with "Feedback: ".`,
        ]
      : [
          `- Do not include extra commentary, introductions, or closing remarks outside the quiz.`,
        ]),
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName} — ${config.unitName} Quiz`,
    '',
    `1. Sample multiple choice question stem?`,
    `A. First distractor`,
    `B. Correct choice`,
    `C. Second distractor`,
    `D. Third distractor`,
    `Answer: B`,
    ...(config.includeFeedback
      ? [`Feedback: Brief one-sentence explanation of why B is correct.`]
      : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}

export interface AlbertaSlidesPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  slideCount: number;
  presentationStyle: string;
  includeSpeakerNotes: boolean;
  includeChecksForUnderstanding: boolean;
  includeExitTicket: boolean;
  ellFriendly: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

export function buildAlbertaSlidesPrompt(config: AlbertaSlidesPromptConfig): string {
  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a ready-to-teach classroom slide deck aligned strictly to the Alberta Program of Studies:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Reading Level: ${config.readingLevel}`,
    `- Instructional Style: ${config.presentationStyle}`,
    ...(config.examNote ? [`- Stream / Curriculum Note: ${config.examNote}`] : []),
    '',
    `SLIDE DECK STRUCTURE:`,
    `- Total Slides: Exactly ${config.slideCount} slides (Slide 1 should introduce the lesson & learning targets)`,
    `- Keep each slide crisp and readable for projection: 3 to 5 concise bullet points per slide (under 15 words per bullet).`,
    ...(config.includeChecksForUnderstanding
      ? [`- Include 1–2 "Check for Understanding" discussion or quick-practice slides midway through the deck.`]
      : []),
    ...(config.includeExitTicket
      ? [`- Make the final slide a quick "Exit Ticket / Wrap-Up" reflection prompt.`]
      : []),
    ...(config.ellFriendly
      ? [`- ELL Support: Highlight key academic vocabulary terms with brief plain-language definitions on the slides.`]
      : []),
    `- PRIVACY RULE: Never ask for student emails, student IDs, or personal student data.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline turns it into Google Slides automatically):`,
    `- Line 1: Deck Title (plain text, no markdown # symbols)`,
    `- Line 2: Subtitle: <Course & Unit subtitle>`,
    `- Start every slide on its own line with "Slide 1: <Slide Title>", "Slide 2: <Slide Title>", etc.`,
    `- List every bullet point starting with "- "`,
    ...(config.includeSpeakerNotes
      ? [`- End each slide with a teacher talking-points line starting with "Speaker Notes: "`]
      : [`- Omit extra commentary outside the slide blocks.`]),
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName} — ${config.unitName}`,
    `Subtitle: ${config.gradeLevel} Lesson Deck`,
    '',
    `Slide 1: Lesson Goals & Key Question`,
    `- Understand the core outcomes for ${config.unitName}`,
    `- Connect concepts to real-world Alberta examples`,
    `- Key Question: Why does this concept matter today?`,
    ...(config.includeSpeakerNotes
      ? [`Speaker Notes: Open with a 2-minute think-pair-share before reviewing the learning targets.`]
      : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}

export interface AlbertaWorksheetPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  sections: string[];
  itemCount: number;
  includeWordBank: boolean;
  includeAnswerKey: boolean;
  ellFriendly: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

export function buildAlbertaWorksheetPrompt(config: AlbertaWorksheetPromptConfig): string {
  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a printable student worksheet and teacher answer key aligned strictly to the Alberta Program of Studies:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Reading Level: ${config.readingLevel}`,
    ...(config.examNote ? [`- Stream / Curriculum Note: ${config.examNote}`] : []),
    '',
    `WORKSHEET STRUCTURE:`,
    `- Approximate Total Items: ${config.itemCount} items organized across these sections: ${config.sections.join(', ')}`,
    ...(config.includeWordBank
      ? [`- Include a Word Bank line of 6–10 key vocabulary terms at the top of the worksheet.`]
      : []),
    ...(config.ellFriendly
      ? [`- ELL & Accessibility Support: Use clear, direct instructions, sentence starters where helpful, and student-friendly formatting.`]
      : []),
    `- PRIVACY RULE: Do not include fields requesting student emails, student IDs, or personal data.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline formats the Student Handout & Teacher Key automatically):`,
    `- Line 1: Worksheet Title (plain text)`,
    `- Line 2: Directions: <1–2 sentence student instructions>`,
    ...(config.includeWordBank
      ? [`- Line 3: Word Bank: term 1, term 2, term 3, ...`]
      : []),
    `- Start each worksheet section with "Section: <Section Title>" followed optionally by "Instructions: <Brief directions>"`,
    `- Number every question/item as "1.", "2.", "3.", etc.`,
    ...(config.includeAnswerKey
      ? [`- Immediately below each numbered item, put the teacher answer on a line starting with "Answer: "`]
      : []),
    `- Do not add conversational intro or outro text.`,
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName} — ${config.unitName} Practice Worksheet`,
    `Directions: Use your class notes to complete each section carefully.`,
    ...(config.includeWordBank ? [`Word Bank: Adaptation, Variation, Ecosystem, Niche`] : []),
    '',
    `Section: Part A — Key Vocabulary`,
    `Instructions: Fill in each blank using the word bank.`,
    `1. The specific role an organism plays in its habitat is called its ________.`,
    ...(config.includeAnswerKey ? [`Answer: Niche`] : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}

export interface AlbertaLessonPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  durationMinutes: number;
  instructionalModel: string;
  includeDifferentiation: boolean;
  ellFriendly: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

export function buildAlbertaLessonPrompt(config: AlbertaLessonPromptConfig): string {
  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a practical, ready-to-teach lesson plan aligned strictly to the Alberta Program of Studies:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Class Duration: ${config.durationMinutes} minutes`,
    `- Instructional Model: ${config.instructionalModel}`,
    `- Student Reading / Language Level: ${config.readingLevel}`,
    ...(config.examNote ? [`- Stream / Curriculum Note: ${config.examNote}`] : []),
    ...(config.ellFriendly
      ? [`- ELL Support: Include concrete visual/language scaffolds and sentence frames in the lesson steps.`]
      : []),
    `- PRIVACY RULE: Never require tools that collect personal student information.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline formats it into a clean editable Lesson Plan & Google Doc):`,
    `- Line 1: Lesson Title (plain text)`,
    `- Objectives: (list 2–4 Alberta-aligned learning objectives starting with "- ")`,
    `- Materials: (list needed materials starting with "- ")`,
    `- Break the ${config.durationMinutes}-minute class into 4–5 timed phases using this exact structure:`,
    `  Phase: <Phase Name> (<minutes> min)`,
    `  Teacher: <Concise teacher actions / modeling / prompts>`,
    `  Students: <Concise student tasks / discussion / practice>`,
    `- Assessment: <Formative check or exit ticket>`,
    ...(config.includeDifferentiation
      ? [`- Differentiation: <Scaffolds for developing/ELL learners and an extension for early finishers>`]
      : []),
    `- Do not include extra intro or closing chatter outside this structure.`,
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName}: Exploring ${config.unitName}`,
    '',
    `Objectives:`,
    `- Explain key concepts of ${config.unitName} using Alberta curriculum vocabulary`,
    `- Apply concepts to a realistic scenario`,
    '',
    `Materials:`,
    `- Slide deck or whiteboard`,
    `- Printed student practice sheet`,
    '',
    `Phase: Hook & Activating Prior Knowledge (10 min)`,
    `Teacher: Present a brief real-world question and facilitate a 2-minute think-pair-share.`,
    `Students: Discuss initial predictions with a partner and share one idea with the class.`,
    '',
    `Assessment: 3-minute exit ticket checking the main learning target.`,
    ...(config.includeDifferentiation
      ? [`Differentiation: Provide vocabulary word bank and sentence stems for ELL students; offer an extension analysis prompt for early finishers.`]
      : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}
