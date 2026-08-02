/* ===== ОБЩИЕ СТИЛИ ===== */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: linear-gradient(135deg, #0b0f1a 0%, #0d1117 100%);
    color: #e4e6eb;
    line-height: 1.6;
    min-height: 100vh;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

/* ===== ШАПКА ===== */
header {
    background: linear-gradient(135deg, #1a2744 0%, #0d1b2a 100%);
    padding: 60px 0 40px;
    border-bottom: 1px solid #1f3a6b;
    box-shadow: 0 4px 30px rgba(0, 50, 150, 0.2);
}

.logo {
    text-align: center;
    margin-bottom: 30px;
}

.server-version {
    display: inline-block;
    background: linear-gradient(135deg, #1f6feb, #0d419d);
    color: white;
    padding: 4px 16px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 10px;
    letter-spacing: 0.5px;
}

h1 {
    font-size: 4.5rem;
    font-weight: 900;
    letter-spacing: -1px;
    background: linear-gradient(135deg, #58a6ff, #79c0ff, #1f6feb);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 40px rgba(31, 111, 235, 0.3);
    margin-bottom: 10px;
}

.subtitle {
    font-size: 1.2rem;
    color: #8b949e;
    max-width: 600px;
    margin: 0 auto;
}

.subtitle strong {
    color: #58a6ff;
}

.server-status {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 40px;
    flex-wrap: wrap;
    background: rgba(22, 27, 34, 0.7);
    backdrop-filter: blur(10px);
    padding: 20px 30px;
    border-radius: 16px;
    border: 1px solid #1f3a6b;
    box-shadow: 0 0 30px rgba(31, 111, 235, 0.15);
}

.ip-block, .discord-block {
    text-align: center;
}

.ip-label {
    display: block;
    font-size: 0.8rem;
    color: #8b949e;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 5px;
}

.ip-address {
    font-size: 1.8rem;
    font-weight: bold;
    color: #58a6ff;
    font-family: monospace;
    letter-spacing: 1px;
}

.discord-link {
    display: flex;
    align-items: center;
    gap: 12px;
    background: linear-gradient(135deg, #5865f2, #4752c4);
    padding: 12px 24px;
    border-radius: 50px;
    color: white;
    text-decoration: none;
    font-weight: 600;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(88, 101, 242, 0.3);
}

.discord-link:hover {
    transform: scale(1.05);
    box-shadow: 0 6px 25px rgba(88, 101, 242, 0.5);
    background: linear-gradient(135deg, #6b78f5, #5865f2);
}

.discord-link svg {
    flex-shrink: 0;
}

/* ===== ОСОБЕННОСТИ ===== */
.features {
    padding: 80px 0;
    background: linear-gradient(180deg, #0d1117 0%, #0b0f1a 100%);
}

.features h2 {
    text-align: center;
    font-size: 2.8rem;
    margin-bottom: 50px;
    background: linear-gradient(135deg, #f0f6fc, #58a6ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    font-weight: 800;
}

.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 30px;
}

.feature-card {
    background: linear-gradient(145deg, #161b22, #0d1117);
    padding: 30px;
    border-radius: 16px;
    border: 1px solid #1f3a6b;
    transition: all 0.3s ease;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.feature-card:hover {
    transform: translateY(-8px);
    border-color: #1f6feb;
    box-shadow: 0 8px 30px rgba(31, 111, 235, 0.2);
}

.feature-card h3 {
    color: #58a6ff;
    margin-bottom: 12px;
    font-size: 1.4rem;
}

.feature-card p {
    color: #8b949e;
    line-height: 1.6;
}

/* ===== ПОДВАЛ ===== */
footer {
    background: linear-gradient(0deg, #0b0f1a, #0d1117);
    padding: 40px 0;
    text-align: center;
    border-top: 1px solid #1f3a6b;
}

footer p {
    color: #8b949e;
    margin-bottom: 8px;
}

footer a {
    color: #58a6ff;
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s;
}

footer a:hover {
    color: #79c0ff;
    text-decoration: underline;
}
