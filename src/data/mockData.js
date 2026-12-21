// Complete Mock Database for CricPulse

export const players = [
  {
    id: "virat-kohli",
    name: "Virat Kohli",
    country: "India",
    role: "Batsman",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm medium",
    birthPlace: "Delhi, India",
    avatarColor: "from-orange-500 to-emerald-600",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 113, runs: 8848, avg: 49.15, sr: 55.56, hs: "254*", centuries: 29, fifties: 30, wickets: 0, economy: 2.8 },
      ODI: { matches: 292, runs: 13848, avg: 58.67, sr: 93.58, hs: "183", centuries: 50, fifties: 72, wickets: 4, economy: 5.62 },
      T20: { matches: 125, runs: 4188, avg: 48.69, sr: 137.04, hs: "122*", centuries: 1, fifties: 37, wickets: 4, economy: 8.05 }
    },
    careerTimeline: [
      { year: "2008", event: "U-19 World Cup Victory", description: "Captained India U-19 to World Cup victory in Malaysia, earning international recognition." },
      { year: "2011", event: "World Cup Champion", description: "Scored a crucial 35 in the World Cup Final, winning the tournament alongside Sachin Tendulkar." },
      { year: "2014", event: "Test Captaincy", description: "Took over India's Test captaincy in Australia, ushering in a dominant era for Indian fast bowling." },
      { year: "2018", event: "ICC Player of the Year", description: "Swept all major ICC Awards, including cricketer of the year and test/odi player of the year." },
      { year: "2023", event: "50th ODI Century", description: "Broke Sachin Tendulkar's legendary record of 49 ODI centuries during the ICC World Cup semi-final." }
    ],
    performanceData: [
      { format: "Test", average: 49.15, strikeRate: 55.56, centuries: 29 },
      { format: "ODI", average: 58.67, strikeRate: 93.58, centuries: 50 },
      { format: "T20", average: 48.69, strikeRate: 137.04, centuries: 1 }
    ],
    recentScores: [
      { match: "vs Australia", runs: 76, balls: 82, wickets: 0 },
      { match: "vs England", runs: 101, balls: 115, wickets: 0 },
      { match: "vs Pakistan", runs: 82, balls: 53, wickets: 0 },
      { match: "vs South Africa", runs: 45, balls: 32, wickets: 0 },
      { match: "vs New Zealand", runs: 117, balls: 113, wickets: 0 }
    ]
  },
  {
    id: "jasprit-bumrah",
    name: "Jasprit Bumrah",
    country: "India",
    role: "Bowler",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm fast",
    birthPlace: "Ahmedabad, India",
    avatarColor: "from-blue-600 to-indigo-800",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 36, runs: 275, avg: 7.23, sr: 18.5, hs: "34*", centuries: 0, fifties: 0, wickets: 159, economy: 2.74 },
      ODI: { matches: 89, runs: 96, avg: 6.4, sr: 12.3, hs: "14", centuries: 0, fifties: 0, wickets: 149, economy: 4.59 },
      T20: { matches: 70, runs: 28, avg: 3.5, sr: 9.8, hs: "16*", centuries: 0, fifties: 0, wickets: 89, economy: 6.27 }
    },
    careerTimeline: [
      { year: "2013", event: "IPL Debut", description: "Spotted by Mumbai Indians scout, taking 3 wickets on debut against RCB." },
      { year: "2016", event: "International Debut", description: "Debuted for India in Australia, quickly labeled as the find of the series." },
      { year: "2018", event: "Test Hat-trick", description: "Claimed a historic Test hat-trick against West Indies in Jamaica." },
      { year: "2022", event: "Test Captaincy Debut", description: "Captained the Indian Test team in Edgbaston against England." },
      { year: "2024", event: "T20 WC MVP", description: "Named Player of the Tournament in T20 World Cup with an economy of 4.17." }
    ],
    performanceData: [
      { format: "Test", wickets: 159, economy: 2.74, average: 20.68 },
      { format: "ODI", wickets: 149, economy: 4.59, average: 23.55 },
      { format: "T20", wickets: 89, economy: 6.27, average: 18.25 }
    ],
    recentScores: [
      { match: "vs Australia", runs: 4, balls: 8, wickets: 4, runsConceded: 31 },
      { match: "vs England", runs: 10, balls: 14, wickets: 2, runsConceded: 42 },
      { match: "vs Pakistan", runs: 0, balls: 1, wickets: 3, runsConceded: 14 },
      { match: "vs South Africa", runs: 2, balls: 3, wickets: 1, runsConceded: 20 },
      { match: "vs New Zealand", runs: 1, balls: 2, wickets: 2, runsConceded: 35 }
    ]
  },
  {
    id: "steve-smith",
    name: "Steve Smith",
    country: "Australia",
    role: "Batsman",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm leg spin",
    birthPlace: "Sydney, Australia",
    avatarColor: "from-yellow-400 to-green-600",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 109, runs: 9685, avg: 56.97, sr: 53.8, hs: "239", centuries: 32, fifties: 41, wickets: 19, economy: 3.12 },
      ODI: { matches: 155, runs: 5416, avg: 43.67, sr: 87.23, hs: "164", centuries: 12, fifties: 33, wickets: 28, economy: 5.4 },
      T20: { matches: 65, runs: 1094, avg: 25.44, sr: 125.17, hs: "90", centuries: 0, fifties: 5, wickets: 17, economy: 7.9 }
    },
    careerTimeline: [
      { year: "2010", event: "Debuted as Leg Spinner", description: "Entered Australian squad primarily as a bowling option batting at No. 8." },
      { year: "2013", event: "First Ashes Century", description: "Scored a breakthrough maiden century at the Oval, cementing his batting role." },
      { year: "2015", event: "World Cup Triumph", description: "Fitted as the linchpin batsman to guide Australia to its 5th World Cup Trophy." },
      { year: "2019", event: "Ashes Redemption", description: "Returned from suspension to score 774 runs in 4 Ashes tests in England, averaging 110.57." },
      { year: "2023", event: "WTC Championship", description: "Helped Australia secure the World Test Championship title by defeating India in the final." }
    ],
    performanceData: [
      { format: "Test", average: 56.97, strikeRate: 53.8, centuries: 32 },
      { format: "ODI", average: 43.67, strikeRate: 87.23, centuries: 12 },
      { format: "T20", average: 25.44, strikeRate: 125.17, centuries: 0 }
    ],
    recentScores: [
      { match: "vs India", runs: 91, balls: 140, wickets: 0 },
      { match: "vs England", runs: 40, balls: 62, wickets: 0 },
      { match: "vs New Zealand", runs: 104, balls: 120, wickets: 0 },
      { match: "vs Pakistan", runs: 22, balls: 31, wickets: 0 },
      { match: "vs South Africa", runs: 58, balls: 80, wickets: 0 }
    ]
  },
  {
    id: "rashid-khan",
    name: "Rashid Khan",
    country: "Afghanistan",
    role: "All-rounder",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm legbreak googly",
    birthPlace: "Nangarhar, Afghanistan",
    avatarColor: "from-cyan-500 to-blue-600",
    formats: ["ODI", "T20"],
    stats: {
      Test: { matches: 5, runs: 106, avg: 10.6, sr: 64.2, hs: "51", centuries: 0, fifties: 1, wickets: 34, economy: 3.0 },
      ODI: { matches: 103, runs: 1380, avg: 19.43, sr: 104.94, hs: "86", centuries: 0, fifties: 5, wickets: 185, economy: 4.22 },
      T20: { matches: 92, runs: 472, avg: 13.11, sr: 128.96, hs: "56", centuries: 0, fifties: 1, wickets: 150, economy: 6.07 }
    },
    careerTimeline: [
      { year: "2015", event: "International Debut", description: "Made his debut for Afghanistan on tour to Zimbabwe at just 17 years old." },
      { year: "2017", event: "IPL Million Dollar Contract", description: "Bought by Sunrisers Hyderabad for 4 crore INR, the first Afghan player in the league." },
      { year: "2018", event: "Fastest to 100 ODI Wickets", description: "Achieved the feat in just 44 ODIs, breaking Mitchell Starc's record." },
      { year: "2020", event: "ICC T20 Player of the Decade", description: "Named the best short-format bowler of the decade by the ICC." },
      { year: "2023", event: "T20 WC Semis Lead", description: "Captained Afghanistan to historical T20 tournament runs with world-class figures." }
    ],
    performanceData: [
      { format: "Test", wickets: 34, economy: 3.00, average: 22.35 },
      { format: "ODI", wickets: 185, economy: 4.22, average: 20.48 },
      { format: "T20", wickets: 150, economy: 6.07, average: 14.15 }
    ],
    recentScores: [
      { match: "vs Pakistan", runs: 24, balls: 12, wickets: 2, runsConceded: 22 },
      { match: "vs Australia", runs: 35, balls: 15, wickets: 1, runsConceded: 30 },
      { match: "vs India", runs: 11, balls: 9, wickets: 3, runsConceded: 24 },
      { match: "vs West Indies", runs: 19, balls: 8, wickets: 2, runsConceded: 18 },
      { match: "vs Sri Lanka", runs: 8, balls: 6, wickets: 1, runsConceded: 28 }
    ]
  },
  {
    id: "ben-stokes",
    name: "Ben Stokes",
    country: "England",
    role: "All-rounder",
    battingHand: "Left-hand bat",
    bowlingStyle: "Right-arm fast-medium",
    birthPlace: "Christchurch, New Zealand",
    avatarColor: "from-red-500 to-blue-700",
    formats: ["Test", "ODI"],
    stats: {
      Test: { matches: 102, runs: 6316, avg: 35.28, sr: 59.25, hs: "258", centuries: 13, fifties: 31, wickets: 197, economy: 3.3 },
      ODI: { matches: 114, runs: 3463, avg: 41.22, sr: 96.5, hs: "182", centuries: 5, fifties: 24, wickets: 74, economy: 6.02 },
      T20: { matches: 43, runs: 585, avg: 21.66, sr: 128.0, hs: "52*", centuries: 0, fifties: 1, wickets: 26, economy: 8.39 }
    },
    careerTimeline: [
      { year: "2013", event: "Test Debut in Ashes", description: "Called up for the Adelaide Test, establishing his position with a century in Perth." },
      { year: "2016", event: "Record Breaking 258", description: "Scored the fastest double-century in English history (off 163 balls) against South Africa." },
      { year: "2019", event: "World Cup & Headingley Heroics", description: "Won the World Cup as Player of the Match, and scored 135* to win the Headingley Test against Australia." },
      { year: "2022", event: "England Test Captain", description: "Appointed Test Captain, introducing the revolutionary ultra-aggressive 'Bazball' approach." },
      { year: "2023", event: "Ashes Retention Fight", description: "Led England to recover from 0-2 down to draw the Ashes 2-2 in high-voltage matches." }
    ],
    performanceData: [
      { format: "Test", average: 35.28, strikeRate: 59.25, centuries: 13 },
      { format: "ODI", average: 41.22, strikeRate: 96.50, centuries: 5 },
      { format: "T20", average: 21.66, strikeRate: 128.00, centuries: 0 }
    ],
    recentScores: [
      { match: "vs India", runs: 47, balls: 52, wickets: 1, runsConceded: 45 },
      { match: "vs Australia", runs: 80, balls: 92, wickets: 0, runsConceded: 24 },
      { match: "vs New Zealand", runs: 182, balls: 124, wickets: 0 },
      { match: "vs South Africa", runs: 15, balls: 22, wickets: 2, runsConceded: 35 },
      { match: "vs West Indies", runs: 64, balls: 78, wickets: 1, runsConceded: 19 }
    ]
  },
  {
    id: "kane-williamson",
    name: "Kane Williamson",
    country: "New Zealand",
    role: "Batsman",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm off break",
    birthPlace: "Tauranga, New Zealand",
    avatarColor: "from-slate-700 to-black",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 100, runs: 8743, avg: 54.98, sr: 51.4, hs: "251", centuries: 32, fifties: 34, wickets: 30, economy: 2.9 },
      ODI: { matches: 165, runs: 6810, avg: 48.64, sr: 81.23, hs: "148", centuries: 13, fifties: 45, wickets: 37, economy: 5.3 },
      T20: { matches: 89, runs: 2575, avg: 33.44, sr: 123.08, hs: "95", centuries: 0, fifties: 18, wickets: 6, economy: 7.2 }
    },
    careerTimeline: [
      { year: "2010", event: "Debut with Century", description: "Scored 108 on Test debut against India in Ahmedabad." },
      { year: "2015", event: "WC Final Captaincy Rise", description: "Began establishing status as captain-in-waiting, starring in key chases." },
      { year: "2019", event: "World Cup MVP", description: "Named Player of the Tournament at the WC for leading NZ to the final and scoring 578 runs." },
      { year: "2021", event: "World Test Champion", description: "Captained New Zealand to win the inaugural World Test Championship against India." },
      { year: "2024", event: "100th Test Match", description: "Completed his milestone 100th Test match against Australia at Christchurch." }
    ],
    performanceData: [
      { format: "Test", average: 54.98, strikeRate: 51.40, centuries: 32 },
      { format: "ODI", average: 48.64, strikeRate: 81.23, centuries: 13 },
      { format: "T20", average: 33.44, strikeRate: 123.08, centuries: 0 }
    ],
    recentScores: [
      { match: "vs Australia", runs: 51, balls: 110, wickets: 0 },
      { match: "vs England", runs: 109, balls: 198, wickets: 0 },
      { match: "vs South Africa", runs: 133, balls: 260, wickets: 0 },
      { match: "vs Bangladesh", runs: 104, balls: 205, wickets: 0 },
      { match: "vs India", runs: 69, balls: 79, wickets: 0 }
    ]
  },
  {
    id: "babar-azam",
    name: "Babar Azam",
    country: "Pakistan",
    role: "Batsman",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm off break",
    birthPlace: "Lahore, Pakistan",
    avatarColor: "from-green-600 to-emerald-800",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 52, runs: 3898, avg: 45.85, sr: 54.8, hs: "196", centuries: 9, fifties: 26, wickets: 2, economy: 4.5 },
      ODI: { matches: 117, runs: 5729, avg: 56.72, sr: 88.75, hs: "158", centuries: 19, fifties: 32, wickets: 0, economy: 5.0 },
      T20: { matches: 119, runs: 4110, avg: 41.1, sr: 129.4, hs: "122", centuries: 3, fifties: 36, wickets: 0, economy: 0 }
    },
    careerTimeline: [
      { year: "2015", event: "ODI debut", description: "Made ODI debut in Lahore against Zimbabwe, scoring 54." },
      { year: "2018", event: "T20 Rankings Peak", description: "Reached the No. 1 ICC Ranking for T20 batsmen for the first time." },
      { year: "2020", event: "All-Format Captain", description: "Appointed captain of Pakistan national team across all three formats." },
      { year: "2021", event: "Sir Garfield Sobers Trophy", description: "Nominated and won ICC Men's Cricketer of the Year Awards." },
      { year: "2023", event: "Fastest to 5000 ODI Runs", description: "Reached the milestone in just 97 innings, breaking Hashim Amla's record." }
    ],
    performanceData: [
      { format: "Test", average: 45.85, strikeRate: 54.80, centuries: 9 },
      { format: "ODI", average: 56.72, strikeRate: 88.75, centuries: 19 },
      { format: "T20", average: 41.10, strikeRate: 129.40, centuries: 3 }
    ],
    recentScores: [
      { match: "vs India", runs: 48, balls: 40, wickets: 0 },
      { match: "vs Australia", runs: 60, balls: 75, wickets: 0 },
      { match: "vs New Zealand", runs: 57, balls: 41, wickets: 0 },
      { match: "vs England", runs: 111, balls: 124, wickets: 0 },
      { match: "vs South Africa", runs: 28, balls: 35, wickets: 0 }
    ]
  },
  {
    id: "rohit-sharma",
    name: "Rohit Sharma",
    country: "India",
    role: "Batsman",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm off break",
    birthPlace: "Bansod, India",
    avatarColor: "from-blue-700 to-indigo-900",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 67, runs: 4301, avg: 40.58, sr: 59.7, hs: "212", centuries: 12, fifties: 17, wickets: 2, economy: 4.3 },
      ODI: { matches: 262, runs: 10709, avg: 48.68, sr: 89.9, hs: "264", centuries: 31, fifties: 59, wickets: 8, economy: 6.2 },
      T20: { matches: 159, runs: 4231, avg: 32.05, sr: 140.89, hs: "118", centuries: 4, fifties: 26, wickets: 0, economy: 0 }
    },
    careerTimeline: [
      { year: "2007", event: "T20 WC Winner", description: "Part of India's inaugural T20 World Cup winning squad as a young talent." },
      { year: "2013", event: "264 ODI Record", description: "Smashed the highest-ever ODI individual score of 264 against Sri Lanka." },
      { year: "2019", event: "5 WC Centuries", description: "Scored 5 centuries in a single World Cup tournament, a world record." },
      { year: "2022", event: "Test Captaincy", description: "Appointed full-time Test captain, bringing attacking intent to the format." },
      { year: "2024", event: "T20 WC Title", description: "Led India to T20 World Cup victory after an 11-year wait, retiring from T20Is." }
    ],
    performanceData: [
      { format: "Test", average: 40.58, strikeRate: 59.7, centuries: 12 },
      { format: "ODI", average: 48.68, strikeRate: 89.9, centuries: 31 },
      { format: "T20", average: 32.05, strikeRate: 140.89, centuries: 4 }
    ],
    recentScores: [
      { match: "vs Australia", runs: 85, balls: 80, wickets: 0 },
      { match: "vs England", runs: 34, balls: 28, wickets: 0 },
      { match: "vs South Africa", runs: 120, balls: 93, wickets: 0 },
      { match: "vs Pakistan", runs: 56, balls: 40, wickets: 0 },
      { match: "vs New Zealand", runs: 42, balls: 37, wickets: 0 }
    ]
  },
  {
    id: "joe-root",
    name: "Joe Root",
    country: "England",
    role: "Batsman",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm off break",
    birthPlace: "Sheffield, England",
    avatarColor: "from-red-700 to-rose-900",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 144, runs: 12814, avg: 50.25, sr: 55.9, hs: "254", centuries: 35, fifties: 65, wickets: 57, economy: 3.2 },
      ODI: { matches: 166, runs: 6289, avg: 49.13, sr: 87.62, hs: "133*", centuries: 16, fifties: 42, wickets: 45, economy: 4.9 },
      T20: { matches: 32, runs: 893, avg: 34.35, sr: 127.0, hs: "90*", centuries: 0, fifties: 6, wickets: 5, economy: 7.5 }
    },
    careerTimeline: [
      { year: "2012", event: "Test Debut", description: "Made debut against India at Nagpur, showing early promise as a top-order batsman." },
      { year: "2017", event: "England Test Captain", description: "Appointed England's Test captain, leading the team for 5 years." },
      { year: "2020", event: "1000 Test Runs in Calendar Year", description: "Became only the 3rd player to score 1000+ Test runs in a calendar year." },
      { year: "2022", event: "Extraordinary Test Season", description: "Amassed 1098 Test runs in 2022, most by any batsman in a calendar year." },
      { year: "2024", event: "35th Test Century", description: "Became one of England's greatest ever Test batters with his 35th century." }
    ],
    performanceData: [
      { format: "Test", average: 50.25, strikeRate: 55.9, centuries: 35 },
      { format: "ODI", average: 49.13, strikeRate: 87.62, centuries: 16 },
      { format: "T20", average: 34.35, strikeRate: 127.0, centuries: 0 }
    ],
    recentScores: [
      { match: "vs India", runs: 84, balls: 127, wickets: 0 },
      { match: "vs Australia", runs: 122, balls: 201, wickets: 0 },
      { match: "vs New Zealand", runs: 153, balls: 263, wickets: 0 },
      { match: "vs Pakistan", runs: 31, balls: 52, wickets: 0 },
      { match: "vs West Indies", runs: 77, balls: 101, wickets: 0 }
    ]
  },
  {
    id: "pat-cummins",
    name: "Pat Cummins",
    country: "Australia",
    role: "Bowler",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm fast",
    birthPlace: "Westmead, Australia",
    avatarColor: "from-yellow-500 to-amber-700",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 69, runs: 1549, avg: 20.65, sr: 41.8, hs: "66", centuries: 0, fifties: 5, wickets: 276, economy: 2.71 },
      ODI: { matches: 101, runs: 683, avg: 22.77, sr: 86.4, hs: "33", centuries: 0, fifties: 0, wickets: 165, economy: 5.22 },
      T20: { matches: 55, runs: 110, avg: 8.5, sr: 75.2, hs: "13", centuries: 0, fifties: 0, wickets: 60, economy: 7.25 }
    },
    careerTimeline: [
      { year: "2011", event: "Test Debut at 18", description: "Became Australia's youngest Test debutant in a generation at Johannesburg." },
      { year: "2014", event: "IPL Debut", description: "Made his IPL debut as one of the world's top pace bowling prospects." },
      { year: "2021", event: "No.1 Test Bowler", description: "Became the world's top-ranked Test bowler, cementing his elite status." },
      { year: "2022", event: "Test Captaincy", description: "Named Australia's Test and ODI captain in both formats." },
      { year: "2023", event: "WTC & WC Double", description: "Led Australia to the World Test Championship and ODI World Cup in the same year." }
    ],
    performanceData: [
      { format: "Test", wickets: 276, economy: 2.71, average: 21.45 },
      { format: "ODI", wickets: 165, economy: 5.22, average: 26.33 },
      { format: "T20", wickets: 60, economy: 7.25, average: 22.10 }
    ],
    recentScores: [
      { match: "vs India", runs: 8, balls: 14, wickets: 4, runsConceded: 34 },
      { match: "vs England", runs: 12, balls: 18, wickets: 2, runsConceded: 50 },
      { match: "vs New Zealand", runs: 5, balls: 7, wickets: 3, runsConceded: 28 },
      { match: "vs Pakistan", runs: 18, balls: 22, wickets: 1, runsConceded: 44 },
      { match: "vs South Africa", runs: 2, balls: 4, wickets: 2, runsConceded: 31 }
    ]
  },
  {
    id: "surya-kumar-yadav",
    name: "Suryakumar Yadav",
    country: "India",
    role: "Batsman",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm medium",
    birthPlace: "Mumbai, India",
    avatarColor: "from-orange-600 to-red-700",
    formats: ["ODI", "T20"],
    stats: {
      Test: { matches: 3, runs: 86, avg: 14.3, sr: 53.1, hs: "44", centuries: 0, fifties: 0, wickets: 0, economy: 0 },
      ODI: { matches: 62, runs: 1911, avg: 43.43, sr: 108.5, hs: "117", centuries: 4, fifties: 12, wickets: 0, economy: 0 },
      T20: { matches: 75, runs: 2639, avg: 45.5, sr: 169.81, hs: "117", centuries: 4, fifties: 24, wickets: 0, economy: 0 }
    },
    careerTimeline: [
      { year: "2021", event: "T20I Debut", description: "Made his T20I debut against England, immediately showcasing 360-degree batting skills." },
      { year: "2022", event: "ICC T20I No.1", description: "Climbed to ICC No.1 T20I batsman ranking, one of the fastest ascents ever." },
      { year: "2023", event: "3 T20I Centuries", description: "Became only the 2nd player to score 3 T20I centuries in a calendar year." },
      { year: "2024", event: "T20 WC Winner", description: "Played a pivotal role in India's T20 World Cup triumph in the West Indies." },
      { year: "2025", event: "500 T20 Sixes", description: "Crossed 500 sixes in T20 cricket globally, a testament to his hitting prowess." }
    ],
    performanceData: [
      { format: "ODI", average: 43.43, strikeRate: 108.5, centuries: 4 },
      { format: "T20", average: 45.5, strikeRate: 169.81, centuries: 4 }
    ],
    recentScores: [
      { match: "vs South Africa", runs: 100, balls: 56, wickets: 0 },
      { match: "vs Australia", runs: 78, balls: 41, wickets: 0 },
      { match: "vs England", runs: 47, balls: 30, wickets: 0 },
      { match: "vs Sri Lanka", runs: 102, balls: 49, wickets: 0 },
      { match: "vs West Indies", runs: 55, balls: 29, wickets: 0 }
    ]
  },
  {
    id: "kagiso-rabada",
    name: "Kagiso Rabada",
    country: "South Africa",
    role: "Bowler",
    battingHand: "Right-hand bat",
    bowlingStyle: "Right-arm fast",
    birthPlace: "Johannesburg, South Africa",
    avatarColor: "from-emerald-700 to-green-900",
    formats: ["Test", "ODI", "T20"],
    stats: {
      Test: { matches: 65, runs: 824, avg: 12.67, sr: 38.3, hs: "48*", centuries: 0, fifties: 0, wickets: 265, economy: 2.98 },
      ODI: { matches: 109, runs: 490, avg: 10.9, sr: 80.1, hs: "31*", centuries: 0, fifties: 0, wickets: 171, economy: 5.06 },
      T20: { matches: 77, runs: 190, avg: 9.5, sr: 115.2, hs: "22*", centuries: 0, fifties: 0, wickets: 102, economy: 7.73 }
    },
    careerTimeline: [
      { year: "2014", event: "U-19 WC Top Wicket Taker", description: "Starred for South Africa at the U-19 World Cup, taking 16 wickets in the tournament." },
      { year: "2015", event: "Test Debut", description: "Made his Test debut against India, immediately taking 3 wickets in his first innings." },
      { year: "2016", event: "Fastest 50 Test Wickets", description: "Reached 50 Test wickets faster than any South African bowler in history." },
      { year: "2020", event: "IPL Champion", description: "Played a key role in Delhi Capitals reaching their first IPL final." },
      { year: "2023", event: "Highest Wicket-taker in 2023", description: "Was the leading wicket-taker globally in all formats combined during 2023." }
    ],
    performanceData: [
      { format: "Test", wickets: 265, economy: 2.98, average: 22.88 },
      { format: "ODI", wickets: 171, economy: 5.06, average: 27.15 },
      { format: "T20", wickets: 102, economy: 7.73, average: 19.25 }
    ],
    recentScores: [
      { match: "vs India", runs: 4, balls: 6, wickets: 3, runsConceded: 27 },
      { match: "vs Australia", runs: 2, balls: 4, wickets: 2, runsConceded: 40 },
      { match: "vs England", runs: 12, balls: 15, wickets: 4, runsConceded: 48 },
      { match: "vs Pakistan", runs: 3, balls: 5, wickets: 1, runsConceded: 32 },
      { match: "vs New Zealand", runs: 6, balls: 9, wickets: 2, runsConceded: 24 }
    ]
  }
];

