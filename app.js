import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://yxrpeqeehwaztwdxxumg.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl4cnBlcWVlaHdhenR3ZHh4dW1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyODM0NTUsImV4cCI6MjA5NTg1OTQ1NX0.NVcGpYjVoJmmD9paZmRbCKMLBd6R8I8VCS6QE0SFdDM';
const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, storageKey: 'soko-web-auth' } });

// Shrink a photo before upload: max 1280px, JPEG ~78%. Keeps storage and
// image traffic small. Falls back to the original file if the browser can't
// decode it (for example HEIC on Chrome).
async function shrinkImage(file) {
  try {
    if (!file || !/^image\//.test(file.type) || file.type === 'image/gif') return file;
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    bmp.close && bmp.close();
    const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.78));
    if (!blob || (blob.size >= file.size && file.type === 'image/jpeg')) return file;
    return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
  } catch { return file; }
}

const LISTING_COLS = 'id,title,price,city,locality,area,created_at,promote_tier,category_id,seller_id,status,listing_photos(url,sort_order,media_type)';
const PROFILE_COLS = 'id,full_name,avatar_url,city,rating,reviews_count,is_verified,created_at,account_type,company_name';
const PAGE = 40;

/* ---------------- i18n ---------------- */
const T = {
  en: { favorites: 'Favorites', messages: 'Messages', login: 'Log in', postAd: 'Post an ad', allCats: 'All categories', find: 'Find', searchPh: 'Search for anything', cityPh: 'All India', tagline: 'Buy & sell nearby, safely.', fresh: 'Fresh recommendations', heroH: 'Buy & sell anything near you', heroP: 'Phones, bikes, furniture, jobs and more — from people in your city. Chat safely, number stays hidden.', heroS1: 'Free to post', heroS2: 'Number hidden', heroS3: 'Nearby first', allIndia: 'All India', noAds: 'No ads found', tryOther: 'Try another search or category.', price: 'Price', from: 'from', to: 'to', city: 'City', sort: 'Sort', newest: 'Newest', cheap: 'Cheapest', exp: 'Most expensive', apply: 'Show ads', reset: 'Reset', loadMore: 'Show more', showPhone: 'Show phone number', write: 'Write a message', specs: 'Characteristics', desc: 'Description', location: 'Location', similar: 'Similar ads', seller: 'Seller', onByzlo: 'On Byzlo since', verified: 'Verified', negotiable: 'Negotiable', views: 'views', posted: 'Posted', reviews: 'reviews', noReviews: 'No reviews yet', sellerAds: 'Ads by this seller', share: 'Share', copied: 'Link copied', loginTitle: 'Log in or sign up', email: 'Email', sendCode: 'Get code', code: 'Code from email', verify: 'Log in', codeSent: 'We sent a code to', logout: 'Log out', myAds: 'My ads', active: 'Active', sold: 'Sold', needLogin: 'Please log in first', noChats: 'No messages yet', typeMsg: 'Write a message…', send: 'Send', offer: 'Offer', accepted: 'accepted', declined: 'declined', pending: 'pending', ownAd: 'This is your ad', noFav: 'No favorites yet', favHint: 'Tap ♡ on any ad to save it here.', photos: 'Photos', addPhoto: 'Add photo', category: 'Category', chooseCat: 'Choose category', title: 'Title', titlePh: 'e.g. iPhone 13, 128 GB', description: 'Description', descPh: 'Condition, reason for selling, what is included…', priceInr: 'Price, ₹', place: 'Location', placePh: 'Start typing your city or area', publish: 'Publish ad', publishing: 'Publishing…', published: 'Ad published! It will appear after a quick check.', required: 'Please fill in the required fields', pickPlace: 'Pick a location from the list', select: 'Select', yes: 'Yes', no: 'No', phoneHidden: 'The seller prefers chat. Write a message instead.', backToChats: '← All chats', today: 'Today', yesterday: 'Yesterday', results: 'ads', inCat: 'in', home: 'Home', profile: 'Profile', getApp: 'Byzlo app — coming soon on iOS & Android', report: 'Never pay in advance to strangers. Meet in public places.' },
  hi: { favorites: 'पसंदीदा', messages: 'संदेश', login: 'लॉग इन', postAd: 'विज्ञापन डालें', allCats: 'सभी कैटेगरी', find: 'खोजें', searchPh: 'कुछ भी खोजें', cityPh: 'पूरा भारत', tagline: 'पास में खरीदें और बेचें, सुरक्षित।', fresh: 'नए विज्ञापन', heroH: 'अपने पास कुछ भी खरीदें और बेचें', heroP: 'फ़ोन, बाइक, फ़र्नीचर, नौकरी और बहुत कुछ — आपके शहर के लोगों से। सुरक्षित चैट, नंबर छिपा रहता है।', heroS1: 'मुफ़्त विज्ञापन', heroS2: 'नंबर छिपा', heroS3: 'पास वाले पहले', allIndia: 'पूरा भारत', noAds: 'कोई विज्ञापन नहीं मिला', tryOther: 'दूसरी खोज या कैटेगरी आज़माएँ।', price: 'कीमत', from: 'से', to: 'तक', city: 'शहर', sort: 'क्रम', newest: 'सबसे नए', cheap: 'सबसे सस्ते', exp: 'सबसे महंगे', apply: 'विज्ञापन दिखाएँ', reset: 'रीसेट', loadMore: 'और दिखाएँ', showPhone: 'फ़ोन नंबर दिखाएँ', write: 'संदेश लिखें', specs: 'विशेषताएँ', desc: 'विवरण', location: 'स्थान', similar: 'मिलते-जुलते विज्ञापन', seller: 'विक्रेता', onByzlo: 'Byzlo पर से', verified: 'वेरिफ़ाइड', negotiable: 'मोलभाव संभव', views: 'बार देखा गया', posted: 'पोस्ट किया', reviews: 'समीक्षाएँ', noReviews: 'अभी कोई समीक्षा नहीं', sellerAds: 'इस विक्रेता के विज्ञापन', share: 'शेयर करें', copied: 'लिंक कॉपी हो गया', loginTitle: 'लॉग इन या साइन अप', email: 'ईमेल', sendCode: 'कोड पाएँ', code: 'ईमेल में आया कोड', verify: 'लॉग इन करें', codeSent: 'हमने कोड भेजा है:', logout: 'लॉग आउट', myAds: 'मेरे विज्ञापन', active: 'सक्रिय', sold: 'बिक गया', needLogin: 'पहले लॉग इन करें', noChats: 'अभी कोई संदेश नहीं', typeMsg: 'संदेश लिखें…', send: 'भेजें', offer: 'ऑफ़र', accepted: 'स्वीकार', declined: 'अस्वीकार', pending: 'बाकी', ownAd: 'यह आपका विज्ञापन है', noFav: 'अभी कुछ पसंदीदा नहीं', favHint: 'किसी भी विज्ञापन पर ♡ दबाकर यहाँ सेव करें।', photos: 'फ़ोटो', addPhoto: 'फ़ोटो जोड़ें', category: 'कैटेगरी', chooseCat: 'कैटेगरी चुनें', title: 'शीर्षक', titlePh: 'जैसे iPhone 13, 128 GB', description: 'विवरण', descPh: 'हालत, बेचने का कारण, साथ में क्या है…', priceInr: 'कीमत, ₹', place: 'स्थान', placePh: 'अपना शहर या इलाका लिखें', publish: 'विज्ञापन प्रकाशित करें', publishing: 'प्रकाशित हो रहा है…', published: 'विज्ञापन प्रकाशित! जाँच के बाद दिखेगा।', required: 'ज़रूरी जानकारी भरें', pickPlace: 'सूची से स्थान चुनें', select: 'चुनें', yes: 'हाँ', no: 'नहीं', phoneHidden: 'विक्रेता चैट पसंद करते हैं। संदेश लिखें।', backToChats: '← सभी चैट', today: 'आज', yesterday: 'कल', results: 'विज्ञापन', inCat: 'में', home: 'होम', profile: 'प्रोफ़ाइल', getApp: 'Byzlo ऐप — जल्द iOS और Android पर', report: 'अजनबियों को पहले पैसे न भेजें। सार्वजनिक जगह पर मिलें।' },
  hinglish: { favorites: 'Favorites', messages: 'Messages', login: 'Log in', postAd: 'Ad daalo', allCats: 'Saari categories', find: 'Dhoondo', searchPh: 'Kuch bhi dhoondo', cityPh: 'Poora India', tagline: 'Paas mein khareedo aur becho, safely.', fresh: 'Naye ads aapke liye', heroH: 'Apne paas kuch bhi kharido-becho', heroP: 'Phone, bike, furniture, jobs aur bahut kuch — apne shehar ke logon se. Safe chat, number chhupa rehta hai.', heroS1: 'Ad daalna free', heroS2: 'Number hidden', heroS3: 'Paas wale pehle', allIndia: 'Poora India', noAds: 'Koi ad nahi mila', tryOther: 'Koi aur search ya category try karo.', price: 'Price', from: 'se', to: 'tak', city: 'Shehar', sort: 'Sort', newest: 'Sabse naye', cheap: 'Sabse saste', exp: 'Sabse mehenge', apply: 'Ads dikhao', reset: 'Reset', loadMore: 'Aur dikhao', showPhone: 'Phone number dikhao', write: 'Message likho', specs: 'Details', desc: 'Description', location: 'Location', similar: 'Milte-julte ads', seller: 'Seller', onByzlo: 'Byzlo pe since', verified: 'Verified', negotiable: 'Mol-bhav ho sakta hai', views: 'views', posted: 'Post kiya', reviews: 'reviews', noReviews: 'Abhi koi review nahi', sellerAds: 'Is seller ke ads', share: 'Share karo', copied: 'Link copy ho gaya', loginTitle: 'Log in ya sign up', email: 'Email', sendCode: 'Code bhejo', code: 'Email wala code', verify: 'Log in karo', codeSent: 'Code bhej diya:', logout: 'Log out', myAds: 'Mere ads', active: 'Active', sold: 'Bik gaya', needLogin: 'Pehle log in karo', noChats: 'Abhi koi message nahi', typeMsg: 'Message likho…', send: 'Bhejo', offer: 'Offer', accepted: 'accept hua', declined: 'reject hua', pending: 'pending', ownAd: 'Ye aapka ad hai', noFav: 'Abhi koi favorite nahi', favHint: 'Kisi bhi ad pe ♡ dabao, yahan save ho jayega.', photos: 'Photos', addPhoto: 'Photo add karo', category: 'Category', chooseCat: 'Category chuno', title: 'Title', titlePh: 'jaise iPhone 13, 128 GB', description: 'Description', descPh: 'Condition, kyun bech rahe ho, saath mein kya milega…', priceInr: 'Price, ₹', place: 'Location', placePh: 'Apna shehar ya area likho', publish: 'Ad publish karo', publishing: 'Publish ho raha hai…', published: 'Ad publish ho gaya! Check ke baad dikhega.', required: 'Zaroori fields bharo', pickPlace: 'List se location chuno', select: 'Chuno', yes: 'Haan', no: 'Nahi', phoneHidden: 'Seller chat prefer karte hain. Message likho.', backToChats: '← Saari chats', today: 'Aaj', yesterday: 'Kal', results: 'ads', inCat: 'mein', home: 'Home', profile: 'Profile', getApp: 'Byzlo app — jaldi iOS aur Android pe', report: 'Anjaan logon ko advance paise mat bhejo. Public jagah pe milo.' },
  ta: {"favorites": "பிடித்தவை", "messages": "செய்திகள்", "login": "உள்நுழை", "postAd": "விளம்பரம் இடு", "allCats": "அனைத்து வகைகள்", "find": "தேடு", "searchPh": "எதையும் தேடுங்கள்", "cityPh": "முழு இந்தியா", "tagline": "அருகில் பாதுகாப்பாக வாங்கவும் விற்கவும்.", "fresh": "புதிய பரிந்துரைகள்", "heroH": "உங்கள் அருகில் எதையும் வாங்கவும் விற்கவும்", "heroP": "போன், பைக், பர்னிச்சர், வேலை மற்றும் பல — உங்கள் நகர மக்களிடமிருந்து. பாதுகாப்பாக அரட்டை செய்யுங்கள், எண் மறைக்கப்படும்.", "heroS1": "இலவசமாக விளம்பரம்", "heroS2": "எண் மறைக்கப்படும்", "heroS3": "அருகிலுள்ளவை முதலில்", "allIndia": "முழு இந்தியா", "noAds": "விளம்பரங்கள் இல்லை", "tryOther": "வேறு தேடல் அல்லது வகையை முயற்சிக்கவும்.", "price": "விலை", "from": "முதல்", "to": "வரை", "city": "நகரம்", "sort": "வரிசை", "newest": "புதியவை", "cheap": "குறைந்த விலை", "exp": "அதிக விலை", "apply": "விளம்பரங்களைக் காட்டு", "reset": "மீட்டமை", "loadMore": "மேலும் காட்டு", "showPhone": "போன் எண்ணைக் காட்டு", "write": "செய்தி எழுது", "specs": "விவரங்கள்", "desc": "விளக்கம்", "location": "இடம்", "similar": "இதே போன்ற விளம்பரங்கள்", "seller": "விற்பவர்", "onByzlo": "Byzlo-வில் இருந்து", "verified": "சரிபார்க்கப்பட்டது", "negotiable": "பேரம் பேசலாம்", "views": "பார்வைகள்", "posted": "இடப்பட்டது", "reviews": "மதிப்புரைகள்", "noReviews": "இன்னும் மதிப்புரைகள் இல்லை", "sellerAds": "இந்த விற்பவரின் விளம்பரங்கள்", "share": "பகிர்", "copied": "இணைப்பு நகலெடுக்கப்பட்டது", "loginTitle": "உள்நுழை அல்லது பதிவு செய்", "email": "மின்னஞ்சல்", "sendCode": "குறியீடு பெறு", "code": "மின்னஞ்சல் குறியீடு", "verify": "உள்நுழை", "codeSent": "குறியீடு அனுப்பப்பட்டது:", "logout": "வெளியேறு", "myAds": "என் விளம்பரங்கள்", "active": "செயலில்", "sold": "விற்கப்பட்டது", "needLogin": "முதலில் உள்நுழையவும்", "noChats": "இன்னும் செய்திகள் இல்லை", "typeMsg": "செய்தி எழுதுங்கள்…", "send": "அனுப்பு", "offer": "சலுகை", "accepted": "ஏற்கப்பட்டது", "declined": "நிராகரிக்கப்பட்டது", "pending": "நிலுவையில்", "ownAd": "இது உங்கள் விளம்பரம்", "noFav": "இன்னும் பிடித்தவை இல்லை", "favHint": "சேமிக்க எந்த விளம்பரத்திலும் ♡ அழுத்தவும்.", "photos": "படங்கள்", "addPhoto": "படம் சேர்", "category": "வகை", "chooseCat": "வகையைத் தேர்ந்தெடு", "title": "தலைப்பு", "titlePh": "எ.கா. iPhone 13, 128 GB", "description": "விளக்கம்", "descPh": "நிலை, விற்கும் காரணம், என்னென்ன உள்ளது…", "priceInr": "விலை, ₹", "place": "இடம்", "placePh": "உங்கள் நகரம் அல்லது பகுதியை தட்டச்சு செய்யவும்", "publish": "விளம்பரத்தை வெளியிடு", "publishing": "வெளியிடுகிறது…", "published": "விளம்பரம் வெளியிடப்பட்டது! சிறு சோதனைக்குப் பின் தெரியும்.", "required": "தேவையான புலங்களை நிரப்பவும்", "pickPlace": "பட்டியலிலிருந்து இடத்தைத் தேர்ந்தெடுக்கவும்", "select": "தேர்ந்தெடு", "yes": "ஆம்", "no": "இல்லை", "phoneHidden": "விற்பவர் அரட்டையை விரும்புகிறார். செய்தி எழுதுங்கள்.", "backToChats": "← அனைத்து அரட்டைகள்", "today": "இன்று", "yesterday": "நேற்று", "results": "விளம்பரங்கள்", "inCat": "இல்", "home": "முகப்பு", "profile": "சுயவிவரம்", "getApp": "Byzlo செயலி — விரைவில் iOS & Android-ல்", "report": "அந்நியர்களுக்கு முன்பணம் செலுத்த வேண்டாம். பொது இடங்களில் சந்தியுங்கள்.", "askPrice": "விலை கேளுங்கள்"},
  te: {"favorites": "ఇష్టమైనవి", "messages": "సందేశాలు", "login": "లాగిన్", "postAd": "ప్రకటన పెట్టండి", "allCats": "అన్ని వర్గాలు", "find": "వెతకండి", "searchPh": "ఏదైనా వెతకండి", "cityPh": "మొత్తం భారతదేశం", "tagline": "దగ్గర్లో సురక్షితంగా కొనండి, అమ్మండి.", "fresh": "కొత్త సిఫార్సులు", "heroH": "మీ దగ్గర్లో ఏదైనా కొనండి, అమ్మండి", "heroP": "ఫోన్లు, బైక్‌లు, ఫర్నిచర్, ఉద్యోగాలు ఇంకా ఎన్నో — మీ నగర ప్రజల నుండి. సురక్షితంగా చాట్ చేయండి, నంబర్ దాచబడుతుంది.", "heroS1": "ఉచితంగా పోస్ట్", "heroS2": "నంబర్ దాచబడుతుంది", "heroS3": "దగ్గరివి ముందు", "allIndia": "మొత్తం భారతదేశం", "noAds": "ప్రకటనలు లేవు", "tryOther": "వేరే శోధన లేదా వర్గం ప్రయత్నించండి.", "price": "ధర", "from": "నుండి", "to": "వరకు", "city": "నగరం", "sort": "క్రమం", "newest": "కొత్తవి", "cheap": "తక్కువ ధర", "exp": "ఎక్కువ ధర", "apply": "ప్రకటనలు చూపించు", "reset": "రీసెట్", "loadMore": "మరిన్ని చూపించు", "showPhone": "ఫోన్ నంబర్ చూపించు", "write": "సందేశం రాయండి", "specs": "వివరాలు", "desc": "వివరణ", "location": "ప్రదేశం", "similar": "ఇలాంటి ప్రకటనలు", "seller": "అమ్మకందారు", "onByzlo": "Byzlo లో నుండి", "verified": "ధృవీకరించబడింది", "negotiable": "బేరం చేయొచ్చు", "views": "వీక్షణలు", "posted": "పోస్ట్ చేసింది", "reviews": "సమీక్షలు", "noReviews": "ఇంకా సమీక్షలు లేవు", "sellerAds": "ఈ అమ్మకందారు ప్రకటనలు", "share": "షేర్", "copied": "లింక్ కాపీ అయింది", "loginTitle": "లాగిన్ లేదా సైన్ అప్", "email": "ఇమెయిల్", "sendCode": "కోడ్ పొందండి", "code": "ఇమెయిల్ కోడ్", "verify": "లాగిన్", "codeSent": "కోడ్ పంపాము:", "logout": "లాగ్ అవుట్", "myAds": "నా ప్రకటనలు", "active": "యాక్టివ్", "sold": "అమ్ముడైంది", "needLogin": "ముందుగా లాగిన్ చేయండి", "noChats": "ఇంకా సందేశాలు లేవు", "typeMsg": "సందేశం రాయండి…", "send": "పంపు", "offer": "ఆఫర్", "accepted": "ఆమోదించబడింది", "declined": "తిరస్కరించబడింది", "pending": "పెండింగ్", "ownAd": "ఇది మీ ప్రకటన", "noFav": "ఇంకా ఇష్టమైనవి లేవు", "favHint": "సేవ్ చేయడానికి ఏ ప్రకటనపైనా ♡ నొక్కండి.", "photos": "ఫోటోలు", "addPhoto": "ఫోటో జోడించు", "category": "వర్గం", "chooseCat": "వర్గం ఎంచుకోండి", "title": "శీర్షిక", "titlePh": "ఉదా. iPhone 13, 128 GB", "description": "వివరణ", "descPh": "స్థితి, అమ్మడానికి కారణం, ఏమేమి ఉన్నాయి…", "priceInr": "ధర, ₹", "place": "ప్రదేశం", "placePh": "మీ నగరం లేదా ప్రాంతం టైప్ చేయండి", "publish": "ప్రకటన ప్రచురించు", "publishing": "ప్రచురిస్తోంది…", "published": "ప్రకటన ప్రచురించబడింది! చిన్న తనిఖీ తర్వాత కనిపిస్తుంది.", "required": "అవసరమైన వివరాలు నింపండి", "pickPlace": "జాబితా నుండి ప్రదేశం ఎంచుకోండి", "select": "ఎంచుకోండి", "yes": "అవును", "no": "కాదు", "phoneHidden": "అమ్మకందారు చాట్‌ను ఇష్టపడతారు. సందేశం రాయండి.", "backToChats": "← అన్ని చాట్‌లు", "today": "ఈరోజు", "yesterday": "నిన్న", "results": "ప్రకటనలు", "inCat": "లో", "home": "హోమ్", "profile": "ప్రొఫైల్", "getApp": "Byzlo యాప్ — త్వరలో iOS & Android లో", "report": "అపరిచితులకు ముందుగా డబ్బు చెల్లించకండి. బహిరంగ ప్రదేశాల్లో కలవండి.", "askPrice": "ధర అడగండి"},
  bn: {"favorites": "পছন্দের", "messages": "বার্তা", "login": "লগ ইন", "postAd": "বিজ্ঞাপন দিন", "allCats": "সব বিভাগ", "find": "খুঁজুন", "searchPh": "যেকোনো কিছু খুঁজুন", "cityPh": "সারা ভারত", "tagline": "কাছাকাছি নিরাপদে কিনুন ও বেচুন।", "fresh": "নতুন সুপারিশ", "heroH": "আপনার কাছাকাছি যেকোনো কিছু কিনুন ও বেচুন", "heroP": "ফোন, বাইক, আসবাব, চাকরি এবং আরও অনেক কিছু — আপনার শহরের মানুষের কাছ থেকে। নিরাপদে চ্যাট করুন, নম্বর লুকানো থাকে।", "heroS1": "বিনামূল্যে পোস্ট", "heroS2": "নম্বর লুকানো", "heroS3": "কাছেরগুলো আগে", "allIndia": "সারা ভারত", "noAds": "কোনো বিজ্ঞাপন পাওয়া যায়নি", "tryOther": "অন্য অনুসন্ধান বা বিভাগ চেষ্টা করুন।", "price": "দাম", "from": "থেকে", "to": "পর্যন্ত", "city": "শহর", "sort": "সাজান", "newest": "নতুন", "cheap": "সবচেয়ে সস্তা", "exp": "সবচেয়ে দামি", "apply": "বিজ্ঞাপন দেখান", "reset": "রিসেট", "loadMore": "আরও দেখান", "showPhone": "ফোন নম্বর দেখান", "write": "বার্তা লিখুন", "specs": "বৈশিষ্ট্য", "desc": "বিবরণ", "location": "অবস্থান", "similar": "একই রকম বিজ্ঞাপন", "seller": "বিক্রেতা", "onByzlo": "Byzlo-তে আছেন", "verified": "যাচাইকৃত", "negotiable": "দরদাম চলবে", "views": "বার দেখা", "posted": "পোস্ট করা", "reviews": "রিভিউ", "noReviews": "এখনও কোনো রিভিউ নেই", "sellerAds": "এই বিক্রেতার বিজ্ঞাপন", "share": "শেয়ার", "copied": "লিংক কপি হয়েছে", "loginTitle": "লগ ইন বা সাইন আপ", "email": "ইমেল", "sendCode": "কোড পান", "code": "ইমেলের কোড", "verify": "লগ ইন", "codeSent": "কোড পাঠানো হয়েছে:", "logout": "লগ আউট", "myAds": "আমার বিজ্ঞাপন", "active": "সক্রিয়", "sold": "বিক্রি হয়েছে", "needLogin": "আগে লগ ইন করুন", "noChats": "এখনও কোনো বার্তা নেই", "typeMsg": "বার্তা লিখুন…", "send": "পাঠান", "offer": "অফার", "accepted": "গৃহীত", "declined": "প্রত্যাখ্যাত", "pending": "অপেক্ষমাণ", "ownAd": "এটি আপনার বিজ্ঞাপন", "noFav": "এখনও কোনো পছন্দ নেই", "favHint": "সেভ করতে যেকোনো বিজ্ঞাপনে ♡ চাপুন।", "photos": "ছবি", "addPhoto": "ছবি যোগ করুন", "category": "বিভাগ", "chooseCat": "বিভাগ বেছে নিন", "title": "শিরোনাম", "titlePh": "যেমন iPhone 13, 128 GB", "description": "বিবরণ", "descPh": "অবস্থা, বিক্রির কারণ, কী কী সঙ্গে আছে…", "priceInr": "দাম, ₹", "place": "অবস্থান", "placePh": "আপনার শহর বা এলাকা লিখতে শুরু করুন", "publish": "বিজ্ঞাপন প্রকাশ করুন", "publishing": "প্রকাশ হচ্ছে…", "published": "বিজ্ঞাপন প্রকাশিত! একটি দ্রুত যাচাইয়ের পরে দেখা যাবে।", "required": "প্রয়োজনীয় ঘরগুলো পূরণ করুন", "pickPlace": "তালিকা থেকে অবস্থান বেছে নিন", "select": "বেছে নিন", "yes": "হ্যাঁ", "no": "না", "phoneHidden": "বিক্রেতা চ্যাট পছন্দ করেন। বার্তা লিখুন।", "backToChats": "← সব চ্যাট", "today": "আজ", "yesterday": "গতকাল", "results": "বিজ্ঞাপন", "inCat": "-এ", "home": "হোম", "profile": "প্রোফাইল", "getApp": "Byzlo অ্যাপ — শীঘ্রই iOS ও Android-এ", "report": "অচেনা কাউকে আগে টাকা দেবেন না। প্রকাশ্য জায়গায় দেখা করুন।", "askPrice": "দাম জিজ্ঞাসা করুন"},
  mr: {"favorites": "आवडते", "messages": "संदेश", "login": "लॉग इन", "postAd": "जाहिरात टाका", "allCats": "सर्व श्रेणी", "find": "शोधा", "searchPh": "काहीही शोधा", "cityPh": "संपूर्ण भारत", "tagline": "जवळपास सुरक्षितपणे खरेदी-विक्री करा.", "fresh": "नवीन शिफारसी", "heroH": "तुमच्या जवळ काहीही खरेदी-विक्री करा", "heroP": "फोन, बाइक, फर्निचर, नोकऱ्या आणि बरेच काही — तुमच्या शहरातील लोकांकडून. सुरक्षित चॅट करा, नंबर लपलेला राहतो.", "heroS1": "मोफत जाहिरात", "heroS2": "नंबर लपलेला", "heroS3": "जवळचे आधी", "allIndia": "संपूर्ण भारत", "noAds": "जाहिराती सापडल्या नाहीत", "tryOther": "दुसरा शोध किंवा श्रेणी वापरून पहा.", "price": "किंमत", "from": "पासून", "to": "पर्यंत", "city": "शहर", "sort": "क्रम", "newest": "नवीन", "cheap": "सर्वात स्वस्त", "exp": "सर्वात महाग", "apply": "जाहिराती दाखवा", "reset": "रीसेट", "loadMore": "आणखी दाखवा", "showPhone": "फोन नंबर दाखवा", "write": "संदेश लिहा", "specs": "वैशिष्ट्ये", "desc": "वर्णन", "location": "ठिकाण", "similar": "तत्सम जाहिराती", "seller": "विक्रेता", "onByzlo": "Byzlo वर पासून", "verified": "सत्यापित", "negotiable": "किंमत कमी-जास्त होईल", "views": "वेळा पाहिले", "posted": "टाकली", "reviews": "पुनरावलोकने", "noReviews": "अजून पुनरावलोकने नाहीत", "sellerAds": "या विक्रेत्याच्या जाहिराती", "share": "शेअर", "copied": "लिंक कॉपी झाली", "loginTitle": "लॉग इन किंवा साइन अप", "email": "ईमेल", "sendCode": "कोड मिळवा", "code": "ईमेलमधील कोड", "verify": "लॉग इन", "codeSent": "कोड पाठवला:", "logout": "लॉग आउट", "myAds": "माझ्या जाहिराती", "active": "सक्रिय", "sold": "विकले", "needLogin": "आधी लॉग इन करा", "noChats": "अजून संदेश नाहीत", "typeMsg": "संदेश लिहा…", "send": "पाठवा", "offer": "ऑफर", "accepted": "स्वीकारले", "declined": "नाकारले", "pending": "प्रलंबित", "ownAd": "ही तुमची जाहिरात आहे", "noFav": "अजून आवडते नाहीत", "favHint": "सेव्ह करण्यासाठी कोणत्याही जाहिरातीवर ♡ दाबा.", "photos": "फोटो", "addPhoto": "फोटो जोडा", "category": "श्रेणी", "chooseCat": "श्रेणी निवडा", "title": "शीर्षक", "titlePh": "उदा. iPhone 13, 128 GB", "description": "वर्णन", "descPh": "स्थिती, विकण्याचे कारण, सोबत काय आहे…", "priceInr": "किंमत, ₹", "place": "ठिकाण", "placePh": "तुमचे शहर किंवा भाग टाइप करा", "publish": "जाहिरात प्रकाशित करा", "publishing": "प्रकाशित होत आहे…", "published": "जाहिरात प्रकाशित! थोड्या तपासणीनंतर दिसेल.", "required": "आवश्यक माहिती भरा", "pickPlace": "यादीतून ठिकाण निवडा", "select": "निवडा", "yes": "हो", "no": "नाही", "phoneHidden": "विक्रेत्याला चॅट आवडते. संदेश लिहा.", "backToChats": "← सर्व चॅट", "today": "आज", "yesterday": "काल", "results": "जाहिराती", "inCat": "मध्ये", "home": "मुख्यपृष्ठ", "profile": "प्रोफाइल", "getApp": "Byzlo ॲप — लवकरच iOS आणि Android वर", "report": "अनोळखी लोकांना आधी पैसे देऊ नका. सार्वजनिक ठिकाणी भेटा.", "askPrice": "किंमत विचारा"}
};
let lang = localStorage.getItem('soko-lang') || 'en';
// Filter-panel words (Avito-style lists).
Object.entries({
  en: { meetSafe: 'Byzlo never asks you to pay for an item through the site. Meet the seller, check the item, then pay them directly.', any: 'Any', pickFirst: 'choose first', typeName: 'Type a name', popular: 'Popular', showAll: 'Show all', collapse: 'Collapse', showMore: 'Show more', allLink: 'All', moreLink: 'More' },
  hi: { meetSafe: 'Byzlo कभी भी सामान का पैसा साइट से नहीं लेता। विक्रेता से मिलें, सामान जाँचें, फिर सीधे उन्हें भुगतान करें।', any: 'कोई भी', pickFirst: 'पहले चुनें', typeName: 'नाम लिखें', popular: 'लोकप्रिय', showAll: 'सभी दिखाएँ', collapse: 'छोटा करें', showMore: 'और दिखाएँ', allLink: 'सभी', moreLink: 'और' },
  hinglish: { meetSafe: 'Byzlo kabhi saamaan ka paisa site se nahi leta. Seller se milo, saamaan check karo, phir seedha unko pay karo.', any: 'Koi bhi', pickFirst: 'pehle chuno', typeName: 'Naam likho', popular: 'Popular', showAll: 'Sab dikhao', collapse: 'Band karo', showMore: 'Aur dikhao', allLink: 'Sab', moreLink: 'Aur' },
  ta: { any: 'ஏதேனும்', pickFirst: 'முதலில் தேர்வு செய்யவும்', typeName: 'பெயரை உள்ளிடவும்', popular: 'பிரபலமானவை', showAll: 'அனைத்தும் காட்டு', collapse: 'சுருக்கு' },
  te: { any: 'ఏదైనా', pickFirst: 'ముందు ఎంచుకోండి', typeName: 'పేరు టైప్ చేయండి', popular: 'ప్రసిద్ధమైనవి', showAll: 'అన్నీ చూపించు', collapse: 'మూసివేయి' },
  bn: { any: 'যেকোনো', pickFirst: 'আগে বেছে নিন', typeName: 'নাম লিখুন', popular: 'জনপ্রিয়', showAll: 'সব দেখান', collapse: 'গুটিয়ে নিন' },
  mr: { any: 'कोणतेही', pickFirst: 'आधी निवडा', typeName: 'नाव लिहा', popular: 'लोकप्रिय', showAll: 'सर्व दाखवा', collapse: 'लहान करा' },
}).forEach(([l, w]) => { T[l] = Object.assign(T[l] || {}, w); });
// WhatsApp contact words.
Object.entries({
  en: { waBtn: 'Ask on WhatsApp', waNA: "This seller doesn't take WhatsApp messages", waRate: 'Too many WhatsApp contacts today. Try tomorrow or use chat.', waFail: "Couldn't open WhatsApp", waTitle: 'WhatsApp contact', waToggle: 'Let buyers contact me on WhatsApp', waHint: 'Logged-in buyers see a WhatsApp button on your ads. Your number is shown only when they tap it.', waNum: 'WhatsApp number', waNumPh: '10-digit mobile number', waSave: 'Save', waSaved: 'WhatsApp settings saved', waBad: 'Enter a valid 10-digit Indian mobile number', waNeed: 'Add your WhatsApp number first', waUsing: 'Using number ending' },
  hi: { waBtn: 'WhatsApp पर पूछें', waNA: 'यह विक्रेता WhatsApp पर मैसेज नहीं लेता', waRate: 'आज बहुत ज़्यादा WhatsApp संपर्क हो गए। कल कोशिश करें या चैट करें।', waFail: 'WhatsApp नहीं खुल सका', waTitle: 'WhatsApp संपर्क', waToggle: 'खरीदार मुझसे WhatsApp पर संपर्क कर सकें', waHint: 'लॉग इन खरीदारों को आपके विज्ञापनों पर WhatsApp बटन दिखेगा। नंबर तभी दिखेगा जब वे बटन दबाएँगे।', waNum: 'WhatsApp नंबर', waNumPh: '10 अंकों का मोबाइल नंबर', waSave: 'सेव करें', waSaved: 'WhatsApp सेटिंग सेव हो गई', waBad: 'सही 10 अंकों का भारतीय मोबाइल नंबर डालें', waNeed: 'पहले अपना WhatsApp नंबर डालें', waUsing: 'इस्तेमाल हो रहा नंबर, अंत में' },
  hinglish: { waBtn: 'WhatsApp pe pucho', waNA: 'Ye seller WhatsApp pe message nahi leta', waRate: 'Aaj bahut zyada WhatsApp contact ho gaye. Kal try karo ya chat karo.', waFail: 'WhatsApp nahi khul paya', waTitle: 'WhatsApp contact', waToggle: 'WhatsApp pe buyers contact kar sakein', waHint: 'Login buyers ko aapke ads pe WhatsApp button dikhega. Number tabhi dikhega jab wo button dabayenge.', waNum: 'WhatsApp number', waNumPh: '10 digit mobile number', waSave: 'Save karo', waSaved: 'WhatsApp setting save ho gayi', waBad: 'Sahi 10 digit Indian mobile number daalo', waNeed: 'Pehle apna WhatsApp number daalo', waUsing: 'Number use ho raha hai, last 4:' },
}).forEach(([l, w]) => { T[l] = Object.assign(T[l] || {}, w); });
const t = (k) => (T[lang] && T[lang][k]) || T.en[k] || k;
const ICONS = new Set(["vehicles", "property", "mobiles", "electronics", "furniture-home", "fashion", "jobs", "services", "pets-animals", "agriculture", "hobbies", "business-industrial", "activities"]);
const ic = (k) => ICONS.has(k) ? `<img src="/img/cat/${k}.webp?v=2" alt="" loading="lazy" width="120" height="120">` : '•';

