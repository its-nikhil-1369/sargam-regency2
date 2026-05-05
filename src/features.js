import { translations, chatResponses } from './data.js';

/* 1. Theme Toggle & UI Injection */

// Make functions globally accessible immediately
window.toggleTheme = toggleTheme;
window.toggleLanguage = toggleLanguage;
window.toggleChatWindow = toggleChatWindow;

document.addEventListener('DOMContentLoaded', () => {
    console.log("Features initializing...");
    injectFloatingTools();
    initTheme();
    initChatbot();
    checkPersonalization();
    registerServiceWorker();
});

function injectFloatingTools() {
    const toolsContainer = document.createElement('div');
    toolsContainer.className = 'floating-tools';

    // Back to Top (Integrated)
    const topBtn = document.createElement('button');
    topBtn.className = 'tool-btn back-to-top-integrated';
    topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    topBtn.title = "Back to Top";
    topBtn.onclick = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    topBtn.style.display = 'none'; // Hidden initially

    // Show/Hide Top Button logic
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) topBtn.style.display = 'flex';
        else topBtn.style.display = 'none';
    });

    // Theme Toggle
    const themeBtn = document.createElement('button');
    themeBtn.className = 'tool-btn theme-toggle';
    themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
    themeBtn.title = "Toggle Dark/Light Mode";
    themeBtn.onclick = (e) => {
        e.stopPropagation();
        console.log("Theme click");
        window.toggleTheme();
    };

    // Language Toggle
    const langBtn = document.createElement('button');
    langBtn.className = 'tool-btn lang-toggle';
    langBtn.innerHTML = '<span style="font-weight:700; font-size: 0.8rem;">HI</span>';
    langBtn.title = "Switch to Hindi";
    langBtn.onclick = (e) => {
        e.stopPropagation();
        console.log("Lang click");
        window.toggleLanguage();
    };

    // Chat Toggle
    const chatBtn = document.createElement('button');
    chatBtn.className = 'tool-btn chat-toggle-btn';
    chatBtn.innerHTML = '<i class="fas fa-comments"></i>';
    chatBtn.title = "AI Concierge";
    chatBtn.onclick = (e) => {
        e.stopPropagation();
        console.log("Chat click");
        window.toggleChatWindow();
    };

    // Append in reverse order (bottom to top visually if column-reverse used, or standard)
    // We want them stacked at bottom left.
    toolsContainer.appendChild(chatBtn); // Bottom-most
    toolsContainer.appendChild(langBtn);
    toolsContainer.appendChild(themeBtn);
    toolsContainer.appendChild(topBtn); // Top-most

    document.body.appendChild(toolsContainer);

    // Chat Window HTML
    const chatWindow = document.createElement('div');
    chatWindow.id = 'ai-chat-window';
    chatWindow.innerHTML = `
        <div class="chat-header">
            <span><i class="fas fa-robot"></i> Sargam AI</span>
            <button onclick="document.getElementById('ai-chat-window').classList.remove('active')"><i class="fas fa-times"></i></button>
        </div>
        <div class="chat-body" id="chat-messages">
            <div class="chat-msg bot">
                Namaste! I am your personal concierge. How may I assist you today?
            </div>
        </div>
        <div class="chat-input-area">
            <input type="text" id="chat-input" placeholder="Ask about rooms, dining..." onkeypress="handleChatKey(event)">
            <button onclick="sendChatMessage()"><i class="fas fa-paper-plane"></i></button>
        </div>
    `;
    document.body.appendChild(chatWindow);

    addStyles();
}

