// Handling chatBot API
// POST api/chatbot
const chatWithBot = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const response = await fetch("https://mahmoudegeg-egyptia-chat-bot-ai.hf.space/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();

    if (!response.ok) {
    throw new Error("Chatbot API error");
    }

    return res.status(200).json({
      success: true,
      reply: data, 
    });


  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Chatbot service failed",
    });
  }
};


export default chatWithBot;