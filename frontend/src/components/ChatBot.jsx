import { useState, useRef, useEffect } from "react";
import "./ChatBot.css";

export default function ChatBot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = { role: "user", text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input })
      });

      const data = await res.json();

      const botMsg = { role: "bot", text: data.reply, timestamp: new Date() };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg = { role: "bot", text: "🌱 Sorry, I couldn't process your request. Please try again!\n🍃 மன்னிக்கவும், உங்கள் கோரிக்கையை செயல்படுத்த முடியவில்லை. மீண்டும் முயற்சிக்கவும்!", timestamp: new Date() };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
    setTimeout(() => {
      sendMessage();
    }, 100);
  };

  const toggleChat = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      {/* Chat Icon */}
      {!isExpanded && (
        <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-50 animate-bounce-in">
          <div
            onClick={toggleChat}
            className="relative w-16 h-16 md:w-18 md:h-18 cursor-pointer flex items-center justify-center transform transition-all duration-500 hover:scale-110 group"
          >
            {/* Outer glow ring */}
            <div className="absolute inset-0 rounded-full animate-pulse-glow opacity-75"></div>

            {/* Main gradient background */}
            <div className="absolute inset-1 rounded-full premium-gradient shadow-2xl hover-lift"></div>

            {/* Inner highlight */}
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white/30 via-transparent to-black/10"></div>

            {/* Professional AI Chat Icon */}
            <div className="relative z-10 flex items-center justify-center animate-breathe">
              <svg className="w-7 h-7 md:w-8 md:h-8 text-white group-hover:scale-110 transition-all duration-300 drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full border-2 border-white animate-pulse shadow-lg"></div>
            </div>

            {/* Shimmer effect on hover */}
            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 overflow-hidden">
              <div className="absolute inset-0 animate-shimmer rounded-full"></div>
            </div>

            {/* Notification badge */}
            {messages.length > 0 && (
              <div className="absolute -top-3 -right-3 w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-red-500 via-red-600 to-red-700 rounded-full flex items-center justify-center shadow-xl animate-bounce border-3 border-white">
                <span className="text-sm text-white font-bold drop-shadow-sm">{messages.length}</span>
                <div className="absolute inset-0 rounded-full bg-white/20 animate-ping"></div>
              </div>
            )}

            {/* Enhanced tooltip */}
            <div className="absolute bottom-full right-0 mb-4 px-4 py-3 bg-gray-900/95 backdrop-blur-sm text-white text-sm rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap shadow-2xl border border-white/10">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="font-medium">Chat with AI Assistant</span>
              </div>
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900/95"></div>
            </div>
          </div>
        </div>
      )}

      {/* Full Chat Interface */}
      {isExpanded && (
        <div className="fixed bottom-20 right-4 left-4 md:left-auto md:bottom-6 md:right-6 w-auto md:w-96 max-w-[calc(100vw-2rem)] md:max-w-[calc(100vw-3rem)] h-[calc(100vh-10rem)] md:h-auto max-h-[600px] z-50 animate-fade-in">
          <div className="glass-effect rounded-3xl overflow-hidden transform transition-all duration-500 hover:shadow-3xl h-full md:h-auto flex flex-col border-0 shadow-2xl">
            {/* Header */}
            <div className="relative overflow-hidden flex-shrink-0">
              {/* Animated background */}
              <div className="absolute inset-0 premium-gradient animate-pulse"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 via-emerald-500/20 to-teal-600/20 animate-shimmer"></div>

              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-32 h-32 md:w-40 md:h-40 bg-white/10 rounded-full -mr-16 md:-mr-20 -mt-16 md:-mt-20 animate-float"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 md:w-32 md:h-32 bg-white/5 rounded-full -ml-12 md:-ml-16 -mb-12 md:-mb-16 animate-float" style={{animationDelay: '1s'}}></div>

              {/* Content */}
              <div className="relative z-10 p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 md:space-x-4 min-w-0 flex-1">
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 md:w-14 md:h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center ring-2 ring-white/40 shadow-lg">
                        <svg className="w-6 h-6 md:w-7 md:h-7 text-white drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full border-3 border-white animate-pulse shadow-lg"></div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-lg md:text-xl text-white truncate drop-shadow-lg">AI Nursery Assistant</h3>
                      <p className="text-sm text-green-100 flex items-center drop-shadow-md">
                        <span className="w-3 h-3 bg-green-300 rounded-full mr-2 animate-pulse shadow-sm"></span>
                        <span className="truncate">Online • தோட்ட AI உதவியாளர்</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleChat}
                    className="w-8 h-8 md:w-10 md:h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300 group flex-shrink-0 ml-3 shadow-lg hover:shadow-xl"
                  >
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-white group-hover:rotate-90 transition-transform duration-300 drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-5 bg-gradient-to-b from-gray-50/80 via-white/90 to-white scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 min-h-0">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 px-4">
                  <div className="relative">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-green-100 via-emerald-50 to-teal-100 rounded-full flex items-center justify-center shadow-xl border border-green-200/50">
                      <svg className="w-8 h-8 md:w-10 md:h-10 text-green-600 drop-shadow-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full border-2 border-white animate-bounce shadow-lg"></div>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-lg md:text-xl mb-3 drop-shadow-sm">Welcome to AI Nursery Assistant!</h4>
                    <p className="text-sm md:text-base text-gray-600 max-w-xs leading-relaxed">
                      Ask me about plants, gardening tips, or get personalized recommendations in English or தமிழ்!
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 mt-4 w-full max-w-xs">
                    <button
                      onClick={() => handleQuickQuestion("What are the best indoor plants for beginners?")}
                      className="px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-xl text-sm md:text-base hover:from-green-100 hover:to-emerald-100 transition-all duration-300 border border-green-200/50 shadow-sm hover:shadow-md hover-lift text-center font-medium"
                    >
                      🌱 Indoor plants for beginners
                    </button>
                    <button
                      onClick={() => handleQuickQuestion("வீட்டில் வளர்க்க சிறந்த தாவரங்கள் எவை?")}
                      className="px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-xl text-sm md:text-base hover:from-green-100 hover:to-emerald-100 transition-all duration-300 border border-green-200/50 shadow-sm hover:shadow-md hover-lift text-center font-medium"
                    >
                      🪴 வீட்டு தாவரங்கள்
                    </button>
                  </div>
                </div>
              ) : (
                messages.map((m, i) => (
                  <div
                     key={i}
                     className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-slide-in`}
                     style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    <div
                      className={`max-w-[85%] md:max-w-[80%] p-4 rounded-2xl shadow-lg transform transition-all duration-300 hover:scale-105 ${
                        m.role === "user"
                          ? "message-gradient-user text-white rounded-br-md"
                          : "message-gradient-bot text-gray-800 rounded-bl-md border border-gray-200/50"
                      }`}
                    >
                      <div className="text-sm md:text-base leading-relaxed whitespace-pre-line">
                        {m.text.split('\n').map((line, idx) => (
                          <div key={idx} className={line.includes('🍃') || line.includes('தமிழ்') ? 'font-semibold text-green-600 mt-2' : ''}>
                            {line}
                          </div>
                        ))}
                      </div>
                      <span className={`text-xs mt-3 block ${
                        m.role === "user" ? "text-green-100" : "text-gray-500"
                      } opacity-75`}>
                        {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex justify-start animate-slide-in">
                  <div className="message-gradient-bot p-4 rounded-2xl rounded-bl-md border border-gray-200/50 shadow-lg">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-gray-600 font-medium">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Section */}
            <div className="border-t border-gray-200/30 p-4 md:p-6 bg-gradient-to-r from-white/95 via-gray-50/95 to-white/95 backdrop-blur-md rounded-b-3xl flex-shrink-0">
              <div className="flex items-end space-x-3 md:space-x-4">
                <div className="flex-1 relative">
                  <input
                    className="w-full px-4 md:px-5 py-4 md:py-4 pr-12 md:pr-14 border border-gray-300/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-400/50 focus:border-green-400/50 text-sm md:text-base placeholder-gray-500 transition-all duration-300 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl focus:shadow-2xl resize-none"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask about plants... தாவரங்கள் பற்றி கேளுங்கள்..."
                    disabled={isTyping}
                    rows="1"
                    style={{ minHeight: '52px', fontSize: '16px' }}
                  />
                  {input.trim() && (
                    <button
                      onClick={() => setInput('')}
                      className="absolute right-3 md:right-4 top-1/2 transform -translate-y-1/2 w-7 h-7 md:w-8 md:h-8 bg-gray-200/80 hover:bg-gray-300/80 rounded-full flex items-center justify-center transition-all duration-300 shadow-md hover:shadow-lg backdrop-blur-sm"
                    >
                      <svg className="w-4 h-4 md:w-4 md:h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isTyping}
                  className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 disabled:from-gray-300 disabled:via-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 shadow-xl hover:shadow-2xl disabled:shadow-lg flex items-center justify-center flex-shrink-0"
                >
                  {isTyping ? (
                    <div className="w-5 h-5 md:w-6 md:h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-6 h-6 md:w-7 md:h-7 drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-center mt-4 text-sm text-gray-500">
                <div className="flex items-center space-x-2 px-3 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-gray-200/30 shadow-sm">
                  <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">Powered by Google Gemini AI</span>
                  <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                  <span className="hidden sm:inline font-medium">தமிழ் & English Support</span>
                  <span className="sm:hidden font-medium">தமிழ் & EN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