/* 2. Style Injection for Tools */
function addStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .floating-tools {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            flex-direction: row;
            gap: 15px;
            z-index: 9999;
            background: rgba(10, 10, 10, 0.85);
            padding: 10px 18px;
            border-radius: 50px;
            backdrop-filter: blur(15px);
            border: 1px solid rgba(212, 176, 108, 0.3);
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            transition: all 0.3s ease;
        }
        @media (max-width: 768px) {
            .floating-tools {
                bottom: 15px;
                gap: 10px;
                padding: 8px 15px;
                background: rgba(10, 10, 10, 0.95);
            }
            .tool-btn {
                width: 40px !important;
                height: 40px !important;
                font-size: 0.9rem !important;
            }
        }
        .tool-btn {
            width: 45px;
            height: 45px;
            border-radius: 50%;
            border: none;
            background: var(--primary);
            color: #000;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .tool-btn:hover { transform: scale(1.1); }
        
        /* Chat Window Position Update - Centered */
        #ai-chat-window {
            position: fixed;
            bottom: 110px;
            left: 50%;
            transform: translateX(-50%) translateY(20px);
            width: 350px;
            height: 500px;
            background: var(--bg-alt);
            border: 1px solid var(--glass-border);
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            display: flex;
            flex-direction: column;
            z-index: 10000;
            opacity: 0;
            pointer-events: none;
            transition: all 0.3s ease;
        }
        #ai-chat-window.active {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
            pointer-events: all;
        }
        #ai-chat-window.active {
            transform: translateY(0);
            opacity: 1;
            pointer-events: all;
        }
        .chat-header {
            padding: 15px;
            background: var(--primary);
            color: var(--text-dark);
            border-radius: 15px 15px 0 0;
            display: flex;
            justify-content: space-between;
            font-weight: 700;
        }
        .chat-body {
            flex: 1;
            padding: 15px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .chat-msg {
            padding: 10px 15px;
            border-radius: 10px;
            max-width: 80%;
            font-size: 0.9rem;
        }
        .chat-msg.bot {
            background: var(--glass);
            align-self: flex-start;
            border: 1px solid var(--glass-border);
        }
        .chat-msg.user {
            background: var(--primary); /* Gold */
            color: var(--text-dark); /* Dark text on gold */
            align-self: flex-end;
            font-weight: 500;
        }
        [data-theme="light"] .chat-msg.user {
             color: white; 
        }

        .chat-input-area {
            padding: 15px;
            border-top: 1px solid var(--glass-border);
            display: flex;
            gap: 10px;
        }
        .chat-input-area input {
            flex: 1;
            padding: 10px;
            border-radius: 5px;
            border: 1px solid var(--glass-border);
            background: var(--bg);
            color: var(--text);
            outline: none;
        }
    `;
    document.head.appendChild(style);
}

/* 3. Theme Logic */
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        // Defer update slightly to ensure DOM is ready
        setTimeout(() => updateThemeIcon(true), 100);
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const isLight = current === 'light';

    if (isLight) {
        console.log("Switching to Dark");
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        updateThemeIcon(false);
    } else {
        console.log("Switching to Light");
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
        updateThemeIcon(true);
    }
}

function updateThemeIcon(isLight) {
    const btn = document.querySelector('.theme-toggle');
    if (btn) btn.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

/* 4. Language Logic */
let currentLang = 'en';
function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'hi' : 'en';
    const btn = document.querySelector('.lang-toggle');
    btn.innerHTML = `<span style="font-weight:700; font-size: 0.8rem;">${currentLang === 'en' ? 'HI' : 'EN'}</span>`;

    // Translate key elements (Demo: Header Links)
    // Real implementation would use data-i18n attributes
    if (currentLang === 'hi') {
        alert("Hindi translation demo enabled! (UI will switch back on refresh)");
    }
}

/* 5. Chat Logic */
function toggleChatWindow() {
    document.getElementById('ai-chat-window').classList.toggle('active');
}

window.handleChatKey = (e) => {
    if (e.key === 'Enter') sendChatMessage();
}

window.sendChatMessage = () => {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim().toLowerCase();
    if (!msg) return;

    // Add User Message
    addMessage(input.value, 'user');
    input.value = '';

    // Search for keywords
    let response = chatResponses.default;
    for (const key in chatResponses) {
        if (msg.includes(key)) {
            response = chatResponses[key];
            break;
        }
    }

    // Simulate thinking delay
    setTimeout(() => {
        addMessage(response, 'bot');
    }, 800);
}

function addMessage(text, type) {
    const div = document.createElement('div');
    div.className = `chat-msg ${type}`;
    div.innerText = text;
    document.getElementById('chat-messages').appendChild(div);
    document.getElementById('chat-messages').scrollTop = document.getElementById('chat-messages').scrollHeight;
}

/* 6. Personalization */
function checkPersonalization() {
    // If we have the simulated user "Nikhila"
    // We can inject a welcome banner
    const banner = document.createElement('div');
    banner.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(197, 160, 89, 0.9);
        color: black;
        padding: 10px 20px;
        border-radius: 30px;
        font-weight: 600;
        z-index: 99999;
        box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        animation: slideDown 0.5s ease-out;
        display: none;
    `;
    banner.innerHTML = '<i class="fas fa-crown"></i> Welcome back, Nikhila!';
    document.body.appendChild(banner);

    // Show specifically for the demo context
    setTimeout(() => {
        banner.style.display = 'block';
        setTimeout(() => { banner.style.display = 'none'; }, 5000);
    }, 2000);
}

/* 7. Service Worker Reg */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('SW Registered'))
            .catch(err => console.log('SW Error', err));
    }
}
