import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const WS = (import.meta.env.VITE_WS_URL || API.replace(/^http/, 'ws')) + '/ws';

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {name === 'chat' && <path d="M20 11.5a8 8 0 0 1-8.5 8 9 9 0 0 1-3-.5L4 20l1.1-4A8 8 0 1 1 20 11.5Z" />}
      {name === 'send' && <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>}
      {name === 'menu' && <><path d="M4 6h16M4 12h16M4 18h16" /></>}
      {name === 'phone' && <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.68 2.8a2 2 0 0 1-.45 2.11L8.07 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.32 1.84.55 2.8.68A2 2 0 0 1 22 16.92Z" />}
    </svg>
  );
}

function App() {
  const [services, setServices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [status, setStatus] = useState('Ulanmoqda...');
  const chatEnd = useRef(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/services`).then((r) => r.json()),
      fetch(`${API}/api/messages`).then((r) => r.json())
    ]).then(([serviceData, messageData]) => {
      setServices(serviceData);
      setMessages(messageData);
    }).catch(() => setStatus('Backend bilan aloqa yo‘q'));

    const socket = new WebSocket(WS);
    socket.onopen = () => setStatus('Onlayn');
    socket.onmessage = (event) => {
      const packet = JSON.parse(event.data);
      if (packet.type === 'message') {
        setMessages((current) => [...current, packet.message]);
      }
    };
    socket.onclose = () => setStatus('Qayta ulanmoqda');
    socket.onerror = () => setStatus('Ulanish xatosi');
    return () => socket.close();
  }, []);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    const response = await fetch(`${API}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: value })
    });
    if (response.ok) setText('');
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#home"><b>S</b><span>SlayerTeams</span></a>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <a href="#services">Imkoniyatlar</a>
          <a href="#chat">Chat</a>
          <a href="#contact">Aloqa</a>
        </nav>
        <button className="menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menyu"><Icon name="menu" /></button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <div className="hero-copy">
            <span className="eyebrow">Minecraft & Digital Studio</span>
            <h1>G‘oyangizni <em>haqiqiy</em> loyihaga aylantiramiz.</h1>
            <p>Pluginlar, websaytlar, server sborkalari va vizual kontent — bir jamoa, bir sifat standarti.</p>
            <div className="actions">
              <a className="primary" href="#contact">Buyurtma berish</a>
              <a className="secondary" href="#services">Imkoniyatlar</a>
            </div>
          </div>
          <div className="hero-mark"><span>S</span></div>
        </section>

        <section className="services" id="services">
          <div className="section-heading">
            <span>Nima qilamiz</span>
            <h2>Bir joyda to‘liq yechim</h2>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <article key={service.id}>
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="chat-section" id="chat">
          <div className="chat-intro">
            <span className="eyebrow">Jamoaviy chat</span>
            <h2>Hamkorlikni boshlaymiz</h2>
            <p>Telegram uslubidagi tezkor chat orqali loyiha tafsilotlarini muhokama qiling.</p>
          </div>

          <div className="phone">
            <div className="chat-head">
              <div className="avatar">S</div>
              <div><strong>SlayerTeams</strong><small><i /> {status}</small></div>
              <button aria-label="Qo‘ng‘iroq"><Icon name="phone" /></button>
            </div>
            <div className="messages">
              {messages.map((message) => (
                <div className={message.mine ? 'message mine' : 'message'} key={message.id}>
                  <span>{message.text}</span>
                  <small>{message.sentAt}</small>
                </div>
              ))}
              <div ref={chatEnd} />
            </div>
            <form className="composer" onSubmit={sendMessage}>
              <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Xabar yozing..." />
              <button aria-label="Yuborish"><Icon name="send" /></button>
            </form>
          </div>
        </section>

        <section className="contact" id="contact">
          <h2>Loyihangizni gaplashamiz</h2>
          <p>Plugin, sayt yoki server sborkasi bormi? Birinchi xabaringizni qoldiring.</p>
          <a href="#chat">Chatda yozish <span>→</span></a>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
