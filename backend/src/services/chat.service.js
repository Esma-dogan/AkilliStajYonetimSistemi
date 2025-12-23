import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// OpenAI client initialization
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

// Gemini client initialization
let gemini = null;
if (process.env.GEMINI_API_KEY) {
  gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// OpenAI ile chatbot cevabı üretme
export const getChatResponseWithOpenAI = async (message, userRole) => {
  if (!openai) {
    throw new Error('OpenAI API key not configured');
  }

  const systemPrompt = `Sen bir staj yönetim sistemi asistanısın. Kullanıcılara staj başvuruları, belgeler, başvuru durumu ve sistem kullanımı hakkında yardımcı oluyorsun.

Önemli kurallar:
- Her zaman Türkçe cevap ver
- Kısa, net ve anlaşılır cevaplar üret (maksimum 200 kelime)
- Sistemle alakasız sorularda nazikçe konuyu staj yönetim sistemine yönlendir
- Kullanıcının rolü: ${userRole}
- Öğrenciler için: başvuru oluşturma, belge yükleme, başvuru takibi
- Şirketler için: başvuruları görüntüleme, onaylama
- Danışmanlar için: başvuruları değerlendirme, rapor inceleme
- Admin için: sistem yönetimi

Cevabını sadece metin olarak ver, başlık veya formatlama kullanma.`;

  try {

    console.log("AI MODE ACTIVE");
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      temperature: 0.7,
      max_tokens: 300
    });

    const aiResponse = completion.choices[0]?.message?.content?.trim();
    
    if (!aiResponse) {
      throw new Error('OpenAI returned empty response');
    }

    // Önerileri belirle (basit mantık ile)
    const suggestions = generateSuggestions(message, userRole);

    return {
      response: aiResponse,
      suggestions
    };
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    throw error;
  }
};

// Gemini ile chatbot cevabı üretme
export const getChatResponseWithGemini = async (message, userRole) => {
  if (!gemini) {
    throw new Error('Gemini API key not configured');
  }

  const systemPrompt = `Sen bir staj yönetim sistemi asistanısın. Kullanıcılara staj başvuruları, belgeler, başvuru durumu ve sistem kullanımı hakkında yardımcı oluyorsun.

Önemli kurallar:
- Her zaman Türkçe cevap ver
- Kısa, net ve anlaşılır cevaplar üret (maksimum 200 kelime)
- Sistemle alakasız sorularda nazikçe konuyu staj yönetim sistemine yönlendir
- Kullanıcının rolü: ${userRole}
- Öğrenciler için: başvuru oluşturma, belge yükleme, başvuru takibi
- Şirketler için: başvuruları görüntüleme, onaylama
- Danışmanlar için: başvuruları değerlendirme, rapor inceleme
- Admin için: sistem yönetimi

Cevabını sadece metin olarak ver, başlık veya formatlama kullanma.`;

  try {
    console.log("GEMINI MODE ACTIVE");
    
    const model = gemini.getGenerativeModel({ model: 'gemini-pro' });
    
    const fullPrompt = `${systemPrompt}\n\nKullanıcı sorusu: ${message}`;
    
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const aiResponse = response.text().trim();
    
    if (!aiResponse) {
      throw new Error('Gemini returned empty response');
    }

    // Önerileri belirle (basit mantık ile)
    const suggestions = generateSuggestions(message, userRole);

    return {
      response: aiResponse,
      suggestions
    };
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw error;
  }
};

// Öneri üretme fonksiyonu
const generateSuggestions = (message, userRole) => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('başvuru')) {
    return ['Hangi belgeler gerekli?', 'Başvuru durumumu nasıl kontrol ederim?'];
  }
  if (lowerMessage.includes('belge')) {
    return ['Belge nasıl yüklenir?', 'Hangi belge türleri kabul edilir?'];
  }
  if (lowerMessage.includes('durum') || lowerMessage.includes('onay')) {
    return ['Başvuru nasıl takip edilir?'];
  }
  
  return ['Staj başvurusu nasıl yapılır?', 'Hangi belgeler gerekli?', 'Başvuru durumumu nasıl öğrenirim?'];
};

