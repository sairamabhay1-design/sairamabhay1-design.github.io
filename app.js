import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://yxrpeqeehwaztwdxxumg.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl4cnBlcWVlaHdhenR3ZHh4dW1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyODM0NTUsImV4cCI6MjA5NTg1OTQ1NX0.NVcGpYjVoJmmD9paZmRbCKMLBd6R8I8VCS6QE0SFdDM';
const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, storageKey: 'soko-web-auth' } });

const LISTING_COLS = 'id,title,price,city,locality,area,created_at,promote_tier,category_id,seller_id,status,listing_photos(url,sort_order,media_type)';
const PROFILE_COLS = 'id,full_name,avatar_url,city,rating,reviews_count,is_verified,created_at,account_type,company_name';
const PAGE = 40;

/* ---------------- i18n ---------------- */
const T = {
  en: { favorites: 'Favorites', messages: 'Messages', login: 'Log in', postAd: 'Post an ad', allCats: 'All categories', find: 'Find', searchPh: 'Search for anything', cityPh: 'All India', tagline: 'Buy & sell nearby, safely.', fresh: 'Fresh recommendations', allIndia: 'All India', noAds: 'No ads found', tryOther: 'Try another search or category.', price: 'Price', from: 'from', to: 'to', city: 'City', sort: 'Sort', newest: 'Newest', cheap: 'Cheapest', exp: 'Most expensive', apply: 'Show ads', reset: 'Reset', loadMore: 'Show more', showPhone: 'Show phone number', write: 'Write a message', specs: 'Characteristics', desc: 'Description', location: 'Location', similar: 'Similar ads', seller: 'Seller', onByzlo: 'On Byzlo since', verified: 'Verified', negotiable: 'Negotiable', views: 'views', posted: 'Posted', reviews: 'reviews', noReviews: 'No reviews yet', sellerAds: 'Ads by this seller', share: 'Share', copied: 'Link copied', loginTitle: 'Log in or sign up', email: 'Email', sendCode: 'Get code', code: 'Code from email', verify: 'Log in', codeSent: 'We sent a code to', logout: 'Log out', myAds: 'My ads', active: 'Active', sold: 'Sold', needLogin: 'Please log in first', noChats: 'No messages yet', typeMsg: 'Write a message…', send: 'Send', offer: 'Offer', accepted: 'accepted', declined: 'declined', pending: 'pending', ownAd: 'This is your ad', noFav: 'No favorites yet', favHint: 'Tap ♡ on any ad to save it here.', photos: 'Photos', addPhoto: 'Add photo', category: 'Category', chooseCat: 'Choose category', title: 'Title', titlePh: 'e.g. iPhone 13, 128 GB', description: 'Description', descPh: 'Condition, reason for selling, what is included…', priceInr: 'Price, ₹', place: 'Location', placePh: 'Start typing your city or area', publish: 'Publish ad', publishing: 'Publishing…', published: 'Ad published! It will appear after a quick check.', required: 'Please fill in the required fields', pickPlace: 'Pick a location from the list', select: 'Select', yes: 'Yes', no: 'No', phoneHidden: 'The seller prefers chat. Write a message instead.', backToChats: '← All chats', today: 'Today', yesterday: 'Yesterday', results: 'ads', inCat: 'in', home: 'Home', profile: 'Profile', getApp: 'Byzlo app — coming soon on iOS & Android', safe: 'Pay with Safe Deal in the app: the money goes to the seller only after you receive the item.', report: 'Never pay in advance to strangers. Meet in public places.' },
  hi: { favorites: 'पसंदीदा', messages: 'संदेश', login: 'लॉग इन', postAd: 'विज्ञापन डालें', allCats: 'सभी कैटेगरी', find: 'खोजें', searchPh: 'कुछ भी खोजें', cityPh: 'पूरा भारत', tagline: 'पास में खरीदें और बेचें, सुरक्षित।', fresh: 'नए विज्ञापन', allIndia: 'पूरा भारत', noAds: 'कोई विज्ञापन नहीं मिला', tryOther: 'दूसरी खोज या कैटेगरी आज़माएँ।', price: 'कीमत', from: 'से', to: 'तक', city: 'शहर', sort: 'क्रम', newest: 'सबसे नए', cheap: 'सबसे सस्ते', exp: 'सबसे महंगे', apply: 'विज्ञापन दिखाएँ', reset: 'रीसेट', loadMore: 'और दिखाएँ', showPhone: 'फ़ोन नंबर दिखाएँ', write: 'संदेश लिखें', specs: 'विशेषताएँ', desc: 'विवरण', location: 'स्थान', similar: 'मिलते-जुलते विज्ञापन', seller: 'विक्रेता', onByzlo: 'Byzlo पर से', verified: 'वेरिफ़ाइड', negotiable: 'मोलभाव संभव', views: 'बार देखा गया', posted: 'पोस्ट किया', reviews: 'समीक्षाएँ', noReviews: 'अभी कोई समीक्षा नहीं', sellerAds: 'इस विक्रेता के विज्ञापन', share: 'शेयर करें', copied: 'लिंक कॉपी हो गया', loginTitle: 'लॉग इन या साइन अप', email: 'ईमेल', sendCode: 'कोड पाएँ', code: 'ईमेल में आया कोड', verify: 'लॉग इन करें', codeSent: 'हमने कोड भेजा है:', logout: 'लॉग आउट', myAds: 'मेरे विज्ञापन', active: 'सक्रिय', sold: 'बिक गया', needLogin: 'पहले लॉग इन करें', noChats: 'अभी कोई संदेश नहीं', typeMsg: 'संदेश लिखें…', send: 'भेजें', offer: 'ऑफ़र', accepted: 'स्वीकार', declined: 'अस्वीकार', pending: 'बाकी', ownAd: 'यह आपका विज्ञापन है', noFav: 'अभी कुछ पसंदीदा नहीं', favHint: 'किसी भी विज्ञापन पर ♡ दबाकर यहाँ सेव करें।', photos: 'फ़ोटो', addPhoto: 'फ़ोटो जोड़ें', category: 'कैटेगरी', chooseCat: 'कैटेगरी चुनें', title: 'शीर्षक', titlePh: 'जैसे iPhone 13, 128 GB', description: 'विवरण', descPh: 'हालत, बेचने का कारण, साथ में क्या है…', priceInr: 'कीमत, ₹', place: 'स्थान', placePh: 'अपना शहर या इलाका लिखें', publish: 'विज्ञापन प्रकाशित करें', publishing: 'प्रकाशित हो रहा है…', published: 'विज्ञापन प्रकाशित! जाँच के बाद दिखेगा।', required: 'ज़रूरी जानकारी भरें', pickPlace: 'सूची से स्थान चुनें', select: 'चुनें', yes: 'हाँ', no: 'नहीं', phoneHidden: 'विक्रेता चैट पसंद करते हैं। संदेश लिखें।', backToChats: '← सभी चैट', today: 'आज', yesterday: 'कल', results: 'विज्ञापन', inCat: 'में', home: 'होम', profile: 'प्रोफ़ाइल', getApp: 'Byzlo ऐप — जल्द iOS और Android पर', safe: 'ऐप में Safe Deal से भुगतान करें: सामान मिलने के बाद ही पैसा विक्रेता को जाता है।', report: 'अजनबियों को पहले पैसे न भेजें। सार्वजनिक जगह पर मिलें।' },
  hinglish: { favorites: 'Favorites', messages: 'Messages', login: 'Log in', postAd: 'Ad daalo', allCats: 'Saari categories', find: 'Dhoondo', searchPh: 'Kuch bhi dhoondo', cityPh: 'Poora India', tagline: 'Paas mein khareedo aur becho, safely.', fresh: 'Naye ads aapke liye', allIndia: 'Poora India', noAds: 'Koi ad nahi mila', tryOther: 'Koi aur search ya category try karo.', price: 'Price', from: 'se', to: 'tak', city: 'Shehar', sort: 'Sort', newest: 'Sabse naye', cheap: 'Sabse saste', exp: 'Sabse mehenge', apply: 'Ads dikhao', reset: 'Reset', loadMore: 'Aur dikhao', showPhone: 'Phone number dikhao', write: 'Message likho', specs: 'Details', desc: 'Description', location: 'Location', similar: 'Milte-julte ads', seller: 'Seller', onByzlo: 'Byzlo pe since', verified: 'Verified', negotiable: 'Mol-bhav ho sakta hai', views: 'views', posted: 'Post kiya', reviews: 'reviews', noReviews: 'Abhi koi review nahi', sellerAds: 'Is seller ke ads', share: 'Share karo', copied: 'Link copy ho gaya', loginTitle: 'Log in ya sign up', email: 'Email', sendCode: 'Code bhejo', code: 'Email wala code', verify: 'Log in karo', codeSent: 'Code bhej diya:', logout: 'Log out', myAds: 'Mere ads', active: 'Active', sold: 'Bik gaya', needLogin: 'Pehle log in karo', noChats: 'Abhi koi message nahi', typeMsg: 'Message likho…', send: 'Bhejo', offer: 'Offer', accepted: 'accept hua', declined: 'reject hua', pending: 'pending', ownAd: 'Ye aapka ad hai', noFav: 'Abhi koi favorite nahi', favHint: 'Kisi bhi ad pe ♡ dabao, yahan save ho jayega.', photos: 'Photos', addPhoto: 'Photo add karo', category: 'Category', chooseCat: 'Category chuno', title: 'Title', titlePh: 'jaise iPhone 13, 128 GB', description: 'Description', descPh: 'Condition, kyun bech rahe ho, saath mein kya milega…', priceInr: 'Price, ₹', place: 'Location', placePh: 'Apna shehar ya area likho', publish: 'Ad publish karo', publishing: 'Publish ho raha hai…', published: 'Ad publish ho gaya! Check ke baad dikhega.', required: 'Zaroori fields bharo', pickPlace: 'List se location chuno', select: 'Chuno', yes: 'Haan', no: 'Nahi', phoneHidden: 'Seller chat prefer karte hain. Message likho.', backToChats: '← Saari chats', today: 'Aaj', yesterday: 'Kal', results: 'ads', inCat: 'mein', home: 'Home', profile: 'Profile', getApp: 'Byzlo app — jaldi iOS aur Android pe', safe: 'App mein Safe Deal se pay karo: item milne ke baad hi paisa seller ko jaata hai.', report: 'Anjaan logon ko advance paise mat bhejo. Public jagah pe milo.' },
};
let lang = localStorage.getItem('soko-lang') || 'en';
const t = (k) => (T[lang] && T[lang][k]) || T.en[k] || k;
const ICONS = {"vehicles": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g9308a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff5a4f\"/><stop offset=\"1\" stop-color=\"#d4231b\"/></linearGradient><linearGradient id=\"g9308b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><path d=\"M10 70c0-7 3-11 9-12l12-14c3-3 6-4 10-4h20c4 0 7 1 10 4l11 13c8 1 12 6 12 13v6c0 3-2 5-5 5H15c-3 0-5-2-5-5z\" fill=\"url(#g9308a)\"/><path d=\"M33 47l-9 11h28V44H39c-2 0-4 1-6 3zM57 44v14h27l-9-10c-2-3-5-4-8-4z\" fill=\"#bfe3ff\"/><path d=\"M33 47l-9 11h28V44H39c-2 0-4 1-6 3z\" fill=\"url(#g9308b)\"/><path d=\"M10 70c0-7 3-11 9-12h65c8 1 12 6 12 13\" fill=\"url(#g9308b)\"/><circle cx=\"29\" cy=\"80\" r=\"10\" fill=\"#2b2f36\"/><circle cx=\"29\" cy=\"80\" r=\"4.5\" fill=\"#c9ced6\"/><circle cx=\"73\" cy=\"80\" r=\"10\" fill=\"#2b2f36\"/><circle cx=\"73\" cy=\"80\" r=\"4.5\" fill=\"#c9ced6\"/><rect x=\"88\" y=\"64\" width=\"7\" height=\"4\" rx=\"2\" fill=\"#ffe08a\"/></svg>", "property": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g9254a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb84d\"/><stop offset=\"1\" stop-color=\"#f08a00\"/></linearGradient><linearGradient id=\"g9254b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><path d=\"M18 50h64v40H18z\" fill=\"url(#g9254a)\"/><path d=\"M18 50h64v40H18z\" fill=\"url(#g9254b)\"/><path d=\"M8 52L50 16l42 36-6 6-36-30-36 30z\" fill=\"#e2453b\"/><path d=\"M8 52L50 16l42 36\" fill=\"none\" stroke=\"#b72f27\" stroke-width=\"2\"/><rect x=\"42\" y=\"64\" width=\"16\" height=\"26\" rx=\"2\" fill=\"#7a4a24\"/><circle cx=\"54\" cy=\"78\" r=\"1.6\" fill=\"#ffd27a\"/><rect x=\"24\" y=\"60\" width=\"13\" height=\"12\" rx=\"2\" fill=\"#bfe3ff\"/><rect x=\"63\" y=\"60\" width=\"13\" height=\"12\" rx=\"2\" fill=\"#bfe3ff\"/><rect x=\"66\" y=\"22\" width=\"8\" height=\"16\" fill=\"#9a3b33\"/></svg>", "mobiles": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g3086a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4a5160\"/><stop offset=\"1\" stop-color=\"#1d2129\"/></linearGradient><linearGradient id=\"g3086b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><g transform=\"rotate(12 50 52)\"><rect x=\"28\" y=\"8\" width=\"44\" height=\"84\" rx=\"9\" fill=\"url(#g3086a)\"/><rect x=\"32\" y=\"15\" width=\"36\" height=\"68\" rx=\"4\" fill=\"#3b82f6\"/><rect x=\"32\" y=\"15\" width=\"36\" height=\"68\" rx=\"4\" fill=\"url(#g3086s)\"/><rect x=\"44\" y=\"11\" width=\"12\" height=\"2.5\" rx=\"1.2\" fill=\"#0d0f13\"/><circle cx=\"41\" cy=\"30\" r=\"4\" fill=\"#fff\" opacity=\".85\"/><circle cx=\"51\" cy=\"30\" r=\"4\" fill=\"#ffd166\"/><circle cx=\"61\" cy=\"30\" r=\"4\" fill=\"#06d6a0\"/><circle cx=\"41\" cy=\"41\" r=\"4\" fill=\"#ef476f\"/><circle cx=\"51\" cy=\"41\" r=\"4\" fill=\"#fff\" opacity=\".85\"/><rect x=\"28\" y=\"8\" width=\"44\" height=\"84\" rx=\"9\" fill=\"url(#g3086b)\"/></g><defs><linearGradient id=\"g3086s\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7c3aed\"/><stop offset=\"1\" stop-color=\"#06b6d4\" stop-opacity=\".2\"/></linearGradient></defs></svg>", "electronics": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g9148a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3a404c\"/><stop offset=\"1\" stop-color=\"#15181e\"/></linearGradient><linearGradient id=\"g9148b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><rect x=\"6\" y=\"18\" width=\"88\" height=\"56\" rx=\"6\" fill=\"url(#g9148a)\"/><rect x=\"11\" y=\"23\" width=\"78\" height=\"46\" rx=\"3\" fill=\"url(#g9148s)\"/><path d=\"M11 23h78L11 60z\" fill=\"#fff\" opacity=\".12\"/><path d=\"M40 74h20l4 14H36z\" fill=\"#2b2f36\"/><rect x=\"30\" y=\"86\" width=\"40\" height=\"5\" rx=\"2.5\" fill=\"#3a404c\"/><defs><linearGradient id=\"g9148s\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#22d3ee\"/><stop offset=\".55\" stop-color=\"#6366f1\"/><stop offset=\"1\" stop-color=\"#ec4899\"/></linearGradient></defs></svg>", "furniture-home": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g3571a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#58c27d\"/><stop offset=\"1\" stop-color=\"#2e9455\"/></linearGradient><linearGradient id=\"g3571b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><rect x=\"18\" y=\"30\" width=\"64\" height=\"30\" rx=\"10\" fill=\"url(#g3571a)\"/><rect x=\"6\" y=\"46\" width=\"20\" height=\"36\" rx=\"8\" fill=\"url(#g3571a)\"/><rect x=\"74\" y=\"46\" width=\"20\" height=\"36\" rx=\"8\" fill=\"url(#g3571a)\"/><rect x=\"20\" y=\"56\" width=\"60\" height=\"22\" rx=\"6\" fill=\"#6fd393\"/><path d=\"M50 58v18\" stroke=\"#3aa863\" stroke-width=\"2\"/><rect x=\"18\" y=\"30\" width=\"64\" height=\"30\" rx=\"10\" fill=\"url(#g3571b)\"/><rect x=\"12\" y=\"80\" width=\"6\" height=\"9\" rx=\"2\" fill=\"#7a4a24\"/><rect x=\"82\" y=\"80\" width=\"6\" height=\"9\" rx=\"2\" fill=\"#7a4a24\"/></svg>", "fashion": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g4371a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5b8cff\"/><stop offset=\"1\" stop-color=\"#2f5fe0\"/></linearGradient><linearGradient id=\"g4371b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><path d=\"M36 12l-26 14 9 20 9-4v46h44V42l9 4 9-20-26-14c-2 7-8 11-14 11s-12-4-14-11z\" fill=\"url(#g4371a)\"/><path d=\"M36 12l-26 14 9 20 9-4v46h18V23c-6 0-12-4-14-11z\" fill=\"url(#g4371b)\"/><path d=\"M36 12c2 7 8 11 14 11s12-4 14-11\" fill=\"none\" stroke=\"#1f47b8\" stroke-width=\"2.5\"/></svg>", "jobs": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g5786a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a8673a\"/><stop offset=\"1\" stop-color=\"#7a4522\"/></linearGradient><linearGradient id=\"g5786b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><path d=\"M36 28v-8c0-4 3-7 7-7h14c4 0 7 3 7 7v8h-7v-6H43v6z\" fill=\"#5a3218\"/><rect x=\"8\" y=\"26\" width=\"84\" height=\"62\" rx=\"9\" fill=\"url(#g5786a)\"/><rect x=\"8\" y=\"26\" width=\"84\" height=\"26\" rx=\"9\" fill=\"url(#g5786b)\"/><path d=\"M8 52h84\" stroke=\"#5a3218\" stroke-width=\"2.5\"/><rect x=\"43\" y=\"46\" width=\"14\" height=\"12\" rx=\"3\" fill=\"#f2c14e\"/></svg>", "services": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1487a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffcf3d\"/><stop offset=\"1\" stop-color=\"#f2a900\"/></linearGradient><linearGradient id=\"g1487b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><g transform=\"rotate(-40 50 50)\"><rect x=\"44\" y=\"34\" width=\"12\" height=\"58\" rx=\"6\" fill=\"#e2453b\"/><rect x=\"44\" y=\"34\" width=\"5\" height=\"58\" rx=\"2.5\" fill=\"#fff\" opacity=\".25\"/><path d=\"M34 10c-4 3-6 8-6 13 0 9 7 15 15 15h14c8 0 15-6 15-15 0-5-2-10-6-13v14H58V8c-2-.5-5-.5-8-.5s-6 0-8 .5v16H34z\" fill=\"url(#g1487a)\"/><path d=\"M34 10c-4 3-6 8-6 13 0 9 7 15 15 15h7V8c-3 0-6 0-8 .5v16H34z\" fill=\"url(#g1487b)\"/></g></svg>", "pets-animals": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g271a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffa86b\"/><stop offset=\"1\" stop-color=\"#ef7a2e\"/></linearGradient><linearGradient id=\"g271b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><path d=\"M24 36l-6-22 18 12zM76 36l6-22-18 12z\" fill=\"#e0661d\"/><ellipse cx=\"50\" cy=\"56\" rx=\"34\" ry=\"32\" fill=\"url(#g271a)\"/><ellipse cx=\"50\" cy=\"66\" rx=\"20\" ry=\"15\" fill=\"#fff3e6\"/><circle cx=\"37\" cy=\"50\" r=\"4.5\" fill=\"#2b2f36\"/><circle cx=\"63\" cy=\"50\" r=\"4.5\" fill=\"#2b2f36\"/><circle cx=\"38.5\" cy=\"48.5\" r=\"1.4\" fill=\"#fff\"/><circle cx=\"64.5\" cy=\"48.5\" r=\"1.4\" fill=\"#fff\"/><path d=\"M45 61h10l-5 5z\" fill=\"#d9534f\"/><path d=\"M50 66v3M50 69c-3 3-7 3-9 1M50 69c3 3 7 3 9 1\" stroke=\"#7a4522\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"40\" rx=\"30\" ry=\"14\" fill=\"url(#g271b)\"/></svg>", "agriculture": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g8249a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7ccf4a\"/><stop offset=\"1\" stop-color=\"#3f9a1e\"/></linearGradient><linearGradient id=\"g8249b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><rect x=\"12\" y=\"62\" width=\"76\" height=\"26\" rx=\"6\" fill=\"#8b5a2b\"/><rect x=\"12\" y=\"62\" width=\"76\" height=\"8\" rx=\"4\" fill=\"#a8703a\"/><path d=\"M30 64V40M50 64V28M70 64V40\" stroke=\"#3f9a1e\" stroke-width=\"3\"/><path d=\"M30 46c-8 0-12-6-12-12 8 0 12 6 12 12zM30 46c8 0 12-6 12-12-8 0-12 6-12 12zM50 36c-9 0-14-7-14-14 9 0 14 7 14 14zM50 36c9 0 14-7 14-14-9 0-14 7-14 14zM70 46c-8 0-12-6-12-12 8 0 12 6 12 12zM70 46c8 0 12-6 12-12-8 0-12 6-12 12z\" fill=\"url(#g8249a)\"/><ellipse cx=\"50\" cy=\"16\" rx=\"5\" ry=\"8\" fill=\"#f2c14e\"/></svg>", "hobbies": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g3677a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\"1\" stop-color=\"#dfe3ea\"/></linearGradient><linearGradient id=\"g3677b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><circle cx=\"50\" cy=\"52\" r=\"38\" fill=\"url(#g3677a)\" stroke=\"#2b2f36\" stroke-width=\"2\"/><path d=\"M50 36l13 9-5 15H42l-5-15z\" fill=\"#2b2f36\"/><path d=\"M50 14v22M63 45l20-6M58 60l12 17M42 60L30 77M37 45l-20-6\" stroke=\"#2b2f36\" stroke-width=\"2\"/><path d=\"M14 40l9 1 3-7-6-8zM86 40l-9 1-3-7 6-8zM36 86l6-9h16l6 9z\" fill=\"#2b2f36\"/><circle cx=\"38\" cy=\"34\" r=\"12\" fill=\"#fff\" opacity=\".5\"/></svg>", "business-industrial": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g5245a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8fa0b8\"/><stop offset=\"1\" stop-color=\"#5d6e88\"/></linearGradient><linearGradient id=\"g5245b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><rect x=\"64\" y=\"10\" width=\"12\" height=\"40\" fill=\"#4b5a70\"/><path d=\"M8 88V46l22 14V46l22 14V46l22 14v28z\" fill=\"url(#g5245a)\"/><rect x=\"74\" y=\"50\" width=\"18\" height=\"38\" fill=\"#6d7f99\"/><path d=\"M8 46l22 14V46l22 14\" fill=\"url(#g5245b)\"/><rect x=\"16\" y=\"70\" width=\"10\" height=\"8\" rx=\"1.5\" fill=\"#ffd166\"/><rect x=\"36\" y=\"70\" width=\"10\" height=\"8\" rx=\"1.5\" fill=\"#ffd166\"/><rect x=\"56\" y=\"70\" width=\"10\" height=\"8\" rx=\"1.5\" fill=\"#ffd166\"/><circle cx=\"72\" cy=\"6\" r=\"5\" fill=\"#cfd6e0\" opacity=\".8\"/><circle cx=\"80\" cy=\"0\" r=\"4\" fill=\"#cfd6e0\" opacity=\".6\"/></svg>", "activities": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g3019a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff6b8a\"/><stop offset=\"1\" stop-color=\"#e0325a\"/></linearGradient><linearGradient id=\"g3019b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"36\" ry=\"4.5\" fill=\"#000\" opacity=\".12\"/><circle cx=\"50\" cy=\"52\" r=\"38\" fill=\"url(#g3019a)\"/><circle cx=\"50\" cy=\"52\" r=\"27\" fill=\"#fff\"/><circle cx=\"50\" cy=\"52\" r=\"17\" fill=\"url(#g3019a)\"/><circle cx=\"50\" cy=\"52\" r=\"7\" fill=\"#fff\"/><path d=\"M50 52L84 18\" stroke=\"#2b2f36\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M84 18l2-10 4 6 6 2-10 4z\" fill=\"#3b82f6\"/><circle cx=\"36\" cy=\"34\" r=\"12\" fill=\"#fff\" opacity=\".25\"/></svg>"};
let _icn = 0;
const ic = (k) => { const v = ICONS[k]; if (!v) return '•'; const u = '_' + (++_icn); return v.replace(/id="(g\d+[abs]?)"/g, (m, x) => `id="${x}${u}"`).replace(/url\(#(g\d+[abs]?)\)/g, (m, x) => `url(#${x}${u})`); };

/* ---------------- helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n) => (n == null || Number(n) === 0 ? (lang === 'en' ? 'Free / on request' : 'कीमत पूछें') : '₹' + Number(n).toLocaleString('en-IN'));
const clean = (s) => String(s || '').replace(/[,()%*\\]/g, ' ').trim();
let toastTimer;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 2600); }
function ago(iso) {
  const d = new Date(iso), now = new Date();
  const days = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
  const hm = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  if (days === 0) return `${t('today')} ${hm}`;
  if (days === 1) return `${t('yesterday')} ${hm}`;
  return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
}
const firstPhoto = (l) => (l.listing_photos || []).filter((p) => p.media_type !== 'video').sort((a, b) => a.sort_order - b.sort_order)[0]?.url;
const place = (l) => [l.locality, l.city].filter(Boolean).join(', ') || l.area || '';
const skelGrid = (n = 12) => `<div class="grid">${Array.from({ length: n }, () => '<div><div class="skel" style="aspect-ratio:4/3"></div><div class="skel" style="height:14px;margin-top:10px;width:80%"></div><div class="skel" style="height:16px;margin-top:8px;width:40%"></div></div>').join('')}</div>`;
function qs() { const h = location.hash.split('?')[1] || ''; return Object.fromEntries(new URLSearchParams(h)); }
function go(path) { location.hash = path; }

/* ---------------- state ---------------- */
let cats = [], catById = {}, catBySlug = {}, user = null, favs = new Set(), channel = null;
const catName = (c) => (c ? (lang === 'hi' && c.hi ? c.hi : c.name) : '');
const children = (id) => cats.filter((c) => c.parent_id === id).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
const roots = () => children(null);
function descendants(id) { const out = [id]; for (const c of children(id)) out.push(...descendants(c.id)); return out; }
function chain(id) { const out = []; let c = catById[id]; while (c) { out.unshift(c); c = catById[c.parent_id]; } return out; }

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
  document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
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
  app.innerHTML = `<div class="cats">${roots().map((c) => `<a class="cat" href="#/c/${c.slug}">${esc(catName(c))}<span class="ic">${ic(c.slug)}</span></a>`).join('')}</div>
  <h2>${t('fresh')}${city ? ' · ' + esc(city) : ''}</h2><div id="feed">${skelGrid()}</div>`;
  await renderList($('#feed'), { city });
}

async function renderList(el, { catIds, q, city, pmin, pmax, sort, sellerId, title } = {}, offset = 0, append = false) {
  let query = baseQuery();
  if (catIds) query = query.in('category_id', catIds);
  if (sellerId) query = query.eq('seller_id', sellerId);
  if (city) query = query.ilike('city', `%${clean(city)}%`);
  if (pmin) query = query.gte('price', Number(pmin));
  if (pmax) query = query.lte('price', Number(pmax));
  if (q) { const s = clean(q); if (s) query = query.or(`title.ilike.%${s}%,description.ilike.%${s}%`); }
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
    el.querySelector('.more button').onclick = () => renderList(el, { catIds, q, city, pmin, pmax, sort, sellerId }, offset + PAGE, true);
  }
}

async function viewCatalog(slug) {
  const p = qs();
  const cat = slug ? catBySlug[slug] : null;
  if (slug && !cat) { app.innerHTML = `<div class="empty"><h3>${t('noAds')}</h3></div>`; return; }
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
    <label>${t('price')}, ₹</label><div class="row2"><input name="pmin" type="number" min="0" placeholder="${t('from')}" value="${esc(p.pmin || '')}"><input name="pmax" type="number" min="0" placeholder="${t('to')}" value="${esc(p.pmax || '')}"></div>
    <label>${t('city')}</label><input name="city" placeholder="${t('allIndia')}" value="${esc(p.city || '')}">
    <label>${t('sort')}</label><select name="sort"><option value="">${t('newest')}</option><option value="cheap" ${p.sort === 'cheap' ? 'selected' : ''}>${t('cheap')}</option><option value="exp" ${p.sort === 'exp' ? 'selected' : ''}>${t('exp')}</option></select>
    <button class="btn btn-primary btn-block" style="margin-top:16px">${t('apply')}</button>
    <button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" id="rst">${t('reset')}</button>
  </form></aside></div>`;
  $('#flt').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target); const np = new URLSearchParams();
    if (p.q) np.set('q', p.q);
    for (const [k, v] of f) if (String(v).trim()) np.set(k, String(v).trim());
    go(`${slug ? '/c/' + slug : '/s'}?${np}`);
  };
  $('#rst').onclick = () => go(slug ? '/c/' + slug : '/s' + (p.q ? '?q=' + encodeURIComponent(p.q) : ''));
  await renderList($('#res'), { catIds: cat ? descendants(cat.id) : undefined, q: p.q, city: p.city, pmin: p.pmin, pmax: p.pmax, sort: p.sort, title: true });
}

async function viewAd(id) {
  app.innerHTML = `<div class="lay" style="margin-top:20px"><div><div class="skel" style="aspect-ratio:4/3"></div></div><div><div class="skel" style="height:200px"></div></div></div>`;
  const { data: l, error } = await sb.from('listings').select('*,listing_photos(url,sort_order,media_type)').eq('id', id).maybeSingle();
  if (error || !l) { app.innerHTML = `<div class="empty"><div style="font-size:42px">🫥</div><h3>${t('noAds')}</h3></div>`; return; }
  const [{ data: seller }, { data: fields }] = await Promise.all([
    sb.from('profiles').select(PROFILE_COLS).eq('id', l.seller_id).maybeSingle(),
    sb.from('category_fields').select('key,label,sort_order').eq('category_id', l.category_id).order('sort_order'),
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
      ${specs.video_url ? `<p><a href="${esc(specs.video_url)}" target="_blank" rel="noopener nofollow">▶ Video</a></p>` : ''}
      ${keys.length ? `<h2>${t('specs')}</h2><ul class="specs">${keys.map((k) => `<li><span>${esc(pretty(k))}:</span> ${esc(val(specs[k]))}</li>`).join('')}</ul>` : ''}
      ${desc ? `<h2>${t('desc')}</h2><div class="desc">${esc(desc)}</div>` : ''}
      <h2>${t('location')}</h2><p>${esc(place(l))}</p>
      ${l.lat && l.lng ? `<iframe class="map" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${l.lng - 0.02}%2C${l.lat - 0.012}%2C${l.lng + 0.02}%2C${l.lat + 0.012}&layer=mapnik${l.precise_location ? `&marker=${l.lat}%2C${l.lng}` : ''}"></iframe>` : ''}
      <h2>${t('similar')}</h2><div id="sim">${skelGrid(4)}</div>
    </div>
    <aside class="side">
      <div class="price-big">${inr(l.price)}</div>
      ${negotiable ? `<span class="nbadge">${t('negotiable')}</span>` : ''}
      <div style="display:grid;gap:10px;margin:16px 0">
        ${mine ? `<div class="box">${t('ownAd')}</div>` : `
        <button class="btn btn-green btn-block" id="phoneBtn">${t('showPhone')}</button>
        <button class="btn btn-primary btn-block" id="chatBtn">${t('write')}</button>`}
        <button class="btn btn-ghost btn-block ${favs.has(l.id) ? 'on' : ''}" data-fav="${l.id}" data-big="1">${favs.has(l.id) ? '♥' : '♡'} ${t('favorites')}</button>
        <button class="btn btn-ghost btn-block" id="shareBtn">${t('share')}</button>
      </div>
      <a class="box seller" href="#/u/${l.seller_id}" style="display:flex">
        <div class="ava" ${seller?.avatar_url ? `style="background-image:url('${esc(seller.avatar_url)}')"` : ''}>${seller?.avatar_url ? '' : esc(name[0] || 'S')}</div>
        <div><b>${esc(name)}</b> ${seller?.is_verified ? `<span class="vbadge">✓</span>` : ''}<br>
        <span class="stars">${'★'.repeat(Math.round(seller?.rating || 0))}${'☆'.repeat(5 - Math.round(seller?.rating || 0))}</span> <span class="small muted">${seller?.reviews_count || 0} ${t('reviews')}</span><br>
        <span class="small muted">${t('onByzlo')} ${seller ? new Date(seller.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : ''}</span></div></a>
      <div class="box small muted">🛡️ ${t('safe')}<br><br>⚠️ ${t('report')}</div>
    </aside>
  </div>`;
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
  const { data: sim } = await sb.rpc('similar_listings', { in_listing: id, in_limit: 8 });
  const simIds = (sim || []).map((s) => s.id);
  if (!simIds.length) { $('#sim').innerHTML = `<p class="muted">—</p>`; return; }
  const { data: simRows } = await sb.from('listings').select(LISTING_COLS).in('id', simIds);
  $('#sim').innerHTML = `<div class="grid">${(simRows || []).map(card).join('')}</div>`;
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
    <h2 style="margin:0">${esc(name)}</h2>${p.is_verified ? `<span class="vbadge">✓ ${t('verified')}</span>` : ''}
    <p><span class="stars">${'★'.repeat(r)}${'☆'.repeat(5 - r)}</span> ${Number(p.rating || 0).toFixed(1)} · ${p.reviews_count || 0} ${t('reviews')}</p>
    <p class="small muted">${p.city ? esc(p.city) + ' · ' : ''}${t('onByzlo')} ${new Date(p.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
  </div></aside></div>`;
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
  <p class="small muted" style="margin-top:18px">By continuing you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p></div>`;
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
  <div style="display:flex;gap:8px"><a class="btn btn-ghost" href="#/u/${user.id}">${t('profile')}</a><button class="btn btn-ghost" id="out">${t('logout')}</button></div></div>
  <h1>${t('myAds')}</h1><div class="tabs"><a href="#/my?tab=active" class="${tab === 'active' ? 'on' : ''}">${t('active')}</a><a href="#/my?tab=sold" class="${tab === 'sold' ? 'on' : ''}">${t('sold')}</a></div><div id="mine">${skelGrid(4)}</div>`;
  $('#out').onclick = async () => { await sb.auth.signOut(); go('/'); };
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
    else if (m.image_url) body = `<a href="${esc(m.image_url)}" target="_blank" rel="noopener"><img src="${esc(m.image_url)}" alt=""></a>${m.body ? esc(m.body) : ''}`;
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
    const { data: fs } = await sb.from('category_fields').select('key,label,options,required,multi,input_type,sort_order').eq('category_id', st.catId).order('sort_order');
    dyn.innerHTML = (fs || []).map((f) => {
      const req = f.required ? ' *' : '';
      if (f.options && f.options.length && !f.multi) return `<div class="field"><label>${esc(f.label)}${req}</label><select data-spec="${esc(f.key)}" ${f.required ? 'required' : ''}><option value="">${t('select')}</option>${f.options.map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>`;
      if (f.options && f.options.length && f.multi) return `<div class="field"><label>${esc(f.label)}${req}</label><div class="chips" data-multi="${esc(f.key)}">${f.options.map((o) => `<label class="chip"><input type="checkbox" value="${esc(o)}" style="margin-right:6px">${esc(o)}</label>`).join('')}</div></div>`;
      return `<div class="field"><label>${esc(f.label)}${req}</label><input data-spec="${esc(f.key)}" ${f.input_type === 'number' ? 'type="number"' : ''} ${f.required ? 'required' : ''}></div>`;
    }).join('');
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
        const ext = (ph.file.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}.${ext}`;
        const up = await sb.storage.from('listing-photos').upload(path, ph.file, { contentType: ph.file.type, upsert: false });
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
      toast(err.message || String(err)); btn.disabled = false; btn.textContent = t('publish');
    }
  };
}

/* ---------------- router ---------------- */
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
  app.innerHTML = `<div class="empty"><h3>404</h3><a href="#/">${t('home')}</a></div>`;
}

(async function boot() {
  $('#cityIn').value = localStorage.getItem('soko-city') || '';
  const [{ data: s }] = await Promise.all([sb.auth.getSession(), loadCats()]);
  user = s.session?.user || null;
  await loadFavs();
  applyChrome();
  refreshUnread();
  sb.auth.onAuthStateChange(async (_e, session) => {
    const was = user?.id; user = session?.user || null;
    if (was !== user?.id) { await loadFavs(); applyChrome(); refreshUnread(); }
  });
  window.addEventListener('hashchange', route);
  route();
})();