export const rankings = {
  Men: {
    Test: {
      Batsmen: [
        { rank: 1, player: "Kane Williamson", country: "New Zealand", rating: 883, change: "-" },
        { rank: 2, player: "Joe Root", country: "England", rating: 870, change: "up" },
        { rank: 3, player: "Steve Smith", country: "Australia", rating: 851, change: "down" },
        { rank: 4, player: "Virat Kohli", country: "India", rating: 775, change: "-" },
        { rank: 5, player: "Babar Azam", country: "Pakistan", rating: 768, change: "up" }
      ],
      Bowlers: [
        { rank: 1, player: "Jasprit Bumrah", country: "India", rating: 897, change: "-" },
        { rank: 2, player: "Ravichandran Ashwin", country: "India", rating: 870, change: "-" },
        { rank: 3, player: "Kagiso Rabada", country: "South Africa", rating: 834, change: "up" },
        { rank: 4, player: "Pat Cummins", country: "Australia", rating: 820, change: "down" },
        { rank: 5, player: "Josh Hazlewood", country: "Australia", rating: 815, change: "-" }
      ],
      "All-rounders": [
        { rank: 1, player: "Ravindra Jadeja", country: "India", rating: 461, change: "-" },
        { rank: 2, player: "Ravichandran Ashwin", country: "India", rating: 334, change: "-" },
        { rank: 3, player: "Shakib Al Hasan", country: "Bangladesh", rating: 312, change: "-" },
        { rank: 4, player: "Ben Stokes", country: "England", rating: 298, change: "up" },
        { rank: 5, player: "Jason Holder", country: "West Indies", rating: 280, change: "down" }
      ]
    },
    ODI: {
      Batsmen: [
        { rank: 1, player: "Babar Azam", country: "Pakistan", rating: 824, change: "-" },
        { rank: 2, player: "Shubman Gill", country: "India", rating: 801, change: "-" },
        { rank: 3, player: "Virat Kohli", country: "India", rating: 768, change: "up" },
        { rank: 4, player: "Rohit Sharma", country: "India", rating: 746, change: "down" },
        { rank: 5, player: "David Warner", country: "Australia", rating: 738, change: "-" }
      ],
      Bowlers: [
        { rank: 1, player: "Keshav Maharaj", country: "South Africa", rating: 741, change: "up" },
        { rank: 2, player: "Josh Hazlewood", country: "Australia", rating: 703, change: "down" },
        { rank: 3, player: "Jasprit Bumrah", country: "India", rating: 697, change: "up" },
        { rank: 4, player: "Adam Zampa", country: "Australia", rating: 685, change: "-" },
        { rank: 5, player: "Mohammed Siraj", country: "India", rating: 678, change: "down" }
      ],
      "All-rounders": [
        { rank: 1, player: "Mohammad Nabi", country: "Afghanistan", rating: 320, change: "up" },
        { rank: 2, player: "Shakib Al Hasan", country: "Bangladesh", rating: 292, change: "down" },
        { rank: 3, player: "Sikandar Raza", country: "Zimbabwe", rating: 287, change: "-" },
        { rank: 4, player: "Rashid Khan", country: "Afghanistan", rating: 275, change: "up" },
        { rank: 5, player: "Assad Vala", country: "Papua New Guinea", rating: 248, change: "-" }
      ]
    },
    T20: {
      Batsmen: [
        { rank: 1, player: "Travis Head", country: "Australia", rating: 844, change: "up" },
        { rank: 2, player: "Suryakumar Yadav", country: "India", rating: 805, change: "down" },
        { rank: 3, player: "Phil Salt", country: "England", rating: 790, change: "-" },
        { rank: 4, player: "Babar Azam", country: "Pakistan", rating: 755, change: "-" },
        { rank: 5, player: "Mohammad Rizwan", country: "Pakistan", rating: 720, change: "-" }
      ],
      Bowlers: [
        { rank: 1, player: "Adil Rashid", country: "England", rating: 726, change: "-" },
        { rank: 2, player: "Wanindu Hasaranga", country: "Sri Lanka", rating: 698, change: "up" },
        { rank: 3, player: "Akeal Hosein", country: "West Indies", rating: 682, change: "down" },
        { rank: 4, player: "Rashid Khan", country: "Afghanistan", rating: 676, change: "-" },
        { rank: 5, player: "Jasprit Bumrah", country: "India", rating: 665, change: "up" }
      ],
      "All-rounders": [
        { rank: 1, player: "Marcus Stoinis", country: "Australia", rating: 254, change: "up" },
        { rank: 2, player: "Wanindu Hasaranga", country: "Sri Lanka", rating: 242, change: "down" },
        { rank: 3, player: "Sikandar Raza", country: "Zimbabwe", rating: 220, change: "-" },
        { rank: 4, player: "Shakib Al Hasan", country: "Bangladesh", rating: 215, change: "-" },
        { rank: 5, player: "Liam Livingstone", country: "England", rating: 204, change: "up" }
      ]
    }
  }
};

