import type { AlbertaCourse } from './albertaCoursesHighSchool';

/**
 * Complete Alberta Education Career & Technology Studies (CTS) High School Courses
 * Organized across all 5 official Alberta CTS Clusters:
 *  - BIT: Business, Administration, Finance & Information Technology
 *  - HRH: Health, Recreation & Human Services
 *  - MDC: Media, Design & Communication Arts
 *  - NAT: Natural Resources
 *  - TMT: Trades, Manufacturing & Transportation
 */
export const ALBERTA_CTS_COURSES: AlbertaCourse[] = [
  // ============================================================================
  // CLUSTER 1: BIT — Business, Administration, Finance & Information Technology
  // ============================================================================
  {
    id: 'ab_cts_cse',
    name: 'Computing Science (CTS CSE 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: BIT (Business & IT)',
    examNote:
      'Alberta CTS Computing Science (CSE): emphasize algorithmic problem solving, clean code tracing, debugging, and modular software design.',
    units: [
      {
        title: 'CSE1010: Computer Science 1 (Intro)',
        outcomes: [
          'Hardware, software, binary/hexadecimal representation, and how computers process data',
          'Algorithmic thinking, flowcharts, pseudocode, and ethical/privacy issues in computing',
        ],
      },
      {
        title: 'CSE1110–1120: Structured Programming 1 & 2 (Intro)',
        outcomes: [
          'Variables, data types, input/output, arithmetic & boolean expressions, and systematic debugging',
          'Selection structures (if/elif/else), iteration (for/while loops), and input validation',
        ],
      },
      {
        title: 'CSE1240: Robotics Programming 1 (Intro)',
        outcomes: [
          'Programming autonomous robotic systems using sensors, actuators, and closed-loop feedback',
          'Testing, calibrating, and troubleshooting hardware-software integration in robotics',
        ],
      },
      {
        title: 'CSE2110–2120: Procedural Programming & Data Structures (Intermediate)',
        outcomes: [
          'Designing functions/subprograms with parameters, return values, variable scope, and modular libraries',
          'Working with arrays/lists, 2D arrays, dictionaries, strings, and text/CSV file I/O',
        ],
      },
      {
        title: 'CSE2140: Second Language & Web Client Programming (Intermediate)',
        outcomes: [
          'Translating programming concepts across languages and building interactive HTML/CSS/JavaScript apps',
          'Event-driven programming, DOM manipulation, and client-side state management',
        ],
      },
      {
        title: 'CSE3110–3130: Iterative Algorithms, OOP & Recursion (Advanced)',
        outcomes: [
          'Linear vs. binary search and sorting algorithms (selection, insertion, bubble, merge/quick) with efficiency analysis',
          'Object-oriented programming: classes, objects, encapsulation, inheritance, polymorphism, and UML diagrams',
          'Recursive problem solving, base cases, call stack tracing, and dynamic data structures',
        ],
      },
      {
        title: 'CSE3310–3910: Advanced Computing & Software Projects (Advanced)',
        outcomes: [
          'Software engineering lifecycle: requirements, version control, unit testing, and documentation',
          'Designing and presenting capstone applications, databases, or robotics/AI systems',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_ent',
    name: 'Enterprise & Innovation (CTS ENT 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: BIT (Business & IT)',
    examNote:
      'Alberta CTS Enterprise & Innovation (ENT): focus on Alberta entrepreneurship, venture feasibility, business modeling, and practical decision making.',
    units: [
      {
        title: 'ENT1010: Challenge & Opportunity (Intro)',
        outcomes: [
          'Entrepreneurial traits, creative problem solving, innovation, and identifying unmet market needs',
          'Assessing personal strengths, calculated risk taking, and ethical business opportunities',
        ],
      },
      {
        title: 'ENT1020: Elements of Venture Planning (Intro)',
        outcomes: [
          'Business structures (sole proprietorship, partnership, corporation, cooperative) and Alberta registration basics',
          'Drafting a lean value proposition, target customer profile, and introductory venture plan',
        ],
      },
      {
        title: 'ENT2010–2030: Analyzing Ventures, Market Research & Feasibility (Intermediate)',
        outcomes: [
          'Primary vs. secondary market research, SWOT analysis, competitive landscape, and customer discovery',
          'Testing product/service feasibility, pricing models, break-even analysis, and start-up cost estimates',
        ],
      },
      {
        title: 'ENT2040–2050: Venture Financing & Marketing Launch (Intermediate)',
        outcomes: [
          'Sources of start-up capital (bootstrapping, loans, grants, angel investors) and cash-flow projections',
          'Branding, launch marketing campaigns, sales channels, and pitching a venture to stakeholders',
        ],
      },
      {
        title: 'ENT3010–3020: Managing & Growing the Venture (Advanced)',
        outcomes: [
          'Day-to-day venture operations, supplier management, legal/insurance compliance, and key performance indicators',
          'Scaling strategies, franchising, pivoting, social entrepreneurship, and exit/succession planning',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_fin',
    name: 'Financial Management (CTS FIN 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: BIT (Business & IT)',
    examNote:
      'Alberta CTS Financial Management (FIN): use Canadian/Alberta tax (5% GST), IFRS/ASPE accounting conventions, and accurate numerical balancing.',
    units: [
      {
        title: 'FIN1010: Personal Financial Information (Intro)',
        outcomes: [
          'Personal budgeting, banking products, credit scores, compound interest, and managing consumer debt',
          'Understanding pay stubs, Canadian personal income tax basics, consumer rights, and fraud prevention',
        ],
      },
      {
        title: 'FIN1020–1030: Accounting Prep & Accounting Cycle 1 (Intro)',
        outcomes: [
          'Accounting equation (Assets = Liabilities + Owner’s Equity), GAAP principles, and double-entry debits/credits',
          'Journalizing transactions, posting to general ledger T-accounts, and preparing a trial balance',
        ],
      },
      {
        title: 'FIN2020–2030: Retail Accounting & Financial Statements (Intermediate)',
        outcomes: [
          'Merchandising transactions, cost of goods sold (COGS), perpetual/periodic inventory, and 5% Alberta GST tracking',
          'Adjusting entries, worksheets, multi-step income statements, balance sheets, and closing entries',
        ],
      },
      {
        title: 'FIN2040–2070: Accounting Software, Cash Controls & Payroll (Intermediate)',
        outcomes: [
          'Internal controls, petty cash funds, bank reconciliations, and accounts receivable/payable ledgers',
          'Calculating gross/net payroll, CPP, EI, income tax remittances, and using computerized accounting systems',
        ],
      },
      {
        title: 'FIN3010–3040: Advanced Financial Statements & Ratio Analysis (Advanced)',
        outcomes: [
          'Depreciation/amortization methods, bad debts, partnership/corporate equity, and cash flow statements',
          'Evaluating business health with liquidity, solvency, and profitability financial ratios',
        ],
      },
      {
        title: 'FIN3060–3090: Personal Investing, Taxation & Corporate Finance (Advanced)',
        outcomes: [
          'Risk vs. return, stocks, bonds, ETFs, mutual funds, diversification, and Canadian registered accounts (TFSA, RRSP, FHSA)',
          'Canadian T1 personal tax preparation, capital budgeting, and ethical financial decision making',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_inf',
    name: 'Information Processing (CTS INF 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: BIT (Business & IT)',
    examNote:
      'Alberta CTS Information Processing (INF): emphasize workplace digital fluency, data accuracy, document design, and responsible digital citizenship.',
    units: [
      {
        title: 'INF1030–1050: Word Processing 1 & Database 1 (Intro)',
        outcomes: [
          'Formatting professional business letters, reports, styles, tables, mail merge, and document accessibility',
          'Relational database basics: tables, primary keys, forms, queries, sorting, and structured reports',
        ],
      },
      {
        title: 'INF1060–1070: Spreadsheets 1 & Digital Presentation (Intro)',
        outcomes: [
          'Spreadsheet layout, formulas, relative/absolute cell references, core functions (SUM, AVERAGE, IF), and charts',
          'Designing clear, audience-focused slide presentations with visual hierarchy and multimedia integration',
        ],
      },
      {
        title: 'INF2020–2070: Keyboarding, Desktop Publishing & Spreadsheets 2 (Intermediate)',
        outcomes: [
          'Touch-typing speed and accuracy, proofreading standards, and ergonomic workstation setup',
          'Multi-column desktop publishing layouts (newsletters, brochures) and intermediate spreadsheet lookup/pivot tools',
        ],
      },
      {
        title: 'INF2080–2090: Web Tools, Collaboration & Digital Citizenship (Intermediate)',
        outcomes: [
          'Cloud collaboration workflows, file management, version control, and information literacy/source verification',
          'Cybersecurity hygiene, Canadian privacy principles, copyright/Creative Commons, and digital footprints',
        ],
      },
      {
        title: 'INF3010–3095: Advanced Systems, Automation & Integrated Office Projects (Advanced)',
        outcomes: [
          'Advanced spreadsheet modeling (VLOOKUP/XLOOKUP, PivotTables, conditional formatting, macros, what-if analysis)',
          'Integrating word processing, database, spreadsheet, and web assets for professional workplace deliverables',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_mam',
    name: 'Management & Marketing (CTS MAM 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: BIT (Business & IT)',
    examNote:
      'Alberta CTS Management & Marketing (MAM): ground scenarios in Canadian retail, service, and digital marketing environments.',
    units: [
      {
        title: 'MAM1010: Marketing & Management Foundations (Intro)',
        outcomes: [
          'The 4 Ps of Marketing (Product, Price, Place, Promotion), target markets, and market segmentation',
          'Core management functions (planning, organizing, leading, controlling) in everyday businesses',
        ],
      },
      {
        title: 'MAM1020–1040: Visual Merchandising & Customer Service (Intro)',
        outcomes: [
          'Store layout, planograms, focal displays, colour/lighting psychology, and point-of-purchase design',
          'Customer service excellence, active listening, handling complaints, and building repeat patronage',
        ],
      },
      {
        title: 'MAM2030–2050: Promotion, Advertising & Retail Operations (Intermediate)',
        outcomes: [
          'Promotional mix: digital/social media advertising, public relations, sales promotions, and ethical standards',
          'Retail buying, inventory turnover, markup/markdown pricing, loss prevention, and merchandising metrics',
        ],
      },
      {
        title: 'MAM2060–2090: E-Commerce, Sales & Management Fundamentals (Intermediate)',
        outcomes: [
          'Consultative selling steps, overcoming objections, CRM tools, and omnichannel e-commerce funnels',
          'Supervising teams, delegating tasks, workplace motivation, and operational scheduling',
        ],
      },
      {
        title: 'MAM3010–3040: Strategic Marketing & Human Resources (Advanced)',
        outcomes: [
          'Brand positioning, product lifecycle management, market analytics, and integrated marketing plans',
          'HR cycle: job analysis, recruitment, onboarding, performance appraisals, and Alberta employment standards',
        ],
      },
      {
        title: 'MAM3050–3090: Leadership, Global Business & Business Ethics (Advanced)',
        outcomes: [
          'Leadership styles, organizational culture, change management, and corporate social responsibility',
          'International trade, cultural adaptation in global marketing, tariffs, and Canadian export opportunities',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_net',
    name: 'Networking (CTS NET 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: BIT (Business & IT)',
    examNote:
      'Alberta CTS Networking (NET): align with CompTIA/Cisco-style terminology, OSI/TCP-IP layers, IP addressing, and practical troubleshooting.',
    units: [
      {
        title: 'NET1010–1020: Digital Technology & Workstation Hardware/OS (Intro)',
        outcomes: [
          'PC architecture (CPU, RAM, motherboard, storage, PSU), ESD safety, and hardware assembly/upgrades',
          'Operating system installation, drivers, file systems, BIOS/UEFI, and basic workstation troubleshooting',
        ],
      },
      {
        title: 'NET2020–2040: Network Media, Topologies & Protocols (Intermediate)',
        outcomes: [
          'Twisted-pair (Cat5e/6), coaxial, fibre-optic cabling, TIA/EIA wiring standards, and network topologies',
          'OSI 7-layer model vs. TCP/IP suite, MAC vs. IP addresses, DNS, DHCP, HTTP/HTTPS, and common port numbers',
        ],
      },
      {
        title: 'NET2050–2080: Local Area Networks, Switching & Wireless (Intermediate)',
        outcomes: [
          'Switches, routers, VLAN basics, IPv4 subnetting fundamentals, and SOHO/enterprise LAN design',
          'Wi-Fi standards (802.11), channels, access point placement, and WPA2/WPA3 wireless security',
        ],
      },
      {
        title: 'NET3040–3070: Routing, Network Security & Cybersecurity (Advanced)',
        outcomes: [
          'Static vs. dynamic routing, NAT, firewalls, VPNs, and segmenting networks with DMZs',
          'Common cyber threats (phishing, malware, DDoS, MITM), hardening systems, encryption, and access control',
        ],
      },
      {
        title: 'NET3080–3110: Server Administration, Virtualization & Diagnostics (Advanced)',
        outcomes: [
          'Active Directory/directory services, user permissions, virtualization/cloud infrastructure, and backups',
          'Systematic troubleshooting using ping, traceroute, ipconfig, nslookup, packet analysis, and logs',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_ctr',
    name: 'Career Transitions & Work Experience (CTS CTR 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: BIT (Business & IT)',
    examNote:
      'Alberta CTS Career Transitions (CTR): align with Alberta Employment Standards, OH&S worker rights, RAP/Green Certificate pathways, and practical employability skills.',
    units: [
      {
        title: 'CTR1010: Career Directions (Intro)',
        outcomes: [
          'Self-assessment of skills, interests, values, and exploring Alberta labour market & post-secondary pathways',
          'Setting SMART career goals and researching apprenticeship, college, university, and direct-entry careers',
        ],
      },
      {
        title: 'CTR2010–2210: Job Preparation, Resumes & Interviews (Intermediate)',
        outcomes: [
          'Creating tailored resumes, persuasive cover letters, reference lists, and professional digital portfolios',
          'Job search strategies, networking, STAR-method interview responses, and workplace communication etiquette',
        ],
      },
      {
        title: 'CTR2310–3010: Workplace Readiness, Rights & Transitions (Intermediate / Advanced)',
        outcomes: [
          'Alberta Employment Standards (minimum wage, overtime, breaks, termination) and WCB / OH&S worker rights',
          'Workplace ethics, teamwork, conflict resolution, financial planning for independent living, and lifelong learning',
        ],
      },
      {
        title: 'CTR3110–3310: Work Experience, RAP & Career Capstone (Advanced)',
        outcomes: [
          'Establishing learning plans, employer evaluations, and safety checklists for Work Experience or RAP placements',
          'Reflecting on on-the-job competencies, updating career portfolios, and planning post-graduation transitions',
        ],
      },
    ],
  },

  // ============================================================================
  // CLUSTER 2: HRH — Health, Recreation & Human Services
  // ============================================================================
  {
    id: 'ab_cts_ccs',
    name: 'Community Care Services (CTS CCS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
    examNote:
      'Alberta CTS Community Care Services (CCS): emphasize client dignity, confidentiality, developmental milestones, and Alberta care standards.',
    units: [
      {
        title: 'CCS1010–1040: Child & Family Care Foundations (Intro)',
        outcomes: [
          'Roles and responsibilities of caregivers in early childhood, family, and community support settings',
          'Creating safe, hygienic, inclusive care environments and recognizing child/vulnerable-person safety protocols',
        ],
      },
      {
        title: 'CCS1050–1080: Infant, Toddler & Early Childhood Development (Intro)',
        outcomes: [
          'Physical, cognitive, social, and emotional developmental milestones from infancy through early childhood',
          'Play-based learning, positive guidance strategies, age-appropriate nutrition, and daily care routines',
        ],
      },
      {
        title: 'CCS2010–2050: Supporting Seniors & Continuing Care (Intermediate)',
        outcomes: [
          'Physiological and psychosocial aspects of aging, dementia/Alzheimer’s communication, and person-centred care',
          'Assisting with activities of daily living (ADLs), safe client transfers/body mechanics, and infection control',
        ],
      },
      {
        title: 'CCS2060–2090: Supporting Diverse Abilities & Therapeutic Recreation (Intermediate)',
        outcomes: [
          'Person-first inclusion strategies for individuals with physical, developmental, or sensory disabilities',
          'Planning adapted social, physical, and recreational activities that foster independence and well-being',
        ],
      },
      {
        title: 'CCS3010–3150: Community Health, Care Ethics & Practicum (Advanced)',
        outcomes: [
          'Professional boundaries, confidentiality/FOIP/HIA, mandatory reporting, and interprofessional care teams',
          'Alberta Health Care Aide (HCA) / Early Childhood Educator (ECE) certification pathways and practicum reflection',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_cos',
    name: 'Cosmetology (CTS COS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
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
    subject: 'CTS: HRH (Health & Human Services)',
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
  {
    id: 'ab_cts_foods',
    name: 'Foods & Culinary Arts (CTS FOD 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
    examNote:
      'Alberta CTS Foods (FOD) & Cook Apprenticeship (CKA): use metric/imperial kitchen conversions, Canada’s Food Guide, and Alberta Food Safety standards.',
    units: [
      {
        title: 'FOD1010: Food Basics, Kitchen Safety & Sanitation (Intro)',
        outcomes: [
          'Foodborne illness prevention, cross-contamination, temperature danger zone (4°C–60°C), and safe knife handling',
          'Measuring dry/liquid ingredients accurately, recipe conversions, and proper kitchen equipment operation',
        ],
      },
      {
        title: 'FOD1020–1060: Contemporary Baking, Snacks & Canadian Cuisine (Intro)',
        outcomes: [
          'Quick breads, muffins, cookies, leavening agents, and ingredient functions in introductory baking',
          'Preparing nutritious snacks, appetizers, soups, salads, and exploring regional Canadian food traditions',
        ],
      },
      {
        title: 'FOD1070–2030: Nutrition, Meal Planning & Food Choices (Intro / Intermediate)',
        outcomes: [
          'Canada’s Food Guide, macronutrients/micronutrients, reading nutrition labels, and dietary accommodations/allergens',
          'Budget-conscious meal planning, smart grocery shopping, food waste reduction, and balanced menu design',
        ],
      },
      {
        title: 'FOD2040–2140: Cooking Methods, Meat/Poultry, Pasta & Yeast Baking (Intermediate)',
        outcomes: [
          'Dry-heat vs. moist-heat vs. combination cooking methods, mother sauces, emulsification, and stocks',
          'Safe handling/internal temperatures for meat, poultry, and seafood; yeast dough fermentation and laminated pastry',
        ],
      },
      {
        title: 'FOD3010–3080: Food Science, Global Cuisine & Advanced Baking (Advanced)',
        outcomes: [
          'Culinary chemistry: Maillard reaction, caramelization, gelatinization, gluten development, and food preservation',
          'Global & Indigenous cuisines, advanced pastry/cake decorating, flavour balancing, and plating aesthetics',
        ],
      },
      {
        title: 'FOD3100–3150: Entertaining, Commercial Kitchen & Cook Apprenticeship (CKA)',
        outcomes: [
          'Menu costing, food cost percentage, portion control, mise en place, and quantity food production',
          'Brigade system, commercial sanitation compliance, catering logistics, and Alberta Cook trade pathways',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_hcs',
    name: 'Health Care Services (CTS HCS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
    examNote:
      'Alberta CTS Health Care Services (HCS): align with Alberta OH&S (HCS3000/3010), standard first aid/CPR, and clinical anatomical terminology.',
    units: [
      {
        title: 'HCS1050: Musculoskeletal System (Intro)',
        outcomes: [
          'Anatomical position, planes of motion, directional terms, and joint movement terminology',
          'Identifying major bones, joints, ligaments, tendons, skeletal muscles, and common musculoskeletal injuries',
        ],
      },
      {
        title: 'HCS1080: Cardiovascular System (Intro)',
        outcomes: [
          'Anatomy of the heart, pulmonary vs. systemic circulation, blood vessels, and blood components',
          'Measuring vital signs (pulse, blood pressure), cardiovascular risk factors, and heart-healthy habits',
        ],
      },
      {
        title: 'HCS1100–1110: Infection Control & Medical Terminology (Intro)',
        outcomes: [
          'Chain of infection, standard precautions, hand hygiene, PPE donning/doffing, and bloodborne pathogen safety',
          'Building and decoding medical root words, prefixes, suffixes, and clinical abbreviations',
        ],
      },
      {
        title: 'HCS2020: First Aid & CPR with AED (Intermediate)',
        outcomes: [
          'Scene survey, primary/secondary assessment, emergency action plans (EAP), and calling EMS',
          'Responding to choking, cardiac arrest (CPR/AED), severe bleeding, shock, burns, fractures, and anaphylaxis',
        ],
      },
      {
        title: 'HCS2050–2070: Sports Medicine & Injury Assessment (Intermediate)',
        outcomes: [
          'Acute vs. chronic injuries (sprains, strains, dislocations, fractures, concussions / return-to-play protocols)',
          'On-field injury evaluation, acute care (PEACE & LOVE / RICE), and therapeutic rehabilitation principles',
        ],
      },
      {
        title: 'HCS3000 & HCS3010: Workplace Safety Systems & Practices (Advanced)',
        outcomes: [
          'Alberta OH&S Act/Regulations, worker rights (know, participate, refuse), employer responsibilities, and WCB',
          'Hazard identification & risk control hierarchy, WHMIS 2015 pictograms/SDS, ergonomics, and incident reporting',
        ],
      },
      {
        title: 'HCS3020–3060: First Responder, Health Diagnostics & Clinical Careers (Advanced)',
        outcomes: [
          'Advanced emergency response: spinal motion restriction, triage, airway management, and medical emergencies',
          'Exploring Alberta health professions (nursing, paramedicine, physiotherapy, lab tech) and health ethics/HIA',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_hss',
    name: 'Human & Social Services (CTS HSS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
    examNote:
      'Alberta CTS Human & Social Services (HSS): focus on holistic wellness, mental health literacy, leadership, and community support.',
    units: [
      {
        title: 'HSS1010: Health Services Foundations (Intro)',
        outcomes: [
          'Dimensions of wellness (physical, mental, emotional, social, spiritual) and determinants of health',
          'Navigating the Alberta health care system, preventative health practices, and personal health literacy',
        ],
      },
      {
        title: 'HSS1020: Nutrition & Wellness (Intro)',
        outcomes: [
          'Nutrients, energy balance, hydration, reading food labels, and dietary needs across life stages',
          'Evaluating nutrition myths, disordered eating awareness, and building sustainable healthy eating habits',
        ],
      },
      {
        title: 'HSS1030–1080: Leadership Fundamentals & Community Volunteerism (Intro)',
        outcomes: [
          'Communication, active listening, teamwork, group dynamics, and ethical leadership styles',
          'Planning and reflecting on meaningful school and community volunteer service projects',
        ],
      },
      {
        title: 'HSS2020–2090: Nurturing Children, Relationships & Family Dynamics (Intermediate)',
        outcomes: [
          'Healthy communication, boundaries, conflict resolution, and changing family structures in Canada',
          'Supporting positive child/youth development, resilience, and connecting families to community agencies',
        ],
      },
      {
        title: 'HSS3020–3070: Mental Health, Social Advocacy & Community Leadership (Advanced)',
        outcomes: [
          'Stress management, mental health literacy, stigma reduction, coping strategies, and crisis support resources',
          'Analyzing social issues (housing, food security, equity) and designing ethical community advocacy initiatives',
        ],
      },
    ],
  },
  {
    id: 'ab_law_cts',
    name: 'Legal Studies (CTS LGS 10 / 20 / 30 — High School Law)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
    examNote:
      'Alberta CTS Legal Studies (LGS): ground questions in Canadian Charter jurisprudence, Alberta courts, Criminal Code, and YCJA.',
    units: [
      {
        title: 'LGS1010–1020: Private & Public Law Foundations (Intro)',
        outcomes: [
          'Sources of Canadian law (statute, common law, Constitution), rule of law, and Alberta court hierarchy',
          'Canadian Charter of Rights & Freedoms, Section 1 Oakes Test, and division of federal/provincial powers',
        ],
      },
      {
        title: 'LGS1030–2010: Relationship, Family & Consumer Law (Intro / Intermediate)',
        outcomes: [
          'Family law: marriage, common-law partnerships, separation, divorce, custody (best interests of the child), and mediation',
          'Contract elements, consumer protection legislation, landlord-tenant rights (Alberta RTA), and small claims',
        ],
      },
      {
        title: 'LGS2020–2030: Employment, Tort & Environmental Law (Intermediate)',
        outcomes: [
          'Negligence (duty of care, breach, causation, damages), intentional torts, occupiers’ liability, and remedies',
          'Alberta employment law, human rights in the workplace, and Canadian environmental/regulatory law',
        ],
      },
      {
        title: 'LGS2040–3010: Criminal Law, Trial Procedure & YCJA (Intermediate / Advanced)',
        outcomes: [
          'Actus reus, mens rea, summary vs. indictable offences, arrest/search Charter rights, and legal defences',
          'Youth Criminal Justice Act (YCJA), extrajudicial measures, sentencing principles, and restorative justice',
        ],
      },
      {
        title: 'LGS3020–3080: Dispute Resolution, Aboriginal & International Law (Advanced)',
        outcomes: [
          'Negotiation, mediation, arbitration, and civil vs. criminal burden of proof standards',
          'Section 35 Aboriginal & Treaty rights, UN human rights conventions, international law, and legal careers',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_rec',
    name: 'Recreation Leadership & Sports Performance (CTS REC 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
    examNote:
      'Alberta CTS Recreation Leadership (REC): covers athletic training, injury management/taping, coaching, officiating, and exercise physiology.',
    units: [
      {
        title: 'REC1020–1030: Injury Management 1 & Technical Foundations (Intro)',
        outcomes: [
          'Recognizing common athletic injuries, emergency action plans (EAP), and concussion awareness protocols',
          'Preventative athletic taping & wrapping principles (ankle, wrist, thumb, arch) and skin prep safety',
        ],
      },
      {
        title: 'REC1040–1050: Foundations for Training & Sport Psychology 1 (Intro)',
        outcomes: [
          'FITT principle, overload, progression, specificity, warm-up/cool-down, and safe gym etiquette',
          'Goal setting, motivation, focus, pre-performance routines, and managing competitive anxiety',
        ],
      },
      {
        title: 'REC2010–2040: Sport Nutrition, Injury Management 2 & Officiating (Intermediate)',
        outcomes: [
          'Macronutrient timing, hydration/electrolytes, recovery fueling, and evaluating ergogenic aids/supplements',
          'Rehabilitation phases, intermediate taping/bracing, and rules/positioning/communication in sport officiating',
        ],
      },
      {
        title: 'REC2050–2070: Coaching Foundations & Resistance Training (Intermediate)',
        outcomes: [
          'NCCP coaching principles, ethical leadership, planning safe practices, and long-term athlete development (LTAD)',
          'Biomechanics, proper lifting technique, spotting safety, and designing periodized resistance programs',
        ],
      },
      {
        title: 'REC3010–3060: Human Movement, Exercise Physiology & Advanced Training (Advanced)',
        outcomes: [
          'Energy systems (ATP-PC, anaerobic glycolysis, aerobic), VO₂ max, heart-rate zones, and muscular adaptations',
          'Biomechanical analysis (levers, force, balance, centre of gravity) and advanced conditioning periodization',
        ],
      },
      {
        title: 'REC3070–3140: Recreation Event Management & Leadership (Advanced)',
        outcomes: [
          'Planning tournaments, intramurals, or community recreation events: budgeting, scheduling, risk management, and promotion',
          'Leading diverse groups, inclusive/adapted recreation design, and post-event evaluation',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_tou',
    name: 'Tourism (CTS TOU 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: HRH (Health & Human Services)',
    examNote:
      'Alberta CTS Tourism (TOU): incorporate Alberta/Canadian tourism sectors, hospitality service standards, and sustainable destination planning.',
    units: [
      {
        title: 'TOU1010: The Tourism Sector (Intro)',
        outcomes: [
          'The 5–8 sectors of tourism (accommodation, food & beverage, transportation, attractions, travel services, events)',
          'Economic, cultural, and environmental impacts of tourism in Alberta (Rockies, Badlands, Indigenous & urban tourism)',
        ],
      },
      {
        title: 'TOU1020–1070: Hospitality, Customer Service & Travel Geography (Intro)',
        outcomes: [
          'Hospitality mindset, front-desk/concierge communication, cross-cultural etiquette, and service recovery',
          'Reading maps, time zones, IATA/airport codes, climate regions, and major Canadian & global destinations',
        ],
      },
      {
        title: 'TOU2010–2050: Event Planning, Food & Beverage Service & Eco-Tourism (Intermediate)',
        outcomes: [
          'Coordinating meetings, festivals, and banquets: timelines, venues, catering, staffing, and contingency planning',
          'Dining room service styles, responsible beverage/hospitality practices, and sustainable eco-tourism principles',
        ],
      },
      {
        title: 'TOU2060–2070: Travel Counseling & Tourism Marketing (Intermediate)',
        outcomes: [
          'Building custom itineraries, comparing travel packages/insurance/documentation, and budgeting client trips',
          'Promoting destinations via digital storytelling, target traveller personas, and seasonal marketing campaigns',
        ],
      },
      {
        title: 'TOU3010–3080: Destination Management, Adventure Tourism & Operations (Advanced)',
        outcomes: [
          'Risk management, guiding leadership, and environmental stewardship in outdoor/adventure tourism',
          'Hotel/resort operations, yield management, destination branding, and Alberta tourism career pathways',
        ],
      },
    ],
  },

  // ============================================================================
  // CLUSTER 3: MDC — Media, Design & Communication Arts
  // ============================================================================
  {
    id: 'ab_cts_com',
    name: 'Communication Technology (CTS COM 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: MDC (Media & Design)',
    examNote:
      'Alberta CTS Communication Technology (COM): cover visual composition, photography, audio/video production, graphic design, animation, and web media.',
    units: [
      {
        title: 'COM1005: Visual Composition (Intro)',
        outcomes: [
          'Elements of design (line, shape, colour, texture, value, space) and principles (contrast, balance, unity, emphasis)',
          'Rule of thirds, leading lines, framing, typography basics, and critiquing visual messages effectively',
        ],
      },
      {
        title: 'COM1015–1035: Media, Graphics & Print Tools (Intro)',
        outcomes: [
          'Media literacy, audience analysis, copyright/ethics, and pre-production planning (sketches, storyboards)',
          'Raster vs. vector graphics, resolution (DPI/PPI), colour modes (RGB vs. CMYK), layers, and file formats',
        ],
      },
      {
        title: 'COM1105–1215: Audio, Video & Photography 1 (Intro)',
        outcomes: [
          'Exposure triangle (aperture, shutter speed, ISO), focus, white balance, and natural/studio lighting basics',
          'Shot sizes, camera angles, 180-degree rule, microphone pickup patterns, and introductory nonlinear video editing',
        ],
      },
      {
        title: 'COM2015–2215: Intermediate Graphic Design, Photography & Video (Intermediate)',
        outcomes: [
          'Brand identity, grid layouts, typographic hierarchy, photo retouching, and print-ready prepress workflows',
          'Multi-camera/narrative video production, three-point lighting, audio mixing, B-roll pacing, and colour correction',
        ],
      },
      {
        title: 'COM2235–2275: Animation, Web Design & Broadcast Media (Intermediate)',
        outcomes: [
          '12 principles of animation, keyframing, motion graphics, and responsive web layout/UX fundamentals',
          'Broadcast journalism, scriptwriting, interviewing, live switching, and podcast/radio production',
        ],
      },
      {
        title: 'COM3015–3275: Advanced Media Production, Film & Portfolio (Advanced)',
        outcomes: [
          'Directing short films/documentaries, sound design, compositing/VFX, and advanced studio photography',
          'Managing client briefs, project budgets/deadlines, and curating a professional digital media portfolio',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_des',
    name: 'Design Studies (CTS DES 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: MDC (Media & Design)',
    examNote:
      'Alberta CTS Design Studies (DES): focus on iterative design thinking, orthographic/isometric drafting, 2D/3D CAD, and architectural/industrial modeling.',
    units: [
      {
        title: 'DES1010–1020: Sketch, Draw, Model & The Design Process (Intro)',
        outcomes: [
          'Iterative design thinking cycle: empathize, define, ideate, prototype, test, and refine',
          'Freehand sketching, orthographic multi-view projections, isometric drawing, scale ratios, and basic physical models',
        ],
      },
      {
        title: 'DES1040–1060: 2D & 3D Technical Design / CAD Foundations (Intro)',
        outcomes: [
          '2D CAD drafting conventions: layers, line types, dimensioning standards, tolerances, and title blocks',
          'Introductory 3D parametric solid modeling (extrude, revolve, fillet, constraints) and 3D printing prep',
        ],
      },
      {
        title: 'DES2015–2055: Industrial, Product & Interior Design (Intermediate)',
        outcomes: [
          'Human factors, anthropometrics, ergonomics, material selection, and functional product prototyping',
          'Interior space planning, circulation, floor plans, elevations, lighting, and colour/material finish boards',
        ],
      },
      {
        title: 'DES2065–2075: Architectural & Landscape Design (Intermediate)',
        outcomes: [
          'Residential architectural design: site orientation, floor plans, structural sections, and Alberta Building Code basics',
          'Landscape design principles: grading, native Alberta plantings, hardscaping, and sustainable site planning',
        ],
      },
      {
        title: 'DES3015–3115: Advanced CAD, Engineering, Sustainable Design & Portfolio (Advanced)',
        outcomes: [
          'Complex 3D assemblies, photorealistic rendering, stress/clearance simulation, and CNC/laser/3D fabrication files',
          'Passive solar/net-zero sustainable architecture, universal accessibility design, and professional design portfolios',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_fas',
    name: 'Fashion Studies (CTS FAS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: MDC (Media & Design)',
    examNote:
      'Alberta CTS Fashion Studies (FAS): include sewing/serger safety, fibre & textile science, commercial pattern reading, garment construction, and fashion design.',
    units: [
      {
        title: 'FAS1030–1040: Sewing Fundamentals & Machine Safety (Intro)',
        outcomes: [
          'Safe operation, threading, tension adjustment, and maintenance of sewing machines, sergers, and pressing equipment',
          'Basic seams, seam finishes, darts, hems, pressing techniques, and reading commercial pattern envelopes/symbols',
        ],
      },
      {
        title: 'FAS1050–1060: Textiles, Accessories & Intro Garment Construction (Intro)',
        outcomes: [
          'Natural vs. manufactured fibres, yarn types, woven vs. knit fabric structures, grainline, and care labels',
          'Taking body measurements, fabric layout/cutting, closures (zippers, buttons), and constructing simple garments',
        ],
      },
      {
        title: 'FAS2010–2060: Pattern Alteration, Fit & Fashion Illustration (Intermediate)',
        outcomes: [
          'Evaluating garment fit, diagnosing fitting issues, and making slash-and-spread or seam pattern alterations',
          'Fashion croquis proportions, technical flat sketches, colour palettes, and line/silhouette design principles',
        ],
      },
      {
        title: 'FAS2070–2130: Tailoring, Knitwear & Specialty Fabrics (Intermediate)',
        outcomes: [
          'Handling stretch knits, plaids/napped/sheer fabrics, interfacings, linings, collars, cuffs, and set-in sleeves',
          'Intermediate tailoring techniques, structured pockets, and upcycling/redesigning existing garments sustainably',
        ],
      },
      {
        title: 'FAS3010–3170: Couture, Fashion History, Merchandising & Collection (Advanced)',
        outcomes: [
          'Pattern drafting/draping from slopers, couture hand-finishing, and specialized formal/costume construction',
          'Historical & cultural fashion evolution, ethical/sustainable fashion supply chains, retail merchandising, and collection portfolios',
        ],
      },
    ],
  },

  // ============================================================================
  // CLUSTER 4: NAT — Natural Resources
  // ============================================================================
  {
    id: 'ab_cts_agr',
    name: 'Agriculture (CTS AGR 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: NAT (Natural Resources)',
    examNote:
      'Alberta CTS Agriculture (AGR): contextualize in Alberta crops (canola, wheat, barley, pulses), livestock/equine sectors, soil stewardship, and farm safety.',
    units: [
      {
        title: 'AGR1010–1040: Introduction to Agriculture, Plant & Soil Science (Intro)',
        outcomes: [
          'Alberta’s agricultural regions, food supply chain, farm safety (equipment/chemical/animal), and career pathways',
          'Soil horizons, texture, organic matter, pH, N-P-K nutrients, and plant anatomy/photosynthesis fundamentals',
        ],
      },
      {
        title: 'AGR1050–1090: Animal Basics, Livestock & Companion Care (Intro)',
        outcomes: [
          'Humane animal handling, flight zones, biosecurity, housing, and basic nutrition for Alberta livestock/animals',
          'Identifying major beef, dairy, swine, poultry, sheep, and equine breeds and their agricultural roles',
        ],
      },
      {
        title: 'AGR2010–2050: Crop Production, Horticulture & Greenhouse Systems (Intermediate)',
        outcomes: [
          'Seeding, crop rotation, zero-till conservation, irrigation, integrated pest management (IPM), and grain grading',
          'Greenhouse climate control, propagation, hydroponics/aquaponics, and commercial horticulture practices',
        ],
      },
      {
        title: 'AGR2060–2090: Livestock Management & Equine Studies (Intermediate)',
        outcomes: [
          'Ruminant vs. monogastric digestion, ration balancing, pasture/grazing management, and herd health records',
          'Equine anatomy, conformation, hoof/dental care, tack safety, and stable management practices',
        ],
      },
      {
        title: 'AGR3010–3110: Animal Health, Precision Ag & Agribusiness (Advanced)',
        outcomes: [
          'Preventative veterinary care, vaccination protocols, genetics/EPDs, and reproductive technologies in livestock',
          'GPS/GIS precision farming, drones, commodity marketing, farm budgeting, and sustainable/regenerative agriculture',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_ens',
    name: 'Environmental Stewardship (CTS ENS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: NAT (Natural Resources)',
    examNote:
      'Alberta CTS Environmental Stewardship (ENS): connect to Alberta watersheds, land reclamation, energy transition, and Indigenous stewardship perspectives.',
    units: [
      {
        title: 'ENS1010–1040: Introduction to Stewardship & Natural Resources (Intro)',
        outcomes: [
          'Sustainability principles, ecological footprint, carrying capacity, and balancing resource use with conservation',
          'Alberta’s natural regions, renewable vs. non-renewable resources, and Indigenous land stewardship perspectives',
        ],
      },
      {
        title: 'ENS1050–1115: Water, Air Quality & Waste Management (Intro)',
        outcomes: [
          'Watershed health, water quality testing (pH, dissolved oxygen, turbidity, nitrates), and water conservation',
          'Air quality index, emissions sources, waste hierarchy (reduce/reuse/recycle/compost), and landfill management',
        ],
      },
      {
        title: 'ENS2010–2080: Ecosystem Monitoring & Biodiversity (Intermediate)',
        outcomes: [
          'Field sampling methods (quadrats, transects, bio-indicators), habitat fragmentation, and invasive species control',
          'Wetland functions, riparian buffer zones, soil conservation, and protecting species at risk in Alberta',
        ],
      },
      {
        title: 'ENS2110–2210: Energy Conservation, Renewables & Reclamation (Intermediate)',
        outcomes: [
          'Energy audits, passive efficiency, and comparing solar, wind, hydro, geothermal, and biomass technologies',
          'Disturbed-site reclamation steps: topsoil salvage, contouring, native revegetation, and monitoring',
        ],
      },
      {
        title: 'ENS3010–3130: Environmental Policy, Impact Assessment & Action (Advanced)',
        outcomes: [
          'Alberta & federal environmental legislation, environmental impact assessments (EIAs), and stakeholder consultation',
          'Climate mitigation/adaptation planning, circular economy design, and leading community sustainability projects',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_for',
    name: 'Forestry (CTS FOR 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: NAT (Natural Resources)',
    examNote:
      'Alberta CTS Forestry (FOR): focus on Alberta’s Boreal & Foothills forests, tree biology, silviculture, wildfire science, and sustainable forest management.',
    units: [
      {
        title: 'FOR1010–1030: Forests & Society, Ecology & Tree Identification (Intro)',
        outcomes: [
          'Role of Alberta’s Boreal and Foothills forests in economy, recreation, carbon storage, and Indigenous land use',
          'Identifying native Alberta conifers & deciduous trees (spruce, pine, fir, larch, aspen, birch) and forest layers',
        ],
      },
      {
        title: 'FOR1040–1050: Silviculture, Reforestation & Bush Safety (Intro)',
        outcomes: [
          'Forest regeneration (natural vs. tree planting), seed cones, site preparation, and tending young stands',
          'Outdoor & forestry workplace safety, PPE, navigation (compass/GPS), and low-impact field practices',
        ],
      },
      {
        title: 'FOR2010–2040: Forest Mensuration, Health & Wildfire Management (Intermediate)',
        outcomes: [
          'Measuring tree diameter (DBH), height (clinometer), stand age (increment borer), and estimating timber volume',
          'Forest pests/diseases (mountain pine beetle), fire triangle/behaviour, prescribed burns, and FireSmart principles',
        ],
      },
      {
        title: 'FOR2050–2070: Harvesting Operations & Wood Products (Intermediate)',
        outcomes: [
          'Silvicultural harvesting systems (clearcut with retention, shelterwood, selection) and riparian buffer protection',
          'Primary & value-added wood products (lumber, OSB, pulp/paper, engineered mass timber) and mill utilization',
        ],
      },
      {
        title: 'FOR3010–3090: Sustainable Forest Management & GIS Mapping (Advanced)',
        outcomes: [
          'Annual Allowable Cut (AAC), Forest Management Agreements (FMAs), third-party certification (FSC/SFI), and multi-use planning',
          'Using GIS, aerial imagery, and watershed mapping to plan sustainable forest conservation and restoration',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_prs',
    name: 'Primary Resources (CTS PRS / PAS 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: NAT (Natural Resources)',
    examNote:
      'Alberta CTS Primary Resources (PRS/PAS): align with Alberta energy, mining, geology, workplace safety, and environmental regulation.',
    units: [
      {
        title: 'PAS1010–1030: Alberta Primary Resources & Geology Foundations (Intro)',
        outcomes: [
          'Overview of Alberta’s primary resource sectors: conventional oil & gas, oil sands, coal/minerals, potash, and geothermal',
          'Sedimentary basin geology, rock types, formation of hydrocarbon/mineral deposits, and resource maps',
        ],
      },
      {
        title: 'PAS1040–1050: Field Safety, H₂S Awareness & Industry Standards (Intro)',
        outcomes: [
          'Personal protective equipment (PPE), WHMIS, hazard assessments, H₂S/gas detection awareness, and emergency response',
          'Roles, certifications, and apprenticeship/technical careers across Alberta’s resource industries',
        ],
      },
      {
        title: 'PAS2010–2040: Exploration, Drilling & Extraction Operations (Intermediate)',
        outcomes: [
          'Seismic surveying, geological core sampling, well-pad preparation, and conventional vs. horizontal/SAGD extraction',
          'Surface vs. underground mining methods, heavy equipment systems, and mineral ore separation basics',
        ],
      },
      {
        title: 'PAS2050–2060: Refining, Pipelines & Energy Infrastructure (Intermediate)',
        outcomes: [
          'Fractional distillation, upgrading bitumen, natural gas processing, petrochemicals, and hydrogen production',
          'Pipeline integrity monitoring, compression/pumping stations, transportation logistics, and grid integration',
        ],
      },
      {
        title: 'PAS3010–3070: Regulation, Reclamation & Energy Transition (Advanced)',
        outcomes: [
          'Alberta Energy Regulator (AER) frameworks, royalty systems, Indigenous consultation/partnerships, and landowner rights',
          'Tailings/mine reclamation, carbon capture & storage (CCUS), methane reduction, and diversifying Alberta energy',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_wld',
    name: 'Wildlife (CTS WLD 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: NAT (Natural Resources)',
    examNote:
      'Alberta CTS Wildlife (WLD): anchor in Alberta wildlife species, ecological niches, conservation ethics, fisheries, and sustainable management.',
    units: [
      {
        title: 'WLD1010–1030: Wildlife Ecology & Alberta Species ID (Intro)',
        outcomes: [
          'Habitat essentials (food, water, shelter, space), food webs, predator-prey relationships, and ecological niches',
          'Identifying Alberta mammals, birds, amphibians, reptiles, and fish via field marks, tracks, and habitats',
        ],
      },
      {
        title: 'WLD1050–1090: Outdoor Ethics, Survival & Conservation Safety (Intro)',
        outcomes: [
          'Leave No Trace ethics, outdoor survival priorities, hypothermia prevention, and safe bear/wildlife encounter protocols',
          'Alberta hunting/fishing regulations, ethical harvesting, and conservation funding models (North American Model)',
        ],
      },
      {
        title: 'WLD2010–2040: Wildlife Populations & Field Techniques (Intermediate)',
        outcomes: [
          'Population dynamics: birth/death rates, migration, carrying capacity, limiting factors, and population cycles',
          'Wildlife survey methods: trail cameras, radio/GPS telemetry, banding, mark-recapture, and habitat mapping',
        ],
      },
      {
        title: 'WLD2050–2080: Fisheries, Aquatic Habitats & Wildlife Health (Intermediate)',
        outcomes: [
          'Cold-water vs. warm-water Alberta fisheries, spawning habitats, watershed health, and invasive aquatic species',
          'Wildlife diseases (CWD, whirling disease, avian flu), biosecurity, and minimizing human disturbance',
        ],
      },
      {
        title: 'WLD3010–3080: Wildlife Management, Biodiversity & Coexistence (Advanced)',
        outcomes: [
          'Species-at-risk recovery (woodland caribou, grizzly bear, bull trout), wildlife corridors, and protected areas',
          'Managing human-wildlife conflict (urban & agricultural), Indigenous co-management, and conservation careers',
        ],
      },
    ],
  },

  // ============================================================================
  // CLUSTER 5: TMT — Trades, Manufacturing & Transportation
  // ============================================================================
  {
    id: 'ab_cts_con',
    name: 'Construction (CTS CON 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: TMT (Trades & Transport)',
    examNote:
      'Alberta CTS Construction (CON): emphasize woodshop/jobsite OH&S, metric & imperial measurement, joinery, residential framing, and Alberta Building Code.',
    units: [
      {
        title: 'CON1010: Construction Tools, Materials & Shop Safety (Intro)',
        outcomes: [
          'Shop safety rules, PPE, dust/hearing protection, WHMIS, and safe setup of hand tools & stationary woodworking machines',
          'Reading imperial (1/16") and metric tapes, hardwood vs. softwood lumber defects, engineered sheet goods, and board-foot math',
        ],
      },
      {
        title: 'CON1070–1130: Solid Stock Construction & Basic Joinery (Intro)',
        outcomes: [
          'Squaring stock (jointer, planer, table saw, mitre saw), reading cut lists, and layout accuracy',
          'Executing butt, rabbet, dado, dowel, biscuit, and mitre joints with proper clamping and adhesives',
        ],
      },
      {
        title: 'CON2020–2070: Cabinetmaking, Millwork & Wood Finishing (Intermediate)',
        outcomes: [
          'Casework/cabinet construction: face frames vs. frameless Euro cabinets, drawers, hinges, and hardware installation',
          'Surface preparation, sanding grits, stains, sealers, water-based/oil finishes, and safe spray/ventilation practices',
        ],
      },
      {
        title: 'CON2080–2140: Blueprint Reading & Residential Framing Systems (Intermediate)',
        outcomes: [
          'Interpreting architectural blueprints, elevation/section views, site layout, and square/plumb/level checks',
          'Platform framing fundamentals: floor joists, wall studs/headers/openings, sheathing, and roof rafter/truss geometry',
        ],
      },
      {
        title: 'CON3010–3160: Concrete, Building Envelope, Estimating & Carpentry Prep (Advanced)',
        outcomes: [
          'Formwork, concrete mixing/finishing, stairs/stringer layout, insulation/vapour barriers, and exterior cladding',
          'Material take-offs, project cost estimating, National/Alberta Building Code compliance, and Carpenter apprenticeship prep',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_elt',
    name: 'Electro-Technologies (CTS ELT 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: TMT (Trades & Transport)',
    examNote:
      'Alberta CTS Electro-Technologies (ELT): use clean Unicode units (Ω, μF, V, A, W), Canadian Electrical Code (CEC), and accurate circuit calculations.',
    units: [
      {
        title: 'ELT1010: Electro-Assembly 1 & Electrical Safety (Intro)',
        outcomes: [
          'Electrical shock/arc hazards, lockout/tagout, ESD protection, wire stripping/crimping, and safe soldering technique',
          'Identifying passive & active components (resistors/colour codes, capacitors, diodes, LEDs, switches) and schematic symbols',
        ],
      },
      {
        title: 'ELT1080–1130: DC Circuits, Ohm’s Law & Robotics 1 (Intro)',
        outcomes: [
          'Applying Ohm’s Law (V = IR) and Watt’s Power Law (P = VI) in series, parallel, and combination DC circuits',
          'Measuring voltage, current, and resistance safely with a digital multimeter (DMM); introductory robotics assembly',
        ],
      },
      {
        title: 'ELT2010–2080: Analog Electronics, Digital Logic & Microcontrollers (Intermediate)',
        outcomes: [
          'Transistors (BJT/MOSFET), relays, op-amps, rectification/power supplies, and reading oscilloscope waveforms',
          'Binary logic gates (AND, OR, NOT, NAND, XOR), truth tables, and interfacing sensors/actuators with microcontrollers',
        ],
      },
      {
        title: 'ELT2140–2180: Residential Wiring & Canadian Electrical Code (Intermediate)',
        outcomes: [
          'AC power fundamentals, grounding/bonding, breaker panels, wire gauges (AWG), and CEC safety rules',
          'Wiring single-pole, 3-way/4-way switches, GFCI/AFCI receptacles, and verifying circuit continuity safely',
        ],
      },
      {
        title: 'ELT3010–3160: Motors, Industrial Controls, PLCs & Diagnostics (Advanced)',
        outcomes: [
          'Single-phase/three-phase AC motors, transformers, contactors, ladder logic diagrams, and PLC automation',
          'Systematic fault isolation, PCB design/fabrication, solar/inverter systems, and Electrician trade readiness',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_fab',
    name: 'Fabrication (CTS FAB 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: TMT (Trades & Transport)',
    examNote:
      'Alberta CTS Fabrication (FAB): emphasize welding/metalshop PPE, fume ventilation, CWB/AWS weld symbols, and precision metalworking.',
    units: [
      {
        title: 'FAB1010: Fabrication Tools, Materials & Shop Safety (Intro)',
        outcomes: [
          'Metalshop safety: welding helmets/shade lenses, FR clothing, eye/ear/fume protection, compressed gas cylinder safety',
          'Identifying ferrous vs. non-ferrous metals, sheet metal layout, shears, brakes, grinders, and drill presses',
        ],
      },
      {
        title: 'FAB1040–1050: Oxy-Acetylene Cutting, Welding & Braze Welding (Intro)',
        outcomes: [
          'Safe torch setup, regulator pressures, flashback arrestors, and neutral/carburizing/oxidizing flame adjustment',
          'Performing straight/bevel oxy-fuel cuts, plasma cutting basics, fusion welds, and braze welding on steel',
        ],
      },
      {
        title: 'FAB1100–2040: Shielded Metal Arc Welding (SMAW) & GMAW / MIG (Intro / Intermediate)',
        outcomes: [
          'SMAW electrode classification (E6010, E7018), polarity, amperage, arc length, travel angle, and flat/horizontal beads',
          'GMAW (MIG) wire selection, shielding gas flow, voltage/wire-feed tuning, and diagnosing weld defects (porosity, undercut)',
        ],
      },
      {
        title: 'FAB2050–2150: Sheet Metal, Metallurgy & Machining Basics (Intermediate)',
        outcomes: [
          'Sheet metal pattern development (parallel/radial line), seams, rivets, spot welding, and heat-treating steels',
          'Precision measurement (micrometers, vernier calipers) and introductory lathe, milling machine, or CNC operations',
        ],
      },
      {
        title: 'FAB3010–3160: Out-of-Position Welding, GTAW / TIG & Structural Blueprints (Advanced)',
        outcomes: [
          'Vertical and overhead SMAW/GMAW welds, FCAW, and GTAW (TIG) welding on steel, stainless steel, and aluminum',
          'Reading AWS/CSA welding blueprints & symbols, destructive/visual weld testing, and Welder/Machinist trade prep',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_log',
    name: 'Logistics (CTS LOG 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: TMT (Trades & Transport)',
    examNote:
      'Alberta CTS Logistics (LOG): cover supply chain operations, warehouse safety, inventory management, freight transportation, and distribution.',
    units: [
      {
        title: 'LOG1010: Logistics & Supply Chain Overview (Intro)',
        outcomes: [
          'End-to-end supply chain stages: sourcing, procurement, manufacturing, warehousing, distribution, and reverse logistics',
          'Role of logistics in Alberta’s economy (agriculture, energy, retail, e-commerce) and career pathways',
        ],
      },
      {
        title: 'LOG1020–1050: Warehouse Safety, Materials Handling & Receiving (Intro)',
        outcomes: [
          'Safe lifting ergonomics, palletizing, racking limits, forklift/pallet-jack pedestrian awareness, and TDG/WHMIS basics',
          'Receiving shipments, inspecting packing slips/bills of lading, handling damaged goods, and storage zoning',
        ],
      },
      {
        title: 'LOG2010–2040: Inventory Control, Purchasing & Order Fulfillment (Intermediate)',
        outcomes: [
          'Inventory tracking methods (FIFO, LIFO, ABC analysis, safety stock, reorder points, cycle counting)',
          'Vendor selection, purchase orders, picking/packing accuracy, barcoding/RFID, and warehouse management systems (WMS)',
        ],
      },
      {
        title: 'LOG2050–2080: Transportation Modes, Routing & Dispatch (Intermediate)',
        outcomes: [
          'Comparing trucking, rail, air, marine, pipeline, and intermodal freight by cost, speed, and reliability',
          'Route optimization, load planning, freight weight/volume calculations, and dispatch communication',
        ],
      },
      {
        title: 'LOG3010–3080: Global Supply Chain, Customs & Distribution Strategy (Advanced)',
        outcomes: [
          'Cross-border customs documentation, Incoterms, tariffs, risk mitigation, and supply chain resilience',
          'Lean/just-in-time operations, KPI analytics, sustainable green logistics, and Supply Chain/Parts Technician pathways',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_mec',
    name: 'Mechanics (CTS MEC 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: TMT (Trades & Transport)',
    examNote:
      'Alberta CTS Mechanics (MEC): emphasize automotive shop safety (hoists, jack stands, battery/exhaust hazards), diagnostics, and AIT Automotive Service Technician prep.',
    units: [
      {
        title: 'MEC1010–1020: Modes, Mechanisms & Shop Safety (Intro)',
        outcomes: [
          'Automotive shop OH&S: hydraulic hoist/jack-stand safety, eye/hearing PPE, fire classes, exhaust ventilation, and WHMIS',
          'Hand & pneumatic tools, torque wrenches, fasteners/thread pitch, and simple mechanical drives/gear ratios',
        ],
      },
      {
        title: 'MEC1040–1090: Vehicle Service, Small Engines & Four-Stroke Theory (Intro)',
        outcomes: [
          'Preventative maintenance inspections: engine oil/filters, fluids, belts, hoses, tire wear/rotation, and TPMS',
          'Four-stroke & two-stroke internal combustion cycle (intake, compression, power, exhaust), ignition, and carburetion',
        ],
      },
      {
        title: 'MEC2020–2040: Automotive Electrical, Batteries & Ignition Systems (Intermediate)',
        outcomes: [
          '12V DC automotive circuits, wiring diagrams, multimeter/test-light diagnostics, parasitic draw, and fuses/relays',
          'Lead-acid/AGM battery testing, starting motors, alternators/charging systems, and high-voltage EV/hybrid safety basics',
        ],
      },
      {
        title: 'MEC2060–2090: Brakes, Steering & Suspension Systems (Intermediate)',
        outcomes: [
          'Hydraulic brake principles, disc/drum components, brake bleeding, ABS/traction control, and rotor/pad measurement',
          'MacPherson strut, SLA, shocks, ball joints, tie rods, power steering, and wheel alignment angles (camber, caster, toe)',
        ],
      },
      {
        title: 'MEC3010–3070: Engine Mechanical, Cooling, Fuel Injection & Emissions (Advanced)',
        outcomes: [
          'Engine disassembly/inspection (valvetrain, timing belts/chains, compression/leak-down tests) and cooling systems',
          'Electronic fuel injection (EFI), OBD-II scan tool diagnostics, oxygen/MAF sensors, catalytic converters, and emissions',
        ],
      },
      {
        title: 'MEC3080–3180: Powertrain, Drivetrain & Advanced Diagnostics (Advanced)',
        outcomes: [
          'Clutches, manual & automatic transmissions, torque converters, differentials, CV axles, and 4WD/AWD transfer cases',
          'Systematic symptom-to-root-cause diagnostics, flat-rate estimating, and Automotive / Heavy Duty Technician trade prep',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_aub',
    name: 'Auto Body Services (CTS AUB / MEC Autobody)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: TMT (Trades & Transport)',
    examNote:
      'Alberta CTS Auto Body (AUB / Collision Repair): emphasize respirator/isocyanate safety, metal & plastic repair, refinishing, and collision estimating.',
    units: [
      {
        title: 'Auto Body Safety, WHMIS & Collision Shop Fundamentals (Intro)',
        outcomes: [
          'Isocyanate/paint-booth ventilation safety, supplied-air/organic-vapour respirators, dust extraction, and PPE',
          'Vehicle body construction (unibody vs. body-on-frame), high-strength steels, aluminum panels, and shop tools',
        ],
      },
      {
        title: 'Non-Structural Sheet Metal & Plastic Panel Repair (Intermediate)',
        outcomes: [
          'Hammer-and-dolly metal straightening, stud/dent pulling, body filler mixing/shaping, and block sanding',
          'Identifying automotive thermoplastics vs. thermosets, adhesive bonding, and plastic welding repair methods',
        ],
      },
      {
        title: 'Surface Preparation, Masking & Automotive Refinishing (Intermediate / Advanced)',
        outcomes: [
          'Featheredging, corrosion protection/etch primers, masking techniques, and HVLP spray gun setup/patterns',
          'Basecoat/clearcoat application, colour tinting/blending, curing, and correcting paint defects (runs, orange peel, fisheyes)',
        ],
      },
      {
        title: 'Structural Alignment, Glass & Collision Estimating (Advanced)',
        outcomes: [
          'Damage analysis, frame/unibody measuring systems, panel replacement/MIG brazing, and ADAS sensor recalibration awareness',
          'Stationary glass replacement, writing accurate collision repair estimates, and Auto Body Technician trade pathways',
        ],
      },
    ],
  },
  {
    id: 'ab_cts_avi',
    name: 'Aviation (CTS AVI 10 / 20 / 30)',
    gradeLabel: 'Grades 10–12',
    band: 'high_school',
    subject: 'CTS: TMT (Trades & Transport)',
    examNote:
      'Alberta CTS Aviation (AVI): align with Transport Canada Private Pilot Ground School fundamentals (aerodynamics, meteorology, air law, and navigation).',
    units: [
      {
        title: 'Principles of Flight & Aerodynamics (Intro)',
        outcomes: [
          'Four forces of flight (lift, weight, thrust, drag), Bernoulli’s principle, angle of attack, stalls, and stability',
          'Primary & secondary flight control surfaces (ailerons, elevator, rudder, flaps, trim) and three axes of motion',
        ],
      },
      {
        title: 'Aircraft Structures, Systems & Powerplants (Intro / Intermediate)',
        outcomes: [
          'Airframe construction, landing gear, pitot-static & gyroscopic flight instruments, and electrical/fuel systems',
          'Piston vs. turbine aircraft engines, propeller theory, mixture/carburetor heat, and weight & balance calculations',
        ],
      },
      {
        title: 'Aviation Weather & Meteorology (Intermediate)',
        outcomes: [
          'Atmosphere layers, pressure systems, fronts, cloud types, icing, turbulence, thunderstorms, and wind shear',
          'Decoding Canadian aviation weather reports and forecasts (METAR, TAF, GFA, PIREP) for go/no-go decisions',
        ],
      },
      {
        title: 'Canadian Air Law, Airspace & Radio Communications (Intermediate / Advanced)',
        outcomes: [
          'Transport Canada CARs, airspace classifications (Classes A–G), VFR weather minima, and right-of-way rules',
          'Standard phonetic alphabet, ATC clearances, uncontrolled aerodrome circuit procedures, and emergency frequencies',
        ],
      },
      {
        title: 'Air Navigation, Flight Planning & Human Factors (Advanced)',
        outcomes: [
          'Reading VNC aeronautical charts, magnetic variation/deviation, wind triangles, E6B flight computer, and fuel planning',
          'Pilot decision making (PDM), hypoxia, spatial disorientation, crew resource management, and aviation/AME careers',
        ],
      },
    ],
  },
];
