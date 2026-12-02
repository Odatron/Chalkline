/**
 * Detailed Alberta Program of Studies Specific Outcomes / Sub-Topics keyed by
 * courseId -> unitTitle -> outcomes[].
 *
 * Used by ContentStudioView to let teachers either target ALL official outcomes
 * in a unit or zoom in on one specific outcome for Quizzes, Slides, Worksheets,
 * and Lesson Plans.
 */

export const ALBERTA_UNIT_OUTCOMES: Record<string, Record<string, string[]>> = {
  // ============================================================================
  // HIGH SCHOOL — SOCIAL STUDIES (10-1, 10-2, 10-4, 20-1, 20-2, 20-4, 30-1, 30-2)
  // ============================================================================
  ab_soc_10_1: {
    'Related Issue 1: Should globalization shape identity?': [
      '1.1–1.4 Individual & collective identity: traditions, language, beliefs, and relationship to the land',
      '1.5 Dimensions of globalization: economic, social, political, and environmental forces',
      '1.6 Media, communications technology, and transnational corporations shaping identity',
      '1.7 Challenges to identity: assimilation, homogenization, marginalization, and accommodation',
      '1.8–1.9 Opportunities for identity: hybridization, cultural revitalization, and affirmation of Francophone/Indigenous languages',
    ],
    'Related Issue 2: Should contemporary society respond to legacies of historical globalization?': [
      '2.1–2.5 Foundations of historical globalization: Silk Road, mercantilism, capitalism, and Industrial Revolution',
      '2.6–2.7 Imperialism, Eurocentrism, and cultural contact between Indigenous peoples and Europeans',
      '2.8–2.9 Historical globalization in Canada: Fur Trade, Numbered Treaties, and the Indian Act',
      '2.10–2.11 Residential schools, Sixties Scoop, and intergenerational legacies on Indigenous peoples',
      '2.12–2.13 Contemporary responses: Truth and Reconciliation Commission (TRC), land claims, and global legacies (e.g., Rwanda)',
    ],
    'Related Issue 3: Does globalization contribute to sustainable prosperity for all people?': [
      '3.1–3.4 Foundations of contemporary economic globalization: Bretton Woods, IMF, World Bank, GATT/WTO',
      '3.5–3.6 Economic thinkers & systems: Keynes vs. Hayek/Friedman, trade liberalization, and privatization',
      '3.7 Impacts of globalization on workers, outsourcing, containerization, and transnational corporations',
      '3.8–3.9 Ecological footprint, resource stewardship, climate change, and sustainable prosperity indicators (GDP vs. HDI)',
    ],
    'Related Issue 4: Should I, as a citizen, respond to globalization?': [
      '4.1–4.4 Quality of life, human rights, and democratization (UDHR, Charter of Rights & Freedoms)',
      '4.5–4.7 Impacts of globalization on women, children, labour standards, and global inequality',
      '4.8–4.9 Global citizenship, civic responsibilities, consumer activism, and NGOs',
      '4.10–4.11 Evaluating individual, corporate, and government responses to global issues',
    ],
  },
  ab_soc_10_2: {
    'Related Issue 1: Should globalization shape identity? (Living in a Globalizing World)': [
      '1.1–1.4 How personal and group identities are expressed through language, traditions, and community',
      '1.5 Everyday examples of globalization in clothing, food, music, sports, and social media',
      '1.6 How media and global brands influence local cultures and youth identity',
      '1.7–1.9 Protecting and revitalizing cultural identity (Francophone, First Nations, Métis, Inuit, and multicultural communities)',
    ],
    'Related Issue 2: Should people in Canada respond to legacies of historical globalization?': [
      '2.1–2.5 Early global trade, European expansion, and imperialism in North America',
      '2.6–2.8 First contact, the Fur Trade, Numbered Treaties, and the Indian Act',
      '2.9–2.10 Residential schools and their lasting impacts on Indigenous families and communities',
      '2.11–2.12 Reconciliation, apologies, land claims, and rebuilding Indigenous languages and self-determination',
    ],
    'Related Issue 3: Does globalization contribute to sustainable prosperity for all people?': [
      '3.1–3.4 Free trade, outsourcing, global supply chains, and major institutions (WTO, World Bank, IMF)',
      '3.5–3.6 Winners and losers of economic globalization: consumers, workers, and developing nations',
      '3.7–3.9 Environmental impacts, ecological footprint, fair trade, and balancing growth with sustainability',
    ],
    'Related Issue 4: Should I, as a citizen, respond to globalization?': [
      '4.1–4.4 Human rights, quality of life, and comparing living standards around the world',
      '4.5–4.7 Global issues affecting youth, workers, and access to clean water/education',
      '4.8–4.10 Taking responsible civic action as consumers, volunteers, and informed Canadian citizens',
    ],
  },
  ab_soc_10_4: {
    '10-4.1 Globalization & Personal/Community Identity': [
      'Personal & community identity: family, language, hobbies, and Alberta heritage',
      'How global brands, social media, and pop culture connect people worldwide',
      'Respecting diverse cultures and keeping local traditions alive',
    ],
    '10-4.2 Impacts of Historical Globalization in Canada': [
      'Early contact and trade between Indigenous peoples and European settlers',
      'Treaties, residential schools, and why reconciliation matters in Canada today',
    ],
    '10-4.3 Economic Globalization & Everyday Life': [
      'Where everyday products come from: global supply chains and local jobs',
      'Smart consumer choices, fair trade, and protecting the local environment',
    ],
    '10-4.4 Active Citizenship & Community Roles': [
      'Basic human rights, Canadian rights & responsibilities, and helping in the community',
      'Practical ways young citizens can respond to local and global challenges',
    ],
  },
  ab_soc_20_1: {
    'Related Issue 1: To what extent should nation be the foundation of identity?': [
      '1.1–1.4 Understandings of nation vs. nation-state (linguistic, ethnic, cultural, religious, geographic, civic)',
      '1.5–1.6 Shaping of nationalism: French Revolution (Estates-General, Reign of Terror, Napoleon)',
      '1.7–1.8 Expressions of nationalism and collective consciousness in Canada (Québécois, First Nations, Métis, civic Canadian)',
      '1.9–1.11 Contending nationalist and non-nationalist loyalties (regionalism, religion, environment, globalism)',
    ],
    'Related Issue 2: To what extent should national interest be pursued?': [
      '2.1–2.4 National interest, foreign policy, and domestic policy (economic prosperity, security, beliefs/values)',
      '2.5–2.6 Nationalism and WWI / Interwar period: Treaty of Versailles, League of Nations, appeasement',
      '2.7–2.8 Ultranationalism, propaganda, indoctrination, and totalitarian regimes (Nazi Germany, Imperial Japan, Stalinist USSR)',
      '2.9 Crimes against humanity and genocide (Holocaust, Holodomor, Armenian Genocide, Rwanda)',
      '2.10–2.11 Self-determination and decolonization (India, Quebec sovereignty, Indigenous self-government, Nunavut)',
    ],
    'Related Issue 3: To what extent should internationalism be pursued?': [
      '3.1–3.4 Motives for internationalism (peace & security, economic stability, humanitarianism, self-determination)',
      '3.5–3.6 Spectrum of foreign policy: unilateralism, bilateralism, multilateralism, and supranationalism',
      '3.7–3.8 International organizations (UN, WHO, NATO, EU, WTO, Arctic Council, La Francophonie)',
      '3.9 Contemporary global challenges: climate change, poverty, debt, disease, conflict, and human rights',
    ],
    'Related Issue 4: To what extent should individuals and groups in Canada embrace a national identity?': [
      '4.1–4.4 Historical visions of Canada (Confederation, Responsible Government, CPR, Official Bilingualism)',
      '4.5–4.6 Multiculturalism, reasonable accommodation, Charter of Rights, and pluralistic civic identity',
      '4.7–4.8 Francophone perspectives (Quiet Revolution, Bill 101, Meech Lake) and Western alienation',
      '4.9 Indigenous perspectives on Canadian identity, treaties, sovereignty, and reconciliation',
    ],
  },
  ab_soc_20_2: {
    'Related Issue 1: Should nation be the foundation of identity?': [
      '1.1–1.4 What makes a nation: shared language, culture, land, history, and civic values',
      '1.5–1.6 The French Revolution and the birth of modern nationalism',
      '1.7–1.9 Competing loyalties: balancing regional, cultural, religious, and national loyalties',
    ],
    'Related Issue 2: Should nations pursue national interest?': [
      '2.1–2.4 National interest: security, economy, and values in government decisions',
      '2.5–2.7 From nationalism to ultranationalism: WWI, Treaty of Versailles, and rise of dictatorships',
      '2.8–2.9 Ultranationalism, propaganda, and crimes against humanity (Holocaust, Rwanda, Holodomor)',
      '2.10 National self-determination: case studies in Canada and worldwide',
    ],
    'Related Issue 3: Should internationalism be pursued?': [
      '3.1–3.4 Why countries cooperate: peacekeeping, trade, disaster relief, and health',
      '3.5–3.7 International organizations: UN, NATO, EU, WHO, and NGOs (Red Cross, Doctors Without Borders)',
      '3.8–3.9 Evaluating successes and limits of internationalism on global issues',
    ],
    'Related Issue 4: Should individuals and groups in Canada embrace a national identity?': [
      '4.1–4.5 Symbols, institutions, and competing visions of Canadian national identity',
      '4.6–4.8 Perspectives of Indigenous peoples, Francophones, immigrants, and Alberta/Western Canada',
      '4.9 Building an inclusive national identity in a diverse country',
    ],
  },
  ab_soc_20_4: {
    '20-4.1 Understandings of Nation & Identity': [
      'Shared symbols, languages, geography, and civic values that unite communities',
      'Personal, community, and national loyalties in everyday Canadian life',
    ],
    '20-4.2 Pursuit of National Interest': [
      'How governments balance jobs, safety, and values when making national decisions',
      'How extreme nationalism and propaganda can lead to conflict and human rights abuses',
    ],
    '20-4.3 International Cooperation & Global Connections': [
      'Canada’s role in peacekeeping, humanitarian aid, trade, and the United Nations',
      'Working with other nations on shared challenges like climate and health',
    ],
    '20-4.4 Canadian National Identity & Diversity': [
      'Bilingualism, multiculturalism, Indigenous perspectives, and regional identities across Canada',
    ],
  },
  ab_soc_30_1: {
    'Related Issue 1: To what extent should ideology be the foundation of identity? (Classical & Modern Liberalism)': [
      '1.1–1.4 Factors shaping beliefs, values, and ideology (culture, class, religion, environment, media)',
      '1.5–1.6 Individualism vs. collectivism: rule of law, private property, economic freedom vs. cooperation, public property, collective responsibility',
      '1.7 Classical liberalism & Enlightenment thinkers (Hobbes, Locke, Montesquieu, Adam Smith, John Stuart Mill)',
      '1.8 Evolution from classical to modern liberalism: Industrial Revolution, labour unions, welfare state, universal suffrage',
      '1.9–1.10 Contemporary challenges to liberalism (Indigenous perspectives, environmentalism, neo-conservatism, religious perspectives)',
    ],
    'Related Issue 2: To what extent is resistance to liberalism justified? (Communism, Fascism, Cold War)': [
      '2.1–2.5 Early reactions to classical liberalism: Luddites, Chartists, Utopian Socialists, Marxism, and Classical Conservatism (Burke)',
      '2.6–2.7 Totalitarian rejection of liberalism: Communism in the USSR (Lenin, Stalin) & Fascism in Nazi Germany (Hitler)',
      '2.8 Techniques of dictatorship: propaganda, terror, scapegoating, single-party control, censorship, controlled participation',
      '2.9–2.10 Cold War ideological conflict: containment, Truman Doctrine, Marshall Plan, NATO vs. Warsaw Pact, proxy wars, deterrence, détente, collapse of USSR',
      '2.11–2.13 Mixed economies & democratic socialism (Keynesianism, Great Depression, New Deal, Sweden, Hayek/Friedman, Reaganomics/Thatcherism)',
    ],
    'Related Issue 3: To what extent are the principles of liberalism viable? (Democracy, Economics, Rights)': [
      '3.1–3.4 Direct vs. representative democracy, parliamentary vs. presidential systems, electoral systems (FPTP vs. PR), and voter apathy',
      '3.5–3.6 Economic spectrum in practice: free market, welfare capitalism, mixed economy, and command economy',
      '3.7–3.8 Illiberal practices in liberal democracies: War Measures Act, internment camps, Indian Act, Patriot Act, No-Fly Lists',
      '3.9–3.10 Contemporary challenges to liberal viability: climate change, pandemics, terrorism, poverty, and digital privacy',
    ],
    'Related Issue 4: To what extent should my actions as a citizen be shaped by an ideology?': [
      '4.1–4.5 Rights, roles, and responsibilities of citizens in liberal democracies',
      '4.6–4.7 Respecting minority & collective rights (Charter, Official Languages, Indigenous rights)',
      '4.8–4.10 Civic engagement, civil disobedience, anti-war/civil rights movements, and global humanitarian action',
    ],
  },
  ab_soc_30_2: {
    'Related Issue 1: Should ideology be the foundation of identity?': [
      '1.1–1.4 Beliefs, values, and factors that shape personal and group ideologies',
      '1.5–1.6 Individualism vs. collectivism: core principles and real-world examples',
      '1.7–1.9 Roots of liberalism and how classical liberalism shifted toward modern liberalism',
    ],
    'Related Issue 2: Is resistance to liberalism justified?': [
      '2.1–2.5 Responses to Industrial Revolution capitalism: socialism, labour unions, and welfare capitalism',
      '2.6–2.8 Communism (USSR) and Fascism (Nazi Germany): totalitarian methods and rejection of liberal freedoms',
      '2.9–2.10 Cold War tensions: spheres of influence, containment, Berlin Wall, Cuban Missile Crisis, détente',
      '2.11–2.12 Comparing free-market, mixed, and command economies (Keynes vs. Hayek)',
    ],
    'Related Issue 3: Are the values of liberalism viable?': [
      '3.1–3.4 How democracies work: elections, political parties, interest groups, and accountability',
      '3.5–3.7 Balancing individual freedoms with public safety (Emergencies Act, Charter limits, historical internment)',
      '3.8–3.9 Modern challenges: healthcare, environment, inequality, and human rights',
    ],
    'Related Issue 4: Should my actions as a citizen be shaped by an ideology?': [
      '4.1–4.5 Roles and responsibilities of citizens in Canada',
      '4.6–4.8 Active citizenship: voting, advocacy, community action, and protecting human rights',
    ],
  },

  // ============================================================================
  // HIGH SCHOOL — MATHEMATICS (10C, 10-3, 10-4, 20-1, 20-2, 20-3, 20-4, 30-1, 30-2, 30-3, 31)
  // ============================================================================
  ab_math_10c: {
    'Measurement (SI & Imperial, Surface Area & Volume)': [
      'M1–M2 Linear measurement & unit conversions between SI (metric) and Imperial systems',
      'M3 Surface area of right prisms, cylinders, pyramids, cones, spheres, and composite 3D objects',
      'M3 Volume of right prisms, cylinders, pyramids, cones, spheres, and composite 3D objects',
    ],
    'Right-Triangle Trigonometry': [
      'M4 Primary trigonometric ratios (sine, cosine, tangent) for finding unknown side lengths',
      'M4 Inverse trigonometric ratios for finding unknown acute angles',
      'M4 Multi-triangle problems, angles of elevation and depression',
    ],
    'Exponents & Radicals': [
      'AN1 Prime factorization, GCF, LCM, square roots, and cube roots',
      'AN2 Irrational numbers, converting entire radicals to mixed radicals and vice versa',
      'AN3 Integral and rational exponents: applying exponent laws to simplify expressions',
    ],
    'Polynomials & Factoring': [
      'AN4 Multiplying polynomials (monomials, binomials, trinomials, special products)',
      'AN5 Common factoring and factoring trinomials of the form x² + bx + c and ax² + bx + c',
      'AN5 Factoring differences of squares and perfect square trinomials',
    ],
    'Relations & Functions': [
      'RF1–RF2 Interpreting graphs of relations and identifying functions vs. non-functions',
      'RF1 Domain and range using set notation, interval notation, and number lines',
      'RF8 Function notation f(x): evaluating inputs/outputs and interpreting real-world context',
    ],
    'Linear Functions (Slope, Equations & Graphing)': [
      'RF3–RF4 Slope of a line segment, rate of change, parallel and perpendicular slopes',
      'RF5–RF6 Slope-intercept (y = mx + b), point-slope, and general form (Ax + By + C = 0)',
      'RF7 Graphing linear relations using intercepts, slope-intercept, and table of values',
    ],
    'Systems of Linear Equations': [
      'RF9 Solving linear systems graphically and classifying number of solutions (1, 0, infinite)',
      'RF9 Solving linear systems algebraically by substitution and elimination',
      'RF9 Modeling and solving word problems using two-variable linear systems',
    ],
  },
  ab_math_10_3: {
    'Unit Pricing & Currency Exchange': [
      'N1 Proportional reasoning, unit pricing, and best-buy comparisons',
      'N1 Markups, discounts, sales tax (GST/PST), and percent change',
      'N1 Currency exchange calculations using buy/sell exchange rates',
    ],
    'Earning an Income (Wages, Overtime, Deductions)': [
      'N2 Gross pay: hourly wages, overtime, piecework, salary, commission, and tips',
      'N2 Net pay & deductions: CPP, EI, federal/Alberta income tax, and union dues',
    ],
    'Length, Area & Volume (SI & Imperial)': [
      'M1–M2 Measuring and converting linear units in SI and Imperial (inches, feet, yards, miles)',
      'M3–M4 Area of 2D shapes, composite shapes, and surface area/volume of 3D shop objects',
    ],
    'Mass, Temperature & Volume Conversions': [
      'M1 Converting mass/weight (grams, kilograms, ounces, pounds, tons)',
      'M1 Converting temperatures between Celsius and Fahrenheit',
    ],
    'Angles & Parallel Lines': [
      'G1 Estimating, measuring, bisecting, and classifying angles',
      'G2 Parallel lines cut by a transversal: corresponding, alternate interior, and co-interior angles',
    ],
    'Similarity of Figures & Right-Triangle Trigonometry': [
      'G3 Similar polygons, scale factors, and indirect measurement',
      'G4 Pythagorean theorem and primary trig ratios (sin, cos, tan) in workplace triangles',
    ],
  },
  ab_math_20_1: {
    'Sequences and Series (Arithmetic & Geometric)': [
      'RF9 Arithmetic sequences (tₙ = t₁ + (n−1)d) and arithmetic series sums',
      'RF10 Geometric sequences (tₙ = t₁rⁿ⁻¹), finite geometric series, and infinite geometric series (|r| < 1)',
    ],
    'Trigonometry (Standard Position, Sine & Cosine Laws)': [
      'T1 Angles in standard position (0°–360°), reference angles, and exact trig ratios (30°/45°/60°)',
      'T2 Solving trigonometric equations over 0° ≤ θ < 360° using CAST rule',
      'T3 Sine Law (including the ambiguous SSA case) and Cosine Law for oblique triangles',
    ],
    'Quadratic Functions (Vertex & Standard Form)': [
      'RF3 Vertex form y = a(x − p)² + q: vertex, axis of symmetry, direction, domain, range',
      'RF4 Standard form y = ax² + bx + c: completing the square and max/min optimization problems',
    ],
    'Quadratic Equations (Factoring, Formula & Discriminant)': [
      'RF5 Solving quadratic equations by factoring, graphing, and completing the square',
      'RF5 Using the quadratic formula and discriminant (b² − 4ac) to determine nature of roots',
    ],
    'Radical Expressions & Equations': [
      'AN2 Operations with radicals: adding, subtracting, multiplying, and rationalizing denominators',
      'AN3 Solving radical equations algebraically and checking for extraneous roots and restrictions',
    ],
    'Rational Expressions & Equations': [
      'AN4 Non-permissible values (NPVs) and simplifying rational expressions by factoring',
      'AN5 Multiplying, dividing, adding, and subtracting rational expressions',
      'AN6 Solving rational equations and modeling work/rate/motion word problems',
    ],
    'Absolute Value & Reciprocal Functions': [
      'AN1 & RF2 Evaluating absolute value, graphing y = |f(x)|, and solving absolute value equations',
      'RF11 Graphing reciprocal functions y = 1/f(x): vertical/horizontal asymptotes and invariant points',
    ],
    'Systems of Equations & Linear/Quadratic Inequalities': [
      'RF6 Solving linear-quadratic and quadratic-quadratic systems graphically and algebraically',
      'RF7–RF8 Graphing two-variable linear/quadratic inequalities and solving 1-variable quadratic inequalities',
    ],
  },
  ab_math_20_2: {
    'Inductive & Deductive Reasoning': [
      'LR1 Making conjectures using inductive reasoning and disproving with counterexamples',
      'LR1 Proving algebraic and geometric properties using deductive reasoning and identifying reasoning errors',
      'LR2 Solving puzzles and games involving spatial and numerical logic',
    ],
    'Properties of Angles & Triangles': [
      'G1 Parallel lines and transversals, angle proofs in triangles and polygons',
      'G2 Proving triangle congruence (SSS, SAS, ASA, AAS) and applying geometric reasoning',
    ],
    'Acute & Oblique Triangle Trigonometry': [
      'G3–G4 Sine Law and Cosine Law to solve acute and obtuse triangle problems in context',
    ],
    'Radicals (Simplifying & Solving)': [
      'N3 Simplifying mixed/entire radicals and performing operations (+, −, ×, ÷) with radicals',
      'N4 Solving radical equations and identifying restrictions and extraneous roots',
    ],
    'Statistical Reasoning (Normal Distribution, Z-Scores & Confidence Intervals)': [
      'S1 Mean, median, mode, standard deviation, and interpreting data dispersion',
      'S2 Normal distribution, empirical rule (68–95–99.7), z-scores, and normal probability tables',
      'S3 Confidence intervals, margin of error, and confidence levels in survey data',
    ],
    'Quadratic Functions & Equations': [
      'RF1 Characteristics of quadratic functions (vertex, intercepts, domain/range) from graphs and tables',
      'RF2 Solving quadratic equations by graphing, factoring, and quadratic formula in real-world models',
    ],
    'Proportional Reasoning (Rates, Scale Diagrams & Area/Volume)': [
      'M1 Rates, unit analysis, and interpreting rate-of-change graphs',
      'M2–M3 Scale diagrams, scale factors (k, k², k³) for length, area, surface area, and volume',
    ],
  },
  ab_math_20_3: {
    'Slope & Rate of Change': [
      'A1 Slope as rise/run, pitch, grade (% slope), and angle of elevation in construction/roads',
      'A1 Rate of change and proportional linear models in workplace contexts',
    ],
    'Graphical Representations (Bar, Line, Circle, Histograms)': [
      'S1 Creating and interpreting broken-line, bar, histogram, and circle graphs',
      'S1 Detecting misleading graphs and choosing appropriate visual displays',
    ],
    'Surface Area, Volume & Capacity': [
      'M1–M2 Surface area, volume, and capacity (litres/gallons) of composite 3D prisms, cylinders, cones, spheres',
    ],
    'Trigonometry of Right Triangles (Multi-Triangle Problems)': [
      'G1 Solving multi-step 2D and 3D right-triangle problems using sin, cos, tan, and Pythagoras',
    ],
    'Scale Representations & 3D Views/Exploded Diagrams': [
      'G2 Scale models, orthographic views (top/front/side), isometric drawings, and exploded diagrams',
    ],
    'Financial Services (Banking, Simple & Compound Interest, Credit)': [
      'N2 Bank accounts, service fees, simple interest (I = Prt), and compound interest',
      'N3 Credit cards, payday loans, installment buying, and calculating total borrowing cost',
    ],
    'Personal Budgets': [
      'N4 Fixed vs. variable expenses, creating a balanced monthly budget, and adjusting for unexpected costs',
    ],
  },
  ab_math_30_1: {
    'Function Transformations & Operations': [
      'RF2–RF5 Translations, reflections, stretches (y = a·f(b(x − h)) + k), and mapping notation',
      'RF6 Inverse functions f⁻¹(x): graphing, algebraic inverse, and restricting domains',
      'RF1 Operations on functions (f + g, f − g, f·g, f/g) and composite functions f(g(x))',
    ],
    'Radical, Polynomial & Rational Functions': [
      'RF13 Graphing radical functions y = √f(x) and solving radical equations graphically',
      'RF11–RF12 Remainder theorem, factor theorem, synthetic division, and graphing polynomial functions',
      'RF14 Graphing rational functions: vertical/horizontal asymptotes, points of discontinuity (holes)',
    ],
    'Exponential & Logarithmic Functions': [
      'RF7–RF9 Exponential functions, logarithmic form ↔ exponential form, and logarithm laws',
      'RF10 Solving exponential and logarithmic equations and modeling compound growth/decay/pH/decibels',
    ],
    'Trigonometry & the Unit Circle': [
      'T1–T2 Radian measure, arc length (a = θr), coterminal angles, and exact unit circle coordinates',
      'T3 Exact values of all six trigonometric ratios (sin, cos, tan, csc, sec, cot)',
    ],
    'Trigonometric Functions, Equations & Identities': [
      'T4 Graphing sinusoidal functions y = a·sin(b(x − c)) + d: amplitude, period, phase shift, vertical displacement',
      'T5 Solving first- and second-degree trigonometric equations algebraically and graphically',
      'T6 Proving trig identities: reciprocal, quotient, Pythagorean, sum/difference, and double-angle identities',
    ],
    'Permutations, Combinations & Binomial Theorem': [
      'PC1 Fundamental Counting Principle and permutations (with/without repetition & restrictions)',
      'PC2–PC3 Combinations (nCr) and pathway/case-work counting problems',
      'PC4 Binomial Theorem: expanding (x + y)ⁿ and finding specific terms',
    ],
  },
  ab_math_30_2: {
    'Set Theory & Logical Reasoning': [
      'LR1–LR2 Set notation, subsets, unions, intersections, complements, and 2-/3-circle Venn diagrams',
      'LR3 Conditional statements (if-then), converse, inverse, contrapositive, and biconditionals',
    ],
    'Counting Methods (Permutations & Combinations)': [
      'P4 Fundamental Counting Principle, factorial notation, and permutations with restrictions/identical objects',
      'P5–P6 Combinations (nCr) and distinguishing permutation vs. combination problems',
    ],
    'Probability (Independent, Dependent & Conditional)': [
      'P1–P2 Experimental vs. theoretical probability, odds in favour/against, and mutually exclusive events',
      'P3 Independent vs. dependent events, conditional probability P(B|A), and counting-based probabilities',
    ],
    'Rational Expressions & Equations': [
      'RF1 Non-permissible values and simplifying/operating on rational expressions',
      'RF2–RF3 Solving rational equations and contextual rate/mixture/work word problems',
    ],
    'Polynomial Functions & Regression Modeling': [
      'RF6 Characteristics of degree 0–3 polynomial graphs (end behaviour, intercepts, turning points)',
      'RF6 Fitting linear, quadratic, and cubic regression models to real-world data for interpolation/extrapolation',
    ],
    'Exponential & Logarithmic Functions': [
      'RF4–RF5 Logarithm laws, solving exponential/logarithmic equations, and modeling growth, decay, pH, Richter scale',
    ],
    'Sinusoidal Functions': [
      'RF7–RF8 Characteristics of sinusoidal graphs (amplitude, period, midline, max/min) and periodic modeling (tides, Ferris wheels)',
    ],
  },
  ab_math_30_3: {
    'Linear Relations & Scatterplots': [
      'A1 Linear relations, scatterplots, line of best fit, interpolation, and extrapolation',
    ],
    'Limits to Measurement (Precision, Accuracy & Tolerance)': [
      'M1 Precision, uncertainty, accuracy, and tolerance limits (±) in trades and manufacturing',
    ],
    'Statistics (Measures of Central Tendency, Percentile Rank & Trimmed Mean)': [
      'S1 Mean, median, mode, weighted mean, trimmed mean, and outliers',
      'S2 Percentile rank and interpreting standardized workplace/test scores',
    ],
    'Probability & Odds': [
      'P1 Experimental vs. theoretical probability, odds, and expected value in everyday risk decisions',
    ],
    'Properties of Geometric Figures & Transformations': [
      'G1 Properties of polygons (triangles, quadrilaterals, regular polygons) in design/carpentry',
      'G3 Translations, reflections, rotations, and dilations on the coordinate plane',
    ],
    'Trigonometry (Sine & Cosine Laws)': [
      'G2 Applying Sine Law and Cosine Law to oblique triangles in surveying and trades',
    ],
    'Owning a Small Business & Vehicle Finance (Buy vs. Lease)': [
      'N1 Vehicle finance: comparing buying new/used, financing, leasing, and operating costs',
      'N2 Small business viability: startup costs, revenue, expenses, break-even point, and profit',
    ],
  },
  ab_math_31: {
    'Pre-Calculus Review & Limits of Functions': [
      'Evaluating limits algebraically (factoring, rationalizing, trig limits) and limits at infinity',
      'One-sided limits, continuity, and slope of a tangent line via first principles (difference quotient)',
    ],
    'Derivatives & Differentiation Rules (Product, Quotient, Chain, Implicit)': [
      'Power rule, constant multiple, sum/difference, product rule, and quotient rule',
      'Chain rule, implicit differentiation, and higher-order derivatives',
    ],
    'Applications of Derivatives: Curve Sketching & Related Rates': [
      'First & second derivative tests: increasing/decreasing intervals, local extrema, concavity, inflection points',
      'Related rates problems (expanding spheres, sliding ladders, conical tanks) and rectilinear motion (v, a)',
    ],
    'Optimization Problems': [
      'Maximizing area/volume/revenue and minimizing cost/distance using closed-interval calculus methods',
    ],
    'Derivatives of Trigonometric, Exponential & Logarithmic Functions': [
      'Differentiating sin, cos, tan, eˣ, aˣ, ln(x), and logₐ(x) combined with chain/product/quotient rules',
    ],
    'Indefinite & Definite Integrals (Area & Volumes of Revolution)': [
      'Antiderivatives, u-substitution, Riemann sums, and the Fundamental Theorem of Calculus',
      'Area between curves and volumes of solids of revolution (disk/washer method)',
    ],
  },

  // ============================================================================
  // HIGH SCHOOL — SCIENCES (Science 10, 14, 20, 24, 30, Bio/Chem/Phys 20 & 30)
  // ============================================================================
  ab_sci_10: {
    'Unit A: Energy and Matter in Chemical Change': [
      'A1 WHMIS 2015, lab safety, classification of matter, and physical vs. chemical changes',
      'A2 Atomic models, periodic table trends, ionic vs. molecular compounds, and IUPAC naming/formulas',
      'A2 Properties of acids, bases, and water (polarity & solubility rules)',
      'A3 Balancing chemical equations, conservation of mass, and 5 reaction types (formation, decomposition, single/double replacement, combustion)',
      'A3 The mole concept (n = m/M) and molar mass calculations',
    ],
    'Unit B: Energy Flow in Technological Systems': [
      'B1 Uniform motion, average speed/velocity, acceleration, and d–t / v–t graph analysis',
      'B2 Force, work (W = Fd), gravitational potential energy (Eₚ = mgh), and kinetic energy (Eₖ = ½mv²)',
      'B3 Laws of thermodynamics, conservation of mechanical energy, and energy efficiency (%)',
    ],
    'Unit C: Cycling of Matter in Living Systems': [
      'C1 Cell theory, microscopy (magnification & field of view), and prokaryotic vs. eukaryotic organelles',
      'C2 Cell membrane structure, passive transport (diffusion, osmosis, tonicity), active transport, and surface-area-to-volume ratio',
      'C3 Plant tissues, gas exchange (stomata/guard cells), xylem/phloem transport, and tropisms (phototropism/gravitropism)',
    ],
    'Unit D: Energy Flow in Global Systems': [
      'D1 Solar radiation, net radiation budget, albedo, angle of incidence, and greenhouse effect',
      'D2 Thermal energy transfer (conduction, convection, radiation), specific heat capacity (Q = mcΔT), and latent heat',
      'D3 Global wind patterns (Coriolis effect), ocean currents, biomes, and climatographs',
      'D4 Climate change evidence, anthropogenic greenhouse gases, and mitigation strategies',
    ],
  },
  ab_sci_14: {
    'Unit A: Investigating Properties of Matter (WHMIS, Mixtures, Acids/Bases)': [
      'WHMIS hazard symbols, household chemical safety, and SDS interpretation',
      'Pure substances vs. mixtures (solutions, suspensions, colloids) and separation techniques',
      'Properties of acids and bases, pH scale, and everyday neutralization reactions',
    ],
    'Unit B: Understanding Energy Transfer Technologies (Heat, Insulation, Simple Machines)': [
      'Conduction, convection, and radiation in home heating, cooling, and insulation (R-value)',
      'Simple machines, mechanical advantage, work, and reducing friction/energy loss',
    ],
    'Unit C: Investigating Matter and Energy in Living Systems (Cells, Digestion, Circulation)': [
      'Basic cell structures, microscope use, and photosynthesis vs. cellular respiration',
      'Digestive system, nutrition labels, and circulatory system transporting nutrients/oxygen',
    ],
    'Unit D: Investigating Matter and Energy in the Environment (Food Chains, Biomes, Conservation)': [
      'Producers, consumers, decomposers, food webs, and energy pyramids',
      'Carbon and water cycles, human impacts on habitats, and waste reduction',
    ],
  },
  ab_sci_20: {
    'Unit A: Chemical Changes (Solutions, Stoichiometry, Organic & Redox)': [
      'A1 Aqueous solutions, molar concentration (C = n/V), dilution, and dissociation',
      'A2 Oxidation-reduction (redox) reactions, metal activity series, and corrosion prevention',
      'A3 Organic hydrocarbons (alkanes, alkenes, alkynes, alcohols, carboxylic acids, esters) & petrochemicals',
    ],
    'Unit B: Changes in Motion (Kinematics, Newton’s Laws, Momentum & Collisions)': [
      'B1 Uniform and accelerated motion equations and graphical kinematics',
      'B2 Newton’s 1st, 2nd (F = ma), and 3rd laws of motion and friction',
      'B3 Momentum (p = mv), impulse (FΔt = Δp), conservation of momentum in collisions, and vehicle safety',
    ],
    'Unit C: The Changing Earth (Plate Tectonics, Rock Cycle, Fossils & Geologic Time)': [
      'C1 Plate tectonics, earthquakes, seismic waves, volcanoes, and mountain building (Rockies)',
      'C2 Rock cycle, strata, relative vs. radiometric dating, and Alberta’s fossil record (Burgess Shale, Drumheller)',
      'C3 Glaciation, ice ages, and long-term Earth climate history',
    ],
    'Unit D: Changes in Living Systems (Ecosystems, Nutrient Cycles & Evolution)': [
      'D1 Biogeochemical cycles (carbon, nitrogen, water) and energy flow in ecosystems',
      'D2 Population dynamics, carrying capacity, ecological succession, and Alberta ecosystems',
      'D3 Mechanisms of evolution: natural selection, variation, speciation, and fossil/DNA evidence',
    ],
  },
  ab_sci_24: {
    'Unit A: Applications of Matter and Chemical Change (Household Chemistry & Corrosion)': [
      'Everyday chemical reactions: cleaning products, baking, combustion, and rust/corrosion',
      'Conservation of mass, word equations, exothermic vs. endothermic reactions, and WHMIS safety',
    ],
    'Unit B: Understanding Common Energy Conversion Systems (Electrical Power & Efficiency)': [
      'Energy transformations in fossil fuel, hydro, wind, solar, and nuclear power plants',
      'Electrical power (P = IV), energy consumption (kWh), EnerGuide labels, and efficiency calculations',
    ],
    'Unit C: Disease Defense and Human Health (Pathogens, Immunity & Genetics)': [
      'Bacteria, viruses, fungi, transmission pathways, and food/water safety',
      'Immune system lines of defense, vaccines, antibiotics, and antibiotic resistance',
      'DNA basics, inherited traits, and lifestyle factors in human health',
    ],
    'Unit D: Motion, Change and Transportation Safety (Speed, Stopping Distance & Seatbelts)': [
      'Speed, reaction distance, braking distance, and total stopping distance under road conditions',
      'Momentum, force of impact, seatbelts, airbags, crumple zones, and helmet safety',
    ],
  },
  ab_sci_30: {
    'Unit A: Living Systems (Circulation, Immunity, Genetics)': [
      'A1 Circulatory system: heart anatomy, blood vessels, blood pressure, cardiovascular health',
      'A2 Immune system: non-specific defenses, B/T cells, antibodies, vaccines, and autoimmune disorders',
      'A3 Mendelian & non-Mendelian genetics, pedigree charts, DNA replication, mutations, and biotechnology',
    ],
    'Unit B: Chemistry and the Environment (Acids/Bases, Organic Compounds, Environmental Monitoring)': [
      'B1 Acid deposition (SOₓ, NOₓ), pH/pOH calculations, titrations, buffers, and liming lakes',
      'B2 Organic compounds (alcohols, carboxylic acids, esters, halogenated hydrocarbons, CFCs, PCBs, pesticides)',
      'B3 Air & water quality monitoring: ground-level ozone, smog, heavy metals, biomagnification, and BOD',
    ],
    'Unit C: Electromagnetic Energy (Fields, Motors/Generators, EMR Spectrum)': [
      'C1 Electric and magnetic fields, gravitational fields, and field-line representations',
      'C2 Electric circuits, Ohm’s law, power, AC/DC, transformers, electric motors, and generators',
      'C3 Electromagnetic spectrum (radio to gamma), wave equation (v = fλ), spectroscopy, and astronomy/Doppler shift',
    ],
    'Unit D: Energy and the Environment (Fossil Fuels, Renewables, Nuclear & Sustainability)': [
      'D1 Global energy demand, fossil fuel combustion (ΔH calculations), refining, and carbon emissions',
      'D2 Nuclear fission vs. fusion, mass-energy equivalence (E = mc²), half-life, and CANDU reactors',
      'D3 Solar, wind, hydroelectric, geothermal, tidal, biomass, and sustainable energy planning',
    ],
  },
  ab_bio_20: {
    'Unit A: Energy and Matter Exchange in the Biosphere': [
      'A1 Solar energy flow, trophic levels, ecological pyramids (numbers, biomass, energy), and 10% rule',
      'A2 Hydrologic cycle, properties of water, and carbon/oxygen cycles',
      'A3 Nitrogen cycle (fixation, nitrification, denitrification) and phosphorus cycle; eutrophication',
    ],
    'Unit B: Ecosystems and Population Change': [
      'B1 Biotic/abiotic factors, niches, terrestrial/aquatic ecosystems, and limiting factors',
      'B2 Taxonomy, binomial nomenclature, dichotomous keys, and cladistics',
      'B3 Mechanisms of evolution: Darwin vs. Lamarck, natural selection, adaptations, speciation, and evidence for evolution',
    ],
    'Unit C: Photosynthesis and Cellular Respiration': [
      'C1 Chloroplast structure, light-dependent reactions (photolysis, ATP/NADPH), and Calvin cycle',
      'C2 Aerobic cellular respiration: glycolysis, Krebs cycle, and electron transport chain (chemiosmosis)',
      'C3 Anaerobic respiration: lactic acid fermentation vs. alcoholic fermentation & ATP yield comparisons',
    ],
    'Unit D: Human Systems (Digestive, Respiratory, Circulatory, Excretory, Muscular)': [
      'D1 Digestive system: macromolecules, enzymes (amylase, pepsin, trypsin, lipase), absorption, and accessory organs',
      'D2 Respiratory system: mechanics of breathing, gas exchange at alveoli, and hemoglobin transport',
      'D3 Circulatory & immune defense: heart pathway, cardiac cycle, blood pressure, ABO/Rh, and blood clotting',
      'D4 Excretory system: nephron filtration, reabsorption, secretion, and ADH/aldosterone water balance',
      'D5 Muscular system: sliding filament model (actin/myosin), ATP/creatine phosphate, and muscle fatigue',
    ],
  },
  ab_bio_30: {
    'Unit A: Nervous and Endocrine Systems': [
      'A1 Neuron anatomy, resting potential, action potential (depolarization/repolarization), and synaptic transmission',
      'A2 Central vs. peripheral nervous systems (brain lobes, reflex arc, sympathetic vs. parasympathetic)',
      'A3 Sensory reception: eye anatomy/photoreceptors and ear anatomy (hearing & equilibrium)',
      'A4 Endocrine system: hypothalamus-pituitary axis, negative feedback loops (thyroid/TSH, insulin/glucagon, stress/cortisol, ADH)',
    ],
    'Unit B: Reproduction and Development': [
      'B1 Male & female reproductive anatomy and hormonal regulation (FSH, LH, testosterone, estrogen, progesterone)',
      'B2 Menstrual cycle phases, fertilization, implantation, and hCG/placental hormones',
      'B3 Embryonic & fetal development (cleavage, gastrulation, germ layers, teratogens), parturition, and lactation',
      'B4 Reproductive technologies (IVF, contraception, ultrasound, amniocentesis) and STI prevention',
    ],
    'Unit C: Cell Division, Genetics and Molecular Biology': [
      'C1 Cell cycle, mitosis, meiosis (crossing over, independent assortment), nondisjunction, and karyotyping',
      'C2 Classical genetics: monohybrid/dihybrid crosses, incomplete/codominance, multiple alleles, sex-linked traits, gene linkage & mapping',
      'C3 Pedigree analysis and probability calculations for autosomal and X-linked inheritance',
      'C4 Molecular genetics: DNA structure/replication, transcription, translation (codon table), point/frameshift mutations, and CRISPR/PCR/gel electrophoresis',
    ],
    'Unit D: Population and Community Dynamics': [
      'D1 Hardy-Weinberg equilibrium (p + q = 1, p² + 2pq + q² = 1) and agents of microevolution (genetic drift, gene flow, selection)',
      'D2 Community interactions: symbiosis (mutualism, commensalism, parasitism), competition, predation, mimicry, and succession',
      'D3 Population growth equations (ΔN, r, dN/dt), exponential (J) vs. logistic (S) curves, carrying capacity, and r/K selection',
    ],
  },
  ab_chem_20: {
    'Unit A: The Diversity of Matter and Chemical Bonding': [
      'A1 Periodic trends, electronegativity, valence electrons, and Lewis dot diagrams',
      'A2 Ionic, covalent (polar/nonpolar), and metallic bonding; VSEPR 3D molecular shapes',
      'A3 Intermolecular forces (London dispersion, dipole-dipole, hydrogen bonding) and boiling-point predictions',
    ],
    'Unit B: Forms of Matter: Gases': [
      'B1 Kinetic Molecular Theory, pressure conversions (kPa, atm, mmHg), and Kelvin scale',
      'B2 Boyle’s, Charles’s, Gay-Lussac’s, and Combined Gas Laws',
      'B3 Avogadro’s law, molar volume at STP/SATP, and Ideal Gas Law (PV = nRT)',
    ],
    'Unit C: Matter as Solutions, Acids and Bases': [
      'C1 Solubility, dissociation/ionization equations, electrolytes, and concentration (mol/L, ppm, % W/V)',
      'C2 Dilution calculations (C₁V₁ = C₂V₂) and preparing standard solutions',
      'C3 Arrhenius vs. modified Arrhenius acids/bases, pH/pOH calculations, indicators, and strong vs. weak acids',
    ],
    'Unit D: Quantitative Relationships in Chemical Changes (Stoichiometry)': [
      'D1 Mole-to-mole, gravimetric (mass), gas, and solution stoichiometry',
      'D2 Limiting and excess reagents, theoretical yield, and percent yield',
      'D3 Acid-base titration analysis and precipitation titration curves',
    ],
  },
  ab_chem_30: {
    'Unit A: Thermochemical Changes': [
      'A1 Endothermic vs. exothermic reactions, enthalpy (ΔH), and potential energy diagrams',
      'A2 Calorimetry (Q = mcΔT, nΔH = mcΔT) and molar enthalpy calculations',
      'A3 Hess’s Law, standard enthalpies of formation (ΔfH°), and activation energy / catalysts',
    ],
    'Unit B: Electrochemical Changes': [
      'B1 Oxidation numbers, half-reactions, and balancing redox equations in acidic solutions',
      'B2 Predicting spontaneity using the Alberta redox table and redox titrations',
      'B3 Voltaic (galvanic) cells: anode/cathode, salt bridge, cell notation, and standard cell potential (E°cell)',
      'B4 Electrolytic cells, electroplating, corrosion prevention, and Faraday’s law (n = It/F)',
    ],
    'Unit C: Chemical Changes of Organic Compounds': [
      'C1 IUPAC naming & structural isomers: alkanes, alkenes, alkynes, cycloalkanes, and aromatics (benzene)',
      'C2 Functional groups & properties: organic halides, alcohols, carboxylic acids, and esters',
      'C3 Organic reactions: combustion, substitution, addition, elimination, esterification, and polymerization',
      'C4 Fractional distillation, catalytic cracking, and Alberta petrochemical industry applications',
    ],
    'Unit D: Chemical Equilibrium Focusing on Acid-Base Systems': [
      'D1 Dynamic equilibrium, Le Châtelier’s Principle (stress shifts), and equilibrium constant Kc / ICE tables',
      'D2 Brønsted-Lowry acid-base theory, conjugate pairs, amphiprotic species, and predicting acid-base reactions',
      'D3 Weak acid/base equilibrium (Ka, Kb, Kw = Ka·Kb), pH/pOH, and percent ionization',
      'D4 Acid-base titration curves (strong/weak, polyprotic), indicators, equivalence points, and buffer systems',
    ],
  },
  ab_phys_20: {
    'Unit A: Kinematics (1D & 2D Vectors, Projectiles)': [
      'A1 Scalar vs. vector quantities, d–t and v–t graphical analysis, and uniform acceleration equations',
      'A2 2D vector addition (components & trig) and relative velocity (riverboat/airplane problems)',
      'A3 Horizontal and angled projectile motion (range, max height, time of flight)',
    ],
    'Unit B: Dynamics (Newton’s Laws, Friction & Inclines)': [
      'B1 Free-body diagrams (FBDs) and Newton’s 1st, 2nd (Fₙₑₜ = ma), and 3rd laws',
      'B2 Static vs. kinetic friction (Ff = μFN), inclined planes, and connected pulley/Atwood systems',
      'B3 Universal Law of Gravitation (Fg = Gm₁m₂/r²) and gravitational field strength (g = Gm/r²)',
    ],
    'Unit C: Circular Motion, Work and Energy': [
      'C1 Uniform circular motion: centripetal acceleration (aᶜ = v²/r), centripetal force, banked curves, and satellite orbits',
      'C2 Work (W = Fd cos θ), power, kinetic energy, gravitational & elastic potential energy',
      'C3 Conservation of mechanical energy and work-energy theorem with non-conservative forces (friction)',
    ],
    'Unit D: Oscillatory Motion and Mechanical Waves': [
      'D1 Simple harmonic motion: Hooke’s law (F = −kx), mass-spring systems, and simple pendulums',
      'D2 Transverse vs. longitudinal waves, universal wave equation (v = fλ), reflection, refraction, diffraction',
      'D3 Interference (superposition), standing waves, open/closed air columns, beats, and Doppler effect',
    ],
  },
  ab_phys_30: {
    'Unit A: Momentum and Impulse': [
      'A1 Linear momentum (p = mv), impulse (FΔt = mΔv), and force-time graph area analysis',
      'A2 Conservation of momentum in 1D elastic, inelastic, and explosion interactions',
      'A3 Conservation of momentum in 2D collisions using x/y vector components',
    ],
    'Unit B: Forces and Fields (Electrostatics & Magnetism)': [
      'B1 Electrostatic charging (friction, conduction, induction) and Coulomb’s Law (Fe = kq₁q₂/r²)',
      'B2 Electric fields (point charges & parallel plates), electric potential difference (V = ΔE/q), and Millikan’s oil drop',
      'B3 Magnetic fields, left/right-hand rules, motor effect (Fm = IlB & qvB), and mass spectrometry / velocity selectors',
      'B4 Electromagnetic induction, Lenz’s Law, Faraday’s Law, and AC/DC generators',
    ],
    'Unit C: Electromagnetic Radiation (Optics & Wave-Particle Duality)': [
      'C1 Nature of EMR, Maxwell’s equations concepts, Michelson’s speed-of-light measurement, and EMR spectrum',
      'C2 Reflection (curved mirrors, 1/f = 1/dₒ + 1/dᵢ) and Refraction (Snell’s law, total internal reflection, thin lenses)',
      'C3 Diffraction gratings, Young’s double-slit interference (λ = xd/nl), and polarization',
      'C4 Photoelectric effect (E = hf, Ek_max = hf − W), Compton scattering, and de Broglie matter waves',
    ],
    'Unit D: Atomic Physics (Quantum Models, Nuclear Decay & Particles)': [
      'D1 Thomson’s e/m ratio, Rutherford’s gold foil experiment, and Bohr atomic model (emission/absorption spectra)',
      'D2 Quantum mechanical model, Heisenberg uncertainty, and energy-level photon transitions',
      'D3 Nuclear physics: mass defect, binding energy (E = mc²), alpha/beta/gamma decay, half-life, fission & fusion',
      'D4 Standard Model of particle physics: quarks, leptons, conservation laws, and bubble-chamber track analysis',
    ],
  },

  // ============================================================================
  // HIGH SCHOOL — ELA (10-1 through 30-2 + K&E)
  // ============================================================================
  ab_ela_10_1: {
    'Short Stories & Literary Elements': [
      'Plot structure, conflict types, point of view, and characterization (direct vs. indirect)',
      'Symbolism, irony (verbal, situational, dramatic), foreshadowing, and theme statements',
    ],
    'Novel Study & Thematic Analysis': [
      'Tracking character development, motif, setting/atmosphere, and socio-historical context',
      'Integrating textual evidence and formulating thesis-driven literary paragraphs',
    ],
    'Shakespearean Drama (e.g., Romeo & Juliet / Macbeth)': [
      'Elizabethan dramatic conventions: soliloquy, aside, iambic pentameter, and dramatic irony',
      'Tragic flaw, character foil, and interpreting figurative language in verse',
    ],
    'Poetry & Poetic Devices': [
      'Imagery, metaphor, simile, personification, allusion, tone, mood, and sound devices',
      'Analyzing poetic structure, shifts (volta), and speaker perspective',
    ],
    'Non-Fiction, Rhetoric & Visual Literacy': [
      'Author’s purpose, tone, audience, bias, and rhetorical appeals (ethos, pathos, logos)',
      'Analyzing visual composition, contrast, symbolism, and juxtaposition in photographs/editorial cartoons',
    ],
    'Critical Essay & Grammar Conventions': [
      'Thesis construction, ICE quotation integration, transitions, and paragraph unity',
      'Sentence variety, comma splices/fragments, active voice, and MLA citation conventions',
    ],
  },
  ab_ela_30_1: {
    'Short Fiction & Literary Craft (Part B Prep)': [
      'Close-reading Part B stems: inferring tone, subtext, irony, and psychological motivation',
      'Evaluating structural choices, unreliable narrators, symbolism, and juxtaposed perspectives',
    ],
    'Shakespearean Drama (e.g., Hamlet / King Lear)': [
      'Analyzing tragic hero arc, dramatic foils, thematic imagery, and soliloquy rhetoric',
      'Connecting Shakespearean texts to Alberta Diploma Critical/Analytical Response (CART) prompts',
    ],
    'Modern Novel / Modern Drama Study': [
      'Complex thematic synthesis, social critique, motif development, and narrative framing',
      'Supporting original literary arguments with nuanced textual references',
    ],
    'Poetry & Complex Figurative Language': [
      'Extended metaphor, paradox, oxymoron, ambiguity, allusion, and shifts in tone/perspective',
      'Comparing paired poems or prose-poem thematic connections (Diploma Part B style)',
    ],
    'Non-Fiction Essays, Rhetoric & Visual Texts': [
      'Rhetorical strategies, satire, understatement, diction, and syntax effects in essays',
      'Interpreting symbolic layers, framing, and implicit arguments in visual texts',
    ],
    'Personal & Critical/Analytical Essay Writing (Part A Prep)': [
      'Personal Response to Texts (PRT): prose form selection, unifying idea, and weaving prompt texts',
      'Critical/Analytical Response to Literary Texts (CART): insightful thesis, blueprint, and literary analysis',
    ],
  },
  ab_ela_30_2: {
    'Short Fiction & Comprehension (Part B Prep)': [
      'Literal and inferential reading comprehension, character motivation, and conflict resolution',
      'Context-clue vocabulary, tone identification, and author’s main purpose',
    ],
    'Modern Drama & Film Study': [
      'Stage directions, dialogue subtext, camera angles, lighting, sound, and theme in film/drama',
    ],
    'Novel Study & Human Experience': [
      'Character choices, turning points, personal connections, and real-world themes',
    ],
    'Poetry & Visual Text Interpretation': [
      'Imagery, mood, speaker attitude, and interpreting visual composition & persuasive visuals',
    ],
    'Persuasive Writing in Context & Literary Exploration (Part A Prep)': [
      'Visual Reflection: crafting a clear thesis and unified response to visual prompts',
      'Literary Exploration: blending studied literature with personal/historical examples',
      'Persuasive Writing in Context: audience-aware tone, role/format (letter/speech), and balanced reasoning',
    ],
  },

  // ============================================================================
  // HIGH SCHOOL — CALM & ABORIGINAL STUDIES
  // ============================================================================
  ab_calm_20: {
    'General Outcome 1: Personal Choices (Wellness, Relationships & Decision Making)': [
      'P1–P4 Dimensions of wellness (physical, emotional, social, spiritual, intellectual) and stress management',
      'P5–P9 Healthy relationships, communication skills, boundaries, consent, and personal safety',
      'P10–P14 Informed decision making regarding mental health, substances, and community support resources',
    ],
    'General Outcome 2: Resource Choices (Budgeting, Credit, Taxes & Independent Living)': [
      'R1–R3 Personal values, financial goal setting, income/pay stubs, and creating a realistic budget',
      'R4–R6 Banking, debit vs. credit cards, credit scores, compound interest, and avoiding debt traps',
      'R7–R9 Independent living: renting/leases, tenant rights in Alberta, insurance, taxes, and consumer fraud protection',
    ],
    'General Outcome 3: Career and Life Choices (Resumes, Interviews & Post-Secondary Pathways)': [
      'C1–C3 Self-assessment of interests, skills, transferable competencies, and Alberta labour market trends',
      'C4–C6 Resumes, cover letters, interview preparation, networking, and workplace rights/OH&S',
      'C7–C9 Post-secondary pathways: apprenticeships/trades, college, university, scholarships, and lifelong learning',
    ],
  },
  ab_aboriginal_10: {
    'Theme I: Origin and Settlement Patterns': [
      'Indigenous creation stories, oral histories, and archaeological perspectives on origins',
      'Traditional territories, linguistic families, and seasonal land-use patterns in Alberta and Canada',
    ],
    'Theme II: Aboriginal Worldviews': [
      'Interconnectedness, reciprocity, stewardship of the land, and Medicine Wheel / holistic teachings',
      'Role of Elders, ceremony, oral tradition, and kinship responsibilities',
    ],
    'Theme III: Political and Economic Organization': [
      'Traditional consensus governance, hereditary/clan structures, and Confederacy models',
      'Traditional trade networks, resource sharing, and economic impacts of the Fur Trade',
    ],
    'Theme IV: Aboriginal Symbolism and Expression': [
      'Visual arts, storytelling, music, dance, beadwork, and contemporary Indigenous artistic revitalization',
    ],
  },
  ab_aboriginal_20: {
    'Theme I: The Métis — Conflict and Cultural Change': [
      'Emergence of the Métis Nation, Red River Settlement, buffalo hunt governance, and Louis Riel',
      'Red River Resistance (1869–70), North-West Resistance (1885), and Métis Scrip & Alberta Métis Settlements',
    ],
    'Theme II: Treaties and Cultural Change': [
      'Royal Proclamation of 1763, Peace & Friendship Treaties, and the spirit and intent of Numbered Treaties (6, 7, 8)',
      'Differing oral vs. written interpretations of treaty promises and ongoing treaty obligations',
    ],
    'Theme III: Legislation, Policies and Cultural Change': [
      'The Indian Act (1876), pass system, enfranchisement, band councils, and Bill C-31',
      'Impacts of federal assimilation policies on First Nations, Métis, and Inuit communities',
    ],
    'Theme IV: Schooling and Cultural Change': [
      'Traditional Indigenous education vs. residential school system and day schools',
      'Truth and Reconciliation Commission (TRC) Calls to Action and Indigenous-led education today',
    ],
  },
  ab_aboriginal_30: {
    'Theme I: Aboriginal Rights and Self-Government': [
      'Section 35 of the Constitution Act (1982), inherent right to self-government, and landmark Supreme Court cases',
      'Models of Indigenous self-governance in Canada (modern treaties, band governance, Nunavut, Métis governance)',
    ],
    'Theme II: Aboriginal Land Claims': [
      'Comprehensive vs. specific land claims, duty to consult, and resource co-management agreements',
      'Case studies: Calder, Delgamuukw, Tsilhqot’in, and Alberta treaty land entitlement settlements',
    ],
    'Theme III: Aboriginal Peoples in Canadian Society': [
      'Demographic trends, urban Indigenous communities, health/justice disparities, and economic entrepreneurship',
      'Reconciliation, media representation, and collaborative partnerships across Canada',
    ],
    'Theme IV: Aboriginal World Issues': [
      'UN Declaration on the Rights of Indigenous Peoples (UNDRIP) and global Indigenous rights movements',
      'Comparing Indigenous experiences in Canada, Australia, New Zealand, Scandinavia (Sámi), and the Americas',
    ],
  },

  // ============================================================================
  // JUNIOR HIGH (Grades 7–9) — Core PAT & Alberta Program of Studies Outcomes
  // ============================================================================
  ab_sci_9: {
    'Unit A: Biological Diversity': [
      'A1 Ecosystem, species, and genetic diversity; niches, symbiosis, and competition',
      'A2 Sexual vs. asexual reproduction, continuous vs. discrete variation, and heritable vs. non-heritable traits',
      'A3 DNA, chromosomes, genes, mitosis vs. meiosis, and dominant/recessive inheritance',
      'A4 Natural vs. artificial selection, biotechnology, extinction risks, and conservation (in-situ/ex-situ)',
    ],
    'Unit B: Matter and Chemical Change': [
      'B1 WHMIS safety, physical vs. chemical properties/changes, and conservation of mass',
      'B2 Atomic models (Dalton to Bohr), periodic table groups/periods, metals/non-metals/metalloids',
      'B3 Ionic vs. molecular compounds: properties, naming, and chemical formulas',
      'B4 Reaction types (combustion, corrosion, cellular respiration), endothermic/exothermic, and reaction rate factors',
    ],
    'Unit C: Environmental Chemistry': [
      'C1 Nutrients (macronutrients/micronutrients), fertilizers, organic vs. inorganic compounds, and uptake',
      'C2 Acids, bases, pH scale, neutralization, acid rain, and LD50 toxicity measurements',
      'C3 Monitoring air & water quality (biological indicators, ppm/ppb, dissolved oxygen, heavy metals)',
      'C4 Transport of pollutants in air/water/soil, dilution, biodegradation, and biomagnification',
    ],
    'Unit D: Electrical Principles and Technologies': [
      'D1 Static electricity, current, voltage, resistance, conductors/insulators, and electrochemical cells',
      'D2 Circuit diagrams, series vs. parallel circuits, and Ohm’s Law (V = IR)',
      'D3 Electrical power (P = IV), energy (E = Pt), EnerGuide ratings, and efficiency (%)',
      'D4 Renewable vs. non-renewable electricity generation, motors, generators, and sustainability',
    ],
    'Unit E: Space Exploration': [
      'E1 Frames of reference, azimuth & altitude, geocentric vs. heliocentric models, and planetary orbits',
      'E2 Telescopes (refracting, reflecting, radio), triangulation/parallax, and spectroscopy/Doppler shift',
      'E3 Rockets, satellites (geosynchronous vs. low-Earth orbit), GPS, and space hazards/life support',
    ],
  },
  ab_soc_9: {
    '9.1 Issues for Canadians: Federal Governance & Political Systems': [
      '9.1.4 Structure of Canada’s federal government: Executive, Legislative (Commons & Senate), and Judicial branches',
      '9.1.4 How a bill becomes law, political parties, riding representation, and parliamentary accountability',
      '9.1.5 Role of media, lobby groups, and citizens in shaping federal government decisions',
    ],
    '9.1 Issues for Canadians: Youth Criminal Justice Act (YCJA)': [
      '9.1.5 Purpose and principles of the YCJA vs. the Criminal Code of Canada',
      '9.1.5 Extrajudicial measures, sentencing factors, youth justice committees, and citizen jury duty',
    ],
    '9.1 Issues for Canadians: Charter of Rights, Collective Rights & Immigration': [
      '9.1.6 Individual rights & freedoms under the Canadian Charter of Rights and Freedoms (fundamental, democratic, mobility, legal, equality)',
      '9.1.7 Collective rights of First Nations (Numbered Treaties, Indian Act), Métis, Inuit, and Official Language Minorities',
      '9.1.8 Canadian immigration policy: Immigration & Refugee Protection Act (IRPA), point system, refugees, and Provincial Nominee Program',
    ],
    '9.2 Economic Systems in Canada & the United States (Market vs. Mixed, Consumerism, Quality of Life)': [
      '9.2.4 Scarcity, supply & demand, competition, and comparing Canada’s mixed economy with the US market economy',
      '9.2.5 Consumerism, marketing, boycott power, and how consumer choices affect quality of life and jobs',
      '9.2.6 Social programs, taxation (GST, income tax), political-economic platforms, and labour unions',
    ],
  },
  ab_math_9: {
    'Rational Numbers & Square Roots': [
      'N3 Comparing, ordering, and operating (+, −, ×, ÷) with positive/negative fractions and decimals',
      'N5–N6 Square roots of perfect square rational numbers and estimating non-perfect square roots',
    ],
    'Powers and Exponent Laws': [
      'N1–N2 Powers with integral bases, order of operations (BEDMAS), and zero exponent',
      'N2 Product, quotient, power-of-a-power, power-of-a-product, and power-of-a-quotient laws',
    ],
    'Polynomials': [
      'PR5–PR6 Identifying degree, terms, coefficients, and adding/subtracting polynomials',
      'PR7 Multiplying and dividing polynomials by monomials (algebraic & algebra tiles)',
    ],
    'Linear Relations, Equations & Inequalities': [
      'PR1–PR2 Linear relations: tables, equations, graphs, interpolation, and extrapolation',
      'PR3 Solving multi-step linear equations with rational coefficients and variables on both sides',
      'PR4 Solving and graphing single-variable linear inequalities (reversing sign when multiplying/dividing by negative)',
    ],
    'Scale Factors, Similarity & Circle Geometry': [
      'SS3–SS4 Scale diagrams, enlargements/reductions, and similar polygons',
      'SS1 Circle geometry properties: tangent-radius, chord bisector, central vs. inscribed angles',
      'SS2 & SS5 Surface area of composite 3D objects and line/rotational symmetry',
    ],
    'Probability & Statistics in Society': [
      'SP1–SP3 Bias, use of language, ethics, population vs. sample, and sampling methods in surveys',
      'SP4 Evaluating probability claims and assumptions in real-world media/society',
    ],
  },
  ab_sci_8: {
    'Unit A: Mix and Flow of Matter': [
      'WHMIS, Particle Model of Matter, pure substances vs. mixtures, and solubility/saturation',
      'Viscosity, density (D = m/V), buoyancy (Archimedes’ principle), and fluid pressure (Pascal’s law)',
    ],
    'Unit B: Cells and Systems': [
      'Characteristics of living things, microscope parts, plant vs. animal cells, and osmosis/diffusion',
      'Organ systems (digestive, respiratory, circulatory, excretory, nervous) and body health',
    ],
    'Unit C: Light and Optical Systems': [
      'Law of reflection, plane/concave/convex mirrors, and ray diagrams',
      'Refraction, convex/concave lenses, human eye vs. camera, and vision correction (myopia/hyperopia)',
    ],
    'Unit D: Mechanical Systems': [
      'Simple machines, mechanical advantage (MA), speed ratio, efficiency, work (W = Fd), and hydraulics/pneumatics',
    ],
    'Unit E: Freshwater and Saltwater Systems': [
      'Water distribution, watersheds, erosion/deposition, ocean currents, tides, and aquatic water quality',
    ],
  },
  ab_sci_7: {
    'Unit A: Interactions and Ecosystems': [
      'Biotic/abiotic needs, adaptations, symbiosis, food webs, energy pyramids, and ecological succession',
      'Human footprint, bioaccumulation, and environmental monitoring',
    ],
    'Unit B: Plants for Food and Fibre': [
      'Plant structures (roots, stems, leaves), photosynthesis/transpiration, pollination, soil health, and selective breeding',
    ],
    'Unit C: Heat and Temperature': [
      'Particle model, thermal expansion/contraction, changes of state, conduction/convection/radiation, and insulation',
    ],
    'Unit D: Structures and Forces': [
      'Frame/shell/solid structures, internal forces (tension, compression, shear, torsion), center of gravity, and margin of safety',
    ],
    'Unit E: Planet Earth': [
      'Minerals/rocks (igneous, sedimentary, metamorphic), weathering/erosion, plate tectonics, earthquakes, fossils, and geologic time',
    ],
  },
};