export const news = [
  {
    id: 1,
    title: "King Kohli Reigns Supreme: Slams Historic 50th ODI Century",
    category: "Match Report",
    summary: "Virat Kohli overtook Sachin Tendulkar's long-standing record by smashing a glorious century in the World Cup semi-final, leading India to a match-winning total.",
    content: "Under the bright stadium lights, Virat Kohli achieved what was once considered impossible. Scoring his 50th One Day International hundred, he bowed to his idol Sachin Tendulkar, who was sitting in the stands. Striking 8 boundaries and 2 colossal sixes, Kohli controlled the innings from start to finish, setting a massive platform for a high scoring chase. His physical dedication and mastery of running between the wickets were fully on display.",
    date: "June 08, 2026",
    readTime: "5 min read",
    likes: 1240,
    author: "Harsha Bhogle",
    tag: "Milestone"
  },
  {
    id: 2,
    title: "Bumrah's Death Bowling Masterclass Secures Dramatic Win vs Australia",
    category: "Match Report",
    summary: "With 9 runs needed off the final over, Jasprit Bumrah produced three pinpoint yorkers to guide India to an absolute thriller of a victory.",
    content: "Jasprit Bumrah once again demonstrated why he is considered the most lethal bowler in cricket today. Defending a small target, Bumrah's spell in the death overs was flawless. He conceded only 4 runs in the final over, trapping Australia's set batsman lbw and clean-bowling the tailender with a tailing yorker at 145km/h. Pundits are calling it the greatest final-over defensive display in modern cricket.",
    date: "June 09, 2026",
    readTime: "4 min read",
    likes: 850,
    author: "Nasser Hussain",
    tag: "Live Action"
  },
  {
    id: 3,
    title: "ICC Confirms Venues and Groups for the Upcoming Champions Trophy",
    category: "Series Update",
    summary: "The official fixture schedule has been announced with historic rivals India and Pakistan grouped together, sparking early ticket rushes.",
    content: "The International Cricket Council (ICC) has officially unveiled the schedule and tournament groups for the highly anticipated Champions Trophy. High-voltage rivalries are lined up as India, Pakistan, New Zealand and South Africa compose Group A, while Australia, England, Sri Lanka and Afghanistan fight in Group B. Stadium renovations are already underway in key host venues.",
    date: "June 07, 2026",
    readTime: "3 min read",
    likes: 620,
    author: "Ian Bishop",
    tag: "Tournament Info"
  },
  {
    id: 4,
    title: "Rashid Khan Reflects on Afghanistan's Historical Progress in World Cricket",
    category: "Player News",
    summary: "In a personal interview, Rashid talks about captaincy, youth opportunities, and how cricket has become a symbol of hope for Afghanistan.",
    content: "Spin wizard and global superstar Rashid Khan joined CricPulse for an intimate conversation. Reflecting on the nation's stellar achievements, Rashid emphasized the raw talent breeding in their domestic setup. 'We no longer enter tournaments as underdogs. We play to win and challenge the absolute best,' Rashid commented. He also discussed his training routine and the secret behind his deceptive legbreak googly.",
    date: "June 05, 2026",
    readTime: "6 min read",
    likes: 910,
    author: "Michael Atherton",
    tag: "Interview"
  },
  {
    id: 5,
    title: "England Captain Ben Stokes Defends 'Bazball' Strategy Following Ashes Series",
    category: "Player News",
    summary: "Stokes remains committed to the aggressive style, arguing that keeping Test cricket entertaining is key to its future existence.",
    content: "Following criticisms from traditionalists regarding aggressive shot selections, England skipper Ben Stokes came out in defense of his team. 'We want to win, but we also want to bring crowds into the stadiums,' Stokes said. With record tickets sold out across all English venues, the style has undeniably rejuvenated interest in Test formats, despite high-stakes losses.",
    date: "June 04, 2026",
    readTime: "4 min read",
    likes: 580,
    author: "Michael Vaughan",
    tag: "Editorial"
  },
  {
    id: 6,
    title: "Fast Bowler Injury Concerns Spark Depth Discussions in Australian Camp",
    category: "Series Update",
    summary: "With key bowlers facing heavy schedules, selectors prepare secondary fast-bowling squads ahead of the Border-Gavaskar Trophy.",
    content: "Australian cricket selectors are working overtime to balance player workloads. After minor muscle strains sidelined primary pacers during training sessions, discussions have surfaced on resting key bowlers to prepare them for the upcoming red-ball border test series. Emerging domestic talent in the Sheffield Shield has been called up as standby.",
    date: "June 02, 2026",
    readTime: "3 min read",
    likes: 310,
    author: "Mel Jones",
    tag: "Injuries"
  }
];

