import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: { translation: {
    overview: 'Overview', email: 'Email analysis', sms: 'SMS & messages', url: 'URL scanner', voice: 'Voice analysis', calls: 'Live call', history: 'Analysis history', opportunity: 'OpportunityShield', workspace: 'WORKSPACE', protection: 'Protection active', heuristic: 'Heuristic engine online', collapse: 'Collapse sidebar',
    securityOverview: 'Security overview', localEnvironment: 'LOCAL ENVIRONMENT', signIn: 'Sign in', localMode: 'Local mode', systemOperational: 'SYSTEM OPERATIONAL', localAnalysis: 'LOCAL ANALYSIS',
    analyze: 'Analyze content', clear: 'Clear', trySample: 'TRY A SAMPLE', suspiciousExample: 'Suspicious example', benignExample: 'Benign example', analysisComplete: 'ANALYSIS COMPLETE', threatAssessment: 'Threat assessment', detectedIndicators: 'DETECTED INDICATORS', recommendedAction: 'Recommended action', noIndicators: 'No specific indicators matched in this scan.', temporaryResult: 'This result is temporary and will not be saved to history. Sign in to save analyses to your account.',
    opportunityTitle: 'OpportunityShield', opportunitySubtitle: 'Internship & Job Offer Verification', opportunityMessage: 'Job or internship offer message', analyseOpportunity: 'Verify opportunity', organisation: 'Organisation or company name', officialWebsite: 'Official website URL', registrationNumber: 'CIN, LLPIN, Udyam or registration number', governmentAffiliation: 'Claimed government affiliation or scheme', applicationUrl: 'Application or registration URL', organisationExistence: 'Organisation existence', registrationVerification: 'Registration verification', governmentAffiliationStatus: 'Government association', internshipListing: 'Internship listing verification', evidenceSources: 'Evidence sources', manualNotice: 'External official verification is not automated. Use the official links and independently confirm the offer.'
  }},
  hi: { translation: {
    overview: 'ओवरव्यू', email: 'ईमेल विश्लेषण', sms: 'एसएमएस और संदेश', url: 'URL स्कैनर', voice: 'वॉइस विश्लेषण', calls: 'लाइव कॉल', history: 'विश्लेषण इतिहास', opportunity: 'OpportunityShield', workspace: 'कार्यस्थान', protection: 'सुरक्षा सक्रिय', heuristic: 'ह्यूरिस्टिक इंजन ऑनलाइन', collapse: 'साइडबार संक्षिप्त करें',
    securityOverview: 'सुरक्षा अवलोकन', localEnvironment: 'स्थानीय वातावरण', signIn: 'साइन इन', localMode: 'स्थानीय मोड', systemOperational: 'सिस्टम चालू', localAnalysis: 'स्थानीय विश्लेषण',
    analyze: 'सामग्री का विश्लेषण करें', clear: 'साफ़ करें', trySample: 'नमूना आज़माएँ', suspiciousExample: 'संभावित संदिग्ध उदाहरण', benignExample: 'सामान्य उदाहरण', analysisComplete: 'विश्लेषण पूर्ण', threatAssessment: 'खतरे का आकलन', detectedIndicators: 'पाए गए संकेत', recommendedAction: 'अनुशंसित कार्रवाई', noIndicators: 'इस स्कैन में कोई विशिष्ट संकेत नहीं मिला।', temporaryResult: 'यह परिणाम अस्थायी है और इतिहास में सहेजा नहीं जाएगा। विश्लेषण सहेजने के लिए साइन इन करें।',
    opportunityTitle: 'OpportunityShield', opportunitySubtitle: 'इंटर्नशिप और नौकरी ऑफर सत्यापन', opportunityMessage: 'नौकरी या इंटर्नशिप ऑफर संदेश', analyseOpportunity: 'ऑफर सत्यापित करें', organisation: 'संगठन या कंपनी का नाम', officialWebsite: 'आधिकारिक वेबसाइट URL', registrationNumber: 'CIN, LLPIN, Udyam या पंजीकरण संख्या', governmentAffiliation: 'दावा किया गया सरकारी संबंध या योजना', applicationUrl: 'आवेदन या पंजीकरण URL', organisationExistence: 'संगठन का अस्तित्व', registrationVerification: 'पंजीकरण सत्यापन', governmentAffiliationStatus: 'सरकारी संबंध', internshipListing: 'इंटर्नशिप सूची सत्यापन', evidenceSources: 'साक्ष्य स्रोत', manualNotice: 'आधिकारिक बाहरी सत्यापन स्वचालित नहीं है। आधिकारिक लिंक का उपयोग करके ऑफर की स्वतंत्र पुष्टि करें।'
  }},
  kn: { translation: {
    overview: 'ವಿವರಣೆ', email: 'ಇಮೇಲ್ ವಿಶ್ಲೇಷಣೆ', sms: 'SMS ಮತ್ತು ಸಂದೇಶಗಳು', url: 'URL ಸ್ಕ್ಯಾನರ್', voice: 'ಧ್ವನಿ ವಿಶ್ಲೇಷಣೆ', calls: 'ಲೈವ್ ಕಾಲ್', history: 'ವಿಶ್ಲೇಷಣಾ ಇತಿಹಾಸ', opportunity: 'OpportunityShield', workspace: 'ಕಾರ್ಯಸ್ಥಳ', protection: 'ರಕ್ಷಣೆ ಸಕ್ರಿಯ', heuristic: 'ಹ್ಯೂರಿಸ್ಟಿಕ್ ಎಂಜಿನ್ ಆನ್‌ಲೈನ್', collapse: 'ಸೈಡ್‌ಬಾರ್ ಸಂಕುಚಿಸಿ',
    securityOverview: 'ಭದ್ರತಾ ಅವಲೋಕನ', localEnvironment: 'ಸ್ಥಳೀಯ ಪರಿಸರ', signIn: 'ಸೈನ್ ಇನ್', localMode: 'ಸ್ಥಳೀಯ ಮೋಡ್', systemOperational: 'ಸಿಸ್ಟಮ್ ಕಾರ್ಯಚರಣೆಯಲ್ಲಿ', localAnalysis: 'ಸ್ಥಳೀಯ ವಿಶ್ಲೇಷಣೆ',
    analyze: 'ವಿಷಯವನ್ನು ವಿಶ್ಲೇಷಿಸಿ', clear: 'ಅಳಿಸಿ', trySample: 'ಉದಾಹರಣೆಯನ್ನು ಪ್ರಯತ್ನಿಸಿ', suspiciousExample: 'ಸಂದಿಗ್ಧ ಉದಾಹರಣೆ', benignExample: 'ಸಾಮಾನ್ಯ ಉದಾಹರಣೆ', analysisComplete: 'ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ', threatAssessment: 'ಬೆದರಿಕೆ ಮೌಲ್ಯಮಾಪನ', detectedIndicators: 'ಪತ್ತೆಯಾದ ಸೂಚಕಗಳು', recommendedAction: 'ಶಿಫಾರಸು ಮಾಡಿದ ಕ್ರಮ', noIndicators: 'ಈ ಸ್ಕ್ಯಾನಲ್ಲಿ ಯಾವುದೇ ನಿರ್ದಿಷ್ಟ ಸೂಚಕಗಳು ಪತ್ತೆಯಾಗಿಲ್ಲ.', temporaryResult: 'ಈ ಫಲಿತಾಂಶ ತಾತ್ಕಾಲಿಕವಾಗಿದೆ ಮತ್ತು ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ. ವಿಶ್ಲೇಷಣೆಗಳನ್ನು ಉಳಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    opportunityTitle: 'OpportunityShield', opportunitySubtitle: 'ಇಂಟರ್ನ್‌ಶಿಪ್ ಮತ್ತು ಉದ್ಯೋಗ ನೀಡಿಕೆ ಪರಿಶೀಲನೆ', opportunityMessage: 'ಉದ್ಯೋಗ ಅಥವಾ ಇಂಟರ್ನ್‌ಶಿಪ್ ನೀಡಿಕೆ ಸಂದೇಶ', analyseOpportunity: 'ಅವಕಾಶವನ್ನು ಪರಿಶೀಲಿಸಿ', organisation: 'ಸಂಸ್ಥೆ ಅಥವಾ ಕಂಪನಿ ಹೆಸರು', officialWebsite: 'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ URL', registrationNumber: 'CIN, LLPIN, Udyam ಅಥವಾ ನೋಂದಣಿ ಸಂಖ್ಯೆ', governmentAffiliation: 'ಸರ್ಕಾರಿ ಸಂಬಂಧ ಅಥವಾ ಯೋಜನೆಯ claim', applicationUrl: 'ಅರ್ಜಿ ಅಥವಾ ನೋಂದಣಿ URL', organisationExistence: 'ಸಂಸ್ಥೆಯ ಅಸ್ತಿತ್ವ', registrationVerification: 'ನೋಂದಣಿ ಪರಿಶೀಲನೆ', governmentAffiliationStatus: 'ಸರ್ಕಾರಿ ಸಂಬಂಧ', internshipListing: 'ಇಂಟರ್ನ್‌ಶಿಪ್ ಪಟ್ಟಿಯ ಪರಿಶೀಲನೆ', evidenceSources: 'ಸಾಕ್ಷ್ಯ ಮೂಲಗಳು', manualNotice: 'ಬಾಹ್ಯ ಅಧಿಕೃತ ಪರಿಶೀಲನೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿಲ್ಲ. ಅಧಿಕೃತ ಲಿಂಕ್‌ಗಳನ್ನು ಬಳಸಿ ಮತ್ತು ನೀಡಿಕೆಯನ್ನು ಸ್ವತಂತ್ರವಾಗಿ ದೃಢೀಕರಿಸಿ.'
  }}
}

const savedLanguage = localStorage.getItem('threatnex.language')
const initialLanguage = savedLanguage === 'hi' || savedLanguage === 'kn' ? savedLanguage : 'en'

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
