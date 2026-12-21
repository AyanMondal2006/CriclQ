import React, { createContext, useContext, useState, useEffect } from 'react'

const LanguageContext = createContext()

const translations = {
  en: {
    home: 'Home',
    liveScores: 'Live Scores',
    players: 'Players',
    news: 'News',
    rankings: 'Rankings',
    teams: 'Teams',
    series: 'Series',
    compare: 'Compare Players',
    fantasy: 'Fantasy League',
    quiz: 'Cricket Quiz',
    admin: 'Admin Console',
    heroTitle: 'Experience Cricket Like Never Before',
    heroDesc:
      'Live match updates, in-depth player statistics, analytics dashboards, upcoming tournaments, and real-time alerts.',
    viewLive: 'Watch Live Match',
    searchPlaceholder: 'Search players by name or country...',
    upcomingMatches: 'Upcoming Matches',
    featuredPlayers: 'Featured Performers',
    editorialNews: 'Editorial News',
    recentForm: 'Recent Form',
    captain: 'Captain',
    rating: 'ICC Rating',
    pointsTable: 'Group Standings',
    overs: 'Overs',
    target: 'Target',
    partnership: 'Partnership',
    fallOfWicket: 'Fall of Wicket',
    battingStats: 'Batting Stats',
    bowler: 'Active Bowler',
    loading: 'Loading statistics...',
  },
  hi: {
    home: 'मुख्य पृष्ठ',
    liveScores: 'लाइव स्कोर',
    players: 'खिलाड़ी',
    news: 'समाचार',
    rankings: 'रैंकिंग',
    teams: 'टीमें',
    series: 'शृंखला',
    compare: 'तुलना करें',
    fantasy: 'फंतासी लीग',
    quiz: 'क्रिकेट क्विज',
    admin: 'प्रशासन कंसोल',
    heroTitle: 'क्रिकेट का ऐसा अनुभव पहले कभी नहीं मिला',
    heroDesc:
      'लाइव मैच अपडेट, विस्तृत खिलाड़ी आँकड़े, विश्लेषण डैशबोर्ड, आगामी टूर्नामेंट और वास्तविक समय अलर्ट।',
    viewLive: 'लाइव मैच देखें',
    searchPlaceholder: 'खिलाड़ी का नाम या देश खोजें...',
    upcomingMatches: 'आगामी मैच',
    featuredPlayers: 'विशेष रुप से प्रदर्शित खिलाड़ी',
    editorialNews: 'संपादकीय समाचार',
    recentForm: 'हालिया फॉर्म',
    captain: 'कप्तान',
    rating: 'आईसीसी रेटिंग',
    pointsTable: 'समूह रैंकिंग',
    overs: 'ओवर',
    target: 'लक्ष्य',
    partnership: 'साझेदारी',
    fallOfWicket: 'विकेट गिरना',
    battingStats: 'बल्लेबाजी आँकड़े',
    bowler: 'सक्रिय गेंदबाज',
    loading: 'लोड हो रहा है...',
  },
  bn: {
    home: 'হোম',
    liveScores: 'লাইভ স্কোর',
    players: 'খেলোয়াড়',
    news: 'খবর',
    rankings: 'র‌্যাঙ্কিং',
    teams: 'দলসমূহ',
    series: 'সিরিজ',
    compare: 'খেলোয়াড় তুলনা',
    fantasy: 'ফ্যান্টাসি লীগ',
    quiz: 'ক্রিকেট কুইজ',
    admin: 'অ্যাডমিন প্যানেল',
    heroTitle: 'ক্রিকেটের অভূতপূর্ব অভিজ্ঞতার মুখোমুখি হন',
    heroDesc:
      'লাইভ ম্যাচ আপডেট, খেলোয়াড়ের বিস্তারিত পরিসংখ্যান, বিশ্লেষণ ড্যাশবোর্ড, আসন্ন টুর্নামেন্ট এবং রিয়েল-टाइम অ্যালার্ট।',
    viewLive: 'লাইভ ম্যাচ দেখুন',
    searchPlaceholder: 'খেলোয়াড়ের নাম বা দেশ খুঁজুন...',
    upcomingMatches: 'আসন্ন ম্যাচ',
    featuredPlayers: 'সেরা খেলোয়াড়বৃন্দ',
    editorialNews: 'সম্পাদকীয় খবর',
    recentForm: 'সাম্প্রতিক ফর্ম',
    captain: 'অধিনায়ক',
    rating: 'আইসিসি রেটিং',
    pointsTable: 'পয়েন্ট টেবিল',
    overs: 'ওভার',
    target: 'টার্গেট',
    partnership: 'পার্টনারশিপ',
    fallOfWicket: 'উইকেটের পতন',
    battingStats: 'ব্যাটিং রেকর্ড',
    bowler: 'সক্রিয় বোলার',
    loading: 'লোড হচ্ছে...',
  },
  ta: {
    home: 'முகப்பு',
    liveScores: 'நேரடி ஸ்கோர்',
    players: 'வீரர்கள்',
    news: 'செய்திகள்',
    rankings: 'தரவரிசை',
    teams: 'அணிகள்',
    series: 'தொடர்கள்',
    compare: 'வீரர்கள் ஒப்பீடு',
    fantasy: 'ஃபேண்டஸி லீக்',
    quiz: 'கிரிக்கெட் வினாடி வினா',
    admin: 'நிர்வாகி கன்சோல்',
    heroTitle: 'முன்பு எப்போதும் இல்லாத கிரிக்கெட் அனுபவம்',
    heroDesc:
      'நேரடி போட்டி அறிவிப்புகள், விரிவான வீரர்கள் புள்ளிவிவரங்கள், பகுப்பாய்வு டாஷ்போர்டுகள் மற்றும் நிகழ்நேர எச்சரிக்கைகள்.',
    viewLive: 'நேரடி போட்டி காண்க',
    searchPlaceholder: 'வீரர் பெயர் அல்லது நாட்டை தேடுக...',
    upcomingMatches: 'வரவிருக்கும் போட்டிகள்',
    featuredPlayers: 'சிறப்பு வீரர்கள்',
    editorialNews: 'தலைப்புச் செய்திகள்',
    recentForm: 'சமீபத்திய வடிவம்',
    captain: 'கேப்டன்',
    rating: 'ஐசிசி தரவரிசை',
    pointsTable: 'புள்ளிகள் பட்டியல்',
    overs: 'ஓவர்கள்',
    target: 'இலக்கு',
    partnership: 'கூட்டணி',
    fallOfWicket: 'விக்கெட் வீழ்ச்சி',
    battingStats: 'பேட்டிங் புள்ளிவிவரங்கள்',
    bowler: 'செயலில் உள்ள பந்துவீச்சாளர்',
    loading: 'ஏற்றப்படுகிறது...',
  },
}

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('criciq.lang') || 'en'
  })

  useEffect(() => {
    localStorage.setItem('criciq.lang', lang)
  }, [lang])

  const t = (key) => {
    return translations[lang]?.[key] || translations['en']?.[key] || key
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
