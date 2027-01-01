'use strict';
const projects = [
  {
    slug: 'tool-wear',
    title: 'Cutting tool wear inspection',
    name: 'Automated Cutting Tool Wear Inspection System',
    summary:
      'I built a three-axis inspection rig that brings a cutting tool under a microscope. A convolutional neural network classifies the wear visible in each image.',
    story: [
      'For my capstone project, I designed the frame and tool holder, then combined 3D-printed parts with an ESP32-controlled stage. The mechanism puts the tool in a repeatable position for imaging.',
      'The goal was to give maintenance teams a way to check wear before a cutting tool fails. I worked on this system from February 2025 to March 2026.',
    ],
    alt: 'The frame and tool holder in my CAD model',
    image: 'assets/projects/tool-wear.jpg',
    tags: ['Machine Learning', 'CNN', '3D Printing', 'ESP32 / CNC Stage'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/Automated_Cutting_Tool_Wear_Inspection_System',
    category: 'Vision & AI',
  },
  {
    slug: 'roboguide',
    title: 'Industrial robotics in RoboGuide',
    name: 'Industrial Robotics Simulation (RoboGuide)',
    summary:
      'I programmed virtual FANUC workcells to pick up parts, stack them on pallets and sort them using a camera.',
    story: [
      'For pick and place, I adjusted the robot’s path and the gripper timing to shorten the cycle. For palletizing, I programmed the order of each move so the robot could build a stack safely.',
      'I also calibrated a virtual camera in iRVision. The robot used the detected part position to guide its next move.',
    ],
    alt: 'A simulated FANUC workcell with a fenced perimeter',
    image: 'assets/projects/fanuc-simulation.jpg',
    tags: ['Fanuc RoboGuide', 'Industrial Robotics', 'iRVision'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Fanuc%20RoboGuide',
    category: 'Simulation',
  },
  {
    slug: 'articulated-arm',
    title: 'A four-axis sorting arm',
    name: '4-DOF Articulated Robot for Object Sorting',
    summary:
      'I built a 3D-printed arm that reads the colour of an object, picks it up and moves it to the matching location.',
    story: [
      'I assembled the four joints and wired the motors and TCS colour sensor to an ESP32. The sensor reading determines which drop-off position the arm should reach.',
      'I wrote the control firmware in C++. It uses inverse kinematics to turn a target position into joint angles for the arm.',
    ],
    alt: 'My blue articulated robot arm on a workbench',
    image: 'assets/projects/articulated-arm.jpg',
    tags: ['ESP32', 'C++ Firmware', 'Color Sensor', '3D Print'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/4-DOF_Articulated_Robot_Development',
    category: 'Hardware',
  },
  {
    slug: 'octopod',
    title: 'An eight-legged walking robot',
    name: '3D-Printed Jansen Autonomous Octopod',
    summary:
      'I used Theo Jansen linkages to turn the rotation of two motors into the coordinated steps of eight 3D-printed legs.',
    story: [
      'Each linkage guides a foot through an elliptical path. During one part of the cycle, the foot pushes against the ground. It then lifts and swings forward for the next step.',
      'I connected the geared DC motors to an Arduino, wired the power system and wrote the firmware to accept movement commands over Bluetooth.',
    ],
    alt: 'The 3D-printed octopod and its linked legs',
    image: 'assets/projects/octopod.jpg',
    tags: ['Arduino', 'Theo Jansen Linkage', 'Bluetooth'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/Octopod',
    category: 'Hardware',
  },
  {
    slug: 'bionic-hand',
    title: 'A voice-controlled bionic hand',
    name: 'Vision & Voice Operated Bionic Hand',
    summary:
      'I built an assistive hand that responds to spoken commands and gestures detected by a camera.',
    story: [
      'The hand uses a 3D-printed structure and servos to move the fingers. I programmed it to perform actions such as gripping, pinching and pointing.',
      'A phone converts speech to text and sends commands to an ESP32. The vision input uses OpenCV to translate a gesture into a movement.',
    ],
    alt: 'The bionic hand responding to a gesture in front of a laptop',
    image: 'assets/projects/bionic-hand.jpg',
    tags: ['Assistive Robotics', 'Voice Control', 'OpenCV'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/Voice_Operated_Bionic_Hand',
    category: 'Vision & AI',
  },
  {
    slug: 'delta-robot',
    title: 'A delta robot for pick and place',
    name: 'Delta Robot for High-Speed Pick & Place',
    summary:
      'I designed a parallel robot for rapid sorting, with three linkages moving a shared end effector.',
    story: [
      'I modelled the mechanism in Fusion 360 and 3D-printed its parts. In this arrangement, the arms work together to position the tool.',
      'I used an ESP32 to coordinate the stepper motors for repeated pick-and-place movements.',
    ],
    alt: 'Assembling the delta robot at a lab bench',
    image: 'assets/projects/delta-robot.jpg',
    tags: ['Parallel Kinematics', 'ESP32', 'CAD Design'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/Delta_Robot',
    category: 'Hardware',
  },
  {
    slug: 'ros2',
    title: 'Turtle control with ROS 2',
    name: 'ROS 2 Fundamentals: Simulated Agent Control',
    summary:
      'I wrote Python and C++ nodes to move a simulated turtle and used the ROS 2 command line to trace how messages travel between nodes.',
    story: [
      'I set up a ROS 2 workspace and connected velocity publishers and subscribers in turtlesim. Changing linear and angular velocity let me study the paths the turtle drew.',
      'I used services and parameters to adjust the simulation, then inspected the running nodes and topics with the ROS 2 command line.',
    ],
    alt: 'A circular trajectory in turtlesim alongside my code',
    image: 'assets/projects/ros2-turtlesim.jpg',
    tags: ['ROS 2', 'C++ / Python', 'TurtleSim'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/ROS',
    category: 'Simulation',
  },
  {
    slug: 'gps-tracker',
    title: 'A portable GPS tracker for women’s safety',
    name: 'Real-Time Location Tracker for Women Safety',
    summary:
      'I built a pocket-sized tracker that sends GPS readings to a web page for live location monitoring.',
    story: [
      'A NEO-6M receiver supplies the coordinates. The NodeMCU handles communication with the web application and uses low-power sleep cycles between updates.',
      'I designed the enclosure in Fusion 360 and 3D-printed a compact case to protect the electronics.',
    ],
    alt: 'The open blue tracker enclosure showing the electronics',
    image: 'assets/projects/gps-tracker.jpg',
    tags: ['IoT Telemetry', 'GPS NEO-6M', 'Fusion 360'],
    repo: 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/Tracking_System_Using_IOT',
    category: 'Hardware',
  },
];

const galleryBackup = [
  {
    name: '20241017_124811.jpg',
    category: 'photo',
  },
  {
    name: '20241023_084610.jpg',
    category: 'photo',
  },
  {
    name: '20241209_140454.jpg',
    category: 'photo',
  },
  {
    name: '20250329_160159.jpg',
    category: 'photo',
  },
  {
    name: '20250409_174046.jpg',
    category: 'photo',
  },
  {
    name: '20250428_200307.jpg',
    category: 'photo',
  },
  {
    name: '20250709_222022.gif',
    category: 'photo',
  },
  {
    name: '20250710_101351.mp4',
    category: 'photo',
  },
  {
    name: '20250710_101739.mp4',
    category: 'photo',
  },
  {
    name: '20250925_153322.jpg',
    category: 'photo',
  },
  {
    name: '20251001_153036.jpg',
    category: 'photo',
  },
  {
    name: '20251001_153254.jpg',
    category: 'photo',
  },
  {
    name: '20251001_153910.jpg',
    category: 'photo',
  },
  {
    name: '285A7399.JPG',
    category: 'photo',
  },
  {
    name: 'BLOOD_DONATION.jpg',
    category: 'certificate',
  },
  {
    name: 'CERTIFICATIONS_OF_PATICIPATE-page-1.jpg',
    category: 'certificate',
  },
  {
    name: 'CERTIFICATIONS_OF_PATICIPATE-page-2.jpg',
    category: 'certificate',
  },
  {
    name: 'CERTIFICATIONS_OF_PATICIPATE-page-3.jpg',
    category: 'certificate',
  },
  {
    name: 'CERTIFICATIONS_OF_PATICIPATE-page-4.jpg',
    category: 'certificate',
  },
  {
    name: 'CERTIFICATIONS_OF_PATICIPATE-page-5.jpg',
    category: 'certificate',
  },
  {
    name: 'CERTIFICATIONS_OF_PATICIPATE-page-6.jpg',
    category: 'certificate',
  },
  {
    name: 'CERTIFICATIONS_OF_PATICIPATE-page-7.jpg',
    category: 'certificate',
  },
  {
    name: 'chate.jpg',
    category: 'certificate',
  },
  {
    name: 'DIPEX.jpg',
    category: 'certificate',
  },
  {
    name: 'GREEN_SRUSHTI-page-1.jpg',
    category: 'certificate',
  },
  {
    name: 'GREEN_SRUSHTI-page-2.jpg',
    category: 'certificate',
  },
  {
    name: 'IMG-20240412-WA0007.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20240905-WA0007.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20240905-WA0011.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20240911-WA0006.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20240920-WA0011.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20240925-WA0029.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250328-WA0024.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250409-WA0028.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250409-WA0037.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250409-WA0039.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250814-WA0014.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250904-WA0034.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250904-WA0037.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250904-WA0042.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20250925-WA0005.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20251014-WA0006.jpg',
    category: 'photo',
  },
  {
    name: 'IMG-20260414-WA0002.jpg',
    category: 'photo',
  },
  {
    name: 'IMG_1272.jpg',
    category: 'photo',
  },
  {
    name: 'IMG_20260513_114937.jpg',
    category: 'photo',
  },
  {
    name: 'IMG_20260513_161232.jpg',
    category: 'photo',
  },
  {
    name: 'IMG_2268.JPG',
    category: 'photo',
  },
  {
    name: 'IMPETUS 2K23.jpg',
    category: 'certificate',
  },
  {
    name: 'IMPETUS 2K24.jpg',
    category: 'certificate',
  },
  {
    name: 'INNOVATION 2K25.jpg',
    category: 'certificate',
  },
  {
    name: 'PLACE_MASTER.jpg',
    category: 'certificate',
  },
  {
    name: 'Pragati Automation.jpg',
    category: 'photo',
  },
  {
    name: 'Pudhari.jpg',
    category: 'certificate',
  },
  {
    name: 'Sanskrit_2017.jpg',
    category: 'certificate',
  },
  {
    name: 'Sanskrit_2018.jpg',
    category: 'certificate',
  },
  {
    name: 'Sound Casting (2).jpg',
    category: 'photo',
  },
  {
    name: 'VN20250413_200518.mp4',
    category: 'photo',
  },
  {
    name: 'VOLKSFEST .jpg',
    category: 'certificate',
  },
  {
    name: 'WhatsApp Video 2026-08-28 at 20.33.09.mp4',
    category: 'photo',
  },
];

const jobs = [
  {
    file: 'girnar.txt',
    title: 'Robotics Engineer',
    company: 'Girnar Precision Technologies Limited',
    location: 'Belagavi, India',
    dates: '1 July 2026 – Present',
    tasks: [
      'I work on electromechanical positioning systems, from selecting hardware and designing subsystems to assembling prototypes.',
      'I develop and test motor controls for precision positioning in azimuth and elevation.',
      'I run hardware-in-the-loop tests, validate the assembled system and document the results.',
    ],
  },
  {
    file: 'arapl.txt',
    title: 'Process Engineering Intern',
    company: 'Affordable Robotics and Automation Ltd. (ARAPL)',
    location: 'Pune, India',
    dates: '1 January – 27 June 2026',
    tasks: [
      'I developed and tested welding simulations for Mahindra & Mahindra and Lear Corporation projects.',
      'I programmed FANUC, Panasonic and Delta robots, checked reach and collisions, and adjusted paths to reduce cycle time.',
      'When I traced downtime and weaker welds to weld spatter, I added automatic torch-cleaning cycles to the simulation schedule.',
      'I used Siemens Tecnomatix Process Simulate, CATIA, SolidWorks and AutoCAD to plan cells and processes.',
    ],
  },
];
const education = [
  [
    'B.Tech in Automation & Robotics Engineering',
    'Sharad Institute of Technology College of Engineering, Yadrav. Graduated 2 July 2026.',
    '2022 – 2026 · CGPA 8.16/10',
  ],
  [
    'Higher Secondary Certificate',
    'Shraddha Institute of Career Development, Ichalkaranji. Mathematics 100/100, Chemistry 97/100, Physics 86/100.',
    '2021 – 2022 · 84.17%',
  ],
  [
    'Secondary School Certificate',
    'M. G. Shaha Vidya Mandir & Jr. College, Bahubali.',
    '2019 – 2020 · 88.00%',
  ],
];
const skills = [
  [
    'Robot simulation',
    'FANUC RoboGuide and iRVision, Mitsubishi RT ToolBox, Siemens Tecnomatix Process Simulate, ROS 2 and turtlesim',
  ],
  [
    'CAD and prototyping',
    'Autodesk Fusion 360, SolidWorks, CATIA, AutoCAD, PTC Creo, EPLAN Pro V8 and 3D printing',
  ],
  [
    'Embedded systems and PLCs',
    'ESP32, ESP8266, Arduino, Atmel, Raspberry Pi, Delta PLC, CODESYS and SCADA',
  ],
  ['Programming and tools', 'C, C++, Python, Java, OpenCV, Linux, Git, GitHub and VS Code'],
];
const awards = [
  [
    'Project Competition',
    'Impetus 2025 · National engineering project showcase',
    'First place',
    ['award-impetus2025'],
  ],
  [
    'Fusion Master',
    'Impetus 2025 · National 3D CAD modelling competition',
    'Runner-up',
    ['award-fusion2025'],
  ],
  [
    'E-CAD Mania',
    'Innovation 2025 · National electrical CAD competition',
    'First place',
    ['award-ecad2025'],
  ],
  [
    'Deutsch Presentation',
    'VolksFest 2025 · German Club technical presentation',
    'Winner',
    ['award-deutsch2025'],
  ],
  ['Robo Soccer', 'Impetus 2023 · National robotics competition', 'Runner-up', ['award-robosoccer']],
  [
    'Robo Sumo',
    'National competition for autonomous and remote-controlled combat robots',
    'Second runner-up',
    null,
    ['View robot', 'https://github.com/Shreyas1305/Portfolio/tree/main/Projects/Sumo_Bot'],
  ],
];
const courses = [
  ['Industry 4.0 and Industrial IoT', 'NPTEL', ['cert-industry4']],
  ['CAD for Mechanical Design', 'Autodesk · Associate exam preparation'],
  ['Fusion 360 and SolidWorks', 'SourceCAD', ['cert-sourcecad']],
  ['Siemens Tecnomatix Plant Simulation', 'Grapix Technologies · August 2025'],
  [
    'EPLAN Professional V8 and PLC SCADA',
    'Electrical schematics and industrial control',
    ['cert-eplan', 'cert-plc-scada'],
  ],
  ['Soft Skills and Professional Development', 'NPTEL', ['cert-softskills']],
  ['Machine Learning', 'Value-added training programme', ['cert-machine-learning']],
  ['Python Programming and Basic Arduino', 'Hands-on training programme', ['cert-python-arduino']],
].map(([title, description, files]) => [title, description, '', files]);
const socials = [
  ['GitHub', 'https://github.com/Shreyas1305'],
  ['LinkedIn', 'https://www.linkedin.com/in/shreyaspatil13/'],
  ['Pinterest', 'https://in.pinterest.com/shreyas_le/'],
];
const email = 'pshreyas016@gmail.com';

const germanProjects = [
  [
    'Werkzeugverschleiß erkennen',
    'Automatische Prüfung von Schneidwerkzeugen',
    'Eine mehrachsige Vorrichtung positioniert Schneidwerkzeuge unter einem Mikroskop. Ein neuronales Netz bestimmt den Verschleiß anhand der Bilder.',
    'Für meine Abschlussarbeit konstruierte ich den Rahmen und die Werkzeugaufnahme. Ein ESP32 steuert den dreiachsigen Tisch und bringt das Werkzeug für jede Aufnahme in dieselbe Position.',
    'Ziel war es, Verschleiß vor einem Werkzeugausfall zu erkennen. Ich arbeitete von Februar 2025 bis März 2026 an dem System.',
  ],
  [
    'Industrieroboter in RoboGuide',
    'Simulation von FANUC-Roboterzellen',
    'Ich programmierte virtuelle FANUC-Zellen für die Teilehandhabung, Palettierung und kameragestützte Sortierung.',
    'Um die Taktzeit zu verkürzen, stimmte ich Bahn und Greiferbewegungen aufeinander ab. Beim Palettieren legte ich eine sichere Reihenfolge für den Stapelaufbau fest.',
    'In iRVision kalibrierte ich eine virtuelle Kamera. Der Roboter passte seine Bewegungen an die erkannte Position des Teils an.',
  ],
  [
    'Vierachsiger Sortierroboter',
    'Roboterarm mit vier Freiheitsgraden',
    'Mein selbst gebauter Roboterarm erkennt die Farbe eines Objekts und legt es am passenden Ort ab.',
    'Ich montierte die vier Gelenke und verband die Motoren und den TCS-Farbsensor mit einem ESP32. Die Farbe bestimmt die Ablageposition.',
    'Die C++-Firmware berechnet mit inverser Kinematik die Gelenkwinkel für die gewünschte Position.',
  ],
  [
    'Ein achtbeiniger Laufroboter',
    'Oktopode aus dem 3D-Drucker',
    'Zwei Motoren treiben acht Beine an. Jansen-Mechanismen wandeln die Drehung in koordinierte Schritte um.',
    'Jeder Fuß beschreibt eine elliptische Bahn. Er stößt sich vom Boden ab, hebt sich und schwingt zum nächsten Schritt nach vorn.',
    'Ich verband die Getriebemotoren mit einem Arduino und programmierte die Steuerung über Bluetooth.',
  ],
  [
    'Eine sprachgesteuerte Hand',
    'Bionische Hand mit Sprach- und Gestensteuerung',
    'Die bionische Hand reagiert auf Sprachbefehle und Gesten, die eine Kamera erfasst.',
    'Servomotoren bewegen die 3D-gedruckten Finger. Ich programmierte Bewegungen wie Greifen, Zeigen und den Pinzettengriff.',
    'Ein Smartphone wandelt Sprache in Text um und sendet Befehle an einen ESP32. OpenCV erkennt die Handgesten.',
  ],
  [
    'Deltaroboter für Pick-and-Place',
    'Deltaroboter für schnelle Sortieraufgaben',
    'Ich konstruierte einen Parallelroboter, bei dem drei Arme gemeinsam den Endeffektor positionieren.',
    'Ich modellierte die Mechanik in Fusion 360 und druckte die Teile im 3D-Drucker. Die drei Arme arbeiten zusammen, um das Werkzeug zu positionieren.',
    'Ein ESP32 synchronisiert die Schrittmotoren bei wiederholten Greif- und Ablagebewegungen.',
  ],
  [
    'Bewegungssteuerung mit ROS 2',
    'ROS 2 und turtlesim',
    'Mit Python und C++ steuerte ich eine simulierte Schildkröte und verfolgte die Nachrichten zwischen den Knoten.',
    'Ich richtete einen ROS-2-Arbeitsbereich ein und verband Publisher und Subscriber. Die lineare und die Winkelgeschwindigkeit bestimmen die zurückgelegte Bahn.',
    'Mit Diensten und Parametern passte ich die Simulation an und prüfte Knoten und Topics auf der Kommandozeile.',
  ],
  [
    'Tragbarer GPS-Tracker',
    'GPS-Tracker für die Sicherheit von Frauen',
    'Ich entwickelte einen tragbaren GPS-Tracker, der Standortdaten in Echtzeit an eine Webseite überträgt.',
    'Ein NEO-6M liefert die Koordinaten. Der NodeMCU überträgt die Daten und spart zwischen den Übertragungen im Ruhemodus Strom.',
    'In Fusion 360 konstruierte ich ein kompaktes Gehäuse und fertigte es im 3D-Druck an.',
  ],
];
const germanJobs = [
  [
    'Robotikingenieur',
    '1. Juli 2026 – heute',
    'Ich entwickle elektromechanische Positioniersysteme, wähle Bauteile aus und baue Prototypen.',
    'Ich entwickle und teste Motorsteuerungen für präzise Bewegungen in Azimut und Elevation.',
    'Ich führe Hardware-in-the-Loop-Tests durch, prüfe die montierten Systeme und dokumentiere die Ergebnisse.',
  ],
  [
    'Praktikant in der Prozessplanung',
    '1. Januar – 27. Juni 2026',
    'Ich erstellte und testete Schweißsimulationen für Projekte von Mahindra & Mahindra und Lear Corporation.',
    'Ich programmierte Roboter von FANUC, Panasonic und Delta, prüfte Reichweite und Kollisionen und optimierte die Bahnen für kürzere Taktzeiten.',
    'Schweißspritzer verursachten Ausfallzeiten und schwächere Nähte. Daraufhin plante ich in der Simulation automatische Reinigungszyklen für den Brenner ein.',
    'Ich plante Prozesse und Roboterzellen mit Siemens Tecnomatix Process Simulate, CATIA, SolidWorks und AutoCAD.',
  ],
];
const germanAwards = [
  'Impetus 2025 · Nationaler Wettbewerb für Ingenieurprojekte',
  'Impetus 2025 · Nationaler Wettbewerb für 3D-Konstruktion',
  'Innovation 2025 · Nationaler Wettbewerb für Elektro-CAD',
  'VolksFest 2025 · Fachvortrag im Deutschklub',
  'Impetus 2023 · Nationaler Robotikwettbewerb',
  'Nationaler Wettbewerb für autonome und ferngesteuerte Kampfroboter',
];
const germanCourses = [
  'NPTEL',
  'Autodesk · Vorbereitung auf die Associate-Prüfung',
  'SourceCAD',
  'Grapix Technologies · August 2025',
  'Schaltpläne und industrielle Steuerung',
  'NPTEL',
  'Zusatzqualifikation',
  'Praxiskurs',
];