export const teams = [
  {
    id: "india",
    name: "India",
    countryCode: "IND",
    color: "from-blue-600 to-orange-500",
    captain: "Rohit Sharma",
    rating: 122,
    form: ["W", "W", "W", "L", "W"],
    squad: [
      { name: "Rohit Sharma", role: "Batsman" },
      { name: "Virat Kohli", role: "Batsman" },
      { name: "Yashasvi Jaiswal", role: "Batsman" },
      { name: "Shubman Gill", role: "Batsman" },
      { name: "Rishabh Pant", role: "Wicketkeeper" },
      { name: "Ravindra Jadeja", role: "All-rounder" },
      { name: "Hardik Pandya", role: "All-rounder" },
      { name: "Jasprit Bumrah", role: "Bowler" },
      { name: "Kuldeep Yadav", role: "Bowler" },
      { name: "Mohammed Siraj", role: "Bowler" },
      { name: "Arshdeep Singh", role: "Bowler" }
    ]
  },
  {
    id: "australia",
    name: "Australia",
    countryCode: "AUS",
    color: "from-yellow-400 to-green-700",
    captain: "Pat Cummins",
    rating: 118,
    form: ["W", "L", "W", "W", "W"],
    squad: [
      { name: "Travis Head", role: "Batsman" },
      { name: "David Warner", role: "Batsman" },
      { name: "Steve Smith", role: "Batsman" },
      { name: "Mitch Marsh", role: "All-rounder" },
      { name: "Glenn Maxwell", role: "All-rounder" },
      { name: "Alex Carey", role: "Wicketkeeper" },
      { name: "Pat Cummins", role: "Bowler" },
      { name: "Mitchell Starc", role: "Bowler" },
      { name: "Josh Hazlewood", role: "Bowler" },
      { name: "Adam Zampa", role: "Bowler" },
      { name: "Nathan Lyon", role: "Bowler" }
    ]
  },
  {
    id: "england",
    name: "England",
    countryCode: "ENG",
    color: "from-red-600 to-blue-900",
    captain: "Ben Stokes",
    rating: 110,
    form: ["L", "W", "L", "W", "W"],
    squad: [
      { name: "Zak Crawley", role: "Batsman" },
      { name: "Ben Duckett", role: "Batsman" },
      { name: "Ollie Pope", role: "Batsman" },
      { name: "Joe Root", role: "Batsman" },
      { name: "Harry Brook", role: "Batsman" },
      { name: "Ben Stokes", role: "All-rounder" },
      { name: "Jamie Smith", role: "Wicketkeeper" },
      { name: "Chris Woakes", role: "All-rounder" },
      { name: "Gus Atkinson", role: "Bowler" },
      { name: "Mark Wood", role: "Bowler" },
      { name: "Shoaib Bashir", role: "Bowler" }
    ]
  },
  {
    id: "pakistan",
    name: "Pakistan",
    countryCode: "PAK",
    color: "from-emerald-700 to-green-900",
    captain: "Babar Azam",
    rating: 104,
    form: ["L", "W", "L", "L", "W"],
    squad: [
      { name: "Babar Azam", role: "Batsman" },
      { name: "Mohammad Rizwan", role: "Wicketkeeper" },
      { name: "Saim Ayub", role: "Batsman" },
      { name: "Fakhar Zaman", role: "Batsman" },
      { name: "Iftikhar Ahmed", role: "All-rounder" },
      { name: "Imad Wasim", role: "All-rounder" },
      { name: "Shaheen Afridi", role: "Bowler" },
      { name: "Naseem Shah", role: "Bowler" },
      { name: "Haris Rauf", role: "Bowler" },
      { name: "Abrar Ahmed", role: "Bowler" },
      { name: "Shadab Khan", role: "All-rounder" }
    ]
  },
  {
    id: "newzealand",
    name: "New Zealand",
    countryCode: "NZ",
    color: "from-gray-700 to-black",
    captain: "Mitchell Santner",
    rating: 106,
    form: ["W", "W", "L", "W", "L"],
    squad: [
      { name: "Devon Conway", role: "Batsman" },
      { name: "Rachin Ravindra", role: "All-rounder" },
      { name: "Kane Williamson", role: "Batsman" },
      { name: "Daryl Mitchell", role: "All-rounder" },
      { name: "Glenn Phillips", role: "Batsman" },
      { name: "Tom Latham", role: "Wicketkeeper" },
      { name: "Mitchell Santner", role: "All-rounder" },
      { name: "Matt Henry", role: "Bowler" },
      { name: "Tim Southee", role: "Bowler" },
      { name: "Trent Boult", role: "Bowler" },
      { name: "Lockie Ferguson", role: "Bowler" }
    ]
  },
  {
    id: "southafrica",
    name: "South Africa",
    countryCode: "SA",
    color: "from-emerald-600 to-yellow-500",
    captain: "Temba Bavuma",
    rating: 108,
    form: ["W", "L", "W", "L", "W"],
    squad: [
      { name: "Quinton de Kock", role: "Wicketkeeper" },
      { name: "Reeza Hendricks", role: "Batsman" },
      { name: "Aiden Markram", role: "Batsman" },
      { name: "Heinrich Klaasen", role: "Batsman" },
      { name: "David Miller", role: "Batsman" },
      { name: "Tristan Stubbs", role: "Batsman" },
      { name: "Marco Jansen", role: "All-rounder" },
      { name: "Keshav Maharaj", role: "Bowler" },
      { name: "Kagiso Rabada", role: "Bowler" },
      { name: "Anrich Nortje", role: "Bowler" },
      { name: "Gerald Coetzee", role: "Bowler" }
    ]
  }
];