/* ---------------- helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^https:\/\//i.test(String(u ?? '')) ? esc(u) : '#');

const BADGES = { dost: ['🥉', 'Byzlo Dost'], saathi: ['🥈', 'Byzlo Saathi'], ambassador: ['🥇', 'Byzlo Ambassador'], star: ['💎', 'Byzlo Star'], legend: ['👑', 'Byzlo Legend'] };
const badgeHtml = (b) => (b && BADGES[b] ? `<span class="rbadge">${BADGES[b][0]} ${esc(BADGES[b][1])}</span>` : '');
async function fillBadge(el, uid) { if (!el || !uid) return; try { const { data } = await sb.rpc('referral_badges', { p_users: [uid] }); const b = Array.isArray(data) && data[0] ? data[0].badge : null; if (b) el.innerHTML = badgeHtml(b); } catch {} }
const inr = (n) => (n == null || Number(n) === 0 ? (lang === 'en' ? 'Free / on request' : (T[lang]?.askPrice || 'कीमत पूछें')) : '₹' + Number(n).toLocaleString('en-IN'));
const clean = (s) => String(s || '').replace(/[,()%*\\]/g, ' ').trim();
let toastTimer;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 2600); }
function ago(iso) {
  const d = new Date(iso), now = new Date();
  const days = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
  const hm = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  if (days === 0) return `${t('today')} ${hm}`;
  if (days === 1) return `${t('yesterday')} ${hm}`;
  return d.toLocaleDateString(({hi:'hi-IN',ta:'ta-IN',te:'te-IN',bn:'bn-IN',mr:'mr-IN'}[lang] || 'en-IN'), { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
}
const firstPhoto = (l) => (l.listing_photos || []).filter((p) => p.media_type !== 'video').sort((a, b) => a.sort_order - b.sort_order)[0]?.url;
const place = (l) => [l.locality, l.city].filter(Boolean).join(', ') || l.area || '';
const skelGrid = (n = 12) => `<div class="grid">${Array.from({ length: n }, () => '<div><div class="skel" style="aspect-ratio:4/3"></div><div class="skel" style="height:14px;margin-top:10px;width:80%"></div><div class="skel" style="height:16px;margin-top:8px;width:40%"></div></div>').join('')}</div>`;
function qs() { const h = location.hash.split('?')[1] || ''; return Object.fromEntries(new URLSearchParams(h)); }
function go(path) { location.hash = path; }

/* ---------------- state ---------------- */
let cats = [], catById = {}, catBySlug = {}, user = null, favs = new Set(), channel = null;
let CATI = {};
const catName = (c) => (c ? (lang === 'hi' && c.hi ? c.hi : (CATI[c.slug]?.[lang] || c.name)) : '');
const children = (id) => cats.filter((c) => c.parent_id === id).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
const roots = () => children(null);
function descendants(id) { const out = [id]; for (const c of children(id)) out.push(...descendants(c.id)); return out; }
function chain(id) { const out = []; let c = catById[id]; while (c) { out.unshift(c); c = catById[c.parent_id]; } return out; }

