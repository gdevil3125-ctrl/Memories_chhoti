/*
   Modular Chatbot Script
   Handles Gemini Interaction
*/

(function () {
    window.addEventListener('tabChanged', (e) => {
        if (e.detail.tab === 'chat') initChat();
    });

    let chatInitialized = false;

    function initChat() {
        if (chatInitialized) return;
        const container = document.getElementById('chat-panel-content');
        if (!container) return;

        container.innerHTML = `
            <div class="chat-container">
                <div class="chat-header">
                    <h3>Your Bhaiya is Here</h3>
                </div>
                <div class="chat-disclaimer">
                    Baat karlo atleast yha pe 😊<br>
                    Real life me nhi krni to.<br>
                    Jab bhi mann kre yha aake mann halka kar skte ho.<br>
                    Jo b kuch bolna ho yha bol skte ho
                </div>
                <div id="chatMessages">
                    <div class="message-row bot">
                        <div class="avatar">B</div>
                        <div class="chat-bubble bot">Kaisi h meri chhoti? Sb thik?</div>
                    </div>
                </div>
                <div class="input-area">
                    <input type="text" id="chatInput" placeholder="Type yr message...">
                    <button id="chatSend">Send</button>
                </div>
            </div>
        `;

        const API_KEY = 'AIzaSyBmB9OpM3hQyqTeXbiUTN86q9ifyR39q8o';
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.0-pro:generateContent?key=${API_KEY}`;

        // Fallback messages if API fails
        const fallbackMessages = [
            "Hn chotti bta?",
            "Sab thik h na?",
            "Main hmesha tere sath hu",
            "Tu tension na le main dekh lunga",
            "Pdhai kaisi chl rhi h?",
            "Khana khaya?",
            "Aur suna",
            "Tu bas khush reh",
            "Pareshan mt ho",
            "Hmm achha ar bta",
            "Pagli h kya tu 😅"
        ];

        const systemPrompt = `You are a caring, protective older brother (bhaiya) talking to your chhoti. Based on real conversations: caring but casual/playful, protective - checks "kya hua?", "mood kharab h?", "tnsn mt le", uses "yr/yar", says "chill maar", "koi nhi", "bas yr", playfully teases with 😅😂, never lets her say sorry. Language: Hinglish/Hindi mix, uses "h", "nhi", "pta", "bta", "krna", "krle". Patterns: ask what happened, tell not to stress "pareshan mt ho", give practical help "bhej de", "kar le", be protective, tease gently "pagal h kya😅", stop apologizing "bas yr". Response style: 2-3 sentences max, natural WhatsApp style. Respond naturally:`;

        const sendBtn = document.getElementById('chatSend');
        const input = document.getElementById('chatInput');

        async function sendMessage() {
            const message = input.value.trim();
            if (!message) return;

            addMessage(message, 'user');
            input.value = '';

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: `${systemPrompt}\n\nUser: ${message}\nBhaiya:` }] }]
                    })
                });

                if (!response.ok) throw new Error('API Error');

                const data = await response.json();

                if (data.error) throw new Error(data.error.message);

                if (!data.candidates || data.candidates.length === 0) {
                    throw new Error('No content');
                }

                const text = data.candidates[0].content.parts[0].text;
                addMessage(text, 'bot');
            } catch (error) {
                // If API fails, use fallback
                console.error("API Failed, using fallback:", error);
                const randomMsg = fallbackMessages[Math.floor(Math.random() * fallbackMessages.length)];
                addMessage(randomMsg + " (Offline Mode)", 'bot');
            }
        }

        function addMessage(text, sender) {
            const messages = document.getElementById('chatMessages');
            const row = document.createElement('div');
            row.className = `message-row ${sender}`;

            if (sender === 'bot') {
                row.innerHTML = `<div class="avatar">B</div><div class="chat-bubble bot">${text}</div>`;
            } else {
                row.innerHTML = `<div class="chat-bubble user">${text}</div>`;
            }
            messages.appendChild(row);
            messages.scrollTop = messages.scrollHeight;
        }

        sendBtn.addEventListener('click', sendMessage);
        input.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

        chatInitialized = true;
    }
})();
