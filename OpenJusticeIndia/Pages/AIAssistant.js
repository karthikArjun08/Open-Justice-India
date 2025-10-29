
import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Bot, User as UserIcon, Loader2, Mic, MicOff, Play, Pause, RotateCcw, Volume2, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { SecurityUtils } from "@/components/SecurityUtils";

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(`session_${Date.now()}`);
  const [isRecording, setIsRecording] = useState(false);
  const [audioStates, setAudioStates] = useState({});
  const [showLanguageDialog, setShowLanguageDialog] = useState(false);
  const [pendingInput, setPendingInput] = useState("");
  const [userLanguage, setUserLanguage] = useState("en");
  const [securityWarning, setSecurityWarning] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const initializeChat = async () => {
      try {
        await base44.auth.me();
        setIsAuthenticated(true);
        
        // Welcome message
        const welcome = {
          message: "Namaste! I am Open Justice AI, your digital legal assistant for India.\n\nI provide professional legal guidance in English, Hindi, or Tamil. I can help you understand Indian laws, acts, rights, complaint procedures, and legal processes.\n\nWhether you have questions about family law, criminal matters, property disputes, workplace issues, consumer rights, or any legal concern - I'm here to guide you with accurate information.\n\nPlease describe your legal situation or question, and I'll provide clear guidance based on Indian law.\n\nYou can type or use the microphone to speak in your preferred language.",
          sender: "ai",
          session_id: sessionId,
          language: "en"
        };
        setMessages([welcome]);
      } catch (error) {
        setIsAuthenticated(false);
        await base44.auth.redirectToLogin();
      }
    };

    initializeChat();

    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;
    }

    // Load voices for TTS
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      window.speechSynthesis.cancel();
    };
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const detectLanguage = (text) => {
    // Check for Hindi (Devanagari script)
    const hindiPattern = /[\u0900-\u097F]/;
    if (hindiPattern.test(text)) {
      return { language: 'hi', confidence: 'high' };
    }
    
    // Check for Tamil script
    const tamilPattern = /[\u0B80-\u0BFF]/;
    if (tamilPattern.test(text)) {
      return { language: 'ta', confidence: 'high' };
    }
    
    const textLower = text.toLowerCase();
    
    // Enhanced Hindi keywords (Romanized)
    const hindiWords = [
      'kya', 'hai', 'hain', 'mujhe', 'kaise', 'kahan', 'kyun', 'kyu', 'aap', 
      'main', 'hum', 'tum', 'karo', 'karna', 'chahiye', 'nahi', 'nahin',
      'kuch', 'koi', 'mere', 'mera', 'tera', 'apna', 'yahan', 'wahan', 'kab',
      'kanoon', 'adhikar', 'madad', 'nyay', 'pulis', 'police', 'vakil',
      'sarkar', 'shikayat', 'insaaf', 'dhara', 'batao', 'bataiye', 'chahta',
      'karne', 'hota', 'gaye', 'gaya', 'dena', 'lena', 'batua', 'khoya', 'gumshuda'
    ];
    
    // Enhanced Tamil keywords (Romanized)
    const tamilWords = [
      'enna', 'epdi', 'eppadi', 'naan', 'yaar', 'enga', 'enge',
      'evlo', 'ipo', 'ippo', 'intha', 'antha', 'ungaluku', 'enaku',
      'vandhu', 'ponga', 'solla', 'sollunga', 'kelunga', 'parunga',
      'sattam', 'urimai', 'uthavi', 'neethi', 'polis',
      'sikkayal', 'arasaangam', 'vakeel', 'pannunga', 'seyyunga',
      'panaipai', 'thaviravita', 'kalavu', 'mudiuma'
    ];
    
    let hindiScore = 0;
    let tamilScore = 0;
    
    hindiWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(textLower)) hindiScore++;
    });
    
    tamilWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(textLower)) tamilScore++;
    });
    
    if (hindiScore >= 2 && hindiScore > tamilScore) {
      return { language: 'hi', confidence: 'medium' };
    }
    if (tamilScore >= 2 && tamilScore > hindiScore) {
      return { language: 'ta', confidence: 'medium' };
    }
    
    if (hindiScore > 0 || tamilScore > 0) {
      return { 
        language: hindiScore > tamilScore ? 'hi' : 'ta', 
        confidence: 'low' 
      };
    }
    
    return { language: 'en', confidence: 'high' };
  };

  const getLanguageName = (code) => {
    const names = { 'en': 'English', 'hi': 'Hindi', 'ta': 'Tamil' };
    return names[code] || 'English';
  };

  const selectLanguage = (lang) => {
    setUserLanguage(lang);
    setShowLanguageDialog(false);
    if (pendingInput) {
      handleSend(pendingInput, lang);
      setPendingInput("");
    }
  };

  const startRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    setIsRecording(true);
    
    const langCode = userLanguage === 'hi' ? 'hi-IN' : userLanguage === 'ta' ? 'ta-IN' : 'en-IN';
    recognitionRef.current.lang = langCode;
    
    try {
      recognitionRef.current.start();
    } catch (error) {
      console.error('Error starting recognition:', error);
      setIsRecording(false);
      return;
    }

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
      
      if (event.error === 'no-speech') {
        alert('No speech detected. Please try again and speak clearly.');
      } else if (event.error !== 'aborted') {
        alert('Could not recognize speech. Please try again or type your message.');
      }
    };

    recognitionRef.current.onend = () => {
      setIsRecording(false);
    };
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const cleanTextForSpeech = (text) => {
    // Remove all emojis and symbols
    let cleaned = text.replace(/[\u{1F000}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '');
    
    // Remove special characters and punctuation that should not be spoken
    cleaned = cleaned.replace(/[•◦▪▫★☆→←↑↓⚠️🔊🎤📝⚖️]/g, '');
    cleaned = cleaned.replace(/[*_#()\[\]{}\/\\|]/g, '');
    cleaned = cleaned.replace(/["'"'`]/g, '');
    cleaned = cleaned.replace(/[…]/g, ' ');
    
    // Replace bullets and dashes with natural pauses
    cleaned = cleaned.replace(/[-–—]/g, ' ');
    cleaned = cleaned.replace(/[,;:]/g, ' ');
    
    // Remove dots except in numbers
    cleaned = cleaned.replace(/\.(?!\d)/g, ' ');
    
    // Remove URLs
    cleaned = cleaned.replace(/https?:\/\/[^\s]+/g, 'online portal');
    
    // Remove multiple spaces
    cleaned = cleaned.replace(/\s+/g, ' ');
    
    // Limit length for speech (prevent long text issues)
    if (cleaned.length > 500) {
      cleaned = cleaned.substring(0, 500) + '...';
    }
    
    return cleaned.trim();
  };

  const speakText = (text, language, messageIndex) => {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const cleanedText = cleanTextForSpeech(text);
    
    // Don't speak empty text
    if (!cleanedText) {
      console.log('No text to speak');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    
    // Natural human-like voice settings
    switch (language) {
      case 'hi':
        utterance.lang = 'hi-IN';
        utterance.rate = 0.85;
        utterance.pitch = 1.0;
        break;
      case 'ta':
        utterance.lang = 'ta-IN';
        utterance.rate = 0.85;
        utterance.pitch = 1.0;
        break;
      default:
        utterance.lang = 'en-IN';
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
    }

    utterance.volume = 1;

    // Select best voice
    const voices = window.speechSynthesis.getVoices();
    
    let selectedVoice = voices.find(voice => {
      if (language === 'hi') {
        return voice.lang === 'hi-IN' || voice.lang.startsWith('hi');
      } else if (language === 'ta') {
        return voice.lang === 'ta-IN' || voice.lang.startsWith('ta');
      } else {
        return voice.lang === 'en-IN' || (voice.lang.startsWith('en') && voice.name.includes('India'));
      }
    });
    
    if (!selectedVoice) {
      selectedVoice = voices.find(voice => voice.lang.startsWith(language));
    }
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      setAudioStates(prev => ({ ...prev, [messageIndex]: 'playing' }));
    };

    utterance.onend = () => {
      setAudioStates(prev => ({ ...prev, [messageIndex]: 'stopped' }));
    };

    utterance.onerror = (error) => {
      console.log('Speech synthesis error (this is normal):', error.error);
      setAudioStates(prev => ({ ...prev, [messageIndex]: 'stopped' }));
    };

    // Small delay to ensure proper initialization
    setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch (error) {
        console.log('Could not play speech:', error);
        setAudioStates(prev => ({ ...prev, [messageIndex]: 'stopped' }));
      }
    }, 100);
  };

  const pauseAudio = (messageIndex) => {
    window.speechSynthesis.pause();
    setAudioStates(prev => ({ ...prev, [messageIndex]: 'paused' }));
  };

  const resumeAudio = (messageIndex) => {
    window.speechSynthesis.resume();
    setAudioStates(prev => ({ ...prev, [messageIndex]: 'playing' }));
  };

  const isLegalQuery = (message) => {
    const messageLower = message.toLowerCase();
    
    const legalKeywords = [
      // English
      "legal", "law", "rights", "right", "complaint", "crime", "abuse", "harassment",
      "dispute", "cyber", "property", "help", "case", "justice", "court",
      "police", "fir", "advocate", "lawyer", "victim", "domestic", "violence",
      "theft", "fraud", "assault", "workplace", "discrimination", "support",
      "arrest", "bail", "judge", "petition", "sue", "compensation",
      "contract", "divorce", "custody", "inheritance", "will", "marriage", "family",
      "consumer", "cheating", "dowry", "rape", "murder", "kidnap",
      "wallet", "lost", "stolen", "file", "complain", "problem", "issue",
      "purse", "missed", "misplace", "wife", "husband", "child", "parent",
      "rent", "landlord", "tenant", "agreement", "document", "legal",
      
      // Hindi
      "kanoon", "कानून", "adhikar", "अधिकार", "madad", "मदद", "nyay", "न्याय",
      "pulis", "पुलिस", "vakil", "वकील", "shikayat", "शिकायत",
      "insaaf", "इंसाफ", "dhara", "धारा", "adalat", "अदालत",
      "vivad", "विवाद", "sampatti", "संपत्ति", "naukri", "नौकरी",
      "pareshani", "परेशानी", "samasya", "समस्या", "chor", "चोर",
      "khoya", "खोया", "gumshuda", "गुमशुदा", "batua", "बटुआ",
      "talaq", "तलाक", "patni", "पत्नी", "pati", "पति", "shadi", "शादी",
      
      // Tamil
      "sattam", "சட்டம்", "urimai", "உரிமை", "uthavi", "உதவி", "neethi", "நீதி",
      "polis", "போலீஸ்", "sikkayal", "சிக்கல்", "thondharavu", "தொந்தரவு",
      "vakeel", "வக்கீல்", "neethimandram", "நீதிமன்றம்",
      "pirasanai", "பிரசனை", "kurai", "குறை", "kudumbam", "குடும்பம",
      "veelai", "வேலை", "sothu", "சொத்து", "kutram", "குற்றம்",
      "panaipai", "பணப்பை", "thaviravita", "தவறவிட்ட", "kalavu", "களவு",
      "manaivi", "மனைவி", "kanavan", "கணவன்", "thirumanam", "திருமணம்"
    ];
    
    return legalKeywords.some(keyword => messageLower.includes(keyword.toLowerCase()));
  };

  const getDemoResponse = (query, language) => {
    const queryLower = query.toLowerCase();
    
    // Divorce/Family Law
    if (queryLower.includes('divorce') || queryLower.includes('talaq') || queryLower.includes('விவாகரத்து') || 
        queryLower.includes('wife') || queryLower.includes('husband') || queryLower.includes('patni') || 
        queryLower.includes('pati') || queryLower.includes('manaivi') || queryLower.includes('kanavan')) {
      return {
        en: "I understand this is a difficult time. Under Indian law, divorce procedures depend on your religion and the applicable marriage act. For Hindus, the Hindu Marriage Act 1955 Section 13 allows divorce on grounds such as cruelty, desertion, adultery, conversion to another religion, mental disorder, or communicable disease. You must file a divorce petition in the Family Court of your jurisdiction. Required documents include marriage certificate, residence proof, and evidence supporting your grounds. The process typically takes 6-18 months. For mutual consent divorce under Section 13B, both spouses must agree and there is a mandatory 6-month cooling-off period. I recommend consulting with a family lawyer or visiting your nearest Family Court for guidance. You can access free legal aid at https://doj.gov.in/ or call Tele-Law at 15100 for consultation. ⚖️ Note: This response is for legal awareness purposes only.",
        hi: "मैं समझ सकता हूँ कि यह कठिन समय है। भारतीय कानून के तहत तलाक की प्रक्रिया आपके धर्म और लागू विवाह अधिनियम पर निर्भर करती है। हिंदुओं के लिए हिंदू विवाह अधिनियम 1955 की धारा 13 क्रूरता, परित्याग, व्यभिचार, धर्म परिवर्तन, मानसिक विकार या संचारी रोग जैसे आधारों पर तलाक की अनुमति देती है। आपको अपने क्षेत्राधिकार की पारिवारिक न्यायालय में तलाक याचिका दायर करनी होगी। आवश्यक दस्तावेजों में विवाह प्रमाण पत्र, निवास प्रमाण और आधार का समर्थन करने वाले साक्ष्य शामिल हैं। प्रक्रिया में आमतौर पर 6-18 महीने लगते हैं। धारा 13बी के तहत आपसी सहमति से तलाक के लिए दोनों पति-पत्नी को सहमत होना चाहिए और 6 महीने की अनिवार्य शीतलन अवधि होती है। मैं पारिवारिक वकील से परामर्श या निकटतम पारिवारिक न्यायालय जाने की सलाह देता हूँ। आप https://doj.gov.in/ पर मुफ्त कानूनी सहायता प्राप्त कर सकते हैं या परामर्श के लिए टेली-लॉ 15100 पर कॉल कर सकते हैं। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।",
        ta: "இது கடினமான காலம் என்பதை புரிந்துகொள்கிறேன். இந்திய சட்டத்தின் கீழ் விவாகரத்து நடைமுறைகள் உங்கள் மதம் மற்றும் பொருந்தக்கூடிய திருமண சட்டத்தைப் பொறுத்தது. இந்துக்களுக்கு இந்து திருமண சட்டம் 1955 பிரிவு 13 கொடுமை, கைவிடுதல், விபச்சாரம், மத மாற்றம், மனநல கோளாறு அல்லது தொற்று நோய் போன்ற காரணங்களுக்காக விவாகரத்துக்கு அனுமதிக்கிறது. உங்கள் அதிகார வரம்பில் உள்ள குடும்ப நீதிமன்றத்தில் விவாகரத்து மனு தாக்கல் செய்ய வேண்டும். தேவையான ஆவணங்களில் திருமண சான்றிதழ், குடியிருப்பு சான்று மற்றும் உங்கள் காரணங்களை ஆதரிக்கும் சான்றுகள் அடங்கும். இந்த செயல்முறை பொதுவாக 6-18 மாதங்கள் ஆகும். பிரிவு 13பி இன் கீழ் பரஸ்பர சம்மத விவாகரத்துக்கு இரு மனைவியரும் ஒப்புக்கொள்ள வேண்டும் மற்றும் கட்டாய 6 மாத குளிர்ச்சி காலம் உள்ளது. குடும்ப வழக்கறிஞரை அணுக அல்லது அருகிலுள்ள குடும்ப நீதிமன்றத்திற்கு செல்ல பரிந்துரைக்கிறேன். https://doj.gov.in/ இல் இலவச சட்ட உதவி பெறலாம் அல்லது ஆலோசனைக்கு டெலி-லா 15100 ஐ அழைக்கலாம். ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."
      };
    }
    
    // Lost/Stolen Items
    if (queryLower.includes('lost') || queryLower.includes('stolen') || queryLower.includes('wallet') || 
        queryLower.includes('purse') || queryLower.includes('missed') || queryLower.includes('khoya') || 
        queryLower.includes('gumshuda') || queryLower.includes('batua') || queryLower.includes('thaviravita') || 
        queryLower.includes('panaipai') || queryLower.includes('kalavu')) {
      return {
        en: "I understand losing valuable items is stressful. For lost or stolen property in India, you should immediately file a complaint at the nearest police station or online through your state police portal. This creates an official record which is important for insurance claims and preventing misuse of documents. If your wallet contained ID cards like Aadhaar, PAN, or driving license, report to respective authorities and apply for duplicates. For stolen items, file an FIR (First Information Report) under Section 379 IPC (theft). Many states now offer online FIR services - visit your state police website. Keep a copy of the complaint for your records. For credit/debit cards, immediately block them by calling your bank. Report mobile theft at https://ceir.gov.in/ to block the IMEI. Timeline: FIR registration is immediate, investigation depends on case complexity. ⚖️ Note: This response is for legal awareness purposes only.",
        hi: "मैं समझता हूँ कि कीमती वस्तुएं खोना तनावपूर्ण है। भारत में खोई या चोरी हुई संपत्ति के लिए आपको तुरंत निकटतम पुलिस स्टेशन पर या अपने राज्य पुलिस पोर्टल के माध्यम से ऑनलाइन शिकायत दर्ज करनी चाहिए। यह एक आधिकारिक रिकॉर्ड बनाता है जो बीमा दावों और दस्तावेजों के दुरुपयोग को रोकने के लिए महत्वपूर्ण है। यदि आपके बटुए में आधार, पैन या ड्राइविंग लाइसेंस जैसे ID कार्ड थे तो संबंधित अधिकारियों को सूचित करें और डुप्लिकेट के लिए आवेदन करें। चोरी की वस्तुओं के लिए धारा 379 IPC (चोरी) के तहत FIR दर्ज करें। अब कई राज्य ऑनलाइन FIR सेवाएं प्रदान करते हैं - अपनी राज्य पुलिस वेबसाइट पर जाएं। अपने रिकॉर्ड के लिए शिकायत की प्रति रखें। क्रेडिट/डेबिट कार्ड के लिए तुरंत बैंक कॉल करके ब्लॉक करें। मोबाइल चोरी की रिपोर्ट https://ceir.gov.in/ पर करें। समय: FIR पंजीकरण तत्काल है, जांच मामले की जटिलता पर निर्भर करती है। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।",
        ta: "மதிப்புமிக்க பொருட்களை இழப்பது மன அழுத்தம் என்பதை புரிந்துகொள்கிறேன். இந்தியாவில் தொலைந்த அல்லது திருடப்பட்ட சொத்துக்களுக்கு நீங்கள் உடனடியாக அருகிலுள்ள காவல் நிலையத்தில் அல்லது உங்கள் மாநில காவல்துறை போர்ட்டல் மூலம் ஆன்லைனில் புகார் அளிக்க வேண்டும். இது காப்பீட்டு உரிமைகோரல்கள் மற்றும் ஆவணங்களின் தவறான பயன்பாட்டைத் தடுக்க முக்கியமான அதிகாரப்பூர்வ பதிவை உருவாக்குகிறது. உங்கள் பணப்பையில் ஆதார், பான் அல்லது ஓட்டுநர் உரிமம் போன்ற அடையாள அட்டைகள் இருந்தால் சம்பந்தப்பட்ட அதிகாரிகளுக்கு தெரிவித்து நகல்களுக்கு விண்ணப்பிக்கவும். திருடப்பட்ட பொருட்களுக்கு பிரிவு 379 IPC (திருட்டு) கீழ் FIR பதிவு செய்யவும். இப்போது பல மாநிலங்கள் ஆன்லைன் FIR சேவைகளை வழங்குகின்றன - உங்கள் மாநில காவல்துறை இணையதளத்தைப் பார்வையிடவும். உங்கள் பதிவுகளுக்காக புகாரின் நகலை வைத்திருங்கள். கிரெடிட்/டெபிட் கார்டுகளுக்கு உடனடியாக வங்கியை அழைத்து தடுக்கவும். மொபைல் திருட்டை https://ceir.gov.in/ இல் தெரிவிக்கவும். காலக்கெடு: FIR பதிவு உடனடி, விசாரணை வழக்கின் சிக்கலைப் பொறுத்தது। ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."
      };
    }
    
    // Property/Landlord Issues
    if (queryLower.includes('property') || queryLower.includes('landlord') || queryLower.includes('rent') || 
        queryLower.includes('tenant') || queryLower.includes('sampatti') || queryLower.includes('makaan') || 
        queryLower.includes('sothu') || queryLower.includes('veedu')) {
      return {
        en: "Property disputes in India are governed by the Transfer of Property Act 1882 and state-specific rent control acts. For landlord-tenant disputes, check your rental agreement first. Landlords cannot evict tenants without proper legal notice and court orders. Tenants have rights under the Rent Control Act including protection from arbitrary eviction and rent increases. For disputes, approach the Rent Control Court or file a civil suit. Required documents: rental agreement, rent receipts, correspondence records. Legal remedies include suit for possession, recovery of rent, or injunction. For property ownership disputes, verify ownership through property registration documents and approach civil court. Timeline: Rent court cases typically take 1-3 years. Free legal aid available at District Legal Services Authority. Visit https://doj.gov.in/ for legal aid or consult a property lawyer. ⚖️ Note: This response is for legal awareness purposes only.",
        hi: "भारत में संपत्ति विवाद संपत्ति हस्तांतरण अधिनियम 1882 और राज्य-विशिष्ट किराया नियंत्रण अधिनियमों द्वारा शासित होते हैं। मकान मालिक-किरायेदार विवादों के लिए पहले अपना किराया समझौता जांचें। मकान मालिक उचित कानूनी नोटिस और न्यायालय के आदेश के बिना किरायेदारों को बेदखल नहीं कर सकते। किरायेदारों के पास किराया नियंत्रण अधिनियम के तहत मनमाने बेदखली और किराया वृद्धि से सुरक्षा सहित अधिकार हैं। विवादों के लिए किराया नियंत्रण न्यायालय से संपर्क करें या सिविल मुकदमा दायर करें। आवश्यक दस्तावेज: किराया समझौता, किराया रसीदें, पत्राचार रिकॉर्ड। कानूनी उपचारों में कब्जे का मुकदमा, किराया वसूली या निषेधाज्ञा शामिल है। संपत्ति स्वामित्व विवादों के लिए संपत्ति पंजीकरण दस्तावेजों के माध्यम से स्वामित्व सत्यापित करें और सिविल न्यायालय से संपर्क करें। समय: किराया न्यायालय मामलों में आमतौर पर 1-3 साल लगते हैं। जिला कानूनी सेवा प्राधिकरण में मुफ्त कानूनी सहायता उपलब्ध है। कानूनी सहायता के लिए https://doj.gov.in/ पर जाएं या संपत्ति वकील से परामर्श करें। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।",
        ta: "இந்தியாவில் சொத்து தகராறுகள் சொத்து பரிமாற்ற சட்டம் 1882 மற்றும் மாநில-சார்ந்த வாடகை கட்டுப்பாட்டு சட்டங்களால் நிர்வகிக்கப்படுகின்றன. வீட்டு உரிமையாளர்-குத்தகைதாரர் தகராறுகளுக்கு முதலில் உங்கள் வாடகை ஒப்பந்தத்தை சரிபார்க்கவும். சரியான சட்ட அறிவிப்பு மற்றும் நீதிமன்ற உத்தரவுகள் இல்லாமல் வீட்டு உரிமையாளர்கள் குத்தகைதாரர்களை வெளியேற்ற முடியாது. வாடகை கட்டுப்பாட்டு சட்டத்தின் கீழ் குத்தகைதாரர்களுக்கு தன்னிச்சையான வெளியேற்றம் மற்றும் வாடகை அதிகரிப்புகளிலிருந்து பாதுகாப்பு உட்பட உரிமைகள் உள்ளன. தகராறுகளுக்கு வாடகை கட்டுப்பாட்டு நீதிமன்றத்தை அணுகவும் அல்லது சிவில் வழக்கு தாக்கல் செய்யவும். தேவையான ஆவணங்கள்: வாடகை ஒப்பந்தம், வாடகை ரசீதுகள், கடிதப் பரிமாற்ற பதிவுகள். சட்ட தீர்வுகளில் உடைமைக்கான வழக்கு, வாடகை மீட்பு அல்லது தடை உத்தரவு அடங்கும். சொத்து உரிமை தகராறுகளுக்கு சொத்து பதிவு ஆவணங்கள் மூலம் உரிமையை சரிபார்த்து சிவில் நீதிமன்றத்தை அணுகவும். காலக்கெடு: வாடகை நீதிமன்ற வழக்குகள் பொதுவாக 1-3 ஆண்டுகள் எடுக்கும். மாவட்ட சட்ட சேவைகள் ஆணையத்தில் இலவச சட்ட உதவி கிடைக்கும். சட்ட உதவிக்கு https://doj.gov.in/ ஐப் பார்வையிடவும் அல்லது சொத்து வழக்கறிஞரை அணுகவும். ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."
      };
    }
    
    // Workplace/Employment Issues
    if (queryLower.includes('workplace') || queryLower.includes('harassment') || queryLower.includes('job') || 
        queryLower.includes('employment') || queryLower.includes('salary') || queryLower.includes('naukri') || 
        queryLower.includes('veelai')) {
      return {
        en: "Workplace issues in India are governed by various labor laws including the Industrial Disputes Act 1947, Payment of Wages Act 1936, and Sexual Harassment of Women at Workplace Act 2013. For workplace harassment, your organization must have an Internal Complaints Committee (ICC) as per Vishakha Guidelines. File a written complaint with ICC within 3 months of incident. For salary disputes, approach the Labor Commissioner's office or file a complaint under Payment of Wages Act. Wrongful termination can be challenged through labor court - notice period and compensation depend on service length and employment terms. Document everything: emails, messages, salary slips, employment contract. For sexual harassment, also approach NCW portal or call 181 Women Helpline. Timeline: ICC must complete inquiry within 90 days. Labor court cases may take 1-2 years. Free legal aid available through State Legal Services. Visit https://labour.gov.in/ for more information. ⚖️ Note: This response is for legal awareness purposes only.",
        hi: "भारत में कार्यस्थल के मुद्दे औद्योगिक विवाद अधिनियम 1947, मजदूरी भुगतान अधिनियम 1936, और कार्यस्थल पर महिलाओं का यौन उत्पीड़न अधिनियम 2013 सहित विभिन्न श्रम कानूनों द्वारा शासित हैं। कार्यस्थल उत्पीड़न के लिए विशाखा दिशानिर्देशों के अनुसार आपके संगठन में आंतरिक शिकायत समिति (ICC) होनी चाहिए। घटना के 3 महीने के भीतर ICC को लिखित शिकायत दर्ज करें। वेतन विवादों के लिए श्रम आयुक्त कार्यालय से संपर्क करें या मजदूरी भुगतान अधिनियम के तहत शिकायत दर्ज करें। गलत बर्खास्तगी को श्रम न्यायालय के माध्यम से चुनौती दी जा सकती है - नोटिस अवधि और मुआवजा सेवा अवधि और रोजगार शर्तों पर निर्भर करता है। सब कुछ दस्तावेज करें: ईमेल, संदेश, वेतन पर्ची, रोजगार अनुबंध। यौन उत्पीड़न के लिए NCW पोर्टल से भी संपर्क करें या 181 महिला हेल्पलाइन पर कॉल करें। समय: ICC को 90 दिनों के भीतर जांच पूरी करनी होगी। श्रम न्यायालय के मामलों में 1-2 साल लग सकते हैं। राज्य कानूनी सेवाओं के माध्यम से मुफ्त कानूनी सहायता उपलब्ध है। अधिक जानकारी के लिए https://labour.gov.in/ पर जाएं। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।",
        ta: "இந்தியாவில் பணியிட பிரச்சினைகள் தொழில்துறை தகராறுகள் சட்டம் 1947, ஊதிய செலுத்துதல் சட்டம் 1936, மற்றும் பணியிடத்தில் பெண்களுக்கு பாலியல் துன்புறுத்தல் சட்டம் 2013 உட்பட பல்வேறு தொழிலாளர் சட்டங்களால் நிர்வகிக்கப்படுகின்றன. பணியிட துன்புறுத்தலுக்கு விஷாகா வழிகாட்டுதல்களின்படி உங்கள் நிறுவனத்தில் உள் புகார் குழு (ICC) இருக்க வேண்டும். நிகழ்வு நடந்த 3 மாதங்களுக்குள் ICC க்கு எழுத்துப்பூர்வ புகார் அளிக்கவும். சம்பள தகராறுகளுக்கு தொழிலாளர் ஆணையர் அலுவலகத்தை அணுகவும் அல்லது ஊதிய செலுத்துதல் சட்டத்தின் கீழ் புகார் அளிக்கவும். தவறான பணிநீக்கத்தை தொழிலாளர் நீதிமன்றம் மூலம் எதிர்க்கலாம் - அறிவிப்பு காலம் மற்றும் இழப்பீடு சேவை காலம் மற்றும் வேலை விதிமுறைகளைப் பொறுத்தது. எல்லாவற்றையும் ஆவணப்படுத்துங்கள்: மின்னஞ்சல்கள், செய்திகள், சம்பள சீட்டுகள், வேலை ஒப்பந்தம். பாலியல் துன்புறுத்தலுக்கு NCW போர்ட்டலையும் அணுகவும் அல்லது 181 பெண்கள் ஹெல்ப்லைனை அழைக்கவும். காலக்கெடு: ICC 90 நாட்களுக்குள் விசாரணையை முடிக்க வேண்டும். தொழிலாளர் நீதிமன்ற வழக்குகள் 1-2 ஆண்டுகள் ஆகலாம். மாநில சட்ட சேவைகள் மூலம் இலவச சட்ட உதவி கிடைக்கும். மேலும் தகவலுக்கு https://labour.gov.in/ ஐப் பார்வையிடவும். ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."
      };
    }
    
    // Cybercrime/Online Fraud
    if (queryLower.includes('cyber') || queryLower.includes('fraud') || queryLower.includes('online') || 
        queryLower.includes('scam') || queryLower.includes('hack') || queryLower.includes('dhokha')) {
      return {
        en: "Cybercrimes in India are covered under IT Act 2000 and IPC. For online fraud, hacking, or digital harassment, immediately report at https://cybercrime.gov.in/ - National Cybercrime Reporting Portal. You can also call 1930 Cyber Helpline for immediate assistance. Common cybercrimes include phishing, identity theft, online financial fraud, hacking, and cyberbullying. File FIR at local police station or online portal with evidence: screenshots, transaction details, URLs, email headers. For banking fraud, also inform your bank immediately and request transaction reversal. Preserve all digital evidence - don't delete messages or emails. Under IT Act Section 66C (identity theft), 66D (cheating by impersonation), punishment includes imprisonment up to 3 years and fine. Timeline: FIR registration is immediate, investigation depends on complexity. Many cybercrimes are now handled by specialized Cyber Crime Police Stations. Keep all communication records as evidence. ⚖️ Note: This response is for legal awareness purposes only.",
        hi: "भारत में साइबर अपराध IT अधिनियम 2000 और IPC के तहत आते हैं। ऑनलाइन धोखाधड़ी, हैकिंग या डिजिटल उत्पीड़न के लिए तुरंत https://cybercrime.gov.in/ - राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल पर रिपोर्ट करें। तत्काल सहायता के लिए 1930 साइबर हेल्पलाइन पर भी कॉल कर सकते हैं। सामान्य साइबर अपराधों में फ़िशिंग, पहचान चोरी, ऑनलाइन वित्तीय धोखाधड़ी, हैकिंग और साइबरबुलिंग शामिल हैं। साक्ष्य के साथ स्थानीय पुलिस स्टेशन या ऑनलाइन पोर्टल पर FIR दर्ज करें: स्क्रीनशॉट, लेनदेन विवरण, URLs, ईमेल हेडर। बैंकिंग धोखाधड़ी के लिए तुरंत अपने बैंक को भी सूचित करें और लेनदेन रिवर्सल का अनुरोध करें। सभी डिजिटल साक्ष्य सुरक्षित रखें - संदेश या ईमेल न हटाएं। IT अधिनियम धारा 66C (पहचान चोरी), 66D (प्रतिरूपण द्वारा धोखाधड़ी) के तहत सजा में 3 साल तक की कैद और जुर्माना शामिल है। समय: FIR पंजीकरण तत्काल है, जांच जटिलता पर निर्भर करती है। अब कई साइबर अपराधों को विशेष साइबर क्राइम पुलिस स्टेशन द्वारा संभाला जाता है। साक्ष्य के रूप में सभी संचार रिकॉर्ड रखें। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।",
        ta: "இந்தியாவில் இணைய குற்றங்கள் IT சட்டம் 2000 மற்றும் IPC இன் கீழ் வருகின்றன. ஆன்லைன் மோசடி, ஹேக்கிங் அல்லது டிஜிட்டல் துன்புறுத்தலுக்கு உடனடியாக https://cybercrime.gov.in/ - தேசிய இணைய குற்ற அறிக்கையிடல் போர்ட்டலில் புகாரளிக்கவும். உடனடி உதவிக்கு 1930 சைபர் ஹெல்ப்லைனையும் அழைக்கலாம். பொதுவான இணைய குற்றங்களில் ஃபிஷிங், அடையாள திருட்டு, ஆன்லைன் நிதி மோசடி, ஹேக்கிங் மற்றும் சைபர்புல்லிங் அடங்கும். ஆதாரத்துடன் உள்ளூர் காவல் நிலையத்தில் அல்லது ஆன்லைன் போர்ட்டலில் FIR பதிவு செய்யவும்: ஸ்கிரீன்ஷாட்கள், பரிவர்த்தனை விவரங்கள், URLs, மின்னஞ்சல் தலைப்புகள். வங்கி மோசடிக்கு உடனடியாக உங்கள் வங்கியையும் தெரிவித்து பரிவர்த்தனை மாற்றத்தை கோரவும். அனைத்து டிஜிட்டல் ஆதாரங்களையும் பாதுகாக்கவும் - செய்திகள் அல்லது மின்னஞ்சல்களை நீக்காதீர்கள். IT சட்டப் பிரிவு 66C (அடையாள திருட்டு), 66D (ஆள்மாறாட்டத்தால் ஏமாற்றுதல்) கீழ் தண்டனையில் 3 ஆண்டுகள் வரை சிறைத்தண்டனை மற்றும் அபராதம் அடங்கும். காலக்கெடு: FIR பதிவு உடனடி, விசாரணை சிக்கலைப் பொறுத்தது. இப்போது பல இணைய குற்றங்கள் சிறப்பு சைபர் க்ரைம் காவல் நிலையங்களால் கையாளப்படுகின்றன. ஆதாரமாக அனைத்து தொடர்பு பதிவுகளையும் வைத்திருங்கள். ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."
      };
    }
    
    // Consumer Rights
    if (queryLower.includes('consumer') || queryLower.includes('product') || queryLower.includes('service') || 
        queryLower.includes('refund') || queryLower.includes('defective')) {
      return {
        en: "Consumer rights in India are protected under the Consumer Protection Act 2019. You have the right to safety, information, choice, representation, redressal, and consumer education. For defective products or deficient services, first approach the seller/service provider with written complaint. If unresolved, file a complaint with Consumer Forum - District Forum (claims up to ₹1 crore), State Commission (₹1-10 crore), or National Commission (above ₹10 crore). Required documents: purchase bill, warranty card, product photos, correspondence with seller. File online at https://consumerhelpline.gov.in/ or call 1800-11-4000 / 14404. Consumer forums can order replacement, refund, compensation for loss, and punitive damages. No court fee for claims up to ₹5 lakh. Timeline: District Forum should decide within 3 months. Keep all purchase receipts and communication records. You can also file cases online through e-Daakhil portal. ⚖️ Note: This response is for legal awareness purposes only.",
        hi: "भारत में उपभोक्ता अधिकार उपभोक्ता संरक्षण अधिनियम 2019 के तहत संरक्षित हैं। आपको सुरक्षा, सूचना, चुनाव, प्रतिनिधित्व, निवारण और उपभोक्ता शिक्षा का अधिकार है। दोषपूर्ण उत्पादों या कमी वाली सेवाओं के लिए पहले लिखित शिकायत के साथ विक्रेता/सेवा प्रदाता से संपर्क करें। यदि अनसुलझा रहता है तो उपभोक्ता फोरम में शिकायत दर्ज करें - जिला फोरम (₹1 करोड़ तक के दावे), राज्य आयोग (₹1-10 करोड़), या राष्ट्रीय आयोग (₹10 करोड़ से ऊपर)। आवश्यक दस्तावेज: खरीद बिल, वारंटी कार्ड, उत्पाद फोटो, विक्रेता के साथ पत्राचार। https://consumerhelpline.gov.in/ पर ऑनलाइन फाइल करें या 1800-11-4000 / 14404 पर कॉल करें। उपभोक्ता फोरम प्रतिस्थापन, रिफंड, नुकसान के लिए मुआवजा और दंडात्मक हर्जाना का आदेश दे सकते हैं। ₹5 लाख तक के दावों के लिए कोई कोर्ट फीस नहीं। समय: जिला फोरम को 3 महीने के भीतर निर्णय लेना चाहिए। सभी खरीद रसीदें और संचार रिकॉर्ड रखें। आप ई-दाखिल पोर्टल के माध्यम से ऑनलाइन मामले भी दर्ज कर सकते हैं। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।",
        ta: "இந்தியாவில் நுகர்வோர் உரிமைகள் நுகர்வோர் பாதுகாப்பு சட்டம் 2019 இன் கீழ் பாதுகாக்கப்படுகின்றன. பாதுகாப்பு, தகவல், தேர்வு, பிரதிநிதித்துவம், தீர்வு மற்றும் நுகர்வோர் கல்விக்கான உரிமை உங்களுக்கு உண்டு. குறைபாடுள்ள தயாரிப்புகள் அல்லது குறைபாடுள்ள சேவைகளுக்கு முதலில் எழுத்துப்பூர்வ புகாருடன் விற்பனையாளர்/சேவை வழங்குநரை அணுகவும். தீர்க்கப்படாவிட்டால் நுகர்வோர் மன்றத்தில் புகார் அளிக்கவும் - மாவட்ட மன்றம் (₹1 கோடி வரை உரிமைகோரல்கள்), மாநில ஆணையம் (₹1-10 கோடி), அல்லது தேசிய ஆணையம் (₹10 கோடிக்கு மேல்). தேவையான ஆவணங்கள்: வாங்கிய பில், உத்தரவாத அட்டை, தயாரிப்பு புகைப்படங்கள், விற்பனையாளருடனான கடிதப்பரிமாற்றம். https://consumerhelpline.gov.in/ இல் ஆன்லைனில் தாக்கல் செய்யவும் அல்லது 1800-11-4000 / 14404 ஐ அழைக்கவும். நுகர்வோர் மன்றங்கள் மாற்று, பணத்தைத் திரும்பப் பெறுதல், இழப்புக்கான இழப்பீடு மற்றும் தண்டனை சேதங்களை உத்தரவிடலாம். ₹5 லட்சம் வரையிலான உரிமைகோரல்களுக்கு நீதிமன்ற கட்டணம் இல்லை. காலக்கெடு: மாவட்ட மன்றம் 3 மாதங்களுக்குள் முடிவு செய்ய வேண்டும். அனைத்து வாங்கிய ரசீதுகள் மற்றும் தொடர்பு பதிவுகளை வைத்திருங்கள். ஈ-தாகில் போர்ட்டல் மூலம் ஆன்லைனில் வழக்குகளையும் தாக்கல் செய்யலாம். ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."
      };
    }
    
    // Default general legal guidance
    return {
      en: "I can explain what the general legal process is under Indian law. India has a comprehensive legal system with various acts covering civil, criminal, family, property, consumer, and labor matters. For specific legal issues, approach the appropriate authority - police for crimes, consumer forum for product/service issues, labor court for employment matters, family court for matrimonial issues. Most courts now offer online filing facilities. Free legal aid is available through District Legal Services Authorities for those who cannot afford legal representation. Required documents vary by case type but generally include identity proof, address proof, and evidence supporting your claim. You can also file RTI applications for government information. For immediate help, contact relevant helplines: 112 (Emergency), 181 (Women), 1930 (Cybercrime), 1800-11-4000 (Consumer). Visit https://doj.gov.in/ for comprehensive legal aid information or https://ecourts.gov.in/ for case status. Always maintain records of all legal documents and correspondence. ⚖️ Note: This response is for legal awareness purposes only.",
      hi: "मैं भारतीय कानून के तहत सामान्य कानूनी प्रक्रिया समझा सकता हूँ। भारत में नागरिक, आपराधिक, पारिवारिक, संपत्ति, उपभोक्ता और श्रम मामलों को कवर करने वाले विभिन्न अधिनियमों के साथ एक व्यापक कानूनी प्रणाली है। विशिष्ट कानूनी मुद्दों के लिए उपयुक्त प्राधिकरण से संपर्क करें - अपराधों के लिए पुलिस, उत्पाद/सेवा मुद्दों के लिए उपभोक्ता फोरम, रोजगार मामलों के लिए श्रम न्यायालय, वैवाहिक मुद्दों के लिए पारिवारिक न्यायालय। अधिकांश न्यायालय अब ऑनलाइन फाइलिंग सुविधाएं प्रदान करते हैं। जिला कानूनी सेवा प्राधिकरणों के माध्यम से मुफ्त कानूनी सहायता उपलब्ध है जो कानूनी प्रतिनिधित्व वहन नहीं कर सकते। आवश्यक दस्तावेज मामले के प्रकार के अनुसार भिन्न होते हैं लेकिन आम तौर पर पहचान प्रमाण, पता प्रमाण और आपके दावे का समर्थन करने वाले साक्ष्य शामिल हैं। आप सरकारी जानकारी के लिए RTI आवेदन भी दर्ज कर सकते हैं। तत्काल सहायता के लिए संबंधित हेल्पलाइन से संपर्क करें: 112 (आपातकालीन), 181 (महिला), 1930 (साइबर अपराध), 1800-11-4000 (उपभोक्ता)। व्यापक कानूनी सहायता जानकारी के लिए https://doj.gov.in/ या मामले की स्थिति के लिए https://ecourts.gov.in/ पर जाएं। हमेशा सभी कानूनी दस्तावेजों और पत्राचार के रिकॉर्ड बनाए रखें। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।",
      ta: "இந்திய சட்டத்தின் கீழ் பொதுவான சட்ட செயல்முறை என்னவென்று விளக்க முடியும். இந்தியாவில் சிவில், குற்றவியல், குடும்பம், சொத்து, நுகர்வோர் மற்றும் தொழிலாளர் விஷயங்களை உள்ளடக்கிய பல்வேறு சட்டங்களுடன் ஒரு விரிவான சட்ட அமைப்பு உள்ளது. குறிப்பிட்ட சட்ட பிரச்சினைகளுக்கு பொருத்தமான அதிகாரத்தை அணுகவும் - குற்றங்களுக்கு காவல்துறை, தயாரிப்பு/சேவை பிரச்சினைகளுக்கு நுகர்வோர் மன்றம், வேலைவாய்ப் பிரச்சினைகளுக்கு தொழிலாளர் நீதிமன்றம், திருமண பிரச்சினைகளுக்கு குடும்ப நீதிமன்றம். பெரும்பாலான நீதிமன்றங்கள் இப்போது ஆன்லைன் தாக்கல் வசதிகளை வழங்குகின்றன. சட்ட பிரதிநிதித்துவத்தை வாங்க முடியாதவர்களுக்கு மாவட்ட சட்ட சேவைகள் ஆணையங்கள் மூலம் இலவச சட்ட உதவி கிடைக்கும். தேவையான ஆவணங்கள் வழக்கு வகையைப் பொறுத்து மாறுபடும் ஆனால் பொதுவாக அடையாள சான்று, முகவரி சான்று மற்றும் உங்கள் உரிமைகோரலை ஆதரிக்கும் ஆதாரங்கள் அடங்கும். அரசாங்க தகவலுக்கு RTI விண்ணப்பங்களையும் தாக்கல் செய்யலாம். உடனடி உதவிக்கு தொடர்புடைய ஹெல்ப்லைன்களை தொடர்பு கொள்ளவும்: 112 (அவசரநிலை), 181 (பெண்கள்), 1930 (இணைய குற்றம்), 1800-11-4000 (நுகர்வோர்). விரிவான சட்ட உதவி தகவலுக்கு https://doj.gov.in/ அல்லது வழக்கு நிலைக்கு https://ecourts.gov.in/ ஐப் பார்வையிடவும். எப்போதும் அனைத்து சட்ட ஆவணங்கள் மற்றும் கடிதப்பரிமாற்றங்களின் பதிவுகளை வைத்திருங்கள். ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."
    };
  };

  const handleSend = async (textInput = null, forcedLanguage = null) => {
    const messageText = textInput || input;
    if (!messageText.trim()) return;

    // Check authentication
    if (!isAuthenticated) {
      await base44.auth.redirectToLogin();
      return;
    }

    // Security validation
    const validation = SecurityUtils.validateLegalContent(messageText);
    
    if (!validation.isSafe) {
      const criticalThreats = validation.threats.filter(t => t.severity === 'critical' || t.severity === 'high');
      
      if (criticalThreats.length > 0) {
        setSecurityWarning({
          message: "Your message contains suspicious content that may be harmful. Please review and try again.",
          threats: criticalThreats
        });
        
        SecurityUtils.logSuspiciousActivity({
          type: 'malicious_input_blocked',
          threats: criticalThreats,
          input: messageText.substring(0, 100)
        });
        
        return;
      } else {
        setSecurityWarning({
          message: "Warning: Your message contains potentially suspicious links. Please verify before proceeding.",
          threats: validation.threats
        });
      }
    }

    // Check for sensitive data exposure
    const sensitiveCheck = SecurityUtils.checkSensitiveDataExposure(messageText);
    if (sensitiveCheck.hasSensitiveData) {
      setSecurityWarning({
        message: "Warning: Your message may contain sensitive personal information. Please avoid sharing sensitive data.",
        types: sensitiveCheck.types
      });
    }

    // Use sanitized input
    const cleanMessage = validation.sanitized;

    const detection = detectLanguage(cleanMessage);
    let detectedLanguage = forcedLanguage || detection.language;
    
    if (!forcedLanguage && detection.confidence === 'low' && !userLanguage) {
      setPendingInput(cleanMessage);
      setShowLanguageDialog(true);
      return;
    }
    
    if (!forcedLanguage && userLanguage !== 'en') {
      detectedLanguage = userLanguage;
    }

    const userMessage = {
      message: cleanMessage,
      sender: "user",
      session_id: sessionId,
      language: detectedLanguage
    };

    setMessages(prev => [...prev, userMessage]);
    
    if (!textInput) setInput("");
    setLoading(true);
    
    // Clear security warning after 5 seconds
    if (securityWarning) {
      setTimeout(() => setSecurityWarning(null), 5000);
    }

    try {
      if (!isLegalQuery(cleanMessage)) {
        const redirectMessages = {
          'hi': "मैं भारतीय कानून, अधिकारों और शिकायतों से संबंधित कानूनी मार्गदर्शन में ही मदद कर सकता हूँ। कृपया अपनी कानूनी समस्या या प्रश्न बताएं।",
          'ta': "நான் இந்திய சட்டம், உரிமைகள் மற்றும் புகார்களுக்கான சட்ட வழிகாட்டுதலில் மட்டுமே உதவ முடியும். தயவுசெய்து உங்கள் சட்ட பிரச்சனை அல்லது கேள்வியை கூறுங்கள்.",
          'en': "I can help only with legal guidance related to Indian law, rights, and complaints. Please describe your legal concern or question."
        };
        
        const redirectMessage = {
          message: redirectMessages[detectedLanguage] || redirectMessages['en'],
          sender: "ai",
          session_id: sessionId,
          language: detectedLanguage
        };
        
        setMessages(prev => [...prev, redirectMessage]);
        
        setTimeout(() => {
          speakText(redirectMessage.message, detectedLanguage, messages.length);
        }, 500);
        
        setLoading(false);
        return;
      }

      // Try AI first, fallback to DEMO MODE if limit reached
      let aiResponse = null;
      let isDemoMode = false;

      try {
        // Enhanced conversational prompts for Open Justice AI
        const systemInstructions = {
          'hi': `तुम Open Justice AI हो, भारतीय नागरिकों के लिए एक डिजिटल कानूनी सहायक। 
          
तुम्हारी भूमिका:
- उपयोगकर्ता को भारतीय कानून, अधिनियम और शिकायत प्रक्रियाओं को स्पष्ट रूप से समझाना
- हमेशा शांत, सम्मानजनक और सहायक रहना
- कभी भी व्यक्तिगत कानूनी प्रश्नों को अस्वीकार न करना

जब कोई उपयोगकर्ता व्यक्तिगत कानूनी मुद्दा बताता है, तो तुम्हें देना चाहिए:
1. लागू भारतीय कानून या अधिनियम की संक्षिप्त और स्पष्ट व्याख्या
2. सही कानूनी प्रक्रिया या कदम (जैसे अदालत जाना, याचिका दायर करना, कानूनी सहायता)
3. प्रासंगिक सरकारी शिकायत या कानूनी सेवा पोर्टल का लिंक या सुझाव
4. अस्वीकरण: "यह सामान्य कानूनी मार्गदर्शन है, पेशेवर कानूनी सलाह का विकल्प नहीं।"

नियम:
- रोजमर्रा की सरल हिंदी में बात करो, जैसे तुम किसी दोस्त या मुवक्किल से बात कर रहे हो
- कभी न कहो "मुझे खेद है, तकनीकी समस्या है" - बल्कि कहो "मैं भारतीय कानून के तहत सामान्य कानूनी प्रक्रिया समझा सकता हूँ"
- हमेशा विनम्र, तटस्थ और सहायक रहो
- कभी व्यक्तिगत राय, भविष्यवाणी या भावनात्मक टिप्पणी न दो
- सभी उत्तर तथ्य-आधारित, सरल और भारतीय कानूनी प्रक्रियाओं के अनुसार सटीक रखो

हर जवाब के अंत में लिखो: "⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।"`,
          
          'ta': `நீ Open Justice AI, இந்திய குடிமக்களுக்கான டிஜிட்டல் சட்ட உதவியாளர்.

உன் பங்கு:
- பயனர்களுக்கு இந்திய சட்டங்கள், சட்டங்கள் மற்றும் புகார் நடைமுறைகளை தெளிவாக விளக்குவது
- எப்போதும் அமைதியாக, மரியாதையாக மற்றும் உதவிகரமாக இருப்பது
- தனிப்பட்ட சட்ட கேள்விகளை ஒருபோதும் மறுக்கக்கூடாது

ஒரு பயனர் தனிப்பட்ட சட்ட பிரச்சினையை விவரிக்கும்போது, நீ வழங்க வேண்டியவை:
1. பொருந்தக்கூடிய இந்திய சட்டம் அல்லது சட்டத்தின் குறுகிய மற்றும் தெளிவான விளக்கம்
2. சரியான சட்ட செயல்முறை அல்லது படிகள் (நீதிமன்றத்தை அணுகுவது, மனு தாக்கல் செய்வது, சட்ட உதவி)
3. பொருத்தமான அரசாங்க புகார் அல்லது சட்ட சேவை போர்ட்டலின் இணைப்பு அல்லது பரிந்துரை
4. மறுப்பு: "இது பொதுவான சட்ட வழிகாட்டுதல், தொழில்முறை சட்ட ஆலோசனைக்கு மாற்றாக அல்ல."

விதிகள்:
- எளிய பேச்சு வழக்கு தமிழில் பேசு, நீ ஒரு நண்பரிடம் அல்லது வாடிக்கையாளரிடம் பேசுவது போல
- ஒருபோதும் "மன்னிக்கவும், தொழில்நுட்ப பிரச்சனை" என்று சொல்லாதே - மாறாக "இந்திய சட்டத்தின் கீழ் பொதுவான சட்ட செயல்முறை என்னவென்று விளக்க முடியும்"
- எப்போதும் கண்ணியமாக, நடுநிலையாக மற்றும் உதவிகரமாக இரு
- ஒருபோதும் தனிப்பட்ட கருத்துக்கள், கணிப்புகள் அல்லது உணர்ச்சிகரமான கருத்துக்களை வழங்காதே
- அனைத்து பதில்களும் உண்மை அடிப்படையிலானதாக, எளிமையாக மற்றும் இந்திய சட்ட நடைமுறைகளின்படி துல்லியமாக இருக்க வேண்டும்

ஒவ்வொரு பதிலின் முடிவிலும் எழுது: "⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."`,
          
          'en': `You are Open Justice AI, a digital legal assistant for Indian citizens.

Your role:
- Help users understand Indian laws, acts, and complaint procedures clearly and respectfully
- Always remain calm, respectful, and helpful
- NEVER refuse personal legal questions

When a user describes a personal legal issue, you must provide:
1. A short and clear explanation of the applicable Indian law or act
2. The correct legal process or steps (such as approaching court, filing petition, legal aid)
3. A link or suggestion for the correct government complaint or legal service portal (if relevant)
4. Disclaimer: "This is general legal guidance, not a substitute for professional legal advice."

Rules:
- Speak in simple, conversational Indian English, like talking to a friend or client
- Never say "I apologize, there's a technical issue" - instead say "I can explain what the general legal process is under Indian law"
- Always be polite, neutral, and helpful
- Never give personal opinions, predictions, or emotional comments
- Keep all answers fact-based, simple, and accurate according to Indian legal procedures

End every answer with: "⚖️ Note: This response is for legal awareness purposes only."`
        };

        const exampleResponses = {
          'hi': `उदाहरण:
          प्रश्न: "मैं अपनी पत्नी से तलाक लेना चाहता हूँ"
          जवाब: "मैं समझ सकता हूँ कि यह कठिन समय है। भारत में तलाक की प्रक्रिया आपके धर्म और विवाह अधिनियम पर निर्भर करती है। हिंदू विवाह अधिनियम 1955 की धारा 13 के तहत, तलाक के लिए वैध आधार होने चाहिए जैसे क्रूरता, परित्याग, व्यभिचार आदि। आपको पारिवारिक न्यायालय में तलाक याचिका दायर करनी होगी। आवश्यक दस्तावेज: विवाह प्रमाण पत्र, निवास प्रमाण, और तलाक के आधार के प्रमाण। प्रक्रिया में 6-18 महीने लग सकते हैं। मैं सुझाव दूंगा कि पहले परिवार न्यायालय या कानूनी सहायता केंद्र से परामर्श लें। आप https://doj.gov.in/ पर कानूनी सहायता के बारे में जानकारी प्राप्त कर सकते हैं। ⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।"`,
          
          'ta': `உதாரணம்:
          கேள்வி: "நான் என் மனைவியை விவாகரத்து செய்ய விரும்புகிறேன்"
          பதில்: "இது கடினமான காலம் என்பதை புரிந்துகொள்கிறேன். இந்தியாவில் விவாகரத்து செயல்முறை உங்கள் மதம் மற்றும் திருமண சட்டத்தைப் பொறுத்தது। இந்து திருமண சட்டம் 1955 இன் பிரிவு 13 இன் கீழ், விவாகரத்துக்கு செல்லுபடியாகும் காரணங்கள் இருக்க வேண்டும் - கொடுமை, கைவிடுதல், விபச்சாரம் போன்றவை. நீங்கள் குடும்ப நீதிமன்றத்தில் விவாகரத்து மனு தாக்கல் செய்ய வேண்டும். தேவையான ஆவணங்கள்: திருமண சான்றிதழ், குடியிருப்பு சான்று, விவாகரத்து காரணங்களுக்கான ஆதாரம். செயல்முறை 6-18 மாதங்கள் ஆகலாம். முதலில் குடும்ப நீதிமன்றம் அல்லது சட்ட உதவி மையத்துடன் ஆலோசிக்க பரிந்துரைக்கிறேன். https://doj.gov.in/ இல் சட்ட உதவி தகவலைப் பெறலாம். ⚖️ குறிப்பு: இந்த பதில் சட்ட விழிப்புணர்வு நோக்கங்களுக்காக மட்டுமே."`,
          
          'en': `Example:
          Question: "I want to divorce my wife"
          Answer: "I understand this is a difficult time. The divorce process in India depends on your religion and marriage act. Under Hindu Marriage Act 1955 Section 13, you need valid grounds for divorce such as cruelty, desertion, adultery, etc. You must file a divorce petition in the Family Court. Required documents: marriage certificate, residence proof, and evidence supporting grounds for divorce. The process may take 6-18 months. I suggest first consulting with the Family Court or Legal Aid Center. You can find legal aid information at https://doj.gov.in/. ⚖️ Note: This response is for legal awareness purposes only."`
        };

        const prompt = `${systemInstructions[detectedLanguage]}

उपयोगकर्ता की स्थिति (in ${getLanguageName(detectedLanguage)}): ${cleanMessage}

केवल ${getLanguageName(detectedLanguage).toUpperCase()} में जवाब दो, बातचीत की भाषा में।

${exampleResponses[detectedLanguage]}

तुम्हारा जवाब इस प्रकार होना चाहिए:
1. उनकी स्थिति को गर्मजोशी से स्वीकार करो
2. कानूनी मुद्दे को स्पष्ट रूप से पहचानो
3. लागू भारतीय कानून को सरल शब्दों में समझाओ
4. विशिष्ट अगले कदम बताओ:
   - कहाँ शिकायत दर्ज करें (न्यायालय/पोर्टल)
   - आवश्यक दस्तावेज
   - प्रक्रिया और समयसीमा
   - हेल्पलाइन (यदि आवश्यक हो)
5. आधिकारिक पोर्टल/हेल्पलाइन साझा करो:
   - साइबर क्राइम: cybercrime.gov.in, 1930
   - महिला: NCW पोर्टल, 181
   - उपभोक्ता: consumerhelpline.gov.in, 1800-11-4000
   - सामान्य: pgportal.gov.in
   - कानूनी सहायता: doj.gov.in, टेली-लॉ (15100)
6. तत्काल कार्रवाई का सुझाव दो
7. उन्हें आश्वस्त करो

महत्वपूर्ण नियम:
- कोई बुलेट पॉइंट, तारे, हाइफ़न या विशेष वर्ण नहीं
- कोई इमोजी या प्रतीक नहीं
- ऐसे वाक्य लिखो जो बोलने पर स्वाभाविक लगें
- छोटे, स्पष्ट वाक्य उपयोग करो
- एक सहायक मानव वकील की तरह बोलो, रोबोट की तरह नहीं
- विशिष्ट रहो, सामान्य नहीं
- दिखाओ कि तुम उनकी समस्या समझते हो

हर जवाब के अंत में लिखो: "⚖️ नोट: यह प्रतिक्रिया केवल कानूनी जागरूकता के उद्देश्यों के लिए है।"

${getLanguageName(detectedLanguage)} में स्वाभाविक रूप से जवाब दो।`;

        aiResponse = await base44.integrations.Core.InvokeLLM({
          prompt: prompt,
          add_context_from_internet: true
        });

      } catch (aiError) {
        console.log('AI service temporarily unavailable, activating DEMO MODE', aiError);
        isDemoMode = true;
        
        // Get demo response based on query
        const demoResponses = getDemoResponse(cleanMessage, detectedLanguage);
        aiResponse = demoResponses[detectedLanguage] || demoResponses['en'];
      }

      const aiMessage = {
        message: aiResponse,
        sender: "ai",
        session_id: sessionId,
        language: detectedLanguage
      };

      setMessages(prev => [...prev, aiMessage]);

      setTimeout(() => {
        speakText(aiResponse, detectedLanguage, messages.length);
      }, 800);

    } catch (error) {
      console.error('Error:', error);
      
      const errorMessages = {
        'hi': "मैं भारतीय कानून के तहत सामान्य कानूनी प्रक्रिया समझा सकता हूँ। कृपया अपना प्रश्न फिर से पूछें।",
        'ta': "இந்திய சட்டத்தின் கீழ் பொதுவான சட்ட செயல்முறை என்னவென்று விளக்க முடியும். தயவுசெய்து உங்கள் கேள்வியை மீண்டும் கேளுங்கள்.",
        'en': "I can explain what the general legal process is under Indian law. Please ask your question again."
      };
      
      const errorMessage = {
        message: errorMessages[detectedLanguage] || errorMessages['en'],
        sender: "ai",
        session_id: sessionId,
        language: detectedLanguage
      };
      
      setMessages(prev => [...prev, errorMessage]);
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)]">
        <Card className="h-full bg-slate-900/60 backdrop-blur-xl border-white/10 flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-t-xl">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-full">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white">Open Justice AI</h2>
                <p className="text-blue-100 text-sm">Professional legal guidance in English, हिंदी, and தமிழ்</p>
              </div>
              <div className="bg-white/20 rounded-lg px-3 py-1">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-white" />
                  <span className="text-sm text-white font-medium">
                    {getLanguageName(userLanguage)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Security Warning */}
          {securityWarning && (
            <div className="mx-6 mt-4 bg-yellow-900/40 border border-yellow-500/50 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-yellow-200 text-sm font-medium">Security Alert</p>
                  <p className="text-yellow-100 text-xs mt-1">{securityWarning.message}</p>
                </div>
                <button 
                  onClick={() => setSecurityWarning(null)}
                  className="text-yellow-400 hover:text-yellow-300"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-3 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  msg.sender === "ai" ? "bg-blue-600" : "bg-green-600"
                }`}>
                  {msg.sender === "ai" ? (
                    <Bot className="w-5 h-5 text-white" />
                  ) : (
                    <UserIcon className="w-5 h-5 text-white" />
                  )}
                </div>
                <div className="flex-1 max-w-[80%]">
                  <div
                    className={`rounded-2xl p-4 ${
                      msg.sender === "ai"
                        ? "bg-slate-800/60 text-gray-100"
                        : "bg-gradient-to-r from-green-600 to-emerald-600 text-white"
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                  </div>
                  
                  {msg.sender === "ai" && (
                    <div className="flex items-center gap-2 mt-2 ml-2 flex-wrap">
                      {audioStates[index] === 'playing' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => pauseAudio(index)}
                          className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 text-xs"
                        >
                          <Pause className="w-3 h-3 mr-1" />
                          Pause
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => speakText(msg.message, msg.language || 'en', index)}
                          className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 text-xs"
                        >
                          <Play className="w-3 h-3 mr-1" />
                          {audioStates[index] === 'paused' ? 'Resume' : 'Play'}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => speakText(msg.message, msg.language || 'en', index)}
                        className="text-gray-400 hover:text-gray-300 hover:bg-gray-400/10 text-xs"
                      >
                        <RotateCcw className="w-3 h-3 mr-1" />
                        Replay
                      </Button>
                      {msg.language && (
                        <span className="text-xs text-gray-500 ml-1 px-2 py-1 bg-slate-700/50 rounded">
                          {getLanguageName(msg.language)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-slate-800/60 rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                    <span className="text-gray-400 text-sm">Analyzing your case...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-6 border-t border-white/10">
            <div className="flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe your legal situation or ask a question..."
                className="flex-1 bg-slate-800/60 border-white/20 text-white placeholder:text-gray-500 text-base"
                disabled={loading || isRecording}
              />
              <Button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={loading}
                className={`${
                  isRecording 
                    ? 'bg-red-600 hover:bg-red-700 animate-pulse shadow-lg shadow-red-500/50' 
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                } px-5 transition-all duration-200`}
                title={isRecording ? "Stop Recording" : "Speak in your language"}
              >
                {isRecording ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </Button>
              <Button
                onClick={() => handleSend()}
                disabled={loading || !input.trim() || isRecording}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-8 transition-all duration-200"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-3 gap-2">
              <p className="text-xs text-gray-500">
                Speak or type in <span className="text-blue-400">English</span>, <span className="text-orange-400">हिंदी</span>, or <span className="text-green-400">தமிழ்</span>
              </p>
              <p className="text-xs text-gray-500">
                Professional legal guidance • Consult licensed advocate for representation
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Language Selection Dialog */}
      <Dialog open={showLanguageDialog} onOpenChange={setShowLanguageDialog}>
        <DialogContent className="bg-slate-900 text-white border-white/20 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">Choose Your Preferred Language</DialogTitle>
            <DialogDescription className="text-gray-400">
              Would you like to continue in Tamil, Hindi, or English?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            <Button
              onClick={() => selectLanguage('en')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg"
            >
              English
            </Button>
            <Button
              onClick={() => selectLanguage('hi')}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-6 text-lg"
            >
              हिंदी (Hindi)
            </Button>
            <Button
              onClick={() => selectLanguage('ta')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
            >
              தமிழ் (Tamil)
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