export const tournaments = {
  active: [
    {
      id: "world-cup-2026",
      name: "T20 World Cup 2026",
      status: "Ongoing",
      duration: "June 1 - June 29, 2026",
      matchesCount: 55,
      pointsTable: [
        { team: "India", matches: 4, won: 4, lost: 0, points: 8, nrr: "+1.845" },
        { team: "Australia", matches: 4, won: 3, lost: 1, points: 6, nrr: "+1.210" },
        { team: "South Africa", matches: 4, won: 2, lost: 2, points: 4, nrr: "-0.150" },
        { team: "Pakistan", matches: 4, won: 1, lost: 3, points: 2, nrr: "-0.540" },
        { team: "New Zealand", matches: 4, won: 0, lost: 4, points: 0, nrr: "-2.350" }
      ],
      fixtures: [
        { id: "f1", match: "Match 24", team1: "India", team2: "Australia", date: "June 12, 2026", time: "19:30 IST", venue: "Kensington Oval, Barbados", status: "Upcoming" },
        { id: "f2", match: "Match 25", team1: "South Africa", team2: "Pakistan", date: "June 13, 2026", time: "18:00 IST", venue: "Sir Vivian Richards Stadium, Antigua", status: "Upcoming" },
        { id: "f3", match: "Match 26", team1: "New Zealand", team2: "Afghanistan", date: "June 14, 2026", time: "20:00 IST", venue: "Daren Sammy National Stadium, St. Lucia", status: "Upcoming" }
      ]
    }
  ],
  upcoming: [
    {
      id: "border-gavaskar-26",
      name: "Border-Gavaskar Trophy (Test)",
      status: "Upcoming",
      duration: "Nov 20 - Jan 08, 2026",
      matchesCount: 5,
      fixtures: [
        { id: "bgt1", match: "1st Test", team1: "Australia", team2: "India", date: "Nov 22, 2026", time: "08:30 IST", venue: "Optus Stadium, Perth", status: "Scheduled" },
        { id: "bgt2", match: "2nd Test", team1: "Australia", team2: "India", date: "Dec 06, 2026", time: "09:30 IST", venue: "Adelaide Oval (Day/Night)", status: "Scheduled" }
      ]
    },
    {
      id: "ashes-2027",
      name: "The Ashes Series 2027",
      status: "Upcoming",
      duration: "June 15 - July 31, 2027",
      matchesCount: 5,
      fixtures: [
        { id: "ash1", match: "1st Test", team1: "England", team2: "Australia", date: "June 18, 2027", time: "15:30 IST", venue: "Edgbaston, Birmingham", status: "Scheduled" }
      ]
    }
  ]
};