async function loadCatI18n() { try { const r = await fetch('/cat-i18n.json?v=1'); if (r.ok) CATI = await r.json(); } catch {} }
async function loadCats() {
  const { data } = await sb.from('categories').select('id,slug,name,hi,icon,parent_id,sort_order');
  cats = (data || []).map((c) => ({ ...c, parent_id: c.parent_id || null }));
  catById = Object.fromEntries(cats.map((c) => [c.id, c]));
  catBySlug = Object.fromEntries(cats.map((c) => [c.slug, c]));
}
async function loadFavs() {
  favs = new Set();
  if (!user) return;
  const { data } = await sb.from('favorites').select('listing_id').eq('user_id', user.id);
  (data || []).forEach((f) => favs.add(f.listing_id));
}
async function refreshUnread() {
  const b = $('#unread');
  if (!user) { b.hidden = true; return; }
  const { data } = await sb.rpc('my_unread_counts');
  const n = Array.isArray(data) ? data.reduce((s, r) => s + Number(r.unread ?? r.count ?? r.unread_count ?? 0), 0) : 0;
  b.textContent = n; b.hidden = !n;
}

/* ---------------- header / chrome ---------------- */
function applyChrome() {
  document.documentElement.lang = ['hi','ta','te','bn','mr'].includes(lang) ? lang : 'en';
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  $('#q').placeholder = t('searchPh');
  $('#cityIn').placeholder = t('cityPh');
  $('#lang').value = lang;
  $('#acct').textContent = user ? t('profile') : t('login');
  buildCatMenu();
}
function buildCatMenu(activeId) {
  const r = roots();
  const act = activeId || r[0]?.id;
  const subs = children(act);
  $('#catMenu').innerHTML = `<div class="catmenu-in wrap"><div class="cm-roots">${r.map((c) => `<a href="#/c/${c.slug}" data-root="${c.id}" class="${c.id === act ? 'on' : ''}"><span>${ic(c.slug)}</span>${esc(catName(c))}</a>`).join('')}</div>
  <div class="cm-subs"><h4><a href="#/c/${catById[act]?.slug}">${esc(catName(catById[act]))}</a></h4>${subs.map((s) => `<a href="#/c/${s.slug}">${esc(catName(s))}</a>`).join('')}</div></div>`;
  $('#catMenu').querySelectorAll('[data-root]').forEach((a) => a.addEventListener('mouseenter', () => buildCatMenu(a.dataset.root)));
}
$('#catBtn').addEventListener('click', () => { const m = $('#catMenu'); m.hidden = !m.hidden; });
$('#catMenu').addEventListener('click', (e) => { if (e.target.closest('a')) $('#catMenu').hidden = true; });
$('#lang').addEventListener('change', (e) => { lang = e.target.value; localStorage.setItem('soko-lang', lang); applyChrome(); route(); });
$('#searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = new URLSearchParams();
  const q = $('#q').value.trim(), city = $('#cityIn').value.trim();
  if (q) p.set('q', q);
  if (city) { p.set('city', city); localStorage.setItem('soko-city', city); } else localStorage.removeItem('soko-city');
  const cur = location.hash.match(/^#\/c\/([^?]+)/);
  go(`${cur ? '/c/' + cur[1] : '/s'}?${p}`);
});

/* ---------------- listing cards ---------------- */
function card(l) {
  const ph = firstPhoto(l);
  const promoted = l.promote_tier && l.promote_tier !== 'free';
  return `<a class="card ${l.promote_tier === 'highlight' ? 'hl' : ''}" href="#/ad/${l.id}">
    <div class="ph" ${ph ? `style="background-image:url('${esc(ph)}')"` : ''}>${ph ? '' : '<div class="noph">📷</div>'}</div>
    ${promoted ? '<span class="tag">TOP</span>' : ''}
    <button class="heart ${favs.has(l.id) ? 'on' : ''}" data-fav="${l.id}" aria-label="favorite">${favs.has(l.id) ? '♥' : '♡'}</button>
    <div class="ti">${esc(l.title)}</div>
    <div class="pr">${inr(l.price)}</div>
    <div class="lo">${esc(place(l))}</div>
    <div class="lo">${ago(l.created_at)}</div>
  </a>`;
}
document.addEventListener('click', async (e) => {
  const h = e.target.closest('[data-fav]');
  if (!h) return;
  e.preventDefault(); e.stopPropagation();
  if (!user) { toast(t('needLogin')); go('/login?next=' + encodeURIComponent(location.hash.slice(1))); return; }
  const id = h.dataset.fav;
  const on = favs.has(id);
  if (on) { favs.delete(id); await sb.from('favorites').delete().eq('user_id', user.id).eq('listing_id', id); }
  else { favs.add(id); await sb.from('favorites').insert({ user_id: user.id, listing_id: id }); }
  document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => { b.classList.toggle('on', !on); b.textContent = b.dataset.big ? (!on ? '♥ ' + t('favorites') : '♡ ' + t('favorites')) : (!on ? '♥' : '♡'); });
});

function baseQuery() {
  return sb.from('listings').select(LISTING_COLS, { count: 'exact' }).eq('status', 'active');
}
function sortQuery(q, sort) {
  if (sort === 'cheap') return q.order('price', { ascending: true });
  if (sort === 'exp') return q.order('price', { ascending: false });
  return q.order('created_at', { ascending: false });
}

/* ---------------- views ---------------- */
async function viewHome() {
  document.title = 'Byzlo — Buy & sell nearby in India';
  const city = localStorage.getItem('soko-city');
  app.innerHTML = `<div class="hg"><section class="hero3d"><div class="h3-txt"><h1>${t('heroH')}</h1><p>${t('heroP')}</p><div class="h3-btns"><a class="btn btn-primary" href="#/post">${t('postAd')}</a><a class="btn h3-ghost" href="#/" onclick="document.querySelector('#q')?.focus();return false">${t('find')}</a></div><div class="h3-stats"><span>✓ ${t('heroS1')}</span><span>✓ ${t('heroS2')}</span><span>✓ ${t('heroS3')}</span></div></div><img class="h3-img" src="/img/hero.webp" alt="" width="900" height="764"></section><div class="cats">${roots().map((c) => `<a class="cat" href="#/c/${c.slug}"><span class="lbl">${esc(catName(c))}</span><span class="ic">${ic(c.slug)}</span></a>`).join('')}<a class="cat all" href="#/post"><span class="lbl">${t('postAd')}</span><span class="ic">＋</span></a></div>
  <h2>${t('fresh')}${city ? ' · ' + esc(city) : ''}</h2><div id="feed">${skelGrid()}</div><section class="g-cta"><div><b>${t('heroH')}</b><span>✓ ${t('heroS1')} · ✓ ${t('heroS2')} · ✓ ${t('heroS3')}</span></div><a class="btn" href="#/post">${t('postAd')}</a></section></div>`;
  await renderList($('#feed'), { city });
}

async function renderList(el, { catIds, q, city, pmin, pmax, sort, sellerId, title, catId, specs, ranges } = {}, offset = 0, append = false) {
  let query = baseQuery();
  // Category field filters (brand/model/size… and ranges) go through feed_search.
  const smart = (q && clean(q)) || (catId && ((specs && Object.keys(specs).length) || (ranges && Object.keys(ranges).length)));
  if (smart) {
    // Same search as the app: brand/model details, spelling mistakes (hundai → Hyundai), Hindi words.
    const { data: hits, error: e1 } = await sb.rpc('feed_search', { p_cat: catId || null, p_q: (q && clean(q)) || null, p_specs: specs || {}, p_ranges: ranges || {}, p_sort: 'date', p_limit: 500, p_offset: 0 });
    if (e1) { el.innerHTML = `<div class="empty">⚠️ ${esc(e1.message)}</div>`; return; }
    const ids = (hits || []).map((h) => h.id);
    query = query.in('id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']);
  }
  if (catIds) query = query.in('category_id', catIds);
  if (sellerId) query = query.eq('seller_id', sellerId);
  if (city) query = query.ilike('city', `%${clean(city)}%`);
  if (pmin) query = query.gte('price', Number(pmin));
  if (pmax) query = query.lte('price', Number(pmax));
  // text search handled by feed_search above
  query = sortQuery(query, sort).range(offset, offset + PAGE - 1);
  const { data, count, error } = await query;
  if (error) { el.innerHTML = `<div class="empty">⚠️ ${esc(error.message)}</div>`; return; }
  const rows = data || [];
  if (!append && rows.length === 0) { el.innerHTML = `<div class="empty"><div style="font-size:42px">🔍</div><h3>${t('noAds')}</h3><p>${t('tryOther')}</p></div>`; return; }
  const html = rows.map(card).join('');
  if (append) { el.querySelector('.grid').insertAdjacentHTML('beforeend', html); el.querySelector('.more')?.remove(); }
  else el.innerHTML = `${title ? `<p class="muted">${count ?? rows.length} ${t('results')}</p>` : ''}<div class="grid">${html}</div>`;
  if (count != null && offset + rows.length < count) {
    el.insertAdjacentHTML('beforeend', `<div class="more" style="text-align:center;margin:26px 0"><button class="btn btn-ghost">${t('loadMore')}</button></div>`);
    el.querySelector('.more button').onclick = () => renderList(el, { catIds, q, city, pmin, pmax, sort, sellerId, catId, specs, ranges }, offset + PAGE, true);
  }
}