/**
 * Generates sensible Alberta-aligned sub-outcomes even for units/courses that don't have
 * a bespoke entry above (e.g., Grade 4–6 or K&E variants) so every course offers rich
 * granular outcome selection.
 */
function buildFallbackOutcomesForUnit(unitTitle: string): string[] {
  const clean = unitTitle.trim();
  if (/full course|cumulative|final review|pat practice|diploma prep/i.test(clean)) {
    return [
      'Core vocabulary, definitions & foundational concepts across all units',
      'Data, source, or graph interpretation & applied problem solving',
      'Cross-unit synthesis & exam-style multi-step questions',
    ];
  }

  // Extract parenthetical topic list if present: e.g. "Unit A: ... (WHMIS, Mixtures, Acids/Bases)"
  const parenMatch = clean.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const parts = parenMatch[1]
      .split(/[,;&]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3);
    if (parts.length >= 2) {
      return [
        ...parts.map((p) => `Core concepts & Alberta outcomes: ${p}`),
        `Applied scenarios & synthesis across ${clean.replace(/\s*\([^)]+\)\s*/, '').trim()}`,
      ];
    }
  }

  return [
    `Foundational terminology & core concepts of ${clean}`,
    `Guided application & Alberta real-world examples for ${clean}`,
    `Critical analysis, evaluation & synthesis of ${clean}`,
  ];
}

export function getAlbertaUnitOutcomes(courseId: string, unitTitle: string): string[] {
  const courseMap = ALBERTA_UNIT_OUTCOMES[courseId];
  if (courseMap && courseMap[unitTitle] && courseMap[unitTitle].length > 0) {
    return courseMap[unitTitle];
  }
  return buildFallbackOutcomesForUnit(unitTitle);
}