// Basit chatbot servisi - hardcoded cevaplar ile (fallback için)
export const getChatResponse = (message, userRole) => {
  const lowerMessage = message.toLowerCase().trim();

  // Selamlama
  if (lowerMessage.includes('merhaba') || lowerMessage.includes('selam') || lowerMessage.includes('hey') || lowerMessage.includes('hi')) {
    return {
      response: `Merhaba! Size nasıl yardımcı olabilirim? Staj başvuruları, belgeler veya sistem hakkında sorularınızı sorabilirsiniz.`,
      suggestions: ['Staj başvurusu nasıl yapılır?', 'Hangi belgeler gerekli?', 'Başvuru durumumu nasıl öğrenirim?']
    };
  }

  // Staj başvurusu
  if (lowerMessage.includes('başvuru') || lowerMessage.includes('application')) {
    if (userRole === 'student') {
      return {
        response: `Staj başvurusu yapmak için "Başvuru Oluştur" sayfasına gidin. Orada şirket seçimi, staj türü ve diğer gerekli bilgileri doldurabilirsiniz.`,
        suggestions: ['Hangi belgeler gerekli?', 'Başvuru durumumu nasıl kontrol ederim?']
      };
    } else {
      return {
        response: `Staj başvuruları hakkında bilgi almak için ilgili sayfaları ziyaret edebilirsiniz.`,
        suggestions: []
      };
    }
  }

  // Belgeler
  if (lowerMessage.includes('belge') || lowerMessage.includes('doküman') || lowerMessage.includes('document')) {
    return {
      response: `Staj başvurusu için genellikle şu belgeler gereklidir: CV, transkript, başvuru formu ve varsa diğer ek belgeler. "Belgelerim" sayfasından belgelerinizi yükleyebilirsiniz.`,
      suggestions: ['Belge nasıl yüklenir?', 'Hangi belge türleri kabul edilir?']
    };
  }

  // Durum sorgulama
  if (lowerMessage.includes('durum') || lowerMessage.includes('status') || lowerMessage.includes('onay')) {
    return {
      response: `Başvuru durumunuzu görmek için "Başvurularım" sayfasına gidin. Orada tüm başvurularınızın güncel durumunu görebilirsiniz.`,
      suggestions: ['Başvuru nasıl takip edilir?']
    };
  }

  // Yardım
  if (lowerMessage.includes('yardım') || lowerMessage.includes('help') || lowerMessage.includes('nasıl')) {
    return {
      response: `Size yardımcı olabilirim! Staj başvuruları, belgeler, başvuru durumu ve sistem kullanımı hakkında sorularınızı sorabilirsiniz.`,
      suggestions: ['Staj başvurusu nasıl yapılır?', 'Hangi belgeler gerekli?', 'Başvuru durumumu nasıl öğrenirim?']
    };
  }

  // Teşekkür
  if (lowerMessage.includes('teşekkür') || lowerMessage.includes('sağol') || lowerMessage.includes('thanks') || lowerMessage.includes('thank')) {
    return {
      response: `Rica ederim! Başka bir sorunuz varsa çekinmeyin.`,
      suggestions: []
    };
  }

  // Veda
  if (lowerMessage.includes('görüşürüz') || lowerMessage.includes('bye') || lowerMessage.includes('hoşça kal')) {
    return {
      response: `Görüşmek üzere! İyi günler.`,
      suggestions: []
    };
  }

  // Varsayılan cevap
  return {
    response: `Üzgünüm, bu konuda daha fazla bilgi veremiyorum. Staj başvuruları, belgeler veya sistem kullanımı hakkında sorularınızı sorabilirsiniz.`,
    suggestions: ['Staj başvurusu nasıl yapılır?', 'Hangi belgeler gerekli?', 'Yardım almak için ne yapmalıyım?']
  };
};