/* ---------------- category hub (Avito "Транспорт" style) ---------------- */
const SUB_IMG = {"cars": "vehicles", "vintage-cars": "vehicles", "motorcycles": "motorcycles", "sports-bikes": "motorcycles", "motorcycles-vehicles": "motorcycles", "bikes-scooters": "scooters", "scooters": "scooters", "commercial": "trucks", "commercial-vehicles": "trucks", "trucks": "trucks", "buses": "trucks", "construction-vehicles": "trucks", "auto-rickshaw": "auto-rickshaw", "spare-parts-accessories": "spare-parts", "vehicle-spares": "spare-parts", "tyres": "spare-parts", "bike-spare-parts": "spare-parts", "car-care": "spare-parts", "car-electronics": "spare-parts", "helmets": "spare-parts", "bicycles": "bicycles", "cycles": "bicycles", "bikes-cycles": "bicycles", "mountain-bikes": "bicycles", "kids-cycles": "bicycles", "electric-cycles": "bicycles", "cycle-accessories": "bicycles", "tractors": "agriculture", "tractors-implements": "agriculture", "mobile-phones": "mobiles", "tablets": "mobiles", "smartwatches": "mobiles", "mobile-accessories": "mobiles", "accessories": "mobiles", "appliances": "appliances", "appliances-group": "appliances", "washing-machine": "appliances", "refrigerator": "appliances", "fridge-ac-washing": "appliances", "ac": "appliances", "kitchen-appliances": "appliances", "microwave": "appliances", "tvs": "tv", "tv-video": "tv", "tv-audio-video": "tv", "projectors": "tv", "home-theatre": "tv", "laptops": "electronics", "computers-laptops": "electronics", "monitors": "electronics", "desktops": "electronics", "computer-accessories": "electronics", "audio": "electronics", "headphones-earphones": "electronics", "furniture": "furniture-home", "home-furniture": "furniture-home", "sofa-dining": "furniture-home", "beds": "furniture-home", "wardrobes": "furniture-home", "tables-chairs": "furniture-home", "men-fashion": "fashion", "mens": "fashion", "women-fashion": "fashion", "womens": "fashion", "ethnic-wear": "fashion", "kids-fashion": "fashion", "footwear": "shoes", "for-sale-flats": "flats", "for-rent-flats": "flats", "property-sale": "flats", "property-rent": "flats", "new-projects": "flats", "pg-hostel": "flats", "houses-villas-sale": "property", "houses-villas-rent": "property", "guest-house": "property", "travel-stay": "property", "commercial-property": "shop", "shop-showroom": "shop", "office-rent": "shop", "office-sale": "shop", "warehouse-godown": "shop", "plots-land": "plot", "agricultural-land": "plot", "dogs": "pets-animals", "cats": "pets-animals", "pets": "pets-animals", "birds": "pets-animals", "other-pets": "pets-animals"};
const HUB_BRANDS = { vehicles: ['cars', 'Popular cars'], mobiles: ['mobile-phones', 'Popular phones'], electronics: ['laptops', 'Popular laptop brands'] };
async function viewHub(cat) {
  document.title = `${catName(cat)} — Byzlo`;
  // The tree has a few same-named twins (old + new slugs): show each name once.
  const dedupe = (list) => { const seen = new Map(); for (const k of list) { const key = catName(k).toLowerCase(); (seen.get(key) || seen.set(key, []).get(key)).push(k); } return [...seen.values()]; };
  const groups = dedupe(children(cat.id));
  const kids = groups.map((g) => g.slice().sort((a, b) => children(b.id).length - children(a.id).length)[0]);
  app.innerHTML = `<div class="crumbs"><a href="#/">${t('home')}</a> › ${esc(catName(cat))}</div><h1 class="hub-h">${esc(catName(cat))} <span id="hubTotal"></span></h1><div id="hub">${skelGrid(6)}</div>`;
  const { data: cnt } = await sb.rpc('category_tree_counts', { p_root: cat.id });
  const N = Object.fromEntries((cnt || []).map((r) => [r.category_id, Number(r.n)]));
  $('#hubTotal').textContent = (N[cat.id] || 0).toLocaleString('en-IN');
  const groupOf = (k) => groups.find((g) => g.includes(k)) || [k];
  const sumN = (list) => list.reduce((a, c) => a + (N[c.id] || 0), 0);
  for (const k of kids) N[k.id] = sumN(groupOf(k));
  const num = (id) => (N[id] ? `<span class="hub-n">${N[id].toLocaleString('en-IN')}</span>` : '');
  const tiles = kids.map((k) => { const img = SUB_IMG[k.slug] || (k.slug === cat.slug ? cat.slug : null); return `<a class="cat hub-t" href="#/c/${k.slug}"><span class="lbl">${esc(catName(k))}</span>${N[k.id] ? `<small>${N[k.id].toLocaleString('en-IN')}</small>` : ''}${img ? `<span class="ic"><img src="/img/cat/${img}.webp?v=2" alt="" loading="lazy" width="120" height="120"></span>` : ''}</a>`; }).join('');
  // Popular brands block (Avito: "Популярные легковые автомобили")
  let brands = '';
  const hb = HUB_BRANDS[cat.slug];
  if (hb && catBySlug[hb[0]]) {
    const leaf = catBySlug[hb[0]];
    const [{ data: f }, { data: bc }] = await Promise.all([
      sb.from('category_fields').select('options').eq('category_id', leaf.id).eq('key', 'brand').maybeSingle(),
      sb.rpc('category_brand_counts', { p_cat: leaf.id }),
    ]);
    const C = Object.fromEntries((bc || []).map((r) => [r.brand, Number(r.n)]));
    // Most ads first; ties keep the field's own order (most popular in India first).
    const base = ((f && f.options) || []).filter((b) => b !== 'Other');
    const list = base.slice().sort((a, b) => (C[b] || 0) - (C[a] || 0) || base.indexOf(a) - base.indexOf(b));
    if (list.length) brands = `<section class="hub-brands"><h2>${esc(hb[1])} <a href="#/c/${leaf.slug}">${t('allLink')}</a></h2><div class="hub-cols">${list.map((b) => `<a href="#/c/${leaf.slug}?f_brand=${encodeURIComponent(b)}">${esc(b)}${C[b] ? ` <span class="hub-n">${C[b].toLocaleString('en-IN')}</span>` : ''}</a>`).join('')}</div></section>`;
  }
  // Sections for sub-categories that have their own children
  const sections = kids.filter((k) => groupOf(k).some((x) => children(x.id).length)).map((k) => {
    const g = dedupe(groupOf(k).flatMap((x) => children(x.id))).map((d) => d[0]); const more = g.length > 8;
    return `<section class="hub-sec"><h3><a href="#/c/${k.slug}">${esc(catName(k))}</a> ${num(k.id)}</h3><div class="hub-links">${g.slice(0, 8).map((x) => `<a href="#/c/${x.slug}">${esc(catName(x))} ${num(x.id)}</a>`).join('')}${more ? `<a class="hub-more" href="#/c/${k.slug}">${t('moreLink')} ›</a>` : ''}</div></section>`;
  }).join('');
  $('#hub').innerHTML = `<div class="cats hub-tiles">${tiles}</div>${brands}${sections ? `<div class="hub-grid">${sections}</div>` : ''}<h2 class="hub-fresh">${t('fresh')} · ${esc(catName(cat))} <a href="#/c/${cat.slug}?all=1">${t('allLink')}</a></h2><div id="hubFeed">${skelGrid(4)}</div>`;
  await renderList($('#hubFeed'), { catIds: descendants(cat.id) });
}

async function viewCatalog(slug) {
  const p = qs();
  const cat = slug ? catBySlug[slug] : null;
  if (slug && !cat) { app.innerHTML = `<div class="empty"><h3>${t('noAds')}</h3></div>`; return; }
  // Top-level category with no filters → Avito-style hub page.
  if (cat && !cat.parent_id && !Object.keys(p).length) return viewHub(cat);
  $('#q').value = p.q || ''; if (p.city !== undefined) $('#cityIn').value = p.city;
  const crumbs = cat ? chain(cat.id) : [];
  const subs = cat ? children(cat.id) : roots();
  const heading = cat ? catName(cat) : p.q ? `«${p.q}»` : t('allCats');
  document.title = `${heading} — Byzlo`;
  app.innerHTML = `<div class="crumbs"><a href="#/">${t('home')}</a>${crumbs.map((c) => ` › <a href="#/c/${c.slug}">${esc(catName(c))}</a>`).join('')}</div>
  <h1>${esc(heading)}${p.city ? ` <span class="muted" style="font-weight:400">${t('inCat')} ${esc(p.city)}</span>` : ''}</h1>
  ${subs.length ? `<div class="chips">${subs.map((s) => `<a class="chip" href="#/c/${s.slug}${location.hash.includes('?') ? '?' + location.hash.split('?')[1] : ''}">${esc(catName(s))}</a>`).join('')}</div>` : ''}
  <div class="lay"><div id="res">${skelGrid(9)}</div>
  <aside class="side"><form class="filters" id="flt">
    <label>${t('price')}, ₹</label><div class="row2"><input name="pmin" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="${t('from')}" value="${esc(p.pmin || '')}"><input name="pmax" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="${t('to')}" value="${esc(p.pmax || '')}"></div>
    <div id="spf"></div>
    <label>${t('city')}</label><input name="city" placeholder="${t('allIndia')}" value="${esc(p.city || '')}">
    <label>${t('sort')}</label><select name="sort"><option value="">${t('newest')}</option><option value="cheap" ${p.sort === 'cheap' ? 'selected' : ''}>${t('cheap')}</option><option value="exp" ${p.sort === 'exp' ? 'selected' : ''}>${t('exp')}</option></select>
    <button class="btn btn-primary btn-block" style="margin-top:16px">${t('apply')}</button>
    <button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" id="rst">${t('reset')}</button>
  </form></aside></div>`;
  $('#flt').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target); const np = new URLSearchParams();
    if (p.q) np.set('q', p.q);
    const multi = {};
    for (const [k, v] of f) {
      if (!String(v).trim()) continue;
      if (k.startsWith('f_')) (multi[k] = multi[k] || []).push(String(v));
      else np.set(k, String(v).trim());
    }
    for (const [k, v] of Object.entries(multi)) np.set(k, v.join('|'));
    if (cat && !cat.parent_id && ![...np.keys()].length) np.set('all', '1');
    for (const k of [...np.keys()].filter((k) => /^r[01]_/.test(k))) {
      const key = k.slice(3); const lo = np.get('r0_' + key) || ''; const hi = np.get('r1_' + key) || '';
      np.delete('r0_' + key); np.delete('r1_' + key); if (lo || hi) np.set('r_' + key, lo + '-' + hi);
    }
    go(`${slug ? '/c/' + slug : '/s'}?${np}`);
  };
  $('#rst').onclick = () => go(slug ? '/c/' + slug + (cat && !cat.parent_id ? '?all=1' : '') : '/s' + (p.q ? '?q=' + encodeURIComponent(p.q) : ''));
  // Spec filters from the URL: f_brand=A|B, r_year=2015-2020.
  const specs = {}; const ranges = {};
  for (const [k, v] of Object.entries(p)) {
    if (k.startsWith('f_') && v) specs[k.slice(2)] = String(v).split('|').filter(Boolean);
    if (k.startsWith('r_') && v) { const [lo, hi] = String(v).split('-'); ranges[k.slice(2)] = [lo ? Number(lo) : null, hi ? Number(hi) : null]; }
  }
  if (cat) renderSpecFilters(cat, specs, ranges);
  await renderList($('#res'), { catIds: cat ? descendants(cat.id) : undefined, q: p.q, city: p.city, pmin: p.pmin, pmax: p.pmax, sort: p.sort, title: true, catId: cat ? cat.id : null, specs, ranges });
}

const ALPHA_KEYS = new Set(['brand', 'model', 'series', 'rto_state', 'breed', 'platform']);
function sortOpts(key, opts) {
  if (!ALPHA_KEYS.has(key)) return opts;
  const rest = opts.filter((o) => o !== 'Other').sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true }));
  return opts.includes('Other') ? [...rest, 'Other'] : rest;
}
const isYearKey = (k) => /(^|_)year$/.test(k) || k === 'build_year' || k === 'established_year';
const yearList = () => { const y = new Date().getFullYear() + 1; return Array.from({ length: y - 1969 }, (_, i) => y - i); };
const letterOf = (o) => { const c = String(o).trim().charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };


// Own simple side-view silhouettes for body types (viewBox 64×30).
const BODY_SVG = (() => {
  const P = {
    hatch: 'M4 22V17q1-3 6-3.5l8-1 7-6q2-1 6-1h17q3 0 5 2.5l4 6q2 1.5 2 4V22Z',
    sedan: 'M3 22v-4q1-3 6-4l9-1 6-6q2-1 6-1h10q3 0 5 2l4 6 8 .5q3 .5 3 3.5V22Z',
    csuv: 'M4 22v-6.5q0-2.5 4-3l8-1 5-6.5q1.5-1 4-1h23q3 0 5 3l4 5.5q2 1.5 2 3.5V22Z',
    suv: 'M3 22v-7q0-2.5 4-3l8-1 5-6.5q1.5-1 4-1h28q3 0 4.5 2.5L60 12q1 1 1 3v7Z',
    muv: 'M3 22v-6q0-3 4-3.5l6-1 7-7.5q1.5-1 4-1h33q3 0 3.5 3L61 14v8Z',
    pickup: 'M3 22v-7q0-2 4-2.5l8-1 5-6.5q1-1 3-1h10q2 0 2 2v6h26v10Z',
    van: 'M3 22v-9l7-9q1-1 3-1h46q2 0 2 2v17Z',
    coupe: 'M3 22v-4q1-2.5 6-3l10-1.5 8-5.5q2-1 6-1h7q4 0 8 3l6 4q6 .5 7 3V22Z',
    conv: 'M3 22v-4q1-2.5 6-3l13-1 3-5h2l-2 5h29q6 .5 7 3V22Z',
  };
  const W = { hatch: [15, 47] };
  const map = { Hatchback: 'hatch', Sedan: 'sedan', 'Compact SUV': 'csuv', SUV: 'suv', 'MUV / MPV': 'muv', MUV: 'muv', Pickup: 'pickup', Van: 'van', Coupe: 'coupe', Convertible: 'conv' };
  return (name) => {
    const k = map[name] || 'sedan'; const [a, b] = W[k] || [15, 49];
    return `<svg viewBox="0 0 64 30" aria-hidden="true"><path d="${P[k]}" fill="currentColor"/><circle cx="${a}" cy="23" r="4.6" fill="currentColor" stroke="#fff" stroke-width="1.6"/><circle cx="${b}" cy="23" r="4.6" fill="currentColor" stroke="#fff" stroke-width="1.6"/></svg>`;
  };
})();
const COLOR_HEX = { White: '#fff', Black: '#111', Silver: 'linear-gradient(135deg,#eef0f2,#b9bdc3)', Grey: '#8e9196', Gray: '#8e9196', Red: '#d93a3a', Blue: '#2f6fd6', Green: '#2f9e5a', Gold: 'linear-gradient(135deg,#f3d27a,#c9962e)', 'Rose gold': '#e6b7a9', Purple: '#7b4fc9', Yellow: '#f2c94c', Orange: '#f2994a', Brown: '#8b5e3c', Beige: '#e8dcc4', Maroon: '#7a1f2b', Pink: '#f28cb1', 'Natural wood': '#b98a5a', Multicolour: 'conic-gradient(#d93a3a,#f2c94c,#2f9e5a,#2f6fd6,#7b4fc9,#d93a3a)' };
/* Category field filters (Avito-style): chips, brand → model, number ranges. */
document.addEventListener('click', (e) => {
  if (e.target.closest && !e.target.closest('.yr')) document.querySelectorAll('.yr-list').forEach((l) => (l.hidden = true));
  if (!e.target.closest || e.target.closest('.sp-box')) return;
  document.querySelectorAll('.sp-list').forEach((l) => (l.hidden = true));
});
async function renderSpecFilters(cat, specs, ranges) {
  const box = $('#spf'); if (!box) return;
  const { data: fs } = await sb.from('category_fields').select('key,label,options,depends_on,option_map,filter_kind,input_type,sort_order').eq('category_id', cat.id).order('sort_order');
  const rows = (fs || []).filter((f) => f.filter_kind !== 'none');
  const parents = new Set(rows.map((f) => f.depends_on).filter(Boolean));
  const labelOf = (k) => rows.find((f) => f.key === k)?.label || k;
  const checked = () => {
    const cur = {};
    box.querySelectorAll('input[name^="f_"]:checked').forEach((i) => (cur[i.name.slice(2)] = cur[i.name.slice(2)] || []).push(i.value));
    return cur;
  };
  const ck = (key, o, on, named = true) => `<label class="ck"><input type="checkbox" ${named ? `name="f_${esc(key)}"` : 'class="mirror"'} data-v="${esc(o)}" value="${esc(o)}" ${on ? 'checked' : ''}><i></i><span>${esc(o)}</span></label>`;
  const head = (f, n) => `<div class="sp-h">${esc(f.label)}<button type="button" class="sp-reset" ${n ? '' : 'hidden'}>${t('reset')}</button></div>`;
  const fieldHtml = (f, sp) => {
    if (f.filter_kind === 'range') {
      const r = ranges[f.key] || [null, null];
      if (isYearKey(f.key)) {
        // Type a year or pick from the list that drops down (newest first).
        // "From" lists oldest first, "To" lists newest first.
        const yb = (name, v, ph, old) => `<div class="yr"><input name="${name}" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="${ph}" value="${esc(v ?? '')}"><div class="yr-list" hidden>${(old ? yearList().reverse() : yearList()).map((y) => `<button type="button" data-y="${y}">${y}</button>`).join('')}</div></div>`;
        return `<div class="sp-h">${esc(f.label)}</div><div class="row2">${yb('r0_' + esc(f.key), r[0], t('from'), true)}${yb('r1_' + esc(f.key), r[1], t('to'), false)}</div>`;
      }
      return `<div class="sp-h">${esc(f.label)}</div><div class="row2"><input name="r0_${esc(f.key)}" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="${t('from')}" value="${esc(r[0] ?? '')}"><input name="r1_${esc(f.key)}" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="${t('to')}" value="${esc(r[1] ?? '')}"></div>`;
    }
    let opts = f.options || [];
    if (f.depends_on && f.option_map) {
      const ps = sp[f.depends_on] || [];
      if (!ps.length) return `<div class="sp-h">${esc(f.label)}</div><div class="sp-off">${t('any')} · ${esc(labelOf(f.depends_on))} ${t('pickFirst')}</div>`;
      opts = [...new Set(ps.flatMap((b) => f.option_map[b] || []))].filter((m) => m !== 'Other');
    }
    if (opts.length < 2 || opts.length > 80) return '';
    const on = new Set(sp[f.key] || []);
    if (f.key === 'body_type') {
      // Picture tiles, like Avito's body filter.
      const tiles = opts.map((o, i) => `<label class="bt${i >= 6 ? ' bt-x' : ''}"><input type="checkbox" name="f_${esc(f.key)}" value="${esc(o)}" ${on.has(o) ? 'checked' : ''}>${BODY_SVG(o)}<span>${esc(o)}</span></label>`).join('');
      return head(f, on.size) + `<div class="bt-grid">${tiles}</div>${opts.length > 6 ? `<button type="button" class="sp-more bt-more">${t('showMore')}</button>` : ''}`;
    }
    if (/^colou?r$/.test(f.key)) {
      return head(f, on.size) + `<div class="ck-list">${opts.map((o) => { const c = COLOR_HEX[o]; return `<label class="ck cl"><input type="checkbox" name="f_${esc(f.key)}" value="${esc(o)}" ${on.has(o) ? 'checked' : ''}><i style="${c ? `background:${c}` : ''}" class="${c ? '' : 'cl-other'}${o === 'White' ? ' cl-white' : ''}"></i><span>${esc(o)}</span></label>`; }).join('')}</div>`;
    }
    if (opts.length <= 3) {
      // Two or three choices → pill buttons with "Any" (Avito's segmented control).
      const cur = [...on][0] || '';
      return `<div class="sp-h">${esc(f.label)}</div><div class="seg">` +
        [['', t('any')], ...opts.map((o) => [o, o])].map(([v, l]) => `<label><input type="radio" name="f_${esc(f.key)}" value="${esc(v)}" ${cur === v ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('') + '</div>';
    }
    if (opts.length <= 8) return head(f, on.size) + `<div class="ck-list">${opts.map((o) => ck(f.key, o, on.has(o))).join('')}</div>`;
    // Avito pattern: search box, chosen tags, a few popular, "Show all" opens the A–Z list in place.
    const popular = opts.filter((o) => o !== 'Other').slice(0, 5);
    const sorted = sortOpts(f.key, opts); const alpha = ALPHA_KEYS.has(f.key);
    let last = '';
    const all = sorted.map((o) => {
      const L = letterOf(o); const h = alpha && o !== 'Other' && L !== last ? `<div class="sp-letter">${L}</div>` : ''; last = L;
      return h + ck(f.key, o, on.has(o)).replace('<label class="ck"', `<label class="ck" data-t="${esc(o.toLowerCase())}"`);
    }).join('');
    return head(f, on.size) +
      `<div class="sp-box"><input class="sp-search" type="text" inputmode="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${t('typeName')}">` +
      `<div class="sp-tags">${[...on].map((v) => `<button type="button" class="sp-tag" data-v="${esc(v)}">${esc(v)} ×</button>`).join('')}</div>` +
      `<div class="sp-pop"><div class="sp-sub">${t('popular')}</div>${popular.map((o) => ck(f.key, o, on.has(o), false)).join('')}</div>` +
      `<div class="sp-all" hidden>${all}</div>` +
      `<button type="button" class="sp-more" data-n="${opts.length}">${t('showAll')} (${opts.length})</button></div>`;
  };
  const wire = (w) => {
    w.querySelectorAll('.yr').forEach((y) => {
      const inp = y.querySelector('input'); const list = y.querySelector('.yr-list');
      const filter = () => {
        const q = inp.value.replace(/\D/g, '');
        if (inp.value !== q) inp.value = q;
        list.querySelectorAll('button').forEach((bt) => (bt.style.display = !q || bt.dataset.y.startsWith(q) ? '' : 'none'));
      };
      const show = () => { document.querySelectorAll('.yr-list').forEach((l) => (l.hidden = l !== list)); filter(); };
      inp.addEventListener('focus', show);
      inp.addEventListener('click', show);
      inp.addEventListener('input', () => { show(); if (inp.value.length === 4) list.hidden = true; });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); list.hidden = true; } });
      // mousedown so the pick lands before the input loses focus
      list.addEventListener('mousedown', (e) => { const bt = e.target.closest('button'); if (!bt) return; e.preventDefault(); inp.value = bt.dataset.y; list.hidden = true; });
    });
    const b = w.querySelector('.sp-box');
    const sync = () => {
      const vals = [...w.querySelectorAll('input[name^="f_"]:checked')].map((x) => x.value);
      const rs = w.querySelector('.sp-reset'); if (rs) rs.hidden = !vals.length;
      if (b) {
        b.querySelectorAll('input.mirror').forEach((m) => (m.checked = vals.includes(m.dataset.v)));
        b.querySelector('.sp-tags').innerHTML = vals.map((v) => `<button type="button" class="sp-tag" data-v="${esc(v)}">${esc(v)} ×</button>`).join('');
      }
    };
    const onPick = (key) => {
      sync();
      if (!parents.has(key)) return;
      const cur = checked();
      rows.filter((f) => f.depends_on === key).forEach((f) => {
        const dw = box.querySelector(`.spf[data-key="${f.key}"]`);
        if (dw) { dw.innerHTML = fieldHtml(f, cur); wire(dw); }
      });
    };
    const real = (v) => [...w.querySelectorAll('input[name^="f_"]')].find((x) => x.value === v);
    w.addEventListener('change', (e) => {
      const c = e.target; if (c.type !== 'checkbox' && c.type !== 'radio') return;
      if (c.classList.contains('mirror')) { const r = real(c.dataset.v); if (r) r.checked = c.checked; }
      onPick((c.name || real(c.dataset.v)?.name || '').slice(2));
    });
    w.addEventListener('click', (e) => {
      const tag = e.target.closest('.sp-tag');
      if (tag) { const r = real(tag.dataset.v); if (r) { r.checked = false; onPick(r.name.slice(2)); } return; }
      if (e.target.closest('.sp-reset')) { w.querySelectorAll('input[name^="f_"]').forEach((x) => (x.checked = false)); const k = w.dataset.key; onPick(k); return; }
      const btm = e.target.closest('.bt-more');
      if (btm) { const g = w.querySelector('.bt-grid'); const op = !g.classList.contains('open'); g.classList.toggle('open', op); btm.textContent = op ? t('collapse') : t('showMore'); return; }
      const more = e.target.closest('.sp-more');
      if (more && b) {
        const allEl = b.querySelector('.sp-all'); const open = allEl.hidden;
        allEl.hidden = !open; b.querySelector('.sp-pop').hidden = open;
        more.textContent = open ? t('collapse') : `${t('showAll')} (${more.dataset.n})`;
      }
    });
    if (b) {
      const inp = b.querySelector('.sp-search');
      inp.addEventListener('input', () => {
        const q = inp.value.trim().toLowerCase();
        const allEl = b.querySelector('.sp-all');
        allEl.hidden = !q && b.querySelector('.sp-more').textContent !== t('collapse');
        b.querySelector('.sp-pop').hidden = !!q || !allEl.hidden;
        allEl.querySelectorAll('.ck').forEach((r) => (r.style.display = !q || r.dataset.t.includes(q) ? '' : 'none'));
        allEl.querySelectorAll('.sp-letter').forEach((l) => (l.style.display = q ? 'none' : ''));
      });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    }
  };
  box.innerHTML = rows.map((f) => `<div class="spf" data-key="${esc(f.key)}">${fieldHtml(f, specs)}</div>`).join('');
  box.querySelectorAll('.spf').forEach(wire);
}

// Ad page: specs grouped Avito-style, numbers formatted with units.
const SPEC_GROUPS = [
  ['gMain', ['brand', 'model', 'generation', 'variant', 'series', 'year', 'build_year', 'km_driven', 'hours_used', 'condition', 'owners', 'type', 'property_type', 'bhk', 'bedrooms', 'bathrooms', 'furnishing', 'job_type', 'role', 'experience', 'salary_min', 'salary_max', 'breed', 'age', 'gender', 'size', 'quantity']],
  ['gTech', ['fuel_type', 'transmission', 'body_type', 'engine_cc', 'drive', 'seats', 'color', 'colour', 'airbags', 'ev_range', 'load_capacity', 'storage', 'ram', 'processor', 'screen_size', 'battery', 'built_up_area', 'carpet_area', 'super_area', 'plot_area', 'floor_no', 'total_floors', 'facing', 'length', 'breadth', 'frontage', 'road_width', 'ceiling_height', 'parking_spaces', 'material', 'dimensions', 'weight']],
  ['gHistory', ['rto_state', 'rto_code', 'insurance', 'service_history', 'accident', 'loan', 'tyres', 'spare_key', 'exchange', 'warranty', 'bill', 'box', 'age_years', 'deposit', 'maintenance', 'available_from', 'ownership', 'approved_by']],
];
const GROUP_T = { en: { gMain: 'Main', gTech: 'Technical details', gHistory: 'Documents & history', gFeat: 'Features', gOther: 'Other' }, hi: { gMain: 'मुख्य', gTech: 'तकनीकी जानकारी', gHistory: 'कागज़ात और इतिहास', gFeat: 'सुविधाएँ', gOther: 'अन्य' }, hinglish: { gMain: 'Main', gTech: 'Technical details', gHistory: 'Papers aur history', gFeat: 'Features', gOther: 'Baaki' } };
const gt = (k) => (GROUP_T[lang] || GROUP_T.en)[k] || GROUP_T.en[k];
const isYearK = (k) => /(^|_)year$/.test(k);
function specLabelUnit(label) {
  const m = /\s*\(([^)]*)\)\s*$/.exec(label || '');
  return m ? [label.slice(0, m.index), m[1]] : [label, ''];
}
function specVal(k, v, field) {
  if (Array.isArray(v)) return esc(v.join(', '));
  if (v && typeof v === 'object') return esc(JSON.stringify(v));
  const str = String(v).trim();
  const num = /^-?\d+(\.\d+)?$/.test(str.replace(/,/g, '')) ? Number(str.replace(/,/g, '')) : null;
  if (num == null || isYearK(k) || k === 'rto_code') return esc(str);
  const [, unitRaw] = specLabelUnit(field?.label || '');
  let unit = unitRaw.replace(/,.*$/, '').trim();
  if (k === 'km_driven' || k === 'ev_range') unit = 'km';
  if (k === 'hours_used') unit = 'h';
  const n = num.toLocaleString('en-IN');
  if (/₹/.test(unit)) return esc(`₹ ${n}${unit.replace('₹', '').trim() ? ' ' + unit.replace('₹', '').trim() : ''}`);
  return esc(unit ? `${n} ${unit}` : n);
}
function specGroups(keys, specs, fields) {
  const fmap = Object.fromEntries(fields.map((f) => [f.key, f]));
  const label = (k) => esc(specLabelUnit(fmap[k]?.label || k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()))[0]);
  const feat = keys.filter((k) => Array.isArray(specs[k]) && specs[k].length > 3);
  const rest = keys.filter((k) => !feat.includes(k));
  const used = new Set();
  const groups = SPEC_GROUPS.map(([g, ks]) => { const list = rest.filter((k) => ks.includes(k)); list.forEach((k) => used.add(k)); return [g, list]; });
  const other = rest.filter((k) => !used.has(k));
  if (other.length) { if (!groups[0][1].length) groups[0][1] = other; else groups.push(['gOther', other]); }
  const ul = (list) => `<ul class="specs">${list.map((k) => `<li><span>${label(k)}</span><b>${specVal(k, specs[k], fmap[k])}</b></li>`).join('')}</ul>`;
  let html = groups.filter(([, l]) => l.length).map(([g, l], i, arr) => (arr.length > 1 ? `<h3 class="spg">${gt(g)}</h3>` : '') + ul(l)).join('');
  feat.forEach((k) => { html += `<h3 class="spg">${label(k) || gt('gFeat')}</h3><div class="feat">${specs[k].map((x) => `<span>✓ ${esc(x)}</span>`).join('')}</div>`; });
  return html;
}

async function viewAd(id) {
  app.innerHTML = `<div class="lay" style="margin-top:20px"><div><div class="skel" style="aspect-ratio:4/3"></div></div><div><div class="skel" style="height:200px"></div></div></div>`;
  const { data: l, error } = await sb.from('listings').select('*,listing_photos(url,sort_order,media_type)').eq('id', id).maybeSingle();
  if (error || !l) { app.innerHTML = `<div class="empty"><div style="font-size:42px">🫥</div><h3>${t('noAds')}</h3></div>`; return; }
  const [{ data: seller }, { data: fields }] = await Promise.all([
    sb.from('profiles').select(PROFILE_COLS).eq('id', l.seller_id).maybeSingle(),
    sb.from('category_fields').select('key,label,sort_order,input_type').eq('category_id', l.category_id).order('sort_order'),
  ]);
  sb.rpc('increment_views', { listing_id: id }).then(() => {});
  document.title = `${l.title} — ${inr(l.price)} — Byzlo`;
  const photos = (l.listing_photos || []).filter((p) => p.media_type !== 'video').sort((a, b) => a.sort_order - b.sort_order).map((p) => p.url);
  const specs = l.specs || {};
  const labels = Object.fromEntries((fields || []).map((f) => [f.key, f.label]));
  const order = (fields || []).map((f) => f.key);
  const hidden = new Set(['video_url', 'negotiable', 'price_type', 'item']);
  const keys = Object.keys(specs).filter((k) => !hidden.has(k) && specs[k] !== '' && specs[k] != null).sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999));
  const pretty = (k) => labels[k] || k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const val = (v) => (Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : String(v));
  const crumbs = chain(l.category_id);
  const mine = user && user.id === l.seller_id;
  const name = seller?.company_name || seller?.full_name || 'Byzlo user';
  const negotiable = specs.negotiable === 'Yes';
  const desc = [l.description, specs.item].filter(Boolean).join('\n\n');
  app.innerHTML = `<div class="crumbs"><a href="#/">${t('home')}</a>${crumbs.map((c) => ` › <a href="#/c/${c.slug}">${esc(catName(c))}</a>`).join('')}</div>
  <h1>${esc(l.title)}</h1>
  <p class="muted small">${t('posted')} ${ago(l.created_at)} · ${l.views ?? 0} ${t('views')} ${l.is_verified ? `· <span class="vbadge">✓ ${t('verified')}</span>` : ''}</p>
  <div class="lay">
    <div>
      <div class="gal-main">${photos.length ? `<img id="gimg" src="${esc(photos[0])}" alt="">` : '<div class="noph" style="display:grid;place-items:center;height:100%;font-size:60px;color:#c4c8cf">📷</div>'}
        ${photos.length > 1 ? '<button class="gal-nav l" id="gp">‹</button><button class="gal-nav r" id="gn">›</button>' : ''}</div>
      ${photos.length > 1 ? `<div class="thumbs">${photos.map((u, i) => `<img src="${esc(u)}" data-i="${i}" class="${i ? '' : 'on'}" alt="">`).join('')}</div>` : ''}
      ${specs.video_url ? `<p><a href="${safeUrl(specs.video_url)}" target="_blank" rel="noopener nofollow">▶ Video</a></p>` : ''}
      ${keys.length ? `<h2>${t('specs')}</h2>${specGroups(keys, specs, fields || [])}` : ''}
      ${desc ? `<h2>${t('desc')}</h2><div class="desc">${esc(desc)}</div>` : ''}
      <h2>${t('location')}</h2><p>${esc(place(l))}</p>
      ${l.lat && l.lng ? `<iframe class="map" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${l.lng - 0.02}%2C${l.lat - 0.012}%2C${l.lng + 0.02}%2C${l.lat + 0.012}&layer=mapnik${l.precise_location ? `&marker=${l.lat}%2C${l.lng}` : ''}"></iframe>` : ''}
      <h2 id="simH">${t('similar')}</h2><div id="sim">${skelGrid(4)}</div>
    </div>
    <aside class="side">
      <div class="price-big">${inr(l.price)}</div>
      ${negotiable ? `<span class="nbadge">${t('negotiable')}</span>` : ''}
      <div style="display:grid;gap:10px;margin:16px 0">
        ${mine ? `<div class="box">${t('ownAd')}</div>` : `
        <button class="btn btn-green btn-block" id="phoneBtn">${t('showPhone')}</button>
        <button class="btn btn-primary btn-block" id="chatBtn">${t('write')}</button>
        <button class="btn btn-block btn-wa" id="waBtn" hidden>💬 ${t('waBtn')}</button>`}
        <button class="btn btn-ghost btn-block ${favs.has(l.id) ? 'on' : ''}" data-fav="${l.id}" data-big="1">${favs.has(l.id) ? '♥' : '♡'} ${t('favorites')}</button>
        <button class="btn btn-ghost btn-block" id="shareBtn">${t('share')}</button>
      </div>
      <a class="box seller" href="#/u/${l.seller_id}" style="display:flex">
        <div class="ava" ${seller?.avatar_url ? `style="background-image:url('${esc(seller.avatar_url)}')"` : ''}>${seller?.avatar_url ? '' : esc(name[0] || 'S')}</div>
        <div><b>${esc(name)}</b> ${seller?.is_verified ? `<span class="vbadge">✓</span>` : ''} <span id="sellerBadge"></span><br>
        <span class="stars">${'★'.repeat(Math.round(seller?.rating || 0))}${'☆'.repeat(5 - Math.round(seller?.rating || 0))}</span> <span class="small muted">${seller?.reviews_count || 0} ${t('reviews')}</span><br>
        <span class="small muted">${t('onByzlo')} ${seller ? new Date(seller.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : ''}</span></div></a>
      <div class="box small muted">🛡️ ${t('meetSafe')}<br><br>⚠️ ${t('report')}</div>
    </aside>
  </div>`;
  fillBadge($('#sellerBadge'), l.seller_id);
  if (photos.length > 1) {
    let i = 0; const img = $('#gimg');
    const show = (n) => { i = (n + photos.length) % photos.length; img.src = photos[i]; document.querySelectorAll('.thumbs img').forEach((th, j) => th.classList.toggle('on', j === i)); };
    $('#gp').onclick = () => show(i - 1); $('#gn').onclick = () => show(i + 1);
    document.querySelectorAll('.thumbs img').forEach((th) => (th.onclick = () => show(+th.dataset.i)));
  }
  $('#shareBtn').onclick = async () => { const url = location.href; if (navigator.share) { try { await navigator.share({ title: l.title, url }); } catch {} } else { await navigator.clipboard.writeText(url); toast(t('copied')); } };
  if (!mine) {
    $('#phoneBtn').onclick = async () => {
      if (!user) { toast(t('needLogin')); go('/login?next=' + encodeURIComponent('/ad/' + id)); return; }
      const { data, error } = await sb.rpc('listing_contact_phone', { p_listing_id: id });
      if (error || !data) { toast(t('phoneHidden')); return; }
      $('#phoneBtn').outerHTML = `<a class="btn btn-green btn-block" href="tel:${esc(data)}">📞 ${esc(data)}</a>`;
    };
    if (user) {
      sb.rpc('can_whatsapp', { p_listing: id }).then(({ data }) => { const b = $('#waBtn'); if (b && data === true) b.hidden = false; });
      $('#waBtn').onclick = async () => {
        const { data, error } = await sb.rpc('get_seller_whatsapp', { p_listing: id });
        if (error) { const m = error.message || ''; toast(m.includes('RATE_LIMIT') ? t('waRate') : m.includes('NOT_AVAILABLE') ? t('waNA') : t('waFail')); return; }
        if (typeof data !== 'string' || !/^https:\/\/wa\.me\/91\d{10}\?text=/.test(data)) { toast(t('waFail')); return; }
        window.open(safeUrl(data).replace(/&amp;/g, '&'), '_blank', 'noopener');
      };
    }
    $('#chatBtn').onclick = async () => {
      if (!user) { toast(t('needLogin')); go('/login?next=' + encodeURIComponent('/ad/' + id)); return; }
      const ex = await sb.from('conversations').select('id').eq('listing_id', id).eq('buyer_id', user.id).maybeSingle();
      let cid = ex.data?.id;
      if (!cid) {
        const ins = await sb.from('conversations').insert({ listing_id: id, buyer_id: user.id, seller_id: l.seller_id }).select('id').single();
        if (ins.error) { toast(ins.error.message); return; }
        cid = ins.data.id;
      }
      go('/chat/' + cid);
    };
  }
  // Similar = same category first (Avito rubric), then the RPC's picks.
  const [{ data: same }, { data: sim }] = await Promise.all([
    sb.from('listings').select(LISTING_COLS).eq('category_id', l.category_id).eq('status', 'active').neq('id', id).order('created_at', { ascending: false }).limit(8),
    sb.rpc('similar_listings', { in_listing: id, in_limit: 8 }),
  ]);
  const simRows = [...(same || [])];
  const have = new Set([id, ...simRows.map((r) => r.id)]);
  const need = (sim || []).map((x) => x.id).filter((x) => !have.has(x)).slice(0, Math.max(0, 8 - simRows.length));
  if (need.length) {
    const { data: extra } = await sb.from('listings').select(LISTING_COLS).in('id', need);
    // same rubric only, so a car never shows bicycles
    (extra || []).filter((r) => r.category_id === l.category_id).forEach((r) => simRows.push(r));
  }
  if (!simRows.length) { $('#sim').remove(); $('#simH').remove(); return; }
  $('#sim').innerHTML = `<div class="grid">${simRows.map(card).join('')}</div>`;
}

async function viewUser(uid) {
  app.innerHTML = skelGrid(8);
  const [{ data: p }, { data: revs }] = await Promise.all([
    sb.from('profiles').select(PROFILE_COLS).eq('id', uid).maybeSingle(),
    sb.rpc('reviews_for_seller', { in_seller: uid }),
  ]);
  if (!p) { app.innerHTML = `<div class="empty"><h3>—</h3></div>`; return; }
  const name = p.company_name || p.full_name || 'Byzlo user';
  document.title = `${name} — Byzlo`;
  const r = Math.round(p.rating || 0);
  app.innerHTML = `<div class="lay" style="margin-top:22px"><div>
    <h2 style="margin-top:0">${t('sellerAds')}</h2><div id="uads"></div>
    <h2>${t('reviews')}</h2>${(revs || []).length ? (revs || []).map((v) => `<div class="box"><b>${esc(v.reviewer_name || 'Buyer')}</b> <span class="stars">${'★'.repeat(v.rating)}${'☆'.repeat(5 - v.rating)}</span> <span class="small muted">${ago(v.created_at)}</span><div class="small muted">${esc(v.listing_title || '')}</div><p>${esc(v.comment || '')}</p>${v.seller_reply ? `<div class="box small" style="background:var(--soft)"><b>${esc(name)}:</b> ${esc(v.seller_reply)}</div>` : ''}</div>`).join('') : `<p class="muted">${t('noReviews')}</p>`}
  </div><aside class="side"><div class="box" style="text-align:center">
    <div class="ava" style="width:96px;height:96px;margin:0 auto 10px;font-size:36px;${p.avatar_url ? `background-image:url('${esc(p.avatar_url)}')` : ''}">${p.avatar_url ? '' : esc(name[0])}</div>
    <h2 style="margin:0">${esc(name)}</h2>${p.is_verified ? `<span class="vbadge">✓ ${t('verified')}</span>` : ''}<div id="userBadge" style="margin-top:6px"></div>
    <p><span class="stars">${'★'.repeat(r)}${'☆'.repeat(5 - r)}</span> ${Number(p.rating || 0).toFixed(1)} · ${p.reviews_count || 0} ${t('reviews')}</p>
    <p class="small muted">${p.city ? esc(p.city) + ' · ' : ''}${t('onByzlo')} ${new Date(p.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
  </div></aside></div>`;
  fillBadge($('#userBadge'), uid);
  await renderList($('#uads'), { sellerId: uid });
}

/* ---------------- auth ---------------- */
function viewLogin() {
  const next = qs().next || '/';
  if (user) { go(next); return; }
  document.title = `${t('login')} — Byzlo`;
  app.innerHTML = `<div class="panel"><h2 style="margin-top:0">${t('loginTitle')}</h2>
  <form id="f1"><div class="field"><label>${t('email')}</label><input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></div><button class="btn btn-primary btn-block">${t('sendCode')}</button></form>
  <form id="f2" hidden><p class="muted" id="sentTo"></p><div class="field"><label>${t('code')}</label><input name="code" inputmode="numeric" autocomplete="one-time-code" required maxlength="10" style="letter-spacing:4px;font-size:20px"></div><button class="btn btn-primary btn-block">${t('verify')}</button></form>
  <p class="small" style="margin-top:12px"><a href="#" id="pwT">Have a password? Log in with password</a></p>
  <form id="f3" hidden><div class="field"><label>${t('email')}</label><input name="email" type="email" required autocomplete="username"></div><div class="field"><label>Password</label><input name="pw" type="password" required autocomplete="current-password"></div><button class="btn btn-primary btn-block">${t('verify')}</button></form>
  <p class="small muted" style="margin-top:18px">By continuing you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p></div>`;
  $('#pwT').onclick = (e) => { e.preventDefault(); $('#f1').hidden = true; $('#f2').hidden = true; $('#f3').hidden = false; e.target.hidden = true; };
  $('#f3').onsubmit = async (e) => {
    e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true; const f = new FormData(e.target);
    const { error } = await sb.auth.signInWithPassword({ email: String(f.get('email')).trim().toLowerCase(), password: String(f.get('pw')) });
    b.disabled = false;
    if (error) { toast(error.message); return; }
    go(next);
  };
  let email = '';
  $('#f1').onsubmit = async (e) => {
    e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true;
    email = new FormData(e.target).get('email').trim().toLowerCase();
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    b.disabled = false;
    if (error) { toast(error.message); return; }
    $('#f1').hidden = true; $('#f2').hidden = false; $('#sentTo').textContent = `${t('codeSent')} ${email}`; $('#f2 input').focus();
  };
  $('#f2').onsubmit = async (e) => {
    e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true;
    const token = String(new FormData(e.target).get('code')).trim();
    const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
    b.disabled = false;
    if (error) { toast(error.message); return; }
    go(next);
  };
}
function requireLogin() { if (user) return true; go('/login?next=' + encodeURIComponent(location.hash.slice(1))); return false; }

async function viewMy() {
  if (!requireLogin()) return;
  const tab = qs().tab || 'active';
  const { data: p } = await sb.from('profiles').select(PROFILE_COLS).eq('id', user.id).maybeSingle();
  const name = p?.company_name || p?.full_name || user.email;
  app.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:20px"><div class="seller"><div class="ava">${esc((name || 'S')[0])}</div><div><b>${esc(name)}</b><br><span class="small muted">${esc(user.email || '')}</span></div></div>
  <div style="display:flex;gap:8px"><a class="btn btn-primary" href="#/business">💰 Business & Wallet</a><a class="btn btn-ghost" href="#/invite">🎁 Invite & Earn</a><a class="btn btn-ghost" href="#/help">Help</a><a class="btn btn-ghost" href="#/u/${user.id}">${t('profile')}</a><button class="btn btn-ghost" id="out">${t('logout')}</button></div></div>
  <div class="box" id="waBox" hidden style="margin-top:16px"><label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" id="waOn"> 💬 ${t('waToggle')}</label><p class="small muted" style="margin:6px 0 10px">${t('waHint')}</p><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span>${t('waNum')} +91</span><input id="waNum" inputmode="numeric" maxlength="12" placeholder="${t('waNumPh')}" style="max-width:200px"><button class="btn btn-wa" id="waSave">${t('waSave')}</button><span class="small muted" id="waUse"></span></div></div>
  <h1>${t('myAds')}</h1><div class="tabs"><a href="#/my?tab=active" class="${tab === 'active' ? 'on' : ''}">${t('active')}</a><a href="#/my?tab=sold" class="${tab === 'sold' ? 'on' : ''}">${t('sold')}</a></div><div id="mine">${skelGrid(4)}</div>`;
  $('#out').onclick = async () => { await sb.auth.signOut(); go('/'); };
  const waPaint = (d) => { if (!d) return; $('#waBox').hidden = false; $('#waOn').checked = !!d.opt_in; $('#waNum').value = d.number ? String(d.number).slice(2) : ''; $('#waUse').textContent = !d.number && d.effective_last4 ? `${t('waUsing')} ${d.effective_last4}` : ''; };
  sb.rpc('get_whatsapp_settings').then(({ data }) => waPaint(data));
  const waSet = async (on) => {
    const num = $('#waNum').value.replace(/\D/g, '');
    if (num && !/^(91)?[6-9]\d{9}$/.test(num)) { toast(t('waBad')); $('#waOn').checked = !on; return; }
    const { data, error } = await sb.rpc('set_whatsapp_settings', { p_opt_in: on, p_number: num });
    if (error) { const m = error.message || ''; toast(m.includes('INVALID') ? t('waBad') : m.includes('NUMBER_REQUIRED') ? t('waNeed') : t('waFail')); $('#waOn').checked = !on; return; }
    waPaint(data); toast(t('waSaved'));
  };
  $('#waOn').onchange = () => waSet($('#waOn').checked);
  $('#waSave').onclick = () => waSet($('#waOn').checked);
  const { data } = await sb.from('listings').select(LISTING_COLS).eq('seller_id', user.id).eq('status', tab).order('created_at', { ascending: false });
  $('#mine').innerHTML = (data || []).length ? `<div class="grid">${data.map(card).join('')}</div>` : `<div class="empty">${t('noAds')}<br><br><a class="btn btn-primary" href="#/post">${t('postAd')}</a></div>`;
}

async function viewFav() {
  if (!requireLogin()) return;
  document.title = `${t('favorites')} — Byzlo`;
  app.innerHTML = `<h1>${t('favorites')}</h1><div id="fv">${skelGrid(4)}</div>`;
  await loadFavs();
  const ids = [...favs];
  if (!ids.length) { $('#fv').innerHTML = `<div class="empty"><div style="font-size:42px">♡</div><h3>${t('noFav')}</h3><p>${t('favHint')}</p></div>`; return; }
  const { data } = await sb.from('listings').select(LISTING_COLS).in('id', ids);
  $('#fv').innerHTML = `<div class="grid">${(data || []).map(card).join('')}</div>`;
}

/* ---------------- chat ---------------- */
async function viewChats(activeId) {
  if (!requireLogin()) return;
  document.title = `${t('messages')} — Byzlo`;
  const { data: convs } = await sb.from('conversations').select('*').or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`).order('last_message_at', { ascending: false, nullsFirst: false });
  const list = convs || [];
  const lids = [...new Set(list.map((c) => c.listing_id))];
  const pids = [...new Set(list.map((c) => (c.buyer_id === user.id ? c.seller_id : c.buyer_id)))];
  const [{ data: ls }, { data: ps }] = await Promise.all([
    lids.length ? sb.from('listings').select('id,title,price,listing_photos(url,sort_order,media_type)').in('id', lids) : { data: [] },
    pids.length ? sb.from('profiles').select('id,full_name,company_name,avatar_url').in('id', pids) : { data: [] },
  ]);
  const L = Object.fromEntries((ls || []).map((x) => [x.id, x])), P = Object.fromEntries((ps || []).map((x) => [x.id, x]));
  const other = (c) => P[c.buyer_id === user.id ? c.seller_id : c.buyer_id];
  const pname = (p) => p?.company_name || p?.full_name || 'Byzlo user';
  app.innerHTML = `<h1>${t('messages')}</h1><div class="chatlay" style="${activeId ? '--convs:none' : '--thread:none'}">
    <div class="convs">${list.length ? list.map((c) => { const l = L[c.listing_id]; const ph = l && firstPhoto(l); return `<a class="conv ${c.id === activeId ? 'on' : ''}" href="#/chat/${c.id}"><div class="cph" ${ph ? `style="background-image:url('${esc(ph)}')"` : ''}></div><div class="cm"><div><b>${esc(pname(other(c)))}</b></div><div class="small">${esc(l?.title || '')}</div><div class="small muted">${esc(c.last_message || '')}</div></div></a>`; }).join('') : `<div class="empty">${t('noChats')}</div>`}</div>
    <div class="thread" id="thread">${activeId ? '' : `<div class="empty" style="margin:auto">💬<br>${t('noChats')}</div>`}</div></div>`;
  if (!activeId) return;
  const c = list.find((x) => x.id === activeId);
  if (!c) { $('#thread').innerHTML = `<div class="empty">—</div>`; return; }
  const l = L[c.listing_id], o = other(c);
  $('#thread').innerHTML = `<div class="th-head"><a href="#/chats" class="small">${t('backToChats')}</a><div class="ava" style="width:38px;height:38px;font-size:15px">${esc(pname(o)[0])}</div><div><b>${esc(pname(o))}</b><br><a class="small" href="#/ad/${c.listing_id}">${esc(l?.title || '')} · ${l ? inr(l.price) : ''}</a></div></div>
    <div class="msgs" id="msgs"></div><form class="composer" id="comp"><input name="b" autocomplete="off" placeholder="${t('typeMsg')}" maxlength="2000"><button class="btn btn-primary">${t('send')}</button></form>`;
  const box = $('#msgs');
  const render = (m) => {
    const me = m.sender_id === user.id;
    let body = '';
    if (m.kind === 'offer') body = `<div class="offer">${t('offer')}: ${inr(m.offer_amount)}</div><div class="small muted">${t(m.offer_status || 'pending')}</div>`;
    else if (m.image_url) body = `<a href="${safeUrl(m.image_url)}" target="_blank" rel="noopener"><img src="${safeUrl(m.image_url)}" alt=""></a>${m.body ? esc(m.body) : ''}`;
    else body = esc(m.body);
    return `<div class="msg ${me ? 'me' : ''}" data-id="${m.id}">${body}<div class="tm">${new Date(m.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}${me ? (m.read_at ? ' ✓✓' : ' ✓') : ''}</div></div>`;
  };
  const { data: msgs } = await sb.from('messages').select('*').eq('conversation_id', activeId).order('created_at');
  box.innerHTML = (msgs || []).map(render).join('');
  box.scrollTop = box.scrollHeight;
  sb.rpc('mark_conversation_read', { conv: activeId }).then(refreshUnread);
  if (channel) sb.removeChannel(channel);
  channel = sb.channel('conv-' + activeId)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${activeId}` }, ({ new: m }) => {
      if (box.querySelector(`[data-id="${m.id}"]`)) return;
      box.insertAdjacentHTML('beforeend', render(m)); box.scrollTop = box.scrollHeight;
      if (m.sender_id !== user.id) sb.rpc('mark_conversation_read', { conv: activeId });
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${activeId}` }, ({ new: m }) => {
      const el = box.querySelector(`[data-id="${m.id}"]`); if (el) el.outerHTML = render(m);
    })
    .subscribe();
  $('#comp').onsubmit = async (e) => {
    e.preventDefault();
    const inp = e.target.b; const body = inp.value.trim(); if (!body) return;
    inp.value = '';
    const { data: m, error } = await sb.from('messages').insert({ conversation_id: activeId, sender_id: user.id, body }).select('*').single();
    if (error) { toast(error.message); inp.value = body; return; }
    if (!box.querySelector(`[data-id="${m.id}"]`)) { box.insertAdjacentHTML('beforeend', render(m)); box.scrollTop = box.scrollHeight; }
  };
}

/* ---------------- post an ad ---------------- */
async function viewPost() {
  if (!requireLogin()) return;
  document.title = `${t('postAd')} — Byzlo`;
  const st = { photos: [], place: null, catId: null };
  const leafs = cats.filter((c) => !cats.some((x) => x.parent_id === c.id));
  const opts = roots().map((r) => `<optgroup label="${esc(catName(r))}">${leafs.filter((c) => chain(c.id)[0]?.id === r.id).map((c) => `<option value="${c.id}">${esc(chain(c.id).slice(1).map(catName).join(' › ') || catName(c))}</option>`).join('')}</optgroup>`).join('');
  app.innerHTML = `<div class="post"><h1>${t('postAd')}</h1><form id="pf">
    <div class="field"><label>${t('category')} *</label><select name="cat" required><option value="">${t('chooseCat')}</option>${opts}</select></div>
    <div class="field"><label>${t('title')} *</label><input name="title" required maxlength="80" placeholder="${t('titlePh')}"></div>
    <div class="field"><label>${t('photos')}</label><div class="photos" id="phs"><label class="addph">＋<br>${t('addPhoto')}<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden id="phIn"></label></div></div>
    <div id="dyn"></div>
    <div class="field"><label>${t('description')} *</label><textarea name="desc" required maxlength="3000" placeholder="${t('descPh')}"></textarea></div>
    <div class="field"><label>${t('priceInr')}</label><input name="price" type="number" min="0" step="1"></div>
    <div class="field"><label>${t('place')} *</label><input id="plIn" autocomplete="off" placeholder="${t('placePh')}"><div class="sugg" id="plS" hidden></div></div>
    <button class="btn btn-primary" id="pub" style="padding:13px 30px">${t('publish')}</button>
  </form></div>`;
  const phs = $('#phs');
  const drawPhotos = () => { phs.querySelectorAll('.p').forEach((x) => x.remove()); st.photos.forEach((f, i) => { const d = document.createElement('div'); d.className = 'p'; d.style.backgroundImage = `url(${f.preview})`; d.innerHTML = '<button type="button">×</button>'; d.querySelector('button').onclick = () => { st.photos.splice(i, 1); drawPhotos(); }; phs.insertBefore(d, phs.lastElementChild); }); };
  $('#phIn').onchange = (e) => { for (const f of e.target.files) if (st.photos.length < 10 && f.size < 10e6) st.photos.push({ file: f, preview: URL.createObjectURL(f) }); e.target.value = ''; drawPhotos(); };
  $('#pf').cat.onchange = async (e) => {
    st.catId = e.target.value; const dyn = $('#dyn'); dyn.innerHTML = '';
    if (!st.catId) return;
    const { data: fs } = await sb.from('category_fields').select('key,label,options,required,multi,input_type,sort_order,depends_on,option_map').eq('category_id', st.catId).order('sort_order');
    dyn.innerHTML = (fs || []).map((f) => {
      const req = f.required ? ' *' : '';
      // Brand → model: free text with suggestions for the chosen brand.
      if (f.depends_on && f.option_map) return `<div class="field"><label>${esc(f.label)}${req}</label><input data-spec="${esc(f.key)}" list="dl_${esc(f.key)}" autocomplete="off" ${f.required ? 'required' : ''}><datalist id="dl_${esc(f.key)}"></datalist></div>`;
      if (f.options && f.options.length && !f.multi) return `<div class="field"><label>${esc(f.label)}${req}</label><select data-spec="${esc(f.key)}" ${f.required ? 'required' : ''}><option value="">${t('select')}</option>${sortOpts(f.key, f.options).map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>`;
      if (f.options && f.options.length && f.multi) return `<div class="field"><label>${esc(f.label)}${req}</label><div class="chips" data-multi="${esc(f.key)}">${f.options.map((o) => `<label class="chip"><input type="checkbox" value="${esc(o)}" style="margin-right:6px">${esc(o)}</label>`).join('')}</div></div>`;
      if (f.input_type === 'number' && isYearKey(f.key)) return `<div class="field"><label>${esc(f.label)}${req}</label><input data-spec="${esc(f.key)}" type="text" inputmode="numeric" maxlength="4" pattern="(19|20)[0-9]{2}" list="dl_years" placeholder="${new Date().getFullYear()}" ${f.required ? 'required' : ''}><datalist id="dl_years">${yearList().map((y) => `<option value="${y}">`).join('')}</datalist></div>`;
      return `<div class="field"><label>${esc(f.label)}${req}</label><input data-spec="${esc(f.key)}" ${f.input_type === 'number' ? 'type="text" inputmode="numeric" pattern="[0-9]*"' : ''} ${f.required ? 'required' : ''}></div>`;
    }).join('');
    for (const f of (fs || []).filter((x) => x.depends_on && x.option_map)) {
      const parent = dyn.querySelector(`[data-spec="${f.depends_on}"]`);
      const dl = dyn.querySelector(`#dl_${f.key}`);
      if (!parent || !dl) continue;
      const fill = () => { dl.innerHTML = sortOpts('model', (f.option_map[parent.value] || []).filter((m) => m !== 'Other')).map((m) => `<option value="${esc(m)}">`).join(''); };
      parent.addEventListener('change', () => { const inp = dyn.querySelector(`[data-spec="${f.key}"]`); if (inp) inp.value = ''; fill(); });
      fill();
    }
  };
  let tmr;
  $('#plIn').oninput = (e) => {
    st.place = null; clearTimeout(tmr); const q = e.target.value.trim(); const box = $('#plS');
    if (q.length < 2) { box.hidden = true; return; }
    tmr = setTimeout(async () => {
      const { data } = await sb.rpc('place_suggest', { q });
      const rows = (data || []).slice(0, 8);
      box.innerHTML = rows.map((r, i) => `<div data-i="${i}">${esc(r.name)}${r.name_local ? ` · ${esc(r.name_local)}` : ''} <span class="small muted">${esc(r.kind || '')}${r.parent_name ? ' · ' + esc(r.parent_name) : ''}</span></div>`).join('');
      box.hidden = !rows.length;
      box.querySelectorAll('div').forEach((d) => (d.onclick = () => { const r = rows[+d.dataset.i]; st.place = r; $('#plIn').value = [r.name, r.parent_name].filter(Boolean).join(', '); box.hidden = true; }));
    }, 250);
  };
  $('#pf').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    if (!st.place) { toast(t('pickPlace')); return; }
    const btn = $('#pub'); btn.disabled = true; btn.textContent = t('publishing');
    try {
      const specs = {};
      f.querySelectorAll('[data-spec]').forEach((i) => { if (i.value.trim()) specs[i.dataset.spec] = i.value.trim(); });
      f.querySelectorAll('[data-multi]').forEach((g) => { const v = [...g.querySelectorAll('input:checked')].map((x) => x.value); if (v.length) specs[g.dataset.multi] = v; });
      const urls = [];
      for (const ph of st.photos) {
        const file = await shrinkImage(ph.file);
        const ext = (file.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}.${ext}`;
        const up = await sb.storage.from('listing-photos').upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
        if (up.error) throw up.error;
        urls.push(sb.storage.from('listing-photos').getPublicUrl(path).data.publicUrl);
      }
      const ins = await sb.from('listings').insert({
        seller_id: user.id, category_id: st.catId, title: f.title.value.trim(), description: f.desc.value.trim(),
        price: f.price.value ? Number(f.price.value) : 0, specs, status: 'active', promote_tier: 'free',
        lat: st.place.lat, lng: st.place.lng, locality: st.place.name, place_id: st.place.source === 'place' ? st.place.id : null, landmark_id: st.place.source === 'landmark' ? st.place.id : null,
        precise_location: false, show_phone: false, auto_renew: false, delivery_enabled: false,
      }).select('id').single();
      if (ins.error) throw ins.error;
      if (urls.length) await sb.from('listing_photos').insert(urls.map((url, i) => ({ listing_id: ins.data.id, url, sort_order: i, media_type: 'image' })));
      toast(t('published'));
      go('/ad/' + ins.data.id);
    } catch (err) {
      const msg = err.message || String(err);
      if (/MONTHLY_LIMIT/.test(msg)) { btn.disabled = false; btn.textContent = t('publish'); if (confirm('Your free ads in this category are used up for 30 days. Buy extra ads or a Pro plan in Business & Wallet?')) go('/business'); return; }
      toast(msg); btn.disabled = false; btn.textContent = t('publish');
    }
  };
}


/* ---------------- bulk upload (pro sellers) ---------------- */
function parseCsv(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}
async function viewBulk() {
  if (!requireLogin()) return;
  document.title = 'Bulk upload — Byzlo';
  const sample = 'title,price,category,city,area,description,photos\n"Samsung Galaxy S21 128GB",18500,mobile-phones,Delhi,Laxmi Nagar,"Good condition, bill available",s21-front.jpg|s21-back.jpg';
  app.innerHTML = `<div style="max-width:820px;margin:24px auto"><h1 style="margin:0 0 6px">Bulk upload</h1>
  <p class="muted">For shops and pro sellers: post many ads at once. 1) Fill a CSV (Excel → Save as CSV). 2) Pick the CSV and all the photos it names. Every ad needs at least one real photo. Max 100 ads per upload.</p>
  <div class="card" style="padding:16px;border:1px solid var(--line);border-radius:14px;display:grid;gap:12px">
   <div><b>CSV columns</b>: <code>title, price, category, city, area, description, photos</code> — <i>category</i> = category slug or name, <i>photos</i> = file names separated by <code>|</code>.
   <a href="#" id="dl">Download sample CSV</a></div>
   <label>CSV file <input type="file" id="csv" accept=".csv,text/csv"></label>
   <label>Photos <input type="file" id="ph" accept="image/*" multiple></label>
   <button class="btn btn-primary" id="go">Check & upload</button>
   <div id="out" class="small"></div></div></div>`;
  $('#dl').onclick = (e) => { e.preventDefault(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([sample], { type: 'text/csv' })); a.download = 'byzlo-bulk-sample.csv'; a.click(); };
  $('#go').onclick = async () => {
    const out = $('#out'); const csvF = $('#csv').files[0];
    if (!csvF) return (out.textContent = 'Pick a CSV file first.');
    const photos = new Map([...$('#ph').files].map((f) => [f.name.toLowerCase(), f]));
    const rows = parseCsv(await csvF.text());
    const head = rows.shift().map((h) => h.trim().toLowerCase());
    const col = (r, k) => (r[head.indexOf(k)] ?? '').trim();
    if (!['title', 'price', 'category', 'photos'].every((k) => head.includes(k))) return (out.textContent = 'CSV must have at least: title, price, category, photos.');
    const todo = rows.slice(0, 100); const log = []; let ok = 0;
    $('#go').disabled = true;
    for (const [i, r] of todo.entries()) {
      const n = i + 2; const title = col(r, 'title'); const price = Number(col(r, 'price').replace(/[^0-9.]/g, '')) || 0;
      const ck = col(r, 'category').toLowerCase();
      const cat = catBySlug[ck] || cats.find((c) => (c.name || '').toLowerCase() === ck);
      const files = col(r, 'photos').split('|').map((x) => photos.get(x.trim().toLowerCase())).filter(Boolean);
      if (title.length < 3) { log.push(`Row ${n}: skipped — title missing`); continue; }
      if (!cat) { log.push(`Row ${n}: skipped — unknown category "${col(r, 'category')}"`); continue; }
      if (!files.length) { log.push(`Row ${n}: skipped — no matching photo`); continue; }
      out.textContent = `Uploading ${i + 1}/${todo.length}…`;
      try {
        const urls = [];
        for (const f0 of files.slice(0, 10)) {
          const f = await shrinkImage(f0);
          const ext = (f.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
          const path = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}.${ext}`;
          const up = await sb.storage.from('listing-photos').upload(path, f, { contentType: f.type, cacheControl: '31536000', upsert: false });
          if (up.error) throw up.error;
          urls.push(sb.storage.from('listing-photos').getPublicUrl(path).data.publicUrl);
        }
        const ins = await sb.from('listings').insert({
          seller_id: user.id, category_id: cat.id, title: title.slice(0, 120), description: col(r, 'description').slice(0, 4000),
          price, specs: {}, status: 'active', promote_tier: 'free', city: col(r, 'city') || null, area: col(r, 'area') || col(r, 'city') || null,
          locality: col(r, 'area') || null, precise_location: false, show_phone: false, auto_renew: false, delivery_enabled: false,
        }).select('id').single();
        if (ins.error) throw ins.error;
        await sb.from('listing_photos').insert(urls.map((url, k) => ({ listing_id: ins.data.id, url, sort_order: k, media_type: 'image' })));
        ok++; log.push(`Row ${n}: ✓ posted`);
      } catch (err) { const m = err.message || String(err); log.push(/MONTHLY_LIMIT/.test(m) ? `Row ${n}: free limit reached — buy extra ads or a Dealer plan in Business & Wallet` : `Row ${n}: failed — ${m}`); }
    }
    $('#go').disabled = false;
    out.innerHTML = `<b>${ok} of ${todo.length} ads posted.</b> Ads with risky words — or more than 10 in an hour from an unverified account — go to a quick review first. Verified (KYC) sellers skip the hourly limit.<br>` + log.map(esc).join('<br>') + (ok ? `<br><a href="#/my">See my ads →</a>` : '') + (log.some((x) => x.includes('free limit')) ? `<br><a class="btn btn-primary" href="#/business">Buy extra ads →</a>` : '');
  };
}

/* ---------------- router ---------------- */
async function viewHelp() {
  if (!requireLogin()) return;
  document.title = 'Help — Byzlo';
  const { data: tickets } = await sb.from('support_tickets').select('id,subject,status,updated_at').order('updated_at', { ascending: false });
  app.innerHTML = `<div style="max-width:720px;margin:24px auto"><h1 style="margin:0 0 6px">Help & support</h1><p class="muted">Tell us the problem — our support team replies here, usually within a day.</p>
  <form id="hf" class="card" style="padding:16px;display:grid;gap:10px;border:1px solid var(--line);border-radius:14px">
   <select name="cat"><option>Problem with an ad</option><option>Payment or Boost</option><option>Account or login</option><option>Report a scam</option><option>Other</option></select>
   <input name="subject" required maxlength="140" placeholder="Short title">
   <textarea name="body" required maxlength="4000" rows="4" placeholder="Describe what happened"></textarea>
   <button class="btn btn-primary">Send to support</button></form>
  <h3 style="margin-top:26px">Your requests</h3><div id="tl">${(tickets || []).map((x) => `<a class="card" href="#" data-t="${x.id}" style="display:flex;justify-content:space-between;padding:12px 14px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;color:inherit"><b>${esc(x.subject)}</b><span class="small muted">${x.status === 'pending' ? '💬 Reply from support' : x.status === 'closed' ? '✓ Solved' : 'Waiting'}</span></a>`).join('') || '<p class="muted">No requests yet.</p>'}</div><div id="th"></div></div>`;
  $('#hf').onsubmit = async (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    const { data: tk, error } = await sb.from('support_tickets').insert({ user_id: user.id, subject: f.get('subject'), category: f.get('cat'), contact: user.email }).select('id').single();
    if (error) return alert(error.message);
    await sb.from('support_messages').insert({ ticket_id: tk.id, sender_id: user.id, body: f.get('body') });
    viewHelp();
  };
  app.querySelectorAll('[data-t]').forEach((a) => a.onclick = async (e) => {
    e.preventDefault();
    const { data: msgs } = await sb.from('support_messages').select('body,is_staff,created_at').eq('ticket_id', a.dataset.t).order('created_at');
    $('#th').innerHTML = `<div style="margin-top:12px">${(msgs || []).map((m) => `<div style="display:flex;justify-content:${m.is_staff ? 'flex-start' : 'flex-end'};margin:6px 0"><div style="max-width:75%;padding:9px 12px;border-radius:12px;background:${m.is_staff ? '#e8f0fe' : '#f4f5f7'}"><span class="small muted">${m.is_staff ? 'Byzlo support' : 'You'}</span><br>${esc(m.body)}</div></div>`).join('')}
    <form id="rf" style="display:flex;gap:8px;margin-top:8px"><input name="b" required maxlength="4000" placeholder="Reply" style="flex:1"><button class="btn btn-primary">Send</button></form></div>`;
    $('#rf').onsubmit = async (ev) => { ev.preventDefault(); await sb.from('support_messages').insert({ ticket_id: a.dataset.t, sender_id: user.id, body: new FormData(ev.target).get('b') }); a.click(); };
  });
}

/* ---------------- Business cabinet + Wallet (web-only payments) ---------------- */
const rs = (p) => '₹' + (Number(p || 0) / 100).toLocaleString('en-IN');
let rzpLoading;
function loadRzp() {
  if (window.Razorpay) return Promise.resolve();
  return rzpLoading ||= new Promise((ok, bad) => { const sc = document.createElement('script'); sc.src = 'https://checkout.razorpay.com/v1/checkout.js'; sc.onload = ok; sc.onerror = () => { rzpLoading = null; bad(new Error('Razorpay load failed')); }; document.head.appendChild(sc); });
}
async function topUp(amount) {
  try {
    await loadRzp();
    const { data: o, error } = await sb.functions.invoke('create-wallet-topup', { body: { amount_inr: amount } });
    if (error || !o?.rzp_order_id) throw new Error(o?.error || error?.message || 'Could not start payment');
    const before = (await sb.rpc('my_wallet')).data?.balance_paise || 0;
    new window.Razorpay({
      key: o.key_id, amount: o.amount_paise, currency: 'INR', order_id: o.rzp_order_id, name: 'Byzlo', description: 'Wallet top-up',
      prefill: { email: o.email || user?.email || '' }, theme: { color: '#2563eb' },
      handler: async () => {
        toast('Payment received — adding to your wallet…');
        for (let i = 0; i < 15; i++) {
          await new Promise((r) => setTimeout(r, 2000));
          const b = (await sb.rpc('my_wallet')).data?.balance_paise || 0;
          if (b > before) { toast('Wallet updated: ' + rs(b)); return viewBusiness(); }
        }
        toast('Payment is being confirmed. Refresh in a minute.'); viewBusiness();
      },
    }).open();
  } catch (e) { toast(e.message); }
}
async function viewBusiness() {
  if (!requireLogin()) return;
  document.title = 'Business & Wallet — Byzlo';
  app.innerHTML = `<div style="max-width:960px;margin:24px auto">${skelGrid(3)}</div>`;
  const [w, pl, vp, q, ads] = await Promise.all([
    sb.rpc('my_wallet'), sb.from('plans').select('code,name,price_paise,days,boost_credits,ad_limit,perks,audience').eq('active', true).order('sort'),
    sb.from('vas_prices').select('tier,label,amount_paise,days').eq('active', true).order('amount_paise'),
    sb.rpc('my_ad_quota'), sb.from('listings').select('id,title,price,city,locality,area,created_at,promote_tier,category_id,seller_id,status,listing_photos(url,sort_order,media_type)').eq('seller_id', user.id).eq('status', 'active').order('created_at', { ascending: false }).limit(60)]);
  const W = w.data || { balance_paise: 0, ledger: [], ad_credits: {}, plans: [], boost_credits: 0 };
  const bal = Number(W.balance_paise || 0);
  const box = (h, b) => `<section style="border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:16px"><h3 style="margin:0 0 12px">${h}</h3>${b}</section>`;
  const tierOpts = (vp.data || []).map((v) => `<option value="${v.tier}">${esc(v.label || v.tier)} · ${v.days}d · ${rs(v.amount_paise)}</option>`).join('');
  const rootName = (slug) => catName(catBySlug[slug]) || slug;
  app.innerHTML = `<div style="max-width:960px;margin:24px auto">
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h1 style="margin:0">Business & Wallet</h1><a class="btn btn-ghost" href="#/my">← ${t('myAds')}</a></div>
  <p class="muted">Boosts, plans and extra ads are bought here with your Byzlo Wallet. Anything you buy works in the Byzlo app too.</p>
  ${box('💰 Wallet', `<div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap"><div><div class="small muted">Balance</div><div style="font-size:34px;font-weight:800">${rs(bal)}</div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${[199, 499, 999, 1999, 4999].map((a) => `<button class="btn btn-ghost" data-top="${a}">+ ₹${a.toLocaleString('en-IN')}</button>`).join('')}<button class="btn btn-primary" data-top="custom">Other amount</button></div></div>
    ${Number(W.bonus_paise || 0) > 0 || W.free_post_until ? `<p style="margin:10px 0 0">🎁 Bonus credit: <b>${rs(W.bonus_paise)}</b>${W.bonus_next_expiry ? ` <span class="small muted">(earliest expires ${new Date(W.bonus_next_expiry).toLocaleDateString('en-IN')})</span>` : ''}${W.free_post_until ? ` · <b style="color:#16a34a">Free ad posting till ${new Date(W.free_post_until).toLocaleDateString('en-IN')}</b>` : ''} · <a href="#/invite">Invite & Earn</a></p><p class="small muted" style="margin:4px 0 0">Bonus is used first for extra ads, boosts and plans. It can't be withdrawn.</p>` : `<p class="small" style="margin:10px 0 0">🎁 <a href="#/invite">Invite friends and earn bonus credit</a></p>`}
    <p class="small muted" style="margin:10px 0 0">UPI, cards, netbanking via Razorpay. ${W.boost_credits ? `Free boost credits: <b>${W.boost_credits}</b>.` : ''}</p>`)}
  ${box('⭐ Plans', `${(W.plans || []).length ? `<p>Active: ${W.plans.map((x) => `<b>${esc(x.name)}</b> till ${new Date(x.ends_at).toLocaleDateString('en-IN')}`).join(', ')}</p>` : ''}
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${(pl.data || []).map((p) => `<div style="border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px"><b style="font-size:17px">${esc(p.name)}</b><div style="font-size:22px;font-weight:800">${rs(p.price_paise)}<span class="small muted"> / ${p.days} days</span></div><ul class="small" style="margin:0;padding-left:18px">${(p.perks || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><button class="btn btn-primary" data-plan="${p.code}" data-price="${p.price_paise}" style="margin-top:auto">Buy with wallet</button></div>`).join('')}</div>`)}
  ${box('🚀 Boost my ads', (ads.data || []).length ? `<div style="display:grid;gap:8px">${ads.data.map((l) => `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:8px"><a href="#/ad/${l.id}" style="flex:1;min-width:180px;color:inherit"><b>${esc(l.title)}</b><br><span class="small muted">${esc(place(l))}${l.promote_tier ? ' · boosted: ' + esc(l.promote_tier) : ''}</span></a><select data-tier-for="${l.id}">${tierOpts}</select><button class="btn btn-primary" data-boost="${l.id}">Boost</button></div>`).join('')}</div>` : `<p class="muted">No active ads. <a href="#/post">${t('postAd')}</a></p>`)}
  ${box('📦 Free ads & extra ads (last 30 days)', `<table style="width:100%;border-collapse:collapse" class="small"><tr style="text-align:left"><th>Category</th><th>Used</th><th>Free</th><th>Extra ads left</th><th>Price per extra ad</th><th></th></tr>${(q.data || []).filter((x) => x.enforced).map((x) => `<tr style="border-top:1px solid var(--line)"><td>${esc(rootName(x.root_slug))}</td><td>${x.used}</td><td>${x.free_limit}</td><td>${x.credits}</td><td>${rs(x.extra_ad_paise)}</td><td><select data-qty-for="${x.root_slug}"><option>1</option><option>5</option><option>10</option><option>25</option></select> <button class="btn btn-ghost" data-pack="${x.root_slug}" data-unit="${x.extra_ad_paise}">Buy</button></td></tr>`).join('')}</table>`)}
  ${box('🧾 History', (W.ledger || []).length ? `<table style="width:100%;border-collapse:collapse" class="small">${W.ledger.map((x) => `<tr style="border-top:1px solid var(--line)"><td>${new Date(x.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(x.label || x.kind)}</td><td style="text-align:right;color:${x.delta_paise > 0 ? '#16a34a' : 'inherit'}">${x.delta_paise > 0 ? '+' : '−'}${rs(Math.abs(x.delta_paise))}</td><td style="text-align:right" class="muted">${rs(x.balance_after)}</td></tr>`).join('')}</table>` : '<p class="muted">No transactions yet.</p>')}
  <p class="small muted">Wallet balance can be used for Byzlo services only. Need help? <a href="#/help">Contact support</a>.</p></div>`;
  const need = (p) => { if (bal + Number(W.bonus_paise || 0) >= p) return true; toast(`Not enough balance. Add ${rs(p - bal)} or more to your wallet.`); return false; };
  const run = async (fn, args, ok) => { const { error } = await sb.rpc(fn, args); if (error) return toast(error.message.replace(/^WALLET_LOW:.*/, 'Not enough wallet balance')); toast(ok); viewBusiness(); };
  app.querySelectorAll('[data-top]').forEach((b) => b.onclick = () => { let a = b.dataset.top; if (a === 'custom') { a = prompt('Amount in ₹ (100 – 50,000)'); if (!a) return; } a = Math.round(Number(a)); if (!(a >= 100 && a <= 50000)) return toast('Amount must be ₹100 – ₹50,000'); topUp(a); });
  app.querySelectorAll('[data-plan]').forEach((b) => b.onclick = () => { if (need(+b.dataset.price) && confirm('Buy this plan for ' + rs(b.dataset.price) + ' from your wallet?')) run('wallet_buy_plan', { p_code: b.dataset.plan }, 'Plan active!'); });
  app.querySelectorAll('[data-boost]').forEach((b) => b.onclick = () => { const tier = app.querySelector(`[data-tier-for="${b.dataset.boost}"]`).value; const v = (vp.data || []).find((x) => x.tier === tier); if (v && need(v.amount_paise) && confirm(`${v.label || tier} for ${rs(v.amount_paise)}?`)) run('wallet_buy_boost', { p_listing: b.dataset.boost, p_tier: tier }, 'Ad boosted!'); });
  app.querySelectorAll('[data-pack]').forEach((b) => b.onclick = () => { const n = +app.querySelector(`[data-qty-for="${b.dataset.pack}"]`).value; const cost = n * +b.dataset.unit; if (need(cost) && confirm(`${n} extra ads in ${rootName(b.dataset.pack)} for ${rs(cost)}?`)) run('wallet_buy_ad_credits', { p_root: b.dataset.pack, p_qty: n }, 'Extra ads added!'); });
}

const REF_ERR = { INVALID_CODE: 'This code does not exist.', OWN_CODE: "You can't use your own code.", ALREADY_USED: 'You have already used a code.', TOO_OLD: 'Codes work only in your first 7 days.', NEWER_CODE: 'This code cannot be used with your account.', LOOP: 'This code cannot be used with your account.', RATE_LIMIT: 'Too many tries today. Try tomorrow.' };
async function viewInvite() {
  if (!requireLogin()) return;
  document.title = 'Invite & Earn — Byzlo';
  app.innerHTML = `<div style="max-width:720px;margin:24px auto">${skelGrid(2)}</div>`;
  const [{ data: I, error }, lb] = await Promise.all([sb.rpc('my_referral'), sb.rpc('referral_leaderboard')]);
  if (error || !I) { app.innerHTML = `<div class="empty">⚠️ ${esc(error?.message || 'Could not load')}</div>`; return; }
  const box = (h, b) => `<section style="border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:16px">${h ? `<h3 style="margin:0 0 12px">${h}</h3>` : ''}${b}</section>`;
  const ms = [3, 5, 10, 25, 50]; const prev = [0, ...ms].filter((m) => m <= I.rewarded).pop() || 0; const next = I.next_level;
  const pct = next ? Math.min(100, Math.round(((I.rewarded - prev) / (next - prev)) * 100)) : 100;
  const d = (x) => (x ? new Date(x).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');
  const shareText = `Byzlo pe aao — apne aas-paas free me kharido aur becho. Mera code ${I.code} use karo, pehla ad live hote hi ${rs(I.welcome_paise)} bonus milega: ${I.link}`;
  app.innerHTML = `<div style="max-width:720px;margin:24px auto">
  <h1 style="margin:0 0 6px">🎁 Invite & Earn</h1>
  <p class="muted">Dost aapke code se jude aur uska pehla ad live ho: aapko <b>${rs(I.per_referral_paise)}</b> bonus credit, dost ko <b>${rs(I.welcome_paise)}</b> welcome bonus.</p>
  ${box('', `<div class="small muted">Your invite code</div><div style="font-size:34px;font-weight:900;letter-spacing:4px">${esc(I.code)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn btn-primary" id="refCopy">Copy link</button><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(shareText)}">💬 Share on WhatsApp</a></div>
    <p class="small muted" style="margin:10px 0 0">${I.invited} invited · ${I.rewarded} joined</p>`)}
  ${box('Bonus credit', `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><div style="font-size:30px;font-weight:800">${rs(I.bonus_paise)}</div>${badgeHtml(I.badge)}</div>
    ${Number(I.bonus_paise) > 0 && I.bonus_next_expiry ? `<p class="small muted">Earliest bonus expires ${d(I.bonus_next_expiry)}</p>` : ''}
    ${I.free_post_until ? `<p style="color:#16a34a;font-weight:700">Free ad posting till ${d(I.free_post_until)}</p>` : ''}
    <p class="small muted">Bonus pays for extra ads first, then boosts and plans. It can't be withdrawn and expires 90 days after you get it.</p>`)}
  ${next ? box(`${next - I.rewarded} more to reach ${next} invites: +${rs(I.next_reward_paise)}`, `<div style="height:10px;border-radius:5px;background:var(--line);overflow:hidden"><div style="height:10px;width:${pct}%;background:#2563eb"></div></div>
    <p class="small muted">3 → Byzlo Dost · 5 → Saathi · 10 → Ambassador + 30 days free posting · 25 → Star · 50 → Legend</p>`) : ''}
  ${I.can_claim ? box(`Got a code from a friend? (${I.claim_days_left} days left)`, `<form id="refForm" style="display:flex;gap:8px;flex-wrap:wrap"><input name="c" maxlength="12" placeholder="BYZ7K2QM" style="flex:1;min-width:160px;text-transform:uppercase" autocomplete="off"><button class="btn btn-primary">Apply</button></form>`)
    : I.referred_by === 'pending' ? `<p class="muted">Friend's code applied — post your first ad to get ${rs(I.welcome_paise)} bonus.</p>` : ''}
  ${(I.recent || []).length ? box('Your invites', I.recent.map((r) => `<div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding:6px 0"><span>${esc(r.name)}</span><span class="small ${r.status === 'rewarded' ? '' : 'muted'}" style="${r.status === 'rewarded' ? 'color:#16a34a;font-weight:700' : ''}">${r.status === 'rewarded' ? 'Joined ✓' : 'Waiting for first ad'}</span></div>`).join('')) : ''}
  ${box('🏆 Top Ambassadors this month', (lb.data || []).length ? (lb.data || []).map((r, i) => `<div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding:6px 0"><span>${i + 1}. ${esc(r.name)}</span><span>${badgeHtml(r.badge)} <b>${Number(r.month_count) || 0}</b></span></div>`).join('') : '<p class="muted">No one yet this month — be the first!</p>')}
  <p class="small muted">New accounts can use a code in their first 7 days. A friend counts once their account is verified and their first ad is live.</p></div>`;
  $('#refCopy').onclick = async () => { try { await navigator.clipboard.writeText(I.link); toast('Link copied'); } catch { prompt('Copy this link', I.link); } };
  const f = $('#refForm');
  if (f) f.onsubmit = async (e) => { e.preventDefault(); const c = String(new FormData(f).get('c') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!c) return;
    const { data, error: er } = await sb.rpc('apply_referral_code', { p_code: c, p_device: 'web' });
    if (er) { const k = Object.keys(REF_ERR).find((x) => (er.message || '').includes(x)); return toast(k ? REF_ERR[k] : 'Could not apply the code'); }
    toast(data?.qualified ? 'Code applied — welcome bonus is in your wallet!' : 'Code applied! Post your first ad to get your welcome bonus.'); viewInvite(); };
}

async function route() {
  window.scrollTo(0, 0);
  $('#catMenu').hidden = true;
  if (channel && !location.hash.startsWith('#/chat/')) { sb.removeChannel(channel); channel = null; }
  const h = (location.hash.slice(1) || '/').split('?')[0];
  const m = (re) => h.match(re);
  let r;
  if (h === '/' || h === '') return viewHome();
  if ((r = m(/^\/c\/([\w-]+)$/))) return viewCatalog(r[1]);
  if (h === '/s') return viewCatalog(null);
  if ((r = m(/^\/ad\/([0-9a-f-]{36})$/))) return viewAd(r[1]);
  if ((r = m(/^\/u\/([0-9a-f-]{36})$/))) return viewUser(r[1]);
  if (h === '/login') return viewLogin();
  if (h === '/my') return viewMy();
  if (h === '/fav') return viewFav();
  if (h === '/chats') return viewChats(null);
  if ((r = m(/^\/chat\/([0-9a-f-]{36})$/))) return viewChats(r[1]);
  if (h === '/post') return viewPost();
  if (h === '/help') return viewHelp();
  if (h === '/bulk') return viewBulk();
  if (h === '/business' || h === '/wallet') return viewBusiness();
  if (h === '/invite') return viewInvite();
  app.innerHTML = `<div class="empty"><h3>404</h3><a href="#/">${t('home')}</a></div>`;
}

// Invite links: byzlo.com/?ref=CODE → remember, apply once the visitor is logged in.
const REF_KEY = 'byzlo-ref';
try { const r = new URLSearchParams(location.search).get('ref'); if (r && /^[A-Za-z0-9]{4,12}$/.test(r)) localStorage.setItem(REF_KEY, r.toUpperCase()); } catch {}
async function claimRef() {
  let code = null; try { code = localStorage.getItem(REF_KEY); } catch {}
  if (!user) return;
  if (!code) { sb.rpc('referral_check_me'); return; }
  const { data, error } = await sb.rpc('apply_referral_code', { p_code: code, p_device: 'web' });
  try { localStorage.removeItem(REF_KEY); } catch {}
  if (!error) toast(data?.qualified ? 'Invite code applied — your welcome bonus is in your wallet!' : 'Invite code applied — post your first ad to get your welcome bonus!');
  else sb.rpc('referral_check_me');
}

(async function boot() {
  $('#cityIn').value = localStorage.getItem('soko-city') || '';
  const [{ data: s }] = await Promise.all([sb.auth.getSession(), loadCats(), loadCatI18n()]);
  user = s.session?.user || null;
  await loadFavs();
  applyChrome();
  refreshUnread();
  claimRef();
  sb.auth.onAuthStateChange(async (_e, session) => {
    const was = user?.id; user = session?.user || null;
    if (was !== user?.id) { await loadFavs(); applyChrome(); refreshUnread(); claimRef(); }
  });
  window.addEventListener('hashchange', route);
  // Home (glass design): cards tilt with the mouse, hero image follows it a little. Desktop only.
  if (matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    let tc = null;
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest ? e.target : null; if (!el) return;
      const c = el.closest('.hg #feed .card');
      if (tc && tc !== c) { tc.style.transform = ''; tc = null; }
      if (c) { tc = c; const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(700px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-5px)`; }
      const h = el.closest('.hg .hero3d');
      if (h) { const r = h.getBoundingClientRect(); h.style.setProperty('--px', (((e.clientX - r.left) / r.width - .5) * -22).toFixed(1) + 'px'); h.style.setProperty('--py', (((e.clientY - r.top) / r.height - .5) * -14).toFixed(1) + 'px'); }
    }, { passive: true });
    document.addEventListener('pointerout', (e) => { if (tc && !tc.contains(e.relatedTarget)) { tc.style.transform = ''; tc = null; } });
  }
  route();
})();