// Initial match data for simulator
export const initialLiveMatch = {
  teams: {
    home: "India",
    away: "Australia",
    homeCode: "IND",
    awayCode: "AUS",
    homeColors: "from-blue-600 to-indigo-800",
    awayColors: "from-yellow-400 to-amber-500",
  },
  status: "India needs 32 runs in 24 balls to win",
  toss: "Australia won the toss and elected to bat first",
  overs: 16.0,
  target: 184,
  innings: 2,
  homeScore: { runs: 152, wickets: 4 },
  awayScore: { runs: 183, wickets: 7, overs: 20 },
  batsmen: [
    { name: "Virat Kohli", runs: 72, balls: 48, fours: 6, sixes: 2, isActive: true },
    { name: "Hardik Pandya", runs: 18, balls: 10, fours: 1, sixes: 1, isActive: true }
  ],
  bowler: { name: "Mitchell Starc", overs: 3.0, runs: 28, wickets: 2, economy: 9.33 },
  currentPartnership: { runs: 42, balls: 24, player1: "Virat Kohli", player2: "Hardik Pandya" },
  fallOfWickets: [
    { score: "32/1", over: 3.4, batsman: "Yashasvi Jaiswal" },
    { score: "54/2", over: 6.2, batsman: "Rohit Sharma" },
    { score: "89/3", over: 10.5, batsman: "Rishabh Pant" },
    { score: "110/4", over: 12.4, batsman: "Suryakumar Yadav" }
  ],
  ballByBall: [2, 1, 4, 0, 1, 6], // Last over
  runRateData: [
    { over: 2, IND: 14, AUS: 10 },
    { over: 4, IND: 34, AUS: 24 },
    { over: 6, IND: 51, AUS: 38 },
    { over: 8, IND: 68, AUS: 56 },
    { over: 10, IND: 82, AUS: 74 },
    { over: 12, IND: 104, AUS: 98 },
    { over: 14, IND: 128, AUS: 120 },
    { over: 16, IND: 152, AUS: 144 }
  ]
};
