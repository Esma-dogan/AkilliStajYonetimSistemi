import * as chatService from '../services/chat.service.js';
console.log("CHAT ENDPOINT HIT");


export const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Mesaj boş olamaz'
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Mesaj çok uzun (maksimum 1000 karakter)'
      });
    }

    // Önce Gemini ile cevap üretmeyi dene, sonra OpenAI, son olarak fallback
    let response;
    try {
      response = await chatService.getChatResponseWithGemini(message, req.userRole);
    } catch (geminiError) {
      // Gemini hatası durumunda OpenAI'yi dene
      console.log('Gemini failed, trying OpenAI:', geminiError.message);
      try {
        response = await chatService.getChatResponseWithOpenAI(message, req.userRole);
      } catch (openaiError) {
        // OpenAI hatası durumunda fallback olarak basit mantığı kullan
        console.log('OpenAI failed, using fallback:', openaiError.message);
        response = chatService.getChatResponse(message, req.userRole);
      }
    }

    res.json({
      success: true,
      data: {
        response: response.response,
        suggestions: response.suggestions || []
      }
    });
  } catch (error) {
    next(error);
  }
};

