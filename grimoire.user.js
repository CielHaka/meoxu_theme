// ==UserScript==
// @name         📖 Grimoire Classic VN: Gothic · Y2K · Astral
// @author       @Mèo-xù
// @namespace    https://aistudio.google.com/
// @version      2.4.1
// @updateURL    https://raw.githubusercontent.com/CielHaka/meoxu_theme/main/grimoire.user.js
// @downloadURL  https://raw.githubusercontent.com/CielHaka/meoxu_theme/main/grimoire.user.js
// @description  Theme đọc truyện liền mạch trên Google AI Studio: Hộp điều khiển 4x4, Đọc truyện (Zen), Chống lag đường dài (Turbo Render + Đóng băng SysPrompt + Gọn luồng tự động), Giữ phiên PiP, Xuất sách PDF/EPUB, Tin từ tác giả & Tự động cập nhật GitHub. (by @Mèo-xù)
// @match        https://aistudio.google.com/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// @grant        GM_setClipboard
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @connect      docs.google.com
// @connect      googleusercontent.com
// @connect      *
// ==/UserScript==

(function () {
  'use strict';

  if (window.__GRIMOIRE_CLASSIC_VN_ACTIVE__) return;
  window.__GRIMOIRE_CLASSIC_VN_ACTIVE__ = true;

  const LS_CFG = 'grimoireVN_cfg_v20';
  const LS_CMDS = 'grim_cmds_v22';
  const LS_AV = 'picoY2K_av_v20';
  const LS_BG = 'grimoireVN_bg_v10';
  const APP_VER = '2.4.1';
  const GRIM_AUTHOR = '@Mèo-xù';
  const GRIM_CMD_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1RaDQn2xk8Ul4z2HOeBgCkSRDQPwQ60UWaoMbwSCI3Lc/edit?gid=0#gid=0';
  const THEME_ID = 'grimoire';
  const GH_BASE = 'https://raw.githubusercontent.com/CielHaka/meoxu_theme/main/';
  const GH_SCRIPT_URL = GH_BASE + 'grimoire.user.js';
  const GH_ANN_URL = GH_BASE + 'tin.json';
  const GH_FIX_URL = GH_BASE + 'fix.css';
  const GRIM_FEEDBACK_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSf6V-rKmVkUcoVKXqR3FgtyLrwrKMYy0EPE3kM7fy-vIuoHcw/viewform?usp=publish-editor';

  // ==================== 1. BỘ LƯU TRỮ XUYÊN TÀI KHOẢN ====================
  const Store = {
    get(key, fallback) {
      try {
        if (typeof GM_getValue === 'function') {
          const v = GM_getValue(key, null);
          if (v != null) return typeof v === 'string' ? JSON.parse(v) : v;
        }
      } catch (e) {}
      try {
        const raw = localStorage.getItem(key);
        if (raw != null) return JSON.parse(raw);
      } catch (e) {}
      return fallback;
    },
    set(key, val) {
      const s = JSON.stringify(val);
      try { if (typeof GM_setValue === 'function') GM_setValue(key, s); } catch (e) {}
      try { localStorage.setItem(key, s); } catch (e) {}
    }
  };

  // ==================== 2. BA NHÓM FONT (NOTO SERIF / NOTO SANS / MONTSERRAT / QUICKSAND) ====================
  const FONTS = {
    body: [
      { id: 'noto-serif', name: 'Noto Serif Vietnamese', q: 'Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600', stack: "'Noto Serif', Georgia, serif" },
      { id: 'source-serif-4', name: 'Source Serif 4', q: 'Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400;1,8..60,600', stack: "'Source Serif 4', Georgia, serif" },
      { id: 'literata', name: 'Literata', q: 'Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;0,7..72,700;1,7..72,400;1,7..72,600', stack: "'Literata', Georgia, serif" },
      { id: 'lora', name: 'Lora', q: 'Lora:ital,wght@0,400;0,600;0,700;1,400;1,600', stack: "'Lora', Georgia, serif" },
      { id: 'merriweather', name: 'Merriweather', q: 'Merriweather:ital,wght@0,400;0,700;1,400;1,700', stack: "'Merriweather', Georgia, serif" },
      { id: 'georgia', name: 'Georgia', q: '', stack: "Georgia, 'Noto Serif', serif" },
      { id: 'be-vietnam', name: 'Be Vietnam Pro', q: 'Be+Vietnam+Pro:ital,wght@0,400;0,600;0,700;1,400;1,600', stack: "'Be Vietnam Pro', -apple-system, sans-serif" },
      { id: 'noto-sans', name: 'Noto Sans Vietnamese', q: 'Noto+Sans:ital,wght@0,400;0,600;0,700;1,400;1,600', stack: "'Noto Sans', 'Be Vietnam Pro', sans-serif" },
      { id: 'montserrat', name: 'Montserrat', q: 'Montserrat:ital,wght@0,400;0,600;0,700;1,400;1,600', stack: "'Montserrat', 'Be Vietnam Pro', sans-serif" },
      { id: 'quicksand', name: 'Quicksand', q: 'Quicksand:wght@400;500;600;700', stack: "'Quicksand', 'Be Vietnam Pro', sans-serif" },
      { id: 'chakra', name: 'Chakra Petch', q: 'Chakra+Petch:ital,wght@0,400;0,600;0,700;1,400', stack: "'Chakra Petch', 'Be Vietnam Pro', sans-serif" },
      { id: 'vt323', name: 'VT323', q: 'VT323', stack: "'VT323', monospace" }
    ],
    head: [
      { id: 'playfair', name: 'Playfair Display', q: 'Playfair+Display:ital,wght@0,500;0,700;1,600', stack: "'Playfair Display', Georgia, serif" },
      { id: 'noto-serif-h', name: 'Noto Serif', q: 'Noto+Serif:wght@600;700', stack: "'Noto Serif', Georgia, serif" },
      { id: 'cormorant', name: 'Cormorant Garamond', q: 'Cormorant+Garamond:ital,wght@0,600;0,700;1,600', stack: "'Cormorant Garamond', Georgia, serif" },
      { id: 'montserrat-h', name: 'Montserrat', q: 'Montserrat:wght@600;700', stack: "'Montserrat', 'Be Vietnam Pro', sans-serif" },
      { id: 'chakra-h', name: 'Chakra Petch', q: 'Chakra+Petch:wght@600;700', stack: "'Chakra Petch', 'Be Vietnam Pro', sans-serif" },
      { id: 'quicksand-h', name: 'Quicksand', q: 'Quicksand:wght@600;700', stack: "'Quicksand', 'Be Vietnam Pro', sans-serif" }
    ],
    code: [
      { id: 'quicksand-c', name: 'Quicksand', q: 'Quicksand:wght@500;600;700', stack: "'Quicksand', 'Be Vietnam Pro', sans-serif" },
      { id: 'jetbrains', name: 'JetBrains Mono', q: 'JetBrains+Mono:wght@400;600;700', stack: "'JetBrains Mono', ui-monospace, monospace" },
      { id: 'noto-sans-mono', name: 'Noto Sans Mono', q: 'Noto+Sans+Mono:wght@400;600;700', stack: "'Noto Sans Mono', ui-monospace, monospace" },
      { id: 'space-mono', name: 'Space Mono', q: 'Space+Mono:wght@400;700', stack: "'Space Mono', ui-monospace, monospace" },
      { id: 'fira-code', name: 'Fira Code', q: 'Fira+Code:wght@400;600;700', stack: "'Fira Code', ui-monospace, monospace" },
      { id: 'ibm-plex', name: 'IBM Plex Mono', q: 'IBM+Plex+Mono:wght@400;600', stack: "'IBM Plex Mono', ui-monospace, monospace" },
      { id: 'montserrat-c', name: 'Montserrat', q: 'Montserrat:wght@500;600', stack: "'Montserrat', 'Be Vietnam Pro', sans-serif" },
      { id: 'vt323-c', name: 'VT323', q: 'VT323', stack: "'VT323', ui-monospace, monospace" }
    ]
  };
  const getFontObj = (type, id) => FONTS[type].find(f => f.id === id) || FONTS[type][0];

  // ==================== 3. 8 COMBO MÀU CHỮ & GIAO DIỆN ====================
  const THEMES = [
    {
      id: 'monotone-bw', group: '🖤 Monotone · Tối Giản',
      name: '🖤 Monotone B&W (Đen Trắng Tương Phản)',
      colors: {
        p: '#D4D4D8', c: '#111114', s: '#1C1C21', b: '#09090B', a: '#FAFAFA',
        tx: '#F4F4F5', bd: '#FFFFFF', cd: '#E4E4E7', qt: '#D4D4D8', em: '#A1A1AA', md: '#E4E4E7'
      }
    },
    {
      id: 'gothic-astral', group: '🕯️ Gothic · Chiêm Tinh',
      name: '🌙 Gothic Astral (Đêm Trăng & Vàng Cổ)',
      colors: {
        p: '#8B7EC8', c: '#151424', s: '#221F38', b: '#090918', a: '#E2C275',
        tx: '#F2EFFA', bd: '#B8C4FF', cd: '#6EE7B7', qt: '#F9B4CE', em: '#F3D689', md: '#E2C275'
      }
    },
    {
      id: 'imperial-violet', group: '🔮 Tối · Tím Hoàng Gia',
      name: '🔮 Imperial Violet & Moon Pearl (Tím Đêm)',
      colors: {
        p: '#9C8CB9', c: '#2A123F', s: '#4B1F6F', b: '#180A26', a: '#C6B6DD',
        tx: '#F1EDF7', bd: '#E7C6FF', cd: '#C6B6DD', qt: '#FFD6FF', em: '#B9C0FF', md: '#9C8CB9'
      }
    },
    {
      id: 'sapphire-royal', group: '👑 Tối · Xanh Hoàng Gia & Vàng',
      name: '👑 Sapphire & Quicksand Gold (Xanh Đêm Vàng Cát)',
      colors: {
        p: '#E0C58F', c: '#112250', s: '#3C5070', b: '#0A1533', a: '#E0C58F',
        tx: '#F5F0E9', bd: '#E0C58F', cd: '#A8C6E7', qt: '#F6E0B6', em: '#D9CBC2', md: '#E0C58F'
      }
    },
    {
      id: 'black-diamond', group: '💎 Tối · Sang Trọng',
      name: '💎 Black Diamond & Electrum (Đen Xanh Vàng)',
      colors: {
        p: '#89A6B8', c: '#171719', s: '#364958', b: '#0D0E10', a: '#E7CB9C',
        tx: '#E8FDFF', bd: '#E7CB9C', cd: '#89A6B8', qt: '#F6E0B6', em: '#C9B39E', md: '#E7CB9C'
      }
    },
    {
      id: 'candid-blue-dark', group: '🌌 Tối · Xanh Băng',
      name: '🌌 Deep Sea & Candid Blue (Xanh Thẫm Băng)',
      colors: {
        p: '#70C6E2', c: '#19252E', s: '#2A3A47', b: '#0F181F', a: '#70C6E2',
        tx: '#D3DEE4', bd: '#70C6E2', cd: '#A8E6F7', qt: '#B9C0FF', em: '#ADAFBA', md: '#70C6E2'
      }
    },
    {
      id: 'dark-void-crimson', group: '🩸 Tối · Đỏ Trầm',
      name: '🩸 Dark Void & Falu Red (Đen Khói Đỏ Rượu)',
      colors: {
        p: '#C85A56', c: '#141616', s: '#3D3C38', b: '#0C0D0D', a: '#E06C68',
        tx: '#EFECEB', bd: '#F28B82', cd: '#D9CBC2', qt: '#F5B7B1', em: '#A49F9D', md: '#C85A56'
      }
    },
    {
      id: 'espresso-almond', group: '☕ Tối · Cà Phê Kem',
      name: '☕ Dark Coffee & Almond Cream (Nâu Đêm Kem)',
      colors: {
        p: '#F1DABF', c: '#23170F', s: '#362417', b: '#110B07', a: '#F1DABF',
        tx: '#FFFBFF', bd: '#F1DABF', cd: '#D9C2A8', qt: '#F6E0B6', em: '#C2B0A8', md: '#F1DABF'
      }
    },
    {
      id: 'purple-slate', group: '🍇 Tối · Tím Khói',
      name: '🍇 Midnight Purple Slate (Tím Đêm Khói Bạc)',
      colors: {
        p: '#8A7AD1', c: '#1E202C', s: '#31323E', b: '#14151E', a: '#BFC0D1',
        tx: '#ECECF5', bd: '#C8B6FF', cd: '#BFC0D1', qt: '#E7C6FF', em: '#A7A9C4', md: '#8A7AD1'
      }
    },
    {
      id: 'midnight-french', group: '🌠 Tối · Tím Đêm & Xanh Pháp',
      name: '🌠 Midnight Violet & French Blue (Tím Rượu Xanh)',
      colors: {
        p: '#A6BCC9', c: '#241022', s: '#3D1534', b: '#150814', a: '#F6E0B6',
        tx: '#FFF4EB', bd: '#F6E0B6', cd: '#A6BCC9', qt: '#F5C2D1', em: '#B8C4FF', md: '#F6E0B6'
      }
    },
    {
      id: 'orchid-dream', group: '🫧 Pastel · Mơ Màng',
      name: '🫧 Pale Orchid & Lavender Blue (Tím Hồng Pastel)',
      colors: {
        p: '#C8B6FF', c: '#181426', s: '#26203B', b: '#0E0B1A', a: '#FFD6FF',
        tx: '#F6F2FF', bd: '#FFD6FF', cd: '#BBCFFF', qt: '#E7C6FF', em: '#B9C0FF', md: '#C8B6FF'
      }
    },
    {
      id: 'buttercup-sky', group: '🌼 Pastel · Nắng & Mây',
      name: '🌼 Buttercup Sky & Dewy Blue (Vàng Nắng Xanh Mây)',
      colors: {
        p: '#7FA8D6', c: '#161D29', s: '#222D3F', b: '#0E131C', a: '#FFE08A',
        tx: '#FFF7D6', bd: '#FFE08A', cd: '#A8C6E7', qt: '#FFF2B2', em: '#C7DCF2', md: '#FFE08A'
      }
    },
    {
      id: 'back-in-black-heather', group: '🥀 Tối · Hoa Thạch Thảo',
      name: '🥀 Back In Black & Mountain Heather',
      colors: {
        p: '#C1A0AC', c: '#16131F', s: '#262030', b: '#0D0B12', a: '#F0D9E4',
        tx: '#F5EDF1', bd: '#F0D9E4', cd: '#C1A0AC', qt: '#F5C2D1', em: '#D6B8C4', md: '#F0D9E4'
      }
    },
    {
      id: 'neon-cyber-night', group: '⚡ Neon · Đọc Đêm',
      name: '💠 Cyber Neon (Xanh Ngọc & Hồng Tím)',
      colors: {
        p: '#22D3EE', c: '#0D1324', s: '#162038', b: '#060913', a: '#F472B6',
        tx: '#F1F5F9', bd: '#38BDF8', cd: '#34D399', qt: '#F472B6', em: '#FDE047', md: '#22D3EE'
      }
    },
    {
      id: 'mauve-duck-egg', group: '🌿 Dịu · Tự Đổi Theo Màn Hình',
      name: '🪻 Mauve Dust & Duck Egg (Cổ Điển Dịu)',
      colors: {
        p: '#CB96BA', c: '#F4F6F4', s: '#E5EDE9', b: '#DCE5E0', a: '#77A39A',
        tx: '#2C3533', bd: '#8C4F79', cd: '#3B6E64', qt: '#A6548A', em: '#5C6396', md: '#77A39A'
      }
    },
    {
      id: 'aquadulce-forest', group: '🍃 Dịu · Tự Đổi Theo Màn Hình',
      name: '🌿 Aquadulce & Winter Mist (Rừng Xuân)',
      colors: {
        p: '#6C9B76', c: '#F6FAF7', s: '#E5F2E8', b: '#DAEBE0', a: '#657E47',
        tx: '#223326', bd: '#456B4E', cd: '#5A7538', qt: '#2E7D6B', em: '#6E8538', md: '#6C9B76'
      }
    },
    {
      id: 'grimoire-parchment', group: '📜 Sổ Tay Giấy Kem',
      name: '📖 Grimoire Parchment (Giấy Kem & Mực Nâu)',
      colors: {
        p: '#A88256', c: '#FAF3E4', s: '#F2E5CB', b: '#E8D9BC', a: '#8F5B3C',
        tx: '#2B2118', bd: '#7C3F23', cd: '#2D6A5E', qt: '#9E3A5A', em: '#8A5A1E', md: '#A88256'
      }
    },
    {
      id: 'custom', group: '🎨 Tự Chọn',
      name: '🎨 Bảng Màu Riêng Của Bạn',
      get colors() { return CFG.custom; }
    }
  ];

  // ==================== 4. NỀN MẶC ĐỊNH & HỌA TIẾT ====================
  const PRESET_BGS = {
    none: { name: '🎨 Theo họa tiết nền dưới', img: '' },
    night_moon: {
      name: '🌙 Đêm Trăng & Mây Tím Pixel',
      img: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 320' preserveAspectRatio='xMidYMid slice' shape-rendering='crispEdges'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23070716'/%3E%3Cstop offset='0.6' stop-color='%23131233'/%3E%3Cstop offset='1' stop-color='%231b1842'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='180' height='320' fill='url(%23g)'/%3E%3Ccircle cx='118' cy='62' r='22' fill='%238cb4ff' opacity='0.14'/%3E%3Ccircle cx='118' cy='62' r='15' fill='%23c4deff' opacity='0.22'/%3E%3Cpath d='M114,50 h8 v2 h4 v2 h2 v4 h2 v8 h-2 v4 h-2 v2 h-4 v2 h-8 v-2 h-4 v-2 h-2 v-4 h-2 v-8 h2 v-4 h2 v-2 h4 z' fill='%23e8f1ff'/%3E%3Cpath d='M119,52 h5 v2 h3 v3 h2 v7 h-2 v3 h-3 v2 h-5 v-2 h-2 v-3 h-2 v-7 h2 v-3 h2 z' fill='%230c0d24'/%3E%3Cg fill='%23ffffff'%3E%3Crect x='22' y='24' width='2' height='2'/%3E%3Crect x='64' y='18' width='2' height='2'/%3E%3Crect x='152' y='28' width='2' height='2'/%3E%3Crect x='40' y='88' width='2' height='2'/%3E%3Crect x='145' y='110' width='2' height='2'/%3E%3Crect x='28' y='175' width='2' height='2'/%3E%3Crect x='95' y='198' width='2' height='2'/%3E%3Crect x='158' y='225' width='2' height='2'/%3E%3C/g%3E%3Cg fill='%23d8e8ff'%3E%3Cpath d='M82,66 h2 v6 h-2 z M80,68 h6 v2 h-6 z'/%3E%3Cpath d='M132,50 h2 v6 h-2 z M130,52 h6 v2 h-6 z' opacity='0.7'/%3E%3Cpath d='M104,212 h2 v6 h-2 z M102,214 h6 v2 h-6 z' opacity='0.6'/%3E%3Cpath d='M68,248 h2 v6 h-2 z M66,250 h6 v2 h-6 z' fill='%2399f6e4'/%3E%3C/g%3E%3Cg fill='%233b2d63' opacity='0.88'%3E%3Cpath d='M0,98 h22 v4 h14 v4 h16 v4 h10 v6 h-62 z'/%3E%3Cpath d='M126,130 h24 v-4 h30 v22 h-64 v-6 h10 v-6 h10 z'/%3E%3Cpath d='M18,176 h14 v-4 h16 v-4 h12 v4 h12 v4 h10 v6 h-68 v-4 h4 z'/%3E%3Cpath d='M130,224 h26 v-4 h24 v10 h-54 z'/%3E%3C/g%3E%3Cpath d='M0,260 h26 v4 h18 v4 h24 v6 h22 v6 h24 v6 h28 v6 h38 v28 h-180 z' fill='%230c0b21'/%3E%3Cpath d='M0,254 h18 v6 h18 v6 h26 v8 h28 v8 h24 v8 h26 v6 h40 v24 h-180 z' fill='%23060612'/%3E%3C/svg%3E")`
    },
    blue_clouds: {
      name: '☁️ Trời Mây Xanh & Trăng Pixel',
      img: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 320' preserveAspectRatio='xMidYMid slice' shape-rendering='crispEdges'%3E%3Cdefs%3E%3ClinearGradient id='s' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%233d5394'/%3E%3Cstop offset='0.35' stop-color='%235d7cc2'/%3E%3Cstop offset='0.68' stop-color='%239bc5e8'/%3E%3Cstop offset='0.92' stop-color='%23d4effa'/%3E%3Cstop offset='1' stop-color='%23d4effa'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='180' height='320' fill='url(%23s)'/%3E%3Cpath d='M132,36 h8 v2 h4 v4 h2 v8 h-2 v4 h-4 v2 h-8 v-2 h4 v-2 h2 v-4 h2 v-6 h-2 v-4 h-2 v-2 h-4 z' fill='%23dff4ff'/%3E%3Cg fill='%23ffffff'%3E%3Crect x='66' y='10' width='2' height='4'/%3E%3Crect x='65' y='11' width='4' height='2'/%3E%3Crect x='106' y='28' width='2' height='4'/%3E%3Crect x='105' y='29' width='4' height='2'/%3E%3Crect x='36' y='18' width='2' height='2' fill='%23fef3c7'/%3E%3Crect x='84' y='92' width='2' height='2' fill='%23fef3c7'/%3E%3Crect x='148' y='78' width='2' height='4'/%3E%3Crect x='147' y='79' width='4' height='2'/%3E%3C/g%3E%3Cg fill='%23d9f3ff'%3E%3Cpath d='M0,34 h26 v4 h16 v6 h18 v6 h24 v6 h18 v6 h-102 z'/%3E%3Cpath d='M0,104 h24 v4 h18 v6 h20 v6 h16 v6 h-78 z'/%3E%3Cpath d='M180,114 h-22 v4 h-16 v6 h-22 v8 h-22 v8 h-16 v6 h98 z'/%3E%3Cpath d='M0,174 h18 v4 h20 v6 h24 v6 h-62 z'/%3E%3Cpath d='M98,216 h16 v-4 h16 v4 h10 v6 h-44 z'/%3E%3C/g%3E%3Cg fill='%23a6d5f2' opacity='0.65'%3E%3Crect x='0' y='56' width='96' height='6'/%3E%3Crect x='84' y='140' width='96' height='6'/%3E%3Crect x='0' y='124' width='76' height='6'/%3E%3C/g%3E%3Cpath d='M0,290 h8 v-4 h6 v6 h8 v-2 h10 v4 h14 v-4 h12 v4 h24 v-2 h18 v2 h22 v-4 h16 v-4 h14 v-6 h12 v-4 h16 v42 h-180 z' fill='%234c3a78'/%3E%3Cpath d='M0,298 h14 v-4 h12 v6 h16 v4 h24 v2 h28 v-4 h24 v-4 h24 v-6 h18 v-4 h20 v32 h-180 z' fill='%23281d4a'/%3E%3C/svg%3E")`
    },
    pastel_grid: {
      name: '🌸 Lưới Hoàng Hôn Pastel Y2K',
      img: `linear-gradient(rgba(120, 90, 145, 0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(120, 90, 145, 0.22) 1px, transparent 1px), linear-gradient(180deg, #F39AA7 0%, #F8BEB3 26%, #F3D9CE 48%, #C7C9DA 68%, #8BAFD6 88%, #779EC9 100%)`
    },
    parchment_scroll: {
      name: '📜 Giấy Cổ Điển Grimoire',
      img: `radial-gradient(circle at 20% 20%, rgba(255,250,235,0.45), transparent 60%), radial-gradient(circle at 80% 80%, rgba(168,130,86,0.22), transparent 60%), repeating-linear-gradient(0deg, rgba(140,104,64,0.05) 0 1px, transparent 1px 28px), linear-gradient(180deg, #F4E9D2 0%, #EAD9B9 55%, #DFCA9F 100%)`
    },
    astral_chart: {
      name: '✦ Bản Đồ Chòm Sao Chiêm Tinh',
      img: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240' shape-rendering='crispEdges'%3E%3Crect width='240' height='240' fill='%230a0b1a'/%3E%3Ccircle cx='120' cy='120' r='82' fill='none' stroke='%23e2c275' stroke-width='0.7' opacity='0.22' stroke-dasharray='3 4'/%3E%3Ccircle cx='120' cy='120' r='52' fill='none' stroke='%23a5b4fc' stroke-width='0.6' opacity='0.18'/%3E%3Cpath d='M32,48 L78,76 L118,42 L166,84 L206,54 M44,186 L92,158 L148,182 L198,144' fill='none' stroke='%23e2c275' stroke-width='0.7' opacity='0.22'/%3E%3Cg fill='%23f5df9c' opacity='0.65'%3E%3Crect x='31' y='47' width='3' height='3'/%3E%3Crect x='77' y='75' width='3' height='3'/%3E%3Crect x='117' y='41' width='3' height='3'/%3E%3Crect x='165' y='83' width='3' height='3'/%3E%3Crect x='205' y='53' width='3' height='3'/%3E%3Crect x='43' y='185' width='3' height='3'/%3E%3Crect x='91' y='157' width='3' height='3'/%3E%3Crect x='147' y='181' width='3' height='3'/%3E%3Crect x='197' y='143' width='3' height='3'/%3E%3C/g%3E%3C/svg%3E")`
    }
  };

  const BG_PATTERNS = {
    plain: '⬛ Nền Trơn Dịu Mắt',
    grid: '📐 Lưới Kỹ Thuật Mảnh',
    lined: '📝 Dòng Kẻ Sổ Tay',
    dots: '⠿ Chấm Bi Pixel'
  };

  // ==================== 5. 7 KIỂU NHẤN MẠNH KHÁC BIỆT HOÀN TOÀN ====================
  const EMPH_MODES = {
    strip: '01 · 🖍️ Dải Dạ Quang Nhạt (Highlight Strip)',
    pencil: '02 · ✏️ Bút Chì Màu (Khoanh · Gạch Chân · Sóng)',
    bracket: '03 · [ ] Ngoặc Vuông Hai Đầu (Bracket)',
    underline_dots: '04 · ‧───‧ Gạch Chân + Chấm Tròn (Underline Dots)',
    doodle_box: '05 · ┄┄ Khung Nét Đứt Dịu (Doodle Box)',
    double_box: '06 · ▣ Khung Viền Đôi Cổ Điển (Double Box)',
    flag: '07 · ⚑ Dải Cờ Ruy-Băng (Flag Banner)'
  };

  const DEFAULT_CMDS = [
    { id: 'g1', label: 'Đào sâu nội tâm', text: '(OOC: Khai thác sâu suy nghĩ, cảm xúc giằng xé và phản ứng tinh tế của nhân vật.)' },
    { id: 'g2', label: 'Tả chậm cảnh', text: '(OOC: Viết chậm lại, miêu tả chi tiết không gian, ánh sáng, âm thanh và cử chỉ.)' },
    { id: 'g3', label: 'Giữ góc nhìn', text: '(OOC: Giữ nguyên quyền kiểm soát lời thoại và hành động của nhân vật phía tôi.)' },
    { id: 'g4', label: 'Mở nút thắt', text: '(OOC: Tạo một diễn biến mới hoặc bước ngoặt tự nhiên để đẩy mạch truyện đi tiếp.)' },
    { id: 'g5', label: 'Chuyển cảnh', text: '(OOC: Chuyển mượt sang phân đoạn tiếp theo, lược bớt khoảng thời gian chờ.)' }
  ];

  const FX_ITEMS = {
    star: '✦ Sao Pixel 4 Cánh',
    flower: '🌸 Hoa Lá Pixel',
    firefly: '✨ Đom Đóm Pixel',
    paw: '🐾 Chân Mèo Pixel',
    snow: '❄️ Tuyết Rơi Pixel',
    bubble: '🫧 Bong Bóng Pixel'
  };

  const SOUND_ITEMS = {
    chime: '🎐 Chuông Chiêm Tinh',
    pixel: '👾 Phím Pixel 8-Bit',
    piano: '🎹 Tiếng Đàn Cổ Điển'
  };

  const KAOMOJI_CATS = [
    { id: "mine", label: "⭐ Của tôi",      dot: "#FFD166", kw: "cua toi mine custom" },
    { id: "vui",  label: "Vui vẻ",          dot: "#F6C945", kw: "vui happy cuoi smile" },
    { id: "yeu",  label: "Yêu & Tim",       dot: "#F472B6", kw: "yeu love tim heart kiss" },
    { id: "cute", label: "Dễ thương",       dot: "#A78BFA", kw: "cute de thuong kawaii meo" },
    { id: "ngai", label: "Ngại ngùng",      dot: "#FB7185", kw: "ngai shy blush do mat" },
    { id: "doi",  label: "Dỗi & Lườm",      dot: "#F59E0B", kw: "doi luom pout sulk meo" },
    { id: "khoc", label: "Khóc",            dot: "#38BDF8", kw: "khoc cry tear buon" },
    { id: "gian", label: "Giận dữ",         dot: "#EF4444", kw: "gian angry tuc lat ban" },
    { id: "ngac", label: "Ngạc nhiên & ?",  dot: "#FB923C", kw: "ngac nhien hoi cham surprised" },
    { id: "om",   label: "Ôm & Xoa đầu",    dot: "#F9A8D4", kw: "om hug an ui xoa dau" },
    { id: "ok",   label: "Ok & Cố lên",     dot: "#34D399", kw: "ok co len fighting cheer" },
    { id: "bua",  label: "Bựa & Meme",      dot: "#C084FC", kw: "bua meme dao sung gian smug" },
    { id: "ngu",  label: "Buồn ngủ",        dot: "#818CF8", kw: "ngu sleep zzz met" },
    { id: "div",  label: "Thanh ngăn cách", dot: "#2DD4BF", kw: "divider ngan cach thanh trang tri" }
  ];

  const BUILTIN_KAO = [
    ...["(◕‿◕✿)","٩(◕‿◕｡)۶","(≧◡≦)","(o^▽^o)","ヽ(・∀・)ﾉ","( ´ ▽ ` )ﾉ","(⌒‿⌒)","(☆▽☆)","(๑˃ᴗ˂)ﻭ","╰(*´︶`*)╯","(o´▽`o)","ヽ(>∀<☆)ノ","(✯◡✯)","(⁀ᗢ⁀)","(˶ᵔ ᵕ ᵔ˶)","◝(ᵔᗜᵔ)◜","(ˊᵒ̴̶̷̤ ꇴ ᵒ̴̶̷̤ˋ)"].map(k=>["vui",k]),
    ...["(♡°▽°♡)","(｡♥‿♥｡)","( ˘ ³˘)♥","(´,,•ω•,,)♡","(◍•ᴗ•◍)","(っ˘з(˘⌣˘ )","(*˘︶˘*).｡.:*♡","(´▽`ʃ♡ƪ)","(灬º‿º灬)♡","(ʃƪ˘ﻬ˘)","(❀❛ ֊ ❛„)♡","(∩˃o˂∩)♡"].map(k=>["yeu",k]),
    ...["(✿◠‿◠)","(๑•́ ₃ •̀๑)","(づ｡◕‿‿◕｡)づ","(≧▽≦)","(●´ω｀●)","(✿´‿`)","𐔌՞ ܸ.ˬ.ܸ՞𐦯","₍˄•͈⚇•͈˄₎","/•᷅‎‎•᷄\\੭","(•؎ •)","(*•؎ •*)","(๑>؂•̀๑)","(っ˘ڡ˘ς)","( ˘⊖˘)"].map(k=>["cute",k]),
    ["cute", "   /\\____/\\\n >| ˶ • ᴛ • ˶ |<\n  /   𝇌♡𝇋   \\", true],
    ...["(⁄ ⁄•⁄ω⁄•⁄ ⁄)","(〃▽〃)","(„• ֊ •„)","(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)","(〃ﾟ3ﾟ〃)","(๑˃́ꇴ˂̀๑)","( ˶ˆ꒳ˆ˵ )","(⸝⸝๑﹏๑⸝⸝)"].map(k=>["ngai",k]),
    ...["（￣へ￣）","¬_¬","\"( – ⤙ – )","(⸝⸝⩌ ⤙ ⩌⸝⸝)","(¬⤙¬ )","/ᐠ ¬`‸´¬ マ","💢/ᐠ •̀ ˕ •́ マ","( ,,⩌'︿'⩌,,)","(¬`‸´¬)","( ｡ •̀ ᴖ •́ ｡)","(·•᷄‎ࡇ•᷅ )","(¬_¬\")💢"].map(k=>["doi",k]),
    ...["(╥﹏╥)","(ಥ﹏ಥ)","(っ˘̩╭╮˘̩)っ","(ノ_<。)","(ಥ_ಥ)","｡ﾟ(ﾟ´Д｀ﾟ)ﾟ｡","(T⌓T)","(இ﹏இ`｡)","(╯_╰)",".·°՞(っ-ᯅ-ς)՞°·.","(° ˃̣̣̥⌓˂̣̣̥ )","｡°(°¯᷄◠¯᷅°)°｡","༼;´༎ຶ ۝ ༎ຶ༽","(;´༎ຶٹ༎ຶ`)","ヽ༼இل͜இ༽ﾉ"].map(k=>["khoc",k]),
    ...["(╬ Ò﹏Ó)","(ノಠ益ಠ)ノ彡┻━┻","(ง'̀-'́)ง","(>_<)","(◣_◢)","(ಠ益ಠ)","(╯°□°）╯︵ ┻━┻","(#`Д´)","(ノ `Д´)ノ","٩(๑`^´๑)۶","(‡▼益▼)","(눈_눈)","(҂` ﾛ ´)凸","(ง •̀_•́)ง","(ノಠ益ಠ)ノ","(╯‵□′)╯︵┻━┻","ヽ༼ °益° ༽ﾉ","٩(ˋᗣˊ*)و"].map(k=>["gian",k]),
    ...["(⊙_⊙)","(°ロ°)","Σ(°△°|||)","(O_O)","(・о・)","(゜o゜)","∑(ﾟﾛﾟ;)","(・・ ) ?","(◎_◎;)","(゜_゜>)","(⊙_☉)","(・_・?)","(⁰▿⁰)","＼(º □ º l|l)/","∘ ∘ ∘ ( °ヮ° ) ?","(°ᯅ°)","( ꩜ ᯅ ꩜;)⁭ ⁭"].map(k=>["ngac",k]),
    ...["(づ￣ ³￣)づ","(っ´▽`)っ","(つ≧▽≦)つ","(っ˘ω˘ς )","(づ◡﹏◡)づ","⊂(・▽・⊂)","(⊃ • ʖ̫ • )⊃"].map(k=>["om",k]),
    ...["ദ്ദി ˉ͈̀꒳ˉ͈́ )✧","ᕙ(  •̀ ᗜ •́  )ᕗ","ദ്ദി ༎ຶ‿༎ຶ )","( ᵒ̴̶̷᷄◡̶͂ᵒ̴̶̷᷅ )و","(ง ͠ಥ_ಥ)ง"].map(k=>["ok",k]),
    ...["⎛⎝( ` ᢍ ´ )⎠⎞ᵐᵘʰᵃʰᵃ","ヾ(๑╹◡╹)ﾉ🔪","( -_•)ᡕᠵデᡁ᠊╾━💥","╭∩╮( •̀_•́ )╭∩╮","∠( ᐛ 」∠)＿","( ͡ʘ ͜ʖ ͡ʘ)","༼ ͡° ͜ʖ ͡° ༽","(☞ ͡° ͜ʖ ͡°)☞","(•ؔʶ̷ ˡ̲̮ ؔʶ̷)","（ ͜.人 ͜.）","(っ´ཀ`)っ （ ͜.人 ͜.）"].map(k=>["bua",k]),
    ...["(－ω－) zzZ","(￣o￣) . z Z","(∪｡∪)｡｡｡zzZ","(－_－) zzZ","(︶｡︶)zzZ","(⁎ᴗ͈ˬᴗ͈⁎)","( ´O` )~","‎꜀( ꜆-ࡇ-)꜆ ᶻ 𝗓 𐰁"].map(k=>["ngu",k]),
    ...["ᶻ 𝗓 𐰁ᶻ 𝗓 𐰁ᶻ 𝗓 𐰁","°❀⋆.ೃ࿔*:･°❀⋆.ೃ࿔*:･","✦•┈๑⋅⋯ ⋯⋅๑┈•✦","﹌﹌﹌﹌﹌﹌﹌﹌","── ⋆⋅𖤓⋅⋆ ──","𓆝 𓆟 𓆞 𓆝 𓆟","────۶ৎ────",". ܁₊ ⊹ . ܁ ⟡ ܁ . ⊹ ₊ ܁","─── ⋆⋅☆⋅⋆ ───","⋅•⋅⊰∙∘☽༓☾∘∙⊱⋅•⋅","༺═────────────═༻","─── ･ ｡ﾟ☆: *.☽ .* :☆ﾟ. ───"].map(k=>["div",k,true])
  ];


  // ==================== 6. CẤU HÌNH MẶC ĐỊNH ====================
  const DEFAULT_CFG = {
    theme: 'monotone-bw',
    mode: 'auto',
    custom: { p: '#D4D4D8', c: '#111114', s: '#1C1C21', b: '#09090B', a: '#FAFAFA' },
    customText: '',
    customBold: '',
    customCode: '',
    customQuote: '',
    customEm: '',
    customMdBorder: '',
    bodyFont: 'noto-serif',
    headFont: 'playfair',
    codeFont: 'quicksand-c',
    fontSize: 15.5,
    lineHeight: 1.8,
    letterSpacing: 0.2,
    paraGap: 0.8,
    bgPreset: 'night_moon',
    bgPattern: 'plain',
    opacity: 0.58,
    bgOpacity: 0.94,
    bgDim: 0.22,
    emphStyle: 'strip',
    showTurnSpeakers: false,
    showTurnNo: true,
    nameUser: 'Người lữ hành',
    nameAI: 'Người kể chuyện',
    castPos: 'topbar',
    showOocBar: false,
    oocPos: 'start',
    hideThinking: false,
    zenMode: false,
    zenHideUser: false,
    antiLag: false,
    antiLagKeep: 8,
    introOn: true,
    fxEnabled: true,
    fxList: ['star'],
    fxDensity: 0.75,
    soundOn: true,
    soundType: 'chime',
    soundVol: 0.85,
    ttsEnabled: true,
    ttsVoice: '',
    ttsRate: 1.0,
    ttsPitch: 1.0,
    ttsVol: 1.0,
    antiLagAutoFold: true,
    idleSleep: true,
    bookFont: 'serif',
    bookSize: 13.5,
    bookPaper: 'cream',
    bookChapEvery: 6,
    bookCleanOoc: true,
    kaoMode: 'insert',
    showMobileScrubber: true,
    annOn: true,
    turboRender: true,
    freezeSys: true,
    bgKeepAlive: true,
    antiLagAuto: true,
    userSheetUrl: '',
    cmdSubTab: 'main',
    fabX: 16,
    fabY: 220,
    oocX: 16,
    oocY: null
  };

  let CFG = Object.assign({}, DEFAULT_CFG, Store.get(LS_CFG, {}));
  if (!CFG.custom || typeof CFG.custom !== 'object') CFG.custom = Object.assign({}, DEFAULT_CFG.custom);
  if (!Array.isArray(CFG.fxList)) CFG.fxList = ['star'];
  if (!THEMES.some(t => t.id === CFG.theme)) CFG.theme = 'monotone-bw';
  if (CFG.emphStyle === 'wave') CFG.emphStyle = 'pencil';
  if (!EMPH_MODES[CFG.emphStyle]) CFG.emphStyle = 'strip';
  if (!PRESET_BGS[CFG.bgPreset]) CFG.bgPreset = 'night_moon';
  if (!BG_PATTERNS[CFG.bgPattern]) CFG.bgPattern = 'plain';

  if (!['topbar', 'prompt', 'none'].includes(CFG.castPos)) CFG.castPos = 'topbar';
  CFG.antiLagKeep = Math.min(100, Math.max(2, parseInt(CFG.antiLagKeep, 10) || 8));
  let OOC_CMDS = Store.get(LS_CMDS, null) || DEFAULT_CMDS.slice();
  if (!Array.isArray(OOC_CMDS) || !OOC_CMDS.length) OOC_CMDS = DEFAULT_CMDS.slice();

  let MY_KAO = Store.get('grim_myKao_v1', []);
  if (!Array.isArray(MY_KAO)) MY_KAO = [];
  const saveMyKao = () => Store.set('grim_myKao_v1', MY_KAO);

  let SHEET_CMDS = Store.get('grim_sheetCmds_v2', []);
  if (!Array.isArray(SHEET_CMDS)) SHEET_CMDS = [];
  let USER_SHEET_CMDS = Store.get('grim_userSheetCmds_v1', []);
  if (!Array.isArray(USER_SHEET_CMDS)) USER_SHEET_CMDS = [];

  let PROFILES = Store.get('grim_profiles_v1', []);
  if (!Array.isArray(PROFILES)) PROFILES = [];
  const saveProfiles = () => Store.set('grim_profiles_v1', PROFILES);
  let AVATARS = Object.assign({ u: '', a: '' }, Store.get(LS_AV, {}));
  let CUSTOM_BG = Store.get(LS_BG, '') || '';

  const saveCfg = () => Store.set(LS_CFG, CFG);
  const saveCmds = () => Store.set(LS_CMDS, OOC_CMDS);
  const saveBg = dataUrl => { CUSTOM_BG = dataUrl || ''; Store.set(LS_BG, CUSTOM_BG); };
  const normImgUrl = raw => {
    const s = String(raw || '').trim();
    if (!s || /^javascript:/i.test(s)) return '';
    if (/^(https?:\/\/|data:image\/)/i.test(s)) return s.replace(/"/g, '%22');
    if (/^[a-z0-9.-]+\.[a-z]{2,}\//i.test(s)) return ('https://' + s).replace(/"/g, '%22');
    return '';
  };

  // ==================== 7. TÍNH TOÁN BẢNG MÀU TƯƠNG PHẢN CAO ====================
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const hexToRgb = hex => {
    const h = String(hex || '#8B7EC8').replace(/^#/, '');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0');
    const n = parseInt(full.slice(0, 6), 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgbToHex = rgb => '#' + rgb.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  const rgba = (hex, a) => { const [r, g, b] = hexToRgb(hex); return `rgba(${r}, ${g}, ${b}, ${a})`; };
  const mixHex = (h1, h2, t) => {
    const a = hexToRgb(h1), b = hexToRgb(h2);
    return rgbToHex(a.map((v, i) => v + (b[i] - v) * t));
  };
  const getLum = hex => {
    const a = hexToRgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  };

  function isDarkActive() {
    if (CFG.mode === 'dark') return true;
    if (CFG.mode === 'light') return false;
    const b = document.body, d = document.documentElement;
    if ((b && b.classList.contains('dark-theme')) || (d && d.classList.contains('dark-theme'))) return true;
    if ((b && b.classList.contains('light-theme')) || (d && d.classList.contains('light-theme'))) return false;
    try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return true; }
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;
    const a = s * Math.min(l, 1 - l);
    const f = n => {
      const k = (n + h / 30) % 12;
      const col = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * col).toString(16).padStart(2, '0');
    };
    return ('#' + f(0) + f(8) + f(4)).toUpperCase();
  }

  function hexToHsl(hex) {
    const [r, g, b] = hexToRgb(hex);
    return rgbToHsl(r, g, b);
  }

  // Tự động cân chỉnh độ sáng/đậm màu chữ theo nền Tối hoặc Sáng để không bao giờ bị chìm chữ
  function adaptColorToScreen(hex, dark, isBodyText = false) {
    if (!hex) return dark ? '#F4F4F5' : '#241F2E';
    const [h, s, l] = hexToHsl(hex);
    if (dark) {
      if (isBodyText) return l < 84 ? hslToHex(h, Math.min(s, 22), 92) : hex;
      if (l < 66) return hslToHex(h, clamp(s < 14 ? s : Math.max(s, 42), 0, 88), clamp(Math.max(l + 32, 72), 68, 86));
      return hex;
    } else {
      if (isBodyText) return l > 26 ? hslToHex(h, Math.min(s, 26), 18) : hex;
      if (l > 44) return hslToHex(h, clamp(s < 14 ? s : Math.max(s, 44), 0, 82), clamp(Math.min(l - 34, 38), 24, 42));
      return hex;
    }
  }

  let _cachedPal = null;
  function getPalette() { return _cachedPal || (_cachedPal = computePalette()); }
  function computePalette() {
    const th = THEMES.find(t => t.id === CFG.theme) || THEMES[0];
    const raw = th.colors || DEFAULT_CFG.custom;
    const dark = isDarkActive();

    const p = raw.p || '#D4D4D8';
    const c = raw.c || '#111114';
    const s = raw.s || '#1C1C21';
    const b = raw.b || '#09090B';
    const a = raw.a || '#FAFAFA';

    if (dark) {
      const bgMain = getLum(b) < 0.09 ? b : mixHex(p, '#080915', 0.90);
      const bgCard = getLum(c) < 0.16 ? c : mixHex(p, '#131324', 0.85);
      const bgUser = getLum(s) < 0.20 ? s : mixHex(s, '#1C1B32', 0.82);
      const bgPanel = mixHex(bgCard, '#090A14', 0.40);
      const pri = getLum(p) < 0.24 ? mixHex(p, '#FFFFFF', 0.45) : p;
      const sec = getLum(s) < 0.26 ? mixHex(s, '#FFFFFF', 0.45) : s;
      const acc = getLum(a) < 0.28 ? mixHex(a, '#FFFFFF', 0.45) : a;
      const text = CFG.customText || adaptColorToScreen(raw.tx || '#F4F4F5', true, true);
      const muted = '#A8A5BF';
      const boldCol = CFG.customBold || adaptColorToScreen(raw.bd || '#B8C4FF', true, false);
      const codeCol = CFG.customCode || adaptColorToScreen(raw.cd || '#6EE7B7', true, false);
      const quoteCol = CFG.customQuote || adaptColorToScreen(raw.qt || '#F9B4CE', true, false);
      const emCol = CFG.customEm || adaptColorToScreen(raw.em || '#F3D689', true, false);
      const mdBorder = CFG.customMdBorder || adaptColorToScreen(raw.md || pri, true, false);
      const border = pri;
      const headerText = getLum(pri) > 0.48 ? '#12101F' : '#FFFFFF';
      return { th, dark, bgMain, bgCard, bgUser, bgPanel, pri, sec, acc, text, muted, boldCol, codeCol, quoteCol, emCol, mdBorder, border, headerText };
    } else {
      const bgMain = getLum(b) > 0.55 ? b : mixHex(b, '#FDF9F2', 0.88);
      const bgCard = getLum(c) > 0.65 ? c : '#FFFDF8';
      const bgUser = getLum(s) > 0.65 ? s : mixHex(s, '#FFFFFF', 0.78);
      const bgPanel = mixHex(bgMain, '#FFFFFF', 0.55);
      const pri = getLum(p) > 0.78 ? mixHex(p, '#2D2640', 0.38) : p;
      const sec = s;
      const acc = getLum(a) > 0.68 ? mixHex(a, '#3B2818', 0.45) : a;
      const text = CFG.customText || adaptColorToScreen(raw.tx || '#241F2E', false, true);
      const muted = '#69607A';
      const boldCol = CFG.customBold || adaptColorToScreen(raw.bd || '#5B459E', false, false);
      const codeCol = CFG.customCode || adaptColorToScreen(raw.cd || '#0F766E', false, false);
      const quoteCol = CFG.customQuote || adaptColorToScreen(raw.qt || '#A63A66', false, false);
      const emCol = CFG.customEm || adaptColorToScreen(raw.em || '#9A6324', false, false);
      const mdBorder = CFG.customMdBorder || adaptColorToScreen(raw.md || pri, false, false);
      const border = pri;
      const headerText = getLum(pri) > 0.50 ? '#1F1A2E' : '#FFFFFF';
      return { th, dark, bgMain, bgCard, bgUser, bgPanel, pri, sec, acc, text, muted, boldCol, codeCol, quoteCol, emCol, mdBorder, border, headerText };
    }
  }

  // ==================== 8. HỌA TIẾT NỀN, ICON PIXEL & XỬ LÝ ẢNH NỀN ====================
  function getPixelSVGs(P) {
    const pHex = P.pri.replace('#', '%23');
    const aHex = P.acc.replace('#', '%23');
    const lineOp = P.dark ? '0.12' : '0.16';

    const aiDefaultAv = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' shape-rendering='crispEdges'%3E%3Crect width='24' height='24' fill='%2316142a'/%3E%3Cpath d='M12,4 h2 v4 h4 v2 h-4 v4 h-2 v-4 h-4 v-2 h4 z' fill='${aHex}'/%3E%3Crect x='11' y='9' width='2' height='2' fill='%23ffffff'/%3E%3Crect x='5' y='17' width='14' height='2' fill='${pHex}' opacity='0.75'/%3E%3C/svg%3E")`;
    const userDefaultAv = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' shape-rendering='crispEdges'%3E%3Crect width='24' height='24' fill='%231e1936'/%3E%3Cpath d='M13,5 h4 v2 h-2 v2 h-1 v5 h1 v2 h2 v2 h-4 v-1 h-2 v-2 h-1 v-7 h1 v-2 h2 z' fill='${aHex}'/%3E%3Crect x='6' y='6' width='2' height='2' fill='%23ffffff'/%3E%3Crect x='17' y='12' width='2' height='2' fill='${pHex}'/%3E%3C/svg%3E")`;
    const bookFabSVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' shape-rendering='crispEdges'%3E%3Crect x='7' y='7' width='18' height='20' fill='%23140e24'/%3E%3Crect x='9' y='9' width='15' height='16' fill='%235b2c91'/%3E%3Crect x='8' y='8' width='3' height='18' fill='%238b5cf6'/%3E%3Crect x='10' y='6' width='13' height='3' fill='%23f6dfc0'/%3E%3Crect x='12' y='12' width='9' height='4' fill='%23f2b880'/%3E%3Crect x='14' y='13' width='5' height='2' fill='%235b2c91'/%3E%3Crect x='12' y='18' width='9' height='2' fill='%23f2b880'/%3E%3Crect x='25' y='4' width='2' height='6' fill='%23f6bd8f'/%3E%3Crect x='23' y='6' width='6' height='2' fill='%23f6bd8f'/%3E%3Crect x='4' y='21' width='2' height='4' fill='%23f6bd8f'/%3E%3Crect x='3' y='22' width='4' height='2' fill='%23f6bd8f'/%3E%3C/svg%3E")`;

    const patGrid = `linear-gradient(${rgba(P.pri, lineOp)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(P.pri, lineOp)} 1px, transparent 1px)`;
    const patLined = `repeating-linear-gradient(to bottom, transparent 0 25px, ${rgba(P.pri, lineOp)} 25px 26px)`;
    const patDots = `radial-gradient(circle, ${rgba(P.pri, P.dark ? 0.24 : 0.30)} 1.3px, transparent 1.7px)`;

    return { aiDefaultAv, userDefaultAv, bookFabSVG, patGrid, patLined, patDots };
  }

  function getEffectiveBg(P, svg) {
    const dim = clamp(typeof CFG.bgDim === 'number' ? CFG.bgDim : 0.22, 0, 0.85);
    const bgOp = clamp(typeof CFG.bgOpacity === 'number' ? CFG.bgOpacity : 0.94, 0, 1);
    const [r, g, b] = hexToRgb(P.bgMain);
    const wash = `linear-gradient(rgba(${r},${g},${b},${(1 - bgOp).toFixed(3)}), rgba(${r},${g},${b},${(1 - bgOp).toFixed(3)}))`;
    const dimLayer = `linear-gradient(rgba(0,0,0,${dim}), rgba(0,0,0,${dim}))`;

    if (CUSTOM_BG) {
      return { img: `${dimLayer}, url("${CUSTOM_BG}")`, size: 'cover', pos: 'center center', rep: 'no-repeat' };
    }
    const preset = PRESET_BGS[CFG.bgPreset];
    if (preset && preset.img) {
      if (CFG.bgPreset === 'pastel_grid') {
        return { img: `${dimLayer}, ${preset.img}`, size: 'auto, 22px 22px, 22px 22px, 100% 100%', pos: '0 0', rep: 'repeat, repeat, repeat, no-repeat' };
      }
      if (CFG.bgPreset === 'astral_chart') {
        return { img: `${dimLayer}, ${preset.img}`, size: 'auto, 240px 240px', pos: 'center center', rep: 'repeat' };
      }
      return { img: `${dimLayer}, ${preset.img}`, size: 'cover', pos: 'center center', rep: 'no-repeat' };
    }
    const patMap = { grid: [svg.patGrid, '24px 24px'], lined: [svg.patLined, '100% 26px'], dots: [svg.patDots, '20px 20px'], plain: ['none', 'auto'] };
    const [pImg, pSize] = patMap[CFG.bgPattern] || patMap.plain;
    return { img: pImg === 'none' ? 'none' : `${wash}, ${pImg}`, size: pSize, pos: '0 0', rep: 'repeat' };
  }

  // ==================== 9. 7 KIỂU NHẤN MẠNH KHÁC BIỆT HOÀN TOÀN ====================
  function buildEmphCSS(P) {
    const hlB = rgba(P.boldCol, P.dark ? 0.22 : 0.18);
    const hlQ = rgba(P.quoteCol, P.dark ? 0.20 : 0.16);
    const hlE = rgba(P.emCol, P.dark ? 0.18 : 0.14);
    const IT_SEL = 'ms-chat-turn :is(em, i, .italic, [class*="italic" i], [style*="italic" i], .pico-italic, .sl-italic):not([data-pico]):not(ms-thought-chunk *):not(ms-code-block *):not(pre *):not(.grim-foot-btn *):not(mat-icon), .grim-preview em';

    const baseColors = `
      html body ms-chat-turn strong, html body ms-chat-turn b, html body .grim-preview strong,
      html body ms-chat-turn strong *, html body ms-chat-turn b * {
        color: var(--grim-bold, ${P.boldCol}) !important; -webkit-text-fill-color: var(--grim-bold, ${P.boldCol}) !important; font-weight: 700 !important;
      }
      html body ms-chat-turn .pico-quote, html body .pico-quote, html body span.sl-quote, html body ms-chat-turn q,
      html body .grim-preview .pico-quote, html body .pico-quote *, html body span.sl-quote *, html body ms-chat-turn q * {
        color: var(--grim-quote, ${P.quoteCol}) !important; -webkit-text-fill-color: var(--grim-quote, ${P.quoteCol}) !important; font-weight: 600 !important;
      }
      html body ms-chat-turn :is(em, i, .italic, [class*="italic" i], [style*="italic" i], .pico-italic, .sl-italic):not([data-pico]):not(ms-thought-chunk *):not(ms-code-block *):not(pre *):not(.grim-foot-btn *):not(mat-icon),
      html body ms-chat-turn :is(em, i, .italic, [class*="italic" i], [style*="italic" i], .pico-italic, .sl-italic):not([data-pico]):not(ms-thought-chunk *):not(ms-code-block *):not(pre *):not(.grim-foot-btn *):not(mat-icon) *,
      html body .pico-italic, html body .sl-italic, html body .grim-preview em,
      html body .pico-italic *, html body .sl-italic * {
        color: var(--grim-em, ${P.emCol}) !important; -webkit-text-fill-color: var(--grim-em, ${P.emCol}) !important; font-style: italic !important;
      }
    `;

    const styles = {
      strip: `
        ms-chat-turn strong, ms-chat-turn b, .grim-preview strong {
          background: linear-gradient(transparent 18%, ${hlB} 18% 88%, transparent 88%) !important;
          padding: 1px 6px !important; border-radius: 5px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        .pico-quote, span.sl-quote, ms-chat-turn q, .grim-preview .pico-quote {
          background: linear-gradient(transparent 58%, ${hlQ} 58% 94%, transparent 94%) !important;
          padding: 0 4px !important; border-radius: 3px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        ${IT_SEL} {
          background: linear-gradient(transparent 64%, ${hlE} 64% 94%, transparent 94%) !important;
          padding: 0 3px !important; border-radius: 2px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
      `,
      pencil: `
        /* Phong cách bút chì màu (Hình 4): Đậm = Khoanh tròn tay, Thoại = Gạch chân bút chì, Nghiêng = Gạch lượn sóng */
        ms-chat-turn strong, ms-chat-turn b, .grim-preview strong {
          padding: 1px 8px !important; margin: 0 1px !important;
          border: 1.7px solid ${rgba(P.boldCol, 0.88)} !important;
          border-radius: 255px 22px 225px 22px / 22px 225px 22px 255px !important;
          background: ${rgba(P.boldCol, P.dark ? 0.11 : 0.08)} !important;
          box-shadow: 0 0 0 0.7px ${rgba(P.boldCol, 0.28)} !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        .pico-quote, span.sl-quote, ms-chat-turn q, .grim-preview .pico-quote {
          padding: 0 3px 3px 3px !important;
          background-image:
            linear-gradient(178.5deg, transparent 36%, ${rgba(P.quoteCol, 0.88)} 40%, ${rgba(P.quoteCol, 0.88)} 56%, transparent 60%),
            linear-gradient(181.5deg, transparent 58%, ${rgba(P.quoteCol, 0.48)} 62%, ${rgba(P.quoteCol, 0.48)} 76%, transparent 80%) !important;
          background-repeat: no-repeat !important;
          background-size: 100% 6px, 94% 6px !important;
          background-position: 0 100%, 40% 100% !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        ${IT_SEL} {
          text-decoration: underline wavy ${rgba(P.emCol, 0.9)} 1.5px !important;
          text-underline-offset: 4px !important; text-decoration-skip-ink: none !important;
          padding: 0 2px !important;
        }
      `,
      bracket: `
        ms-chat-turn strong, ms-chat-turn b, .grim-preview strong {
          padding: 0 6px !important; margin: 0 1px !important;
          border-left: 2.2px solid ${P.boldCol} !important; border-right: 2.2px solid ${P.boldCol} !important;
          border-radius: 3px !important; background: ${rgba(P.boldCol, 0.08)} !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        .pico-quote, span.sl-quote, ms-chat-turn q, .grim-preview .pico-quote {
          padding: 0 5px !important;
          border-left: 1.6px solid ${rgba(P.quoteCol, 0.82)} !important; border-right: 1.6px solid ${rgba(P.quoteCol, 0.82)} !important;
          border-radius: 2px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        ${IT_SEL} {
          padding: 0 4px !important;
          border-left: 1.4px dashed ${rgba(P.emCol, 0.8)} !important; border-right: 1.4px dashed ${rgba(P.emCol, 0.8)} !important;
          border-radius: 2px !important; background: ${rgba(P.emCol, P.dark ? 0.08 : 0.06)} !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
      `,
      underline_dots: `
        ms-chat-turn strong, ms-chat-turn b, .grim-preview strong {
          padding: 0 3px 2px !important; border-bottom: 1.8px solid ${P.boldCol} !important;
        }
        ms-chat-turn strong::before, ms-chat-turn b::before, .grim-preview strong::before { content: "• " !important; opacity: 0.75 !important; font-size: 0.8em !important; }
        ms-chat-turn strong::after, ms-chat-turn b::after, .grim-preview strong::after { content: " •" !important; opacity: 0.75 !important; font-size: 0.8em !important; }
        .pico-quote, span.sl-quote, ms-chat-turn q, .grim-preview .pico-quote {
          border-bottom: 1.5px dotted ${rgba(P.quoteCol, 0.85)} !important; padding-bottom: 1px !important;
        }
        ${IT_SEL} {
          border-bottom: 1.3px dashed ${rgba(P.emCol, 0.78)} !important; padding: 0 2px 1px !important;
        }
      `,
      doodle_box: `
        ms-chat-turn strong, ms-chat-turn b, .grim-preview strong {
          background-color: ${hlB} !important; padding: 1px 7px !important;
          border: 1.5px dashed ${P.boldCol} !important; border-radius: 6px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        .pico-quote, span.sl-quote, ms-chat-turn q, .grim-preview .pico-quote {
          background-color: ${hlQ} !important; padding: 1px 6px !important;
          border: 1.2px dashed ${rgba(P.quoteCol, 0.8)} !important; border-radius: 5px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        ${IT_SEL} {
          background-color: ${rgba(P.emCol, P.dark ? 0.11 : 0.08)} !important; padding: 0 5px !important;
          border: 1.1px dotted ${rgba(P.emCol, 0.78)} !important; border-radius: 5px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
      `,
      double_box: `
        ms-chat-turn strong, ms-chat-turn b, .grim-preview strong {
          padding: 1px 7px !important; margin: 0 2px !important;
          border: 3px double ${P.boldCol} !important; border-radius: 3px !important;
          background: ${rgba(P.boldCol, 0.08)} !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        .pico-quote, span.sl-quote, ms-chat-turn q, .grim-preview .pico-quote {
          padding: 0 5px !important; border-bottom: 3px double ${rgba(P.quoteCol, 0.85)} !important;
        }
        ${IT_SEL} {
          padding: 0 4px !important; border-bottom: 2.5px double ${rgba(P.emCol, 0.78)} !important;
        }
      `,
      flag: `
        ms-chat-turn strong, ms-chat-turn b, .grim-preview strong {
          padding: 1px 9px 1px 7px !important; background: ${hlB} !important;
          border-left: 4px solid ${P.boldCol} !important; border-radius: 2px 6px 6px 2px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        .pico-quote, span.sl-quote, ms-chat-turn q, .grim-preview .pico-quote {
          padding: 1px 7px !important; background: ${hlQ} !important;
          border-left: 3px solid ${P.quoteCol} !important; border-radius: 2px 5px 5px 2px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
        ${IT_SEL} {
          padding: 0 6px 0 5px !important; background: ${rgba(P.emCol, P.dark ? 0.13 : 0.10)} !important;
          border-left: 2.5px solid ${rgba(P.emCol, 0.85)} !important; border-radius: 2px 4px 4px 2px !important;
          -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important;
        }
      `
    };
    return baseColors + (styles[CFG.emphStyle] || styles.strip);
  }

  // ==================== 10. CSS TỔNG THỂ (PLAYGROUND & INPUT TRONG SUỐT KÍNH MỜ CHUẨN Y2K) ====================
  function buildMasterCSS() {
    const P = computePalette();
    const svg = getPixelSVGs(P);
    const bg = getEffectiveBg(P, svg);
    const fBody = getFontObj('body', CFG.bodyFont);
    const fHead = getFontObj('head', CFG.headFont);
    const fCode = getFontObj('code', CFG.codeFont);

    const op = clamp(typeof CFG.opacity === 'number' ? CFG.opacity : 0.58, 0, 1);
    const isMobView = (window.innerWidth || 0) <= 768;
    const blurPx = isMobView ? 8 : 12;
    const sideBlurPx = isMobView ? 12 : 16;
    const blurCSS = op > 0.04 && op < 0.96 ? `backdrop-filter: blur(${blurPx}px) saturate(130%) !important; -webkit-backdrop-filter: blur(${blurPx}px) saturate(130%) !important;` : '';
    const chromeGlassBg = rgba(P.bgPanel, clamp(op * 0.35, 0.12, 0.35));
    const sideGlassBg = rgba(P.bgPanel, clamp(op + 0.38, 0.88, 0.96));
    const panelSolidBg = rgba(P.bgCard, P.dark ? 0.94 : 0.96);
    const vnBoxBg = rgba(P.bgCard, clamp(op * 0.85, 0, 0.95));
    const mdBoxBg = rgba(P.bgCard, clamp(op, 0, 0.96));

    const bookLeather = P.dark ? '#2B1F2E' : '#5C3A2E';
    const bookLeatherEdge = P.dark ? '#18101C' : '#3B231A';
    const bookGold = P.dark ? '#E2C275' : '#D9A74A';
    const bookPage = P.dark ? '#171526' : '#FCF7EC';
    const bookPageCard = P.dark ? '#1E1B31' : '#F6EEE0';
    const bookLine = P.dark ? rgba(P.pri, 0.38) : rgba('#8C6A4A', 0.35);

    const initOocY = CFG.oocY != null ? CFG.oocY : Math.max(80, window.innerHeight - 190);
    const ribBase = P.acc;
    const ribLight = mixHex(ribBase, '#FFFDF5', 0.46);
    const ribMid = mixHex(ribBase, '#F4E4C1', 0.14);
    const ribDeep = mixHex(ribBase, '#1F160D', 0.28);
    const ribInkDark = getLum(ribMid) > 0.34;
    const ribText = ribInkDark ? mixHex(ribBase, '#181108', 0.84) : '#FFFDF8';
    const ribTextShadow = ribInkDark ? '0 1px 0 rgba(255, 255, 255, 0.38)' : '0 1px 2px rgba(0, 0, 0, 0.45)';

    return `
      :root {
        color-scheme: ${P.dark ? 'dark' : 'light'} !important;
        --pico-ls: ${CFG.letterSpacing || 0}px;
        --font-ui: ${fBody.stack};
        --font-display: ${fHead.stack};
        --font-code: ${fCode.stack};
        --font-mono: ${fCode.stack};
        --pico-fs: ${CFG.fontSize}px;
        --pico-lh: ${CFG.lineHeight};
        --pico-pg: ${CFG.paraGap}em;
        --grim-md-bg: ${mdBoxBg};
        --grim-md-bd: ${rgba(P.mdBorder, 0.85)};
        --grim-bold: ${P.boldCol};
        --grim-quote: ${P.quoteCol};
        --grim-em: ${P.emCol};
        --grim-code: ${P.codeCol};
      }

      /* 1. NỀN TOÀN TRANG GPU-COMPOSITED (CHỐNG KHỰNG CUỘN TRÊN MOBILE & PC) */
      html {
        background-color: ${P.bgMain} !important;
        color: ${P.text} !important;
        font-family: var(--font-ui) !important;
        min-height: 100dvh !important;
        box-sizing: border-box !important;
      }
      body {
        background: transparent !important;
        background-color: transparent !important;
        color: ${P.text} !important;
        font-family: var(--font-ui) !important;
        min-height: 100dvh !important;
        box-sizing: border-box !important;
      }
      #grim-bg-layer {
        position: fixed !important;
        inset: 0 !important;
        z-index: -1 !important;
        pointer-events: none !important;
        background-color: ${P.bgMain} !important;
        background-image: ${bg.img} !important;
        background-size: ${bg.size} !important;
        background-position: ${bg.pos} !important;
        background-repeat: ${bg.rep} !important;
        transform: translateZ(0) !important;
        will-change: transform !important;
      }
      mat-sidenav-container, mat-sidenav-content, .mat-drawer-container, .mat-drawer-content,
      ms-root, ms-app, .mat-app-background, ms-playground, ms-library, ms-my-library,
      ms-autoscroll-container, ms-prompt-gallery, ms-chunk-editor, ms-prompt-renderer,
      .overall-container, .bottom-container, .prompt-input-wrapper-container,
      ms-chat-dock, footer, .makersuite-layout, .layout-wrapper, .layout-container,
      .main-content, .content-container, .page-container,
      ms-chat-session-view, ms-chat-view, .chat-view, main, [data-pico-lib="page"] {
        background: transparent !important; background-color: transparent !important;
        background-image: none !important; border: none !important; box-shadow: none !important;
        backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
        color: ${P.text} !important;
      }
      ms-app, mat-sidenav-container, mat-sidenav-content, ms-playground, ms-library, ms-my-library {
        min-height: 100dvh !important; box-sizing: border-box !important;
      }
      ms-autoscroll-container::before, ms-autoscroll-container::after,
      ms-chat-session-view::before, ms-chat-session-view::after,
      ms-chat-dock::before, ms-chat-dock::after,
      .bottom-container::before, .bottom-container::after,
      .prompt-input-wrapper-container::before, .prompt-input-wrapper-container::after,
      ms-prompt-box::before, ms-prompt-box::after { display: none !important; background: none !important; box-shadow: none !important; }
      ms-autoscroll-container, ms-chat-session-view, ms-chat-view, .chat-view, ms-autoscroll-container > div {
        width: 100% !important; max-width: 100% !important;
        padding-left: 0 !important; padding-right: 0 !important;
        margin-left: 0 !important; margin-right: 0 !important;
        overflow-x: hidden !important; box-sizing: border-box !important;
        -webkit-mask-image: none !important; mask-image: none !important;
      }

      /* 2. FONT TIÊU ĐỀ & THÂN */
      header h1, header .title, ms-toolbar h1, ms-toolbar .title, .playground-header h1,
      ms-navbar .brand, nav .brand, mat-sidenav .brand, [data-pico-lib="Title"] {
        font-family: var(--font-display) !important; color: ${P.boldCol} !important;
      }
      header, ms-toolbar, nav, mat-sidenav, ms-run-settings, ms-right-side-panel {
        font-family: var(--font-ui) !important;
      }
      mat-icon, .material-symbols-outlined, .google-symbols, .mat-icon, [class*="icon"] {
        font-family: 'Material Symbols Outlined', 'Google Symbols', 'Material Icons' !important;
      }

      /* 3. PLAYGROUND HEADER, HAI THANH BÊN & TRANG HISTORY PC TRONG SUỐT KÍNH MỜ (CHỐNG MỜ NỀN CHÍNH) */
      ms-toolbar, header, .playground-header, ms-playground-header, [data-pico-pc="topbar"] {
        background: ${chromeGlassBg} !important;
        background-color: ${chromeGlassBg} !important;
        background-image: none !important;
        -webkit-backdrop-filter: blur(${blurPx}px) saturate(130%) !important;
        backdrop-filter: blur(${blurPx}px) saturate(130%) !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
      ms-toolbar > *, header > *, .playground-header > *, ms-playground-header > *, [data-pico-pc="topbar"] > *,
      ms-toolbar div:not(.grim-top-av), header div:not(.grim-top-av), [data-pico-pc="topbar"] div:not(.grim-top-av),
      [data-pico-pc="topbar"] section, [data-pico-pc="topbar"] ms-toolbar, [data-pico-pc="topbar"] header {
        background: transparent !important; background-color: transparent !important;
        box-shadow: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
      }
      ms-run-settings, ms-right-side-panel, .right-side-panel, mat-sidenav, .mat-drawer,
      [data-pico-pc="leftnav"], [data-pico-pc="rightpanel"] {
        background: ${sideGlassBg} !important;
        background-color: ${sideGlassBg} !important;
        -webkit-backdrop-filter: blur(${sideBlurPx}px) saturate(135%) !important;
        backdrop-filter: blur(${sideBlurPx}px) saturate(135%) !important;
        border-color: ${rgba(P.border, 0.35)} !important;
        box-shadow: 0 8px 28px rgba(0,0,0,0.45) !important;
      }
      ms-run-settings > div, ms-right-side-panel > div,
      [data-pico-pc="leftnav"] > div, [data-pico-pc="rightpanel"] > div {
        background: transparent !important; background-color: transparent !important;
      }
      ms-run-settings [class*="card"], ms-right-side-panel [class*="card"],
      ms-run-settings .mat-mdc-select-trigger, ms-right-side-panel .mat-mdc-select-trigger,
      [data-pico-pc="rightpanel"] [class*="card"] {
        background: ${rgba(P.bgCard, clamp(op * 0.55, 0.16, 0.65))} !important;
        background-color: ${rgba(P.bgCard, clamp(op * 0.55, 0.16, 0.65))} !important;
        border: 1px solid ${rgba(P.border, 0.32)} !important;
        border-radius: 10px !important;
      }
      /* Trang History trên Mobile (card) & PC (bảng table) */
      [data-pico-lib="card"], [data-pico-lib="seg"], [data-pico-lib="table"],
      ms-library table, ms-my-library table, table.mat-mdc-table, .mat-mdc-table, mat-table {
        background: ${vnBoxBg} !important; background-color: ${vnBoxBg} !important; ${blurCSS}
        border: 1px solid ${rgba(P.border, 0.38)} !important; border-radius: 12px !important; color: ${P.text} !important;
      }
      [data-pico-lib="table"] tr, [data-pico-lib="table"] td, [data-pico-lib="table"] th,
      ms-library tr, ms-library td, ms-library th,
      .mat-mdc-table tr, .mat-mdc-table td, .mat-mdc-table th,
      .mat-mdc-row, .mat-mdc-header-row, .mat-mdc-cell, .mat-mdc-header-cell {
        background: transparent !important; background-color: transparent !important;
        border-bottom-color: ${rgba(P.border, 0.18)} !important; color: ${P.text} !important;
      }
      [data-pico-lib="table"] tbody tr:hover, .mat-mdc-table tbody tr:hover, .mat-mdc-row:hover {
        background: ${rgba(P.pri, 0.14)} !important; background-color: ${rgba(P.pri, 0.14)} !important;
      }

      /* 4. BỎ HOÀN TOÀN KHUNG, NỀN & VẠCH NGĂN THỪA CỦA GGAI DẠNG CŨ — CHỈ GIỮ CHỮ LIỀN MẠCH */
      ms-chat-turn, ms-chat-turn.pico-user, ms-chat-turn:hover, ms-chat-turn:focus-within {
        position: relative !important; display: block !important; box-sizing: border-box !important;
        width: calc(100% - 16px) !important; max-width: min(860px, calc(100% - 16px)) !important;
        margin: 2px auto 8px auto !important; padding: 4px 12px 6px 12px !important;
        background: transparent !important; background-color: transparent !important; background-image: none !important;
        backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
        border: none !important; border-top: none !important; border-bottom: none !important;
        border-radius: 0 !important; box-shadow: none !important;
      }
      ms-chat-turn::before, ms-chat-turn::after,
      ms-chat-turn .chat-turn-container::before, ms-chat-turn .chat-turn-container::after,
      ms-chat-turn .turn-container::before, ms-chat-turn .turn-container::after { content: none !important; display: none !important; }
      ms-chat-turn > hr, ms-chat-turn > mat-divider, ms-chat-turn .turn-separator,
      ms-chat-turn .chat-turn-container > hr, ms-chat-turn .chat-turn-container > mat-divider,
      ms-chat-turn .turn-divider, ms-chat-turn .separator-line {
        display: none !important; height: 0 !important; margin: 0 !important; border: none !important;
      }
      ms-chat-turn .chat-turn-container, ms-chat-turn .turn-container,
      ms-chat-turn .user-prompt-container, ms-chat-turn .model-prompt-container {
        padding-top: 2px !important; padding-bottom: 2px !important;
        margin-top: 0 !important; margin-bottom: 0 !important;
        border-top: none !important; border-bottom: none !important;
      }
      ms-chat-turn.pico-thought-only, ms-chat-turn.pico-pruned, ms-chat-turn.grim-collapsed {
        display: none !important; content-visibility: hidden !important;
      }
      /* Ẩn cụm nút Edit/Delete/More mặc định ở đầu phản hồi (vẫn giữ trong DOM để click tự động) */
      ms-chat-turn .actions-container:not(ms-code-block *) {
        position: absolute !important; width: 1px !important; height: 1px !important;
        overflow: hidden !important; opacity: 0 !important; pointer-events: none !important;
      }
      /* Cụm nút Sửa / Copy / Xoá ở cuối mỗi phản hồi: chỉ hiện khi bấm vào khung, chữ nhỏ dạng code */
      .grim-turn-foot {
        display: none !important; align-items: center !important; justify-content: flex-end !important;
        gap: 5px !important; flex-wrap: wrap !important; margin-top: 6px !important; padding-top: 5px !important;
        border-top: 1px dashed ${rgba(P.border, 0.24)} !important; user-select: none !important;
      }
      ms-chat-turn.grim-turn-active > .grim-turn-foot,
      ms-chat-turn.grim-turn-editing > .grim-turn-foot {
        display: flex !important;
      }
      .grim-foot-btn {
        display: inline-flex !important; align-items: center !important; gap: 3px !important;
        padding: 2px 7px !important; border-radius: 5px !important;
        background: ${rgba(P.bgPanel, 0.52)} !important; color: ${P.muted} !important;
        border: 1px solid ${rgba(P.border, 0.34)} !important;
        font-family: var(--font-code) !important; font-size: 9.5px !important; font-weight: 700 !important;
        line-height: 1.35 !important; letter-spacing: 0.2px !important;
        cursor: pointer !important; touch-action: manipulation !important; transition: all 0.14s ease !important;
      }
      .grim-foot-btn:hover, .grim-foot-btn.is-on {
        background: ${rgba(P.pri, 0.24)} !important; color: ${P.text} !important; border-color: ${P.acc} !important;
      }
      .grim-foot-btn.is-del:hover {
        background: rgba(239, 68, 68, 0.22) !important; color: #FCA5A5 !important; border-color: rgba(239, 68, 68, 0.65) !important;
      }
      .grim-foot-btn svg {
        width: 10.5px !important; height: 10.5px !important; stroke: currentColor !important;
        fill: none !important; stroke-width: 2 !important; stroke-linecap: round !important; stroke-linejoin: round !important;
      }

      .grim-turn-speaker {
        display: ${CFG.showTurnSpeakers ? 'inline-flex' : 'none'} !important;
        align-items: center !important; gap: 7px !important; margin: 0 0 8px 0 !important;
        padding: 2px 10px 2px 3px !important; border-radius: 20px !important;
        background: ${rgba(P.bgPanel, 0.55)} !important; border: 1px solid ${rgba(P.acc, 0.45)} !important;
        font-family: var(--font-display) !important; font-size: 11.5px !important; font-weight: 700 !important; color: ${P.acc} !important;
      }
      .grim-turn-av {
        width: 22px !important; height: 22px !important; flex: 0 0 22px !important; border-radius: 50% !important;
        background-color: ${P.bgCard} !important; background-size: cover !important; background-position: center !important;
        border: 1.5px solid ${P.acc} !important;
      }

      ms-chat-turn .chat-turn-container, ms-chat-turn .turn-container, ms-chat-turn .turn-content,
      ms-chat-turn .model-prompt-container, ms-chat-turn .user-prompt-container,
      ms-chat-turn .user-chunk, ms-chat-turn ms-text-chunk, ms-chat-turn ms-cmark-node,
      ms-chat-turn [class*="bubble" i], ms-chat-turn [class*="message-bubble" i],
      ms-chat-turn .user-prompt-container > div:not([data-pico]):not(.actions-container),
      ms-chat-turn .chat-turn-container.user > div:not([data-pico]):not(.actions-container) {
        background: transparent !important; background-color: transparent !important;
        border: none !important; border-radius: 0 !important; box-shadow: none !important;
        max-width: 100% !important; width: 100% !important;
        padding-left: 0 !important; padding-right: 0 !important;
        margin-left: 0 !important; margin-right: 0 !important; box-sizing: border-box !important;
      }
      /* CĂN THẲNG HÀNG NỘI DUNG Ô USER VỚI CHỮ "User" VÀ PHẢN HỒI AI (SIÊU NHẸ, KHÔNG DÙNG :has() / *) */
      ms-chat-turn.pico-user .chat-turn-container,
      ms-chat-turn.pico-user .turn-container,
      ms-chat-turn.pico-user .turn-content,
      ms-chat-turn.pico-user .user-prompt-container,
      ms-chat-turn .chat-turn-container.user,
      ms-chat-turn .user-prompt-container {
        justify-content: flex-start !important;
        align-items: stretch !important;
        padding-left: 0 !important; padding-right: 0 !important;
        margin-left: 0 !important; margin-right: 0 !important;
      }
      ms-chat-turn.pico-user .user-prompt-container,
      ms-chat-turn.pico-user .user-chunk,
      ms-chat-turn.pico-user .turn-content,
      ms-chat-turn.pico-user ms-prompt-chunk,
      ms-chat-turn.pico-user ms-text-chunk,
      ms-chat-turn.pico-user ms-cmark-node,
      ms-chat-turn.pico-user p {
        background: transparent !important; background-color: transparent !important;
        border-radius: 0 !important; box-shadow: none !important;
        width: 100% !important; max-width: 100% !important;
        margin-left: 0 !important; margin-right: 0 !important;
        padding-left: 0 !important; padding-right: 0 !important;
        text-align: left !important; box-sizing: border-box !important;
      }

      
      /* BỘ ĐẾM SỐ CHAT (CHỈ ĐẾM PHẢN HỒI AI): RUY-BĂNG MÉP TRÊN THẲNG GẤP GIẤY, ĐỤC ~70%, GRADIENT MỊN & BÓNG SẮC NÉT HƠI TRONG SUỐT (HÌNH 3) */
      .grim-turn-no {
        display: ${CFG.showTurnNo ? 'inline-block' : 'none'} !important;
        position: absolute !important; top: -4px !important; right: 14px !important; z-index: 25 !important;
        background: transparent !important;
        filter: drop-shadow(2.5px 3px 1.2px rgba(0, 0, 0, ${P.dark ? '0.46' : '0.28'})) !important;
        pointer-events: none !important; user-select: none !important;
      }
      .grim-turn-no-body {
        position: relative !important;
        display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: flex-start !important;
        min-width: 44px !important; padding: 8px 9px 17px 9px !important; box-sizing: border-box !important;
        border-radius: 0 !important;
        clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%) !important;
        -webkit-clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%) !important;
        background-color: transparent !important;
        background-image:
          linear-gradient(180deg, rgba(0, 0, 0, 0.16) 0%, rgba(255, 255, 255, 0.22) 8%, rgba(255, 255, 255, 0) 20%, rgba(0, 0, 0, 0) 72%, rgba(0, 0, 0, 0.14) 100%),
          linear-gradient(142deg, ${rgba(ribLight, 0.72)} 0%, ${rgba(ribMid, 0.70)} 50%, ${rgba(ribDeep, 0.72)} 100%) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), inset 1px 0 0 rgba(255, 255, 255, 0.18), inset -1px 0 0 rgba(0, 0, 0, 0.14) !important;
        color: ${ribText} !important;
        line-height: 1.05 !important; text-align: center !important;
      }
      .grim-turn-no-body::before {
        content: "" !important; position: absolute !important; top: 0 !important; left: 0 !important; right: 0 !important; height: 3px !important;
        border-radius: 0 !important;
        background: linear-gradient(180deg, rgba(0, 0, 0, 0.22) 0%, rgba(255, 255, 255, 0.18) 100%) !important;
        pointer-events: none !important;
      }
      .grim-turn-no-num {
        position: relative !important; z-index: 1 !important;
        font-family: var(--font-display) !important;
        font-size: 17px !important; font-weight: 800 !important; letter-spacing: 0.4px !important; display: block !important;
        color: ${ribText} !important; -webkit-text-fill-color: ${ribText} !important;
        text-shadow: ${ribTextShadow} !important;
      }
      .grim-turn-no-sub {
        position: relative !important; z-index: 1 !important;
        font-family: var(--font-code) !important;
        font-size: 7.5px !important; font-weight: 800 !important; letter-spacing: 1px !important; opacity: 0.88 !important;
        margin-top: 3px !important; display: block !important; text-transform: uppercase !important;
        color: ${ribText} !important; -webkit-text-fill-color: ${ribText} !important;
      }
      html[data-grim-zen="1"] .grim-turn-no,
      ms-chat-turn.pico-user > .grim-turn-no,
      ms-chat-turn.grim-is-thought > .grim-turn-no,
      ms-chat-turn.pico-thought-only > .grim-turn-no { display: none !important; }

      /* 5. VĂN BẢN NỘI DUNG, INLINE CODE & KHỐI CODE / MARKDOWN */
      ms-chat-turn .turn-content,
      ms-chat-turn ms-cmark-node,
      ms-chat-turn p,
      ms-chat-turn li,
      ms-chat-turn blockquote {
        font-family: var(--font-ui) !important; font-size: var(--pico-fs) !important;
        line-height: var(--pico-lh) !important; letter-spacing: var(--pico-ls) !important; color: ${P.text} !important;
      }
      ms-chat-turn p, ms-chat-turn li { margin: 0 0 var(--pico-pg) 0 !important; }
      ms-chat-turn h1, ms-chat-turn h2, ms-chat-turn h3, ms-chat-turn h4 {
        font-family: var(--font-display) !important; color: ${P.boldCol} !important;
        margin: 0.7em 0 0.35em 0 !important; line-height: 1.28 !important;
      }

      html body :not(pre) > code:not(ms-code-block *),
      html body ms-chat-turn :not(pre) > code:not(ms-code-block *),
      html body ms-cmark-node :not(pre) > code:not(ms-code-block *),
      html body .grim-preview code, html body .pico-inline-code, html body .sl-inline-code, html body .inline-code {
        font-family: var(--font-code) !important; font-size: 0.86em !important; font-weight: 700 !important;
        background: ${rgba(P.codeCol, P.dark ? 0.16 : 0.11)} !important; background-color: ${rgba(P.codeCol, P.dark ? 0.16 : 0.11)} !important;
        color: ${P.codeCol} !important; -webkit-text-fill-color: ${P.codeCol} !important;
        padding: 1px 7px !important; margin: 0 2px !important;
        border: 1.2px solid ${rgba(P.codeCol, 0.55)} !important; border-radius: 5px !important;
        display: inline-block !important; line-height: 1.32 !important;
      }

      /* BLOCKQUOTE & MARKDOWN CODE: CHỈ 1 VIỀN DUY NHẤT, TRONG SUỐT MƯỢT */
      ms-chat-turn blockquote, ms-cmark-node blockquote {
        margin: 12px 0 !important; padding: 12px 14px !important;
        background: var(--grim-md-bg) !important;
        border: 1.5px solid ${rgba(P.mdBorder, 0.78)} !important; border-radius: 10px !important;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25) !important; color: ${P.text} !important;
      }
      ms-chat-turn blockquote::before, ms-chat-turn blockquote::after { content: none !important; display: none !important; }

      ms-code-block, .code-block:not(ms-code-block .code-block) {
        display: block !important; margin: 14px 0 !important;
        background: var(--grim-md-bg) !important; background-color: var(--grim-md-bg) !important;
        border: 1.5px solid ${rgba(P.mdBorder, 0.85)} !important; border-radius: 12px !important;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.28) !important; overflow: hidden !important;
        --mat-expansion-container-background-color: transparent !important;
        --mat-expansion-header-hover-state-layer-color: transparent !important;
      }
      ms-code-block .code-block,
      ms-code-block mat-expansion-panel,
      ms-code-block mat-expansion-panel-header,
      ms-code-block .code-block-header,
      ms-code-block .mat-expansion-panel-body,
      ms-code-block .mat-expansion-panel-content,
      ms-code-block > *,
      ms-code-block div,
      ms-code-block pre, ms-code-block code {
        background: transparent !important; background-color: transparent !important;
        border: none !important; box-shadow: none !important;
      }
      ms-code-block mat-expansion-panel-header,
      ms-code-block .mat-expansion-panel-header,
      ms-code-block .code-block-header,
      ms-code-block [class*="header" i],
      .code-block .code-block-header {
        position: relative !important; top: auto !important; bottom: auto !important;
        left: auto !important; right: auto !important; transform: none !important;
        z-index: 1 !important; height: auto !important; min-height: 36px !important;
        border-bottom: none !important;
      }
      ms-code-block .mat-expansion-panel-body,
      ms-code-block .mat-expansion-panel-content,
      ms-code-block pre {
        position: static !important; transform: none !important; margin-top: 0 !important;
      }
      ms-code-block .code-block-header::before, .code-block-header::before { content: none !important; display: none !important; }

      html body pre, html body pre *,
      html body ms-code-block *:not(mat-icon):not(.material-symbols-outlined):not(.google-symbols):not([class*="icon"]),
      html body .code-block *:not(mat-icon):not(.material-symbols-outlined):not(.google-symbols):not([class*="icon"]) {
        font-family: var(--font-code) !important; letter-spacing: 0px !important;
        color: ${P.text} !important; -webkit-text-fill-color: ${P.text} !important;
      }
      html body pre, html body pre *,
      ms-code-block pre, ms-code-block code, ms-code-block pre *, ms-code-block code *,
      .code-block pre, .code-block code, .code-block pre *, .code-block code * {
        font-size: 11.5px !important; font-weight: 500 !important; line-height: 1.55 !important;
      }

      ${buildEmphCSS(P)}

      /* 6. Ô NHẬP PROMPT KIỂU HỘP THOẠI VISUAL NOVEL TRONG SUỐT KÍNH MỜ (CHUẨN HÌNH 2 Y2K) */
      ms-prompt-box, .prompt-box, section.prompt-input, ms-chat-dock {
        padding: 0 6px 6px 6px !important; box-sizing: border-box !important;
        background: transparent !important; background-color: transparent !important;
        border: none !important; outline: none !important; box-shadow: none !important;
      }
      ms-prompt-input:has(.prompt-box-container), .prompt-input-wrapper:has(.prompt-box-container) {
        background: transparent !important; background-color: transparent !important;
        border: none !important; outline: none !important; box-shadow: none !important;
        padding: 0 !important; margin: 0 !important;
      }
      .prompt-box-container,
      ms-prompt-input:not(:has(.prompt-box-container)),
      .prompt-input-wrapper:not(:has(.prompt-box-container)) {
        position: relative !important; display: block !important;
        width: 100% !important; max-width: min(860px, 100%) !important;
        margin: ${CFG.castPos === 'prompt' ? '18px' : '6px'} auto 4px auto !important; padding: ${CFG.castPos === 'prompt' ? '28px' : '10px'} 14px 10px 14px !important; box-sizing: border-box !important;
        background: ${vnBoxBg} !important;
        background-color: ${vnBoxBg} !important;
        ${blurCSS}
        border: 1.5px solid ${rgba(P.acc, 0.72)} !important;
        outline: 1px solid ${rgba(P.pri, 0.38)} !important;
        outline-offset: -5px !important;
        border-radius: 12px !important;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22) !important;
        overflow: visible !important;
      }
      .prompt-box-container::before, .prompt-box-container::after,
      .prompt-input-wrapper::before, .prompt-input-wrapper::after,
      ms-prompt-input::before, ms-prompt-input::after { content: none !important; display: none !important; }
      .prompt-box-container > div:not(.grim-vn-cast),
      .prompt-input-wrapper > div:not(.grim-vn-cast),
      .prompt-box-container form,
      .prompt-box-container textarea {
        background: transparent !important; background-color: transparent !important;
      }

      .grim-vn-cast {
        position: absolute !important; top: -20px !important; left: 14px !important; right: 14px !important;
        display: flex !important; align-items: center !important; justify-content: space-between !important;
        gap: 8px !important; pointer-events: none !important; z-index: 15 !important;
      }
      .grim-vn-actor {
        display: inline-flex !important; align-items: center !important; gap: 7px !important;
        padding: 3px 10px 3px 4px !important;
        background: ${rgba(P.bgCard, clamp(op + 0.18, 0.45, 0.92))} !important;
        ${blurCSS}
        border: 1.5px solid ${P.acc} !important; border-radius: 8px !important;
        box-shadow: 0 3px 10px rgba(0,0,0,0.22) !important; max-width: 46% !important;
      }
      .grim-vn-actor.is-ai { flex-direction: row-reverse !important; padding: 3px 4px 3px 10px !important; border-color: ${P.pri} !important; }
      .grim-vn-portrait {
        width: 28px !important; height: 28px !important; flex: 0 0 28px !important; border-radius: 6px !important;
        background-color: ${P.bgPanel} !important; background-size: cover !important; background-position: center !important;
        border: 1.5px solid ${P.acc} !important;
      }
      .grim-vn-actor.is-ai .grim-vn-portrait { border-color: ${P.pri} !important; }
      .grim-vn-tag {
        font-family: var(--font-display) !important; font-size: 11.5px !important; font-weight: 700 !important;
        color: ${P.text} !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;
      }
      .grim-vn-tag small {
        display: block !important; font-family: var(--font-code) !important; font-size: 8.5px !important; font-weight: 700 !important;
        opacity: 0.72 !important; color: ${P.acc} !important; line-height: 1 !important; margin-bottom: 1px !important;
      }
      .grim-vn-actor.is-ai .grim-vn-tag { text-align: right !important; }
      .grim-vn-actor.is-ai .grim-vn-tag small { color: ${P.pri} !important; }

      button.run-button, ms-run-button button {
        background: ${P.pri} !important; color: ${P.headerText} !important;
        border: 1.5px solid ${P.acc} !important; border-radius: 8px !important;
        font-family: var(--font-code) !important; font-size: 11.5px !important; font-weight: 800 !important; padding: 6px 14px !important;
      }

      /* 7. SHORTCUT, KHO LỆNH & KAOMOJI TRONG SUỐT (NÚT & BẢNG ĐỘC LẬP, KHÔNG BỊ CHẠY XUỐNG DƯỚI) */
      .pico-qa-fab {
        position: fixed !important; left: ${CFG.oocX}px; top: ${initOocY}px; z-index: 2147482005 !important;
        width: 38px !important; height: 38px !important; border-radius: 10px !important; padding: 0 !important;
        cursor: grab !important; touch-action: none !important; user-select: none !important;
        display: ${CFG.showOocBar ? 'inline-flex' : 'none'} !important; align-items: center !important; justify-content: center !important;
        background: ${rgba(P.bgCard, Math.max(0.45, op))} !important; color: ${P.acc} !important; ${blurCSS}
        border: 1.8px solid ${P.acc} !important; box-shadow: 0 4px 12px rgba(0,0,0,0.3) !important;
        font-family: var(--font-code) !important; font-size: 15px !important; font-weight: 900 !important;
      }
      .pico-qa-badge {
        position: absolute !important; top: -5px !important; right: -5px !important; min-width: 16px !important; height: 16px !important; padding: 0 4px !important;
        border-radius: 6px !important; background: ${P.pri} !important; color: ${P.headerText} !important;
        font-family: var(--font-code) !important; font-size: 9.5px !important; font-weight: 800 !important; line-height: 16px !important;
      }
      .pico-qa-panel {
        position: fixed !important; z-index: 2147482010 !important;
        display: none !important; flex-direction: column !important; gap: 8px !important;
        width: min(352px, calc(100vw - 24px)) !important; max-height: min(60vh, 450px) !important; padding: 11px !important;
        box-sizing: border-box !important; overflow: hidden !important;
        background: ${panelSolidBg} !important; background-color: ${panelSolidBg} !important;
        backdrop-filter: blur(18px) saturate(145%) !important; -webkit-backdrop-filter: blur(18px) saturate(145%) !important;
        border: 1.8px solid ${P.acc} !important; border-radius: 12px !important; box-shadow: 0 14px 36px rgba(0,0,0,0.52) !important;
      }
      .pico-qa-panel.is-open { display: flex !important; }
      .pico-ooc-head { flex: 0 0 auto !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; cursor: grab !important; touch-action: none !important; user-select: none !important; }
      .pico-ooc-title { font-family: var(--font-code) !important; font-size: 11px !important; font-weight: 800 !important; color: ${P.acc} !important; }
      .pico-ooc-tools { display: flex !important; align-items: center !important; gap: 4px !important; }
      .pico-ib {
        width: 26px !important; height: 26px !important; padding: 0 !important;
        display: inline-flex !important; align-items: center !important; justify-content: center !important;
        background: ${rgba(P.bgPanel, 0.75)} !important; color: ${P.text} !important;
        border: 1px solid ${rgba(P.border, 0.55)} !important; border-radius: 6px !important;
        font-family: var(--font-code) !important; font-size: 12px !important; font-weight: 800 !important; cursor: pointer !important;
      }
      .pico-ib.active { background: ${P.acc} !important; color: #12101F !important; }
      .pico-ooc-chips { display: flex !important; flex-wrap: wrap !important; gap: 6px !important; overflow-y: auto !important; max-height: 30vh !important; }
      .pico-chip { display: inline-flex !important; align-items: center !important; background: ${rgba(P.bgPanel, 0.7)} !important; border: 1px solid ${rgba(P.border, 0.55)} !important; border-radius: 6px !important; }
      .pico-chip.is-on { background: ${rgba(P.acc, 0.22)} !important; border-color: ${P.acc} !important; }
      .pico-chip-btn { background: transparent !important; border: none !important; color: ${P.text} !important; padding: 5px 10px !important; font-family: var(--font-ui) !important; font-size: 12px !important; font-weight: 600 !important; cursor: pointer !important; }
      .pico-chip-del { width: 18px !important; height: 18px !important; margin-right: 4px !important; padding: 0 !important; border-radius: 4px !important; border: 1px solid ${P.border} !important; background: ${P.bgCard} !important; color: ${P.acc} !important; font-size: 10px !important; cursor: pointer !important; }
      .pico-subtabs { flex: 0 0 auto !important; display: flex !important; gap: 5px !important; }
      .pico-subtab {
        flex: 1 !important; padding: 5px 6px !important; border-radius: 7px !important; white-space: nowrap !important;
        border: 1px solid ${rgba(P.border, 0.45)} !important; background: ${rgba(P.bgPanel, 0.6)} !important;
        color: ${P.muted} !important; font-family: var(--font-ui) !important; font-size: 11px !important; font-weight: 700 !important;
        cursor: pointer !important; text-align: center !important;
      }
      .pico-subtab.is-on {
        background: ${rgba(P.acc, 0.22)} !important; border-color: ${P.acc} !important; color: ${P.text} !important;
      }
      .grim-kao-search {
        flex: 1 1 auto !important; min-width: 0 !important; width: 100% !important; padding: 6px 9px !important; border-radius: 7px !important;
        border: 1px solid ${rgba(P.border, 0.5)} !important; background: ${rgba(P.bgPanel, 0.78)} !important;
        color: ${P.text} !important; font-family: var(--font-ui) !important; font-size: 11.5px !important; box-sizing: border-box !important;
      }
      .grim-kao-cats {
        flex: 1 1 0 !important; min-width: 0 !important; display: flex !important; flex-wrap: nowrap !important; align-items: center !important;
        min-height: 30px !important; overflow-x: auto !important; overflow-y: hidden !important;
        gap: 5px !important; padding: 2px 0 4px 0 !important; scrollbar-width: none !important;
      }
      .grim-kao-cats::-webkit-scrollbar { display: none !important; }
      .grim-kao-cat {
        flex: 0 0 auto !important; display: inline-flex !important; align-items: center !important; gap: 4px !important;
        padding: 4px 9px !important; border-radius: 999px !important; white-space: nowrap !important; line-height: 1.2 !important;
        border: 1px solid ${rgba(P.border, 0.45)} !important; background: ${rgba(P.bgPanel, 0.72)} !important; color: ${P.text} !important;
        font-family: var(--font-ui) !important; font-size: 10.5px !important; font-weight: 700 !important; cursor: pointer !important;
      }
      .grim-kao-cat i { width: 6px !important; height: 6px !important; border-radius: 50% !important; display: inline-block !important; flex: none !important; }
      .grim-kao-cat em { font-style: normal !important; opacity: 0.68 !important; font-size: 9.5px !important; }
      .grim-kao-cat.is-on { background: ${rgba(P.acc, 0.25)} !important; border-color: ${P.acc} !important; color: ${P.acc} !important; }
      .grim-kao-grid {
        flex: 1 1 auto !important; min-height: 110px !important; max-height: 30vh !important;
        display: grid !important; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)) !important;
        align-content: start !important; gap: 5px !important; overflow-y: auto !important; padding-right: 2px !important;
      }
      .grim-kao-item {
        padding: 7px 5px !important; border-radius: 7px !important; border: 1px solid ${rgba(P.border, 0.4)} !important;
        background: ${rgba(P.bgPanel, 0.7)} !important; color: ${P.text} !important;
        font-family: system-ui, -apple-system, sans-serif !important; font-size: 12px !important; line-height: 1.25 !important;
        text-align: center !important; cursor: pointer !important; word-break: break-word !important; white-space: pre-wrap !important;
      }
      .grim-kao-item.is-wide { grid-column: span 2 !important; font-family: var(--font-code) !important; font-size: 11px !important; }
      .grim-kao-item:hover { background: ${rgba(P.acc, 0.22)} !important; border-color: ${P.acc} !important; }

      /* ẨN THANH CUỘN DÀI MẶC ĐỊNH KHI DÙNG THANH TRƯỢT TỪNG MỤC (HỖ TRỢ FIREFOX + CHROME/SAFARI) */
      html[data-grim-scrubber="1"],
      html[data-grim-scrubber="1"] body,
      html[data-grim-scrubber="1"] ms-autoscroll-container,
      html[data-grim-scrubber="1"] ms-autoscroll-container > div,
      html[data-grim-scrubber="1"] ms-chat-session-view,
      html[data-grim-scrubber="1"] ms-chat-view,
      html[data-grim-scrubber="1"] .chat-view,
      html[data-grim-scrubber="1"] mat-sidenav-content,
      html[data-grim-scrubber="1"] .mat-drawer-content,
      html[data-grim-scrubber="1"] ms-playground,
      html[data-grim-scrubber="1"] main,
      html[data-grim-scrubber="1"] [data-grim-main-scroll="1"] {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      html[data-grim-scrubber="1"]::-webkit-scrollbar,
      html[data-grim-scrubber="1"] body::-webkit-scrollbar,
      html[data-grim-scrubber="1"] ms-autoscroll-container::-webkit-scrollbar,
      html[data-grim-scrubber="1"] ms-autoscroll-container > div::-webkit-scrollbar,
      html[data-grim-scrubber="1"] ms-chat-session-view::-webkit-scrollbar,
      html[data-grim-scrubber="1"] ms-chat-view::-webkit-scrollbar,
      html[data-grim-scrubber="1"] .chat-view::-webkit-scrollbar,
      html[data-grim-scrubber="1"] mat-sidenav-content::-webkit-scrollbar,
      html[data-grim-scrubber="1"] .mat-drawer-content::-webkit-scrollbar,
      html[data-grim-scrubber="1"] ms-playground::-webkit-scrollbar,
      html[data-grim-scrubber="1"] main::-webkit-scrollbar,
      html[data-grim-scrubber="1"] [data-grim-main-scroll="1"]::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }

      /* THANH TRƯỢT TỪNG PHẢN HỒI CHO MOBILE (BÊN PHẢI, THƯA DỄ BẤM, TỰ ẨN KHI ĐỂ YÊN) */
      #grim-scrubber {
        position: fixed !important; right: 2px !important; left: auto !important; top: 76px !important; bottom: 138px !important;
        width: 26px !important; z-index: 2147481900 !important;
        display: none !important; flex-direction: column !important; align-items: flex-end !important; justify-content: center !important;
        gap: 14px !important; padding: 8px 4px 8px 10px !important; box-sizing: border-box !important;
        touch-action: none !important; user-select: none !important; cursor: pointer !important;
        opacity: 0 !important; transition: opacity 0.35s ease !important;
      }
      #grim-scrubber.is-vis { display: flex !important; }
      #grim-scrubber.is-awake { opacity: 1 !important; }
      .grim-scrub-tick {
        width: 8px !important; height: 2.5px !important; border-radius: 3px !important; flex: none !important;
        background: ${rgba(P.text, 0.38)} !important; pointer-events: none !important;
        transition: width 0.12s ease, background 0.12s ease !important;
      }
      .grim-scrub-tick.is-user { width: 5.5px !important; background: ${rgba(P.acc, 0.50)} !important; }
      .grim-scrub-tick.is-active { width: 15px !important; height: 3px !important; background: ${P.acc} !important; box-shadow: 0 0 6px ${rgba(P.acc, 0.72)} !important; }
      #grim-scrub-tip {
        position: fixed !important; right: 34px !important; left: auto !important; z-index: 2147482600 !important;
        max-width: min(260px, calc(100vw - 56px)) !important; padding: 9px 12px !important;
        border-radius: 10px !important; background: ${rgba(P.bgCard, 0.94)} !important; ${blurCSS}
        border: 1.5px solid ${P.acc} !important; box-shadow: 0 10px 26px rgba(0,0,0,0.5) !important;
        color: ${P.text} !important; font-family: var(--font-ui) !important; font-size: 12px !important; line-height: 1.4 !important;
        pointer-events: none !important; display: none !important;
      }
      #grim-scrub-tip.is-show { display: block !important; }
      #grim-scrub-tip b { display: block !important; font-family: var(--font-code) !important; font-size: 10.5px !important; color: ${P.acc} !important; margin-bottom: 3px !important; }
      #grim-toast {
        position: fixed !important; left: 50% !important; bottom: 88px !important; transform: translate(-50%, 10px) !important;
        z-index: 2147483500 !important; padding: 8px 15px !important; border-radius: 999px !important;
        background: ${P.bgCard} !important; color: ${P.acc} !important; border: 1.5px solid ${P.acc} !important;
        font-family: var(--font-ui) !important; font-size: 12px !important; font-weight: 700 !important;
        box-shadow: 0 8px 24px rgba(0,0,0,0.45) !important; opacity: 0 !important; pointer-events: none !important;
        transition: opacity 0.18s ease, transform 0.18s ease !important; max-width: 88vw !important; text-align: center !important;
      }
      #grim-toast.is-show { opacity: 1 !important; transform: translate(-50%, 0) !important; }
      .grim-th-prog { height: 7px !important; border-radius: 99px !important; background: ${rgba(P.pri, 0.22)} !important; overflow: hidden !important; margin: 6px 0 !important; }
      .grim-th-prog i { display: block !important; height: 100% !important; width: 0% !important; background: ${P.acc} !important; transition: width 0.2s ease !important; }
      .grim-th-list { max-height: 190px !important; overflow-y: auto !important; border: 1px solid ${bookLine} !important; border-radius: 8px !important; padding: 5px !important; margin-top: 6px !important; background: ${bookPage} !important; }
      .grim-th-item { display: flex !important; align-items: center !important; gap: 6px !important; padding: 4px 5px !important; font-size: 11px !important; border-bottom: 1px dashed ${bookLine} !important; cursor: pointer !important; }
      .grim-th-item:last-child { border-bottom: none !important; }
      .grim-cmd-list { display: flex !important; flex-direction: column !important; gap: 5px !important; overflow-y: auto !important; max-height: 25vh !important; padding-right: 2px !important; }
      .grim-cmd-row {
        display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        padding: 6px 8px !important; border-radius: 7px !important; border: 1px solid ${rgba(P.border, 0.42)} !important;
        background: ${rgba(P.bgPanel, 0.72)} !important;
      }
      .grim-cmd-info { min-width: 0 !important; flex: 1 !important; cursor: pointer !important; }
      .grim-cmd-name { font-family: var(--font-ui) !important; font-size: 11.5px !important; font-weight: 700 !important; color: ${P.text} !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      .grim-cmd-prev { font-size: 10px !important; color: ${P.muted} !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; margin-top: 1px !important; }
      .grim-cmd-acts { display: flex !important; align-items: center !important; gap: 4px !important; flex: none !important; }
      #grim-upd-bar {
        position: fixed !important; top: 10px !important; left: 50% !important; transform: translateX(-50%) !important;
        z-index: 2147482450 !important; display: flex !important; align-items: center !important; gap: 7px !important;
        padding: 5px 8px 5px 13px !important; max-width: calc(100vw - 24px) !important; border-radius: 999px !important;
        background: ${rgba(P.bgCard, 0.94)} !important; ${blurCSS} border: 1.5px solid ${P.acc} !important;
        box-shadow: 0 8px 24px rgba(0,0,0,0.45) !important; color: ${P.text} !important;
        font-family: var(--font-ui) !important; font-size: 11.5px !important; font-weight: 700 !important; box-sizing: border-box !important;
      }
      #grim-upd-bar span { overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; }
      #grim-ann-bar {
        position: fixed !important; top: 10px !important; left: 50% !important; transform: translateX(-50%) !important;
        z-index: 2147482445 !important; display: flex !important; align-items: center !important; gap: 7px !important;
        padding: 5px 8px 5px 13px !important; max-width: calc(100vw - 24px) !important; border-radius: 999px !important;
        background: ${rgba(P.bgCard, 0.95)} !important; ${blurCSS} border: 1.5px solid ${P.pri} !important;
        box-shadow: 0 8px 24px rgba(0,0,0,0.42) !important; color: ${P.text} !important;
        font-family: var(--font-ui) !important; font-size: 11.5px !important; font-weight: 700 !important; box-sizing: border-box !important;
      }
      #grim-ann-bar span { overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; }
      .grim-ann-item.is-new { border-left: 3.5px solid ${P.acc} !important; }
      .grim-sys-freeze-bar {
        display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; flex-wrap: wrap !important;
        padding: 7px 10px !important; margin: 4px 0 6px 0 !important; border-radius: 10px !important;
        background: ${rgba(P.bgCard, 0.92)} !important; border: 1.3px dashed ${P.acc} !important; color: ${P.text} !important;
        font-family: var(--font-code) !important; font-size: 10.5px !important; font-weight: 700 !important;
      }
      [data-grim-sys-frozen="1"] textarea {
        display: none !important; height: 0 !important; contain: strict !important; content-visibility: hidden !important;
      }
      html[data-grim-turbo="1"] ms-chat-turn:not(.pico-thought-only):not(.pico-pruned):not(.grim-collapsed) {
        content-visibility: auto !important; contain: layout style !important; contain-intrinsic-size: auto 220px !important;
      }
      html[data-grim-turbo="1"] ms-right-side-panel, html[data-grim-turbo="1"] ms-run-settings {
        contain: layout style !important; transition: none !important; animation: none !important;
      }

      /* 8. NÚT NỔI CUỐN SÁCH PIXEL */
      #grim-fab {
        position: fixed !important; left: ${CFG.fabX}px; top: ${CFG.fabY}px; z-index: 2147483640 !important;
        width: 44px !important; height: 44px !important; border-radius: 12px 6px 12px 6px !important;
        background-color: ${rgba(P.bgCard, 0.88)} !important; background-image: ${svg.bookFabSVG} !important;
        background-size: 32px 32px !important; background-repeat: no-repeat !important; background-position: center !important;
        border: 2px solid ${bookGold} !important; box-shadow: 0 5px 14px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.2) !important;
        cursor: grab !important; touch-action: none !important; user-select: none !important; image-rendering: pixelated !important;
      }

      /* 9. CUỐN SỔ TAY ĐIỀU KHIỂN PIXEL */
      #grim-modal-backdrop, .grim-submodal-backdrop {
        position: fixed !important; inset: 0 !important; z-index: 2147483645 !important;
        background: rgba(6, 7, 16, 0.72) !important; backdrop-filter: blur(6px) !important;
        display: none !important; align-items: center !important; justify-content: center !important; padding: 10px !important;
      }
      #grim-modal-backdrop.open, .grim-submodal-backdrop.open { display: flex !important; }

      .grim-book-shell {
        position: relative !important; display: flex !important; align-items: stretch !important;
        width: min(460px, 97vw) !important; max-height: 90vh !important; color: ${P.text} !important; font-family: var(--font-ui) !important;
      }
      .grim-book-cover {
        flex: 1 !important; min-width: 0 !important; display: flex !important; flex-direction: column !important;
        background: ${bookLeather} !important; border: 3px solid ${bookLeatherEdge} !important;
        border-radius: 10px 6px 6px 10px !important; padding: 7px 7px 7px 14px !important;
        box-shadow: inset 6px 0 0 rgba(0,0,0,0.28), inset 0 0 0 2px ${rgba(bookGold, 0.55)}, 0 20px 50px rgba(0,0,0,0.7) !important;
        position: relative !important; overflow: hidden !important;
      }
      .grim-book-cover::before, .grim-book-cover::after {
        content: "" !important; position: absolute !important; left: 2px !important; width: 12px !important; height: 12px !important;
        background: ${bookGold} !important; border: 1.5px solid ${bookLeatherEdge} !important; pointer-events: none !important; z-index: 4 !important;
      }
      .grim-book-cover::before { top: 2px !important; border-radius: 6px 0 4px 0 !important; }
      .grim-book-cover::after { bottom: 2px !important; border-radius: 0 4px 0 6px !important; }

      .grim-book-page {
        flex: 1 !important; min-height: 0 !important; display: flex !important; flex-direction: column !important;
        background: ${bookPage} !important;
        background-image: repeating-linear-gradient(to bottom, transparent 0 25px, ${rgba(P.pri, 0.06)} 25px 26px) !important;
        border: 2px solid ${bookLeatherEdge} !important; border-radius: 4px !important;
        box-shadow: inset 8px 0 12px -8px rgba(0,0,0,0.38) !important; overflow: hidden !important;
      }
      .grim-page-head {
        display: flex !important; align-items: center !important; justify-content: space-between !important;
        padding: 7px 10px !important; background: ${rgba(P.pri, P.dark ? 0.26 : 0.18)} !important;
        border-bottom: 2px solid ${bookLine} !important;
        font-family: var(--font-display) !important; font-size: 13px !important; font-weight: 700 !important; color: ${P.boldCol} !important;
      }
      .grim-close-x {
        width: 24px !important; height: 24px !important; padding: 0 !important; border-radius: 5px !important;
        border: 1.5px solid ${bookLine} !important; background: ${bookPageCard} !important; color: ${P.text} !important;
        font-family: var(--font-code) !important; font-weight: 900 !important; cursor: pointer !important;
      }
      .grim-page-body {
        flex: 1 !important; overflow-y: auto !important; padding: 9px !important; max-height: 64vh !important;
        display: flex !important; flex-direction: column !important; gap: 9px !important;
      }
      .grim-page-foot {
        padding: 7px 9px !important; border-top: 1.5px dashed ${bookLine} !important;
        background: ${rgba(P.pri, 0.08)} !important; display: flex !important; gap: 6px !important; align-items: center !important;
      }

      .grim-side-tabs { display: flex !important; flex-direction: column !important; gap: 6px !important; padding-top: 22px !important; margin-left: -3px !important; z-index: 3 !important; }
      .grim-side-tab {
        width: 38px !important; min-height: 44px !important; padding: 6px 2px !important;
        border: 2px solid ${bookLeatherEdge} !important; border-left: none !important; border-radius: 0 9px 9px 0 !important;
        display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
        gap: 2px !important; cursor: pointer !important; font-size: 15px !important; color: #1E182A !important;
        box-shadow: 2px 3px 0 rgba(0,0,0,0.32) !important; transition: transform 0.12s ease, width 0.12s ease !important;
      }
      .grim-side-tab small { font-family: var(--font-code) !important; font-size: 8px !important; font-weight: 900 !important; }
      .grim-side-tab[data-idx="0"] { background: #F5C2D1 !important; }
      .grim-side-tab[data-idx="1"] { background: #C8E6C9 !important; }
      .grim-side-tab[data-idx="2"] { background: #C5CAE9 !important; }
      .grim-side-tab[data-idx="3"] { background: #FFE0B2 !important; }
      .grim-side-tab.active { width: 44px !important; box-shadow: 3px 3px 0 rgba(0,0,0,0.45), inset 0 0 0 2px #FFFFFF !important; font-weight: 900 !important; }

      .grim-card { background: ${bookPageCard} !important; border: 1.5px solid ${bookLine} !important; border-radius: 8px !important; padding: 9px 10px !important; box-sizing: border-box !important; max-width: 100% !important; }
      .grim-card-title {
        font-family: var(--font-code) !important; font-size: 10.5px !important; font-weight: 900 !important;
        color: ${P.boldCol} !important; margin: 0 0 7px 0 !important; text-transform: uppercase !important;
        display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
      }
      .grim-select, .grim-input {
        width: 100% !important; padding: 6px 8px !important; background: ${bookPage} !important; color: ${P.text} !important;
        border: 1.5px solid ${bookLine} !important; border-radius: 6px !important;
        font-family: var(--font-ui) !important; font-size: 11.5px !important; font-weight: 600 !important; box-sizing: border-box !important;
      }
      .grim-btn {
        padding: 6px 8px !important; border-radius: 6px !important; background: ${bookPage} !important; color: ${P.text} !important;
        border: 1.5px solid ${bookLine} !important; font-family: var(--font-ui) !important; font-size: 11.5px !important; font-weight: 700 !important;
        cursor: pointer !important; text-align: center !important;
      }
      .grim-btn.on { background: ${P.pri} !important; color: ${P.headerText} !important; border-color: ${P.acc} !important; font-weight: 800 !important; }
      .grim-step-btn {
        width: 28px !important; height: 28px !important; padding: 0 !important; border-radius: 6px !important;
        background: ${bookPage} !important; color: ${P.text} !important; border: 1.5px solid ${bookLine} !important;
        font-family: var(--font-code) !important; font-size: 14px !important; font-weight: 900 !important; cursor: pointer !important; flex: 0 0 28px !important;
      }
      .grim-badge {
        padding: 3px 6px !important; border-radius: 6px !important; background: ${bookPage} !important; border: 1.5px solid ${bookLine} !important;
        color: ${P.boldCol} !important; font-family: var(--font-code) !important; font-size: 10px !important; font-weight: 800 !important; min-width: 40px !important; text-align: center !important;
      }
      .grim-save-btn {
        width: 100% !important; padding: 8px !important; border-radius: 7px !important;
        background: ${P.pri} !important; color: ${P.headerText} !important; border: 2px solid ${bookGold} !important;
        font-family: var(--font-display) !important; font-size: 13px !important; font-weight: 800 !important; cursor: pointer !important;
      }

      .grim-font-list { display: flex !important; flex-direction: column !important; gap: 5px !important; max-height: 152px !important; overflow-y: auto !important; padding: 2px !important; }
      .grim-font-item {
        display: flex !important; align-items: center !important; justify-content: space-between !important;
        width: 100% !important; padding: 7px 11px !important; border-radius: 8px !important;
        background: ${bookPage} !important; color: ${P.text} !important; border: 1.5px solid ${bookLine} !important;
        font-size: 14px !important; text-align: left !important; cursor: pointer !important;
      }
      .grim-font-item.on { border: 2px solid ${P.acc} !important; background: ${rgba(P.pri, P.dark ? 0.24 : 0.15)} !important; font-weight: 700 !important; }

      .grim-live-demo {
        margin-top: 4px !important; padding: 24px 10px 10px 10px !important;
        border: 1.5px solid ${bookLine} !important; border-radius: 8px !important;
        background-color: ${P.bgMain} !important; background-image: ${bg.img} !important;
        background-size: ${bg.size} !important; background-position: ${bg.pos} !important; position: relative !important;
      }
      .grim-demo-vn {
        position: relative !important; padding: 14px 10px 8px 10px !important;
        background: ${vnBoxBg} !important; ${blurCSS} border: 1.5px solid ${P.acc} !important; border-radius: 8px !important;
        color: ${P.text} !important; font-size: 11.5px !important;
      }
      .grim-preview {
        margin-top: 8px !important; padding: 10px 12px !important; background: ${bookPage} !important;
        border: 1.5px dashed ${P.acc} !important; border-radius: 8px !important;
        font-family: var(--font-ui) !important; font-size: var(--pico-fs) !important;
        line-height: var(--pico-lh) !important; letter-spacing: var(--pico-ls) !important; color: ${P.text} !important;
      }

      .grim-av-grid { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 8px !important; margin-top: 8px !important; }
      .grim-av-box { display: flex !important; flex-direction: column !important; align-items: center !important; gap: 5px !important; padding: 8px 6px !important; border: 1.5px dashed ${bookLine} !important; border-radius: 8px !important; }
      .grim-av-circle { position: relative !important; width: 46px !important; height: 46px !important; border-radius: 8px !important; background-color: ${bookPage} !important; background-position: center !important; background-size: cover !important; border: 2px solid ${P.acc} !important; }
      .grim-av-circle.is-empty::after { content: "+" !important; position: absolute !important; inset: 0 !important; display: flex !important; align-items: center !important; justify-content: center !important; font-size: 20px !important; opacity: 0.45 !important; }
      .grim-stats-grid { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; margin: 10px 0 !important; }
      .grim-stat-cell { padding: 8px 4px !important; text-align: center !important; background: ${bookPage} !important; border: 1.5px solid ${bookLine} !important; border-radius: 6px !important; }
      .grim-stat-cell b { display: block !important; font-family: var(--font-code) !important; font-size: 14px !important; color: ${P.boldCol} !important; }
      .grim-stat-cell small { display: block !important; margin-top: 2px !important; font-size: 9px !important; color: ${P.muted} !important; }
      .grim-danger-zone { margin-top: 10px !important; padding: 10px !important; border: 1.5px dashed ${P.acc} !important; border-radius: 8px !important; background: ${rgba(P.acc, 0.12)} !important; }
      .grim-cp-swatches { display: grid !important; grid-template-columns: repeat(6, 1fr) !important; gap: 6px !important; margin: 8px 0 !important; }
      .grim-cp-sw {
        height: 28px !important; border-radius: 7px !important; border: 2px solid rgba(255,255,255,0.22) !important;
        cursor: pointer !important; box-shadow: inset 0 0 0 1px rgba(0,0,0,0.22) !important; padding: 0 !important;
      }
      .grim-cp-sw.is-on { border: 2.5px solid ${P.acc} !important; transform: scale(1.06) !important; box-shadow: 0 0 0 2px rgba(255,255,255,0.75) !important; }
      .grim-cp-hue {
        width: 100% !important; height: 14px !important; border-radius: 999px !important; appearance: none !important; -webkit-appearance: none !important;
        background: linear-gradient(90deg, #ff6b6b 0%, #ffd93d 17%, #6bcb77 33%, #4dd0e1 50%, #6b8cff 67%, #c77dff 83%, #ff6b9d 100%) !important;
        border: 1px solid ${bookLine} !important; outline: none !important; cursor: pointer !important;
      }
      .grim-cp-tone {
        width: 100% !important; height: 14px !important; border-radius: 999px !important; appearance: none !important; -webkit-appearance: none !important;
        border: 1px solid ${bookLine} !important; outline: none !important; cursor: pointer !important;
      }
      .grim-cp-chip {
        display: flex !important; align-items: center !important; gap: 6px !important; padding: 5px 7px !important;
        background: ${bookPage} !important; border: 1.5px solid ${bookLine} !important; border-radius: 7px !important;
        font-size: 10.5px !important; font-weight: 700 !important; color: ${P.text} !important; cursor: pointer !important; width: 100% !important; box-sizing: border-box !important;
      }
      .grim-cp-dot {
        width: 18px !important; height: 18px !important; flex: 0 0 18px !important; border-radius: 5px !important;
        border: 1.5px solid rgba(255,255,255,0.45) !important; box-shadow: inset 0 0 0 1px rgba(0,0,0,0.28) !important;
      }


      /* TOPBAR AVATAR & SAVED CHAT TITLE (MOBILE FRIENDLY) */
      .grim-top-cast {
        display: inline-flex !important; align-items: center !important; gap: 7px !important;
        max-width: min(172px, 42vw) !important; min-width: 0 !important; margin-right: 4px !important;
        vertical-align: middle !important; pointer-events: none !important;
      }
      .grim-top-av {
        width: 26px !important; height: 26px !important; flex: 0 0 26px !important; border-radius: 50% !important;
        background-color: ${P.bgPanel} !important; background-size: cover !important; background-position: center !important;
        border: 1.5px solid ${P.acc} !important; box-shadow: 0 2px 6px rgba(0,0,0,0.28) !important;
      }
      .grim-top-name {
        font-family: var(--font-display) !important; font-size: 13.5px !important; font-weight: 700 !important;
        color: ${P.boldCol} !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;
        line-height: 1.2 !important;
      }
      .grim-top-cast.is-av-only { max-width: none !important; margin-right: 8px !important; }
      .grim-top-cast.is-av-only .grim-top-name { display: none !important; }
      [data-grim-pg-hidden="1"] { display: none !important; }

      /* HỘP ĐIỀU KHIỂN LƯỚI 4x3 PHONG CÁCH CUỐN SỔ GRIMOIRE (ĐỒNG BỘ 100% VỚI SỔ TAY) */
      #grim-hub-menu {
        position: fixed !important; z-index: 2147483642 !important;
        width: min(352px, calc(100vw - 18px)) !important;
        box-sizing: border-box !important;
        background: ${bookLeather} !important;
        border: 3px solid ${bookLeatherEdge} !important;
        border-radius: 10px 6px 6px 10px !important;
        padding: 7px 7px 7px 14px !important;
        box-shadow: inset 6px 0 0 rgba(0,0,0,0.28), inset 0 0 0 2px ${rgba(bookGold, 0.55)}, 0 20px 50px rgba(0,0,0,0.72) !important;
        color: ${P.text} !important; font-family: var(--font-ui) !important;
        display: none !important; flex-direction: column !important;
      }
      #grim-hub-menu::before, #grim-hub-menu::after {
        content: "" !important; position: absolute !important; left: 2px !important; width: 11px !important; height: 11px !important;
        background: ${bookGold} !important; border: 1.5px solid ${bookLeatherEdge} !important; pointer-events: none !important; z-index: 4 !important;
      }
      #grim-hub-menu::before { top: 2px !important; border-radius: 5px 0 4px 0 !important; }
      #grim-hub-menu::after { bottom: 2px !important; border-radius: 0 4px 0 5px !important; }
      #grim-hub-menu.is-open { display: flex !important; }
      .grim-hub-page {
        display: flex !important; flex-direction: column !important; gap: 8px !important;
        padding: 9px 9px 7px 9px !important;
        background: ${bookPage} !important;
        background-image: repeating-linear-gradient(to bottom, transparent 0 25px, ${rgba(P.pri, 0.06)} 25px 26px) !important;
        border: 2px solid ${bookLeatherEdge} !important; border-radius: 4px !important;
        box-shadow: inset 8px 0 12px -8px rgba(0,0,0,0.38) !important;
      }
      .grim-hub-head {
        display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important;
        padding-bottom: 6px !important; border-bottom: 1.5px dashed ${bookLine} !important;
      }
      .grim-hub-brand {
        display: inline-flex !important; align-items: center !important; gap: 5px !important;
        font-family: var(--font-display) !important; font-size: 13.5px !important; font-weight: 700 !important; color: ${P.boldCol} !important;
      }
      .grim-hub-nav { display: inline-flex !important; align-items: center !important; gap: 4px !important; }
      .grim-hub-pill {
        display: inline-flex !important; align-items: center !important; gap: 2px !important;
        padding: 3px 7px !important; border-radius: 5px !important;
        background: ${bookPageCard} !important; border: 1.5px solid ${bookLine} !important;
        color: ${P.text} !important; font-family: var(--font-code) !important; font-size: 10px !important; font-weight: 800 !important;
        cursor: pointer !important;
      }
      .grim-hub-pill:hover { border-color: ${P.acc} !important; background: ${rgba(P.pri, 0.22)} !important; }
      .grim-hub-grid {
        display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)) !important; gap: 6px 4px !important;
      }
      .grim-hub-tile {
        display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;
        gap: 4px !important; padding: 6px 2px 5px 2px !important; border-radius: 8px !important;
        background: ${bookPageCard} !important; border: 1.5px solid ${bookLine} !important;
        color: ${P.text} !important; cursor: pointer !important; transition: all 0.14s ease !important;
      }
      .grim-hub-tile:hover { background: ${rgba(P.pri, 0.18)} !important; border-color: ${P.acc} !important; }
      .grim-hub-tile:active { transform: scale(0.95) !important; }
      .grim-hub-ic {
        width: 30px !important; height: 30px !important; border-radius: 7px !important;
        display: inline-flex !important; align-items: center !important; justify-content: center !important;
        background: ${bookPage} !important; border: 1px solid ${bookLine} !important;
        color: ${P.acc} !important;
      }
      .grim-hub-ic svg {
        width: 17px !important; height: 17px !important; stroke: currentColor !important; fill: none !important;
        stroke-width: 1.9 !important; stroke-linecap: round !important; stroke-linejoin: round !important;
      }
      .grim-hub-tile.is-on {
        border-color: ${P.acc} !important; background: ${rgba(P.pri, 0.24)} !important;
      }
      .grim-hub-tile.is-on .grim-hub-ic {
        background: ${P.pri} !important; color: ${P.headerText} !important; border-color: ${P.acc} !important;
      }
      .grim-hub-tile.is-pip-on .grim-hub-ic {
        background: #16A34A !important; color: #FFFFFF !important; border-color: #86EFAC !important;
      }
      .grim-hub-lbl {
        font-family: var(--font-ui) !important; font-size: 9.8px !important; font-weight: 700 !important;
        color: ${P.text} !important; text-align: center !important; line-height: 1.2 !important;
        white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; max-width: 100% !important;
      }
      .grim-hub-foot {
        display: flex !important; align-items: center !important; justify-content: space-between !important;
        padding-top: 6px !important; border-top: 1.5px dashed ${bookLine} !important;
        font-family: var(--font-code) !important; font-size: 9.5px !important; color: ${P.muted} !important;
      }

      /* THANH CUỘN NGANG KAOMOJI CHO PC (NÚT TRÁI/PHẢI + LĂN CHUỘT) */
      .grim-kao-cats-bar {
        flex: 0 0 auto !important; display: flex !important; align-items: center !important; gap: 3px !important; min-width: 0 !important;
      }
      .grim-kao-nav {
        flex: 0 0 22px !important; width: 22px !important; height: 24px !important; padding: 0 !important;
        border-radius: 6px !important; border: 1px solid ${rgba(P.border, 0.5)} !important;
        background: ${rgba(P.bgPanel, 0.85)} !important; color: ${P.acc} !important;
        font-family: var(--font-code) !important; font-size: 13px !important; font-weight: 900 !important;
        cursor: pointer !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;
      }
      .grim-kao-nav:hover { background: ${rgba(P.pri, 0.25)} !important; border-color: ${P.acc} !important; }

      /* THANH GỌN LUỒNG (ẨN TIN NHẮN CŨ CHỐNG LAG) */
      #grim-antilag-bar {
        width: calc(100% - 20px) !important; max-width: min(840px, calc(100% - 20px)) !important;
        margin: 10px auto 6px auto !important; padding: 8px 12px !important; box-sizing: border-box !important;
        border-radius: 12px !important; border: 1.2px dashed ${rgba(P.acc, 0.6)} !important;
        background: ${panelSolidBg} !important; backdrop-filter: blur(12px) !important;
        display: flex !important; align-items: center !important; justify-content: space-between !important;
        flex-wrap: wrap !important; gap: 8px !important; color: ${P.text} !important;
        font-family: var(--font-ui) !important; font-size: 11.5px !important; font-weight: 700 !important;
      }

      /* ẨN KHỐI SUY NGHĨ (THOUGHT) KHI BẬT ẨN HOẶC ĐANG ĐỌC TRUYỆN */
      html[data-grim-hide-th="1"] ms-thought-chunk, html[data-grim-hide-th="1"] ms-thinking-chunk,
      html[data-grim-hide-th="1"] ms-thought-summary, html[data-grim-hide-th="1"] [class*="thought-chunk" i],
      html[data-grim-hide-th="1"] [class*="thinking-chunk" i], html[data-grim-hide-th="1"] [class*="thoughts-container" i],
      html[data-grim-hide-th="1"] ms-chat-turn.pico-thought-only, html[data-grim-hide-th="1"] [data-grim-th="1"],
      html[data-grim-zen="1"] ms-thought-chunk, html[data-grim-zen="1"] ms-thinking-chunk,
      html[data-grim-zen="1"] ms-thought-summary, html[data-grim-zen="1"] [class*="thought-chunk" i],
      html[data-grim-zen="1"] [class*="thinking-chunk" i], html[data-grim-zen="1"] [class*="thoughts-container" i],
      html[data-grim-zen="1"] ms-chat-turn.pico-thought-only, html[data-grim-zen="1"] [data-grim-th="1"] {
        display: none !important;
      }

      /* CHẾ ĐỘ ĐỌC TRUYỆN THUẦN (ZEN NOVEL MODE) */
      html[data-grim-zen="1"] ms-toolbar, html[data-grim-zen="1"] header, html[data-grim-zen="1"] [data-pico-pc="topbar"],
      html[data-grim-zen="1"] .playground-header, html[data-grim-zen="1"] ms-playground-header,
      html[data-grim-zen="1"] ms-navbar, html[data-grim-zen="1"] mat-sidenav, html[data-grim-zen="1"] [data-pico-pc="leftnav"],
      html[data-grim-zen="1"] ms-right-side-panel, html[data-grim-zen="1"] ms-run-settings, html[data-grim-zen="1"] [data-pico-pc="rightpanel"],
      html[data-grim-zen="1"] ms-prompt-box, html[data-grim-zen="1"] ms-prompt-input, html[data-grim-zen="1"] .prompt-box-container,
      html[data-grim-zen="1"] ms-chat-dock, html[data-grim-zen="1"] footer,
      html[data-grim-zen="1"] .grim-turn-foot, html[data-grim-zen="1"] .pico-qa-fab, html[data-grim-zen="1"] .pico-qa-panel,
      html[data-grim-zen="1"] #grim-upd-bar, html[data-grim-zen="1"] .author-label, html[data-grim-zen="1"] .turn-information {
        display: none !important;
      }
      html[data-grim-zen="1"][data-grim-zen-nouser="1"] ms-chat-turn.pico-user {
        display: none !important;
      }
      #grim-zen-bar {
        display: none !important; position: fixed !important; top: calc(10px + env(safe-area-inset-top, 0px)) !important; right: 12px !important; z-index: 2147483641 !important;
        align-items: center !important; gap: 6px !important;
      }
      html[data-grim-zen="1"] #grim-zen-bar { display: inline-flex !important; }
      .grim-zen-pill {
        padding: 6px 12px !important; border-radius: 999px !important;
        background: ${panelSolidBg} !important; color: ${P.text} !important;
        border: 1.5px solid ${P.acc} !important; box-shadow: 0 6px 18px rgba(0,0,0,0.4) !important;
        font-family: var(--font-ui) !important; font-size: 11.5px !important; font-weight: 700 !important;
        cursor: pointer !important; opacity: 0.82 !important; transition: opacity 0.15s !important;
      }
      .grim-zen-pill:hover { opacity: 1 !important; }
      #grim-fs-exit {
        display: none !important; position: fixed !important; top: calc(10px + env(safe-area-inset-top, 0px)) !important; right: 12px !important; z-index: 2147483641 !important;
        align-items: center !important; gap: 4px !important;
      }
      html[data-grim-fs="1"] #grim-fs-exit { display: inline-flex !important; }
      html[data-grim-zen="1"][data-grim-fs="1"] #grim-fs-exit { top: calc(48px + env(safe-area-inset-top, 0px)) !important; }

      #grim-fx-canvas {
        position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;
        pointer-events: none !important; z-index: 2147483000 !important; image-rendering: pixelated !important;
        display: ${CFG.fxEnabled ? 'block' : 'none'} !important;
      }
      @keyframes grimOpenLeft { 0% { transform: rotateY(0deg); } 100% { transform: rotateY(-155deg); } }
      @keyframes grimFlipPage { 0% { transform: rotateY(0deg); opacity: 1; } 50% { transform: rotateY(-90deg); opacity: 0.9; } 100% { transform: rotateY(-180deg); opacity: 0.25; } }
      @keyframes grimTwinkle { 0%, 100% { opacity: 0.25; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.15); } }
      #grim-intro {
        position: fixed !important; inset: 0 !important; z-index: 2147483646 !important;
        display: flex !important; align-items: center !important; justify-content: center !important;
        background-color: ${P.bgMain} !important; background-image: ${bg.img} !important; background-size: ${bg.size} !important;
        transition: opacity 0.4s ease !important;
      }
      #grim-intro.hide { opacity: 0 !important; pointer-events: none !important; }
      .grim-book-stage { position: relative !important; width: 168px !important; height: 112px !important; perspective: 680px !important; margin: 0 auto 14px auto !important; image-rendering: pixelated !important; }
      .grim-bk-base { position: absolute !important; inset: 8px 6px !important; background: #4B237A !important; border: 3px solid #120B1F !important; border-radius: 5px !important; box-shadow: 0 8px 0 rgba(0,0,0,0.45) !important; display: flex !important; }
      .grim-bk-half { flex: 1 !important; margin: 5px 3px !important; background: #F6E6C8 !important; border: 2px solid #2A193D !important; background-image: repeating-linear-gradient(to bottom, transparent 0 11px, rgba(122,92,130,0.28) 11px 13px) !important; }
      .grim-bk-spine { position: absolute !important; top: 8px !important; bottom: 8px !important; left: 50% !important; width: 8px !important; transform: translateX(-50%) !important; background: #D9A74A !important; border-left: 2px solid #120B1F !important; border-right: 2px solid #120B1F !important; z-index: 5 !important; }
      .grim-bk-leaf { position: absolute !important; top: 13px !important; bottom: 13px !important; left: 50% !important; width: 70px !important; transform-origin: left center !important; background: #FFF3DC !important; border: 2px solid #2A193D !important; background-image: repeating-linear-gradient(to bottom, transparent 0 11px, rgba(122,92,130,0.3) 11px 13px) !important; z-index: 6 !important; }
      .grim-bk-leaf.l1 { animation: grimFlipPage 0.75s ease-in-out 0.15s infinite !important; }
      .grim-bk-leaf.l2 { animation: grimFlipPage 0.75s ease-in-out 0.45s infinite !important; }
      .grim-bk-cover-flap { position: absolute !important; top: 8px !important; bottom: 8px !important; left: 50% !important; width: 78px !important; transform-origin: left center !important; background: #5B2C91 !important; border: 3px solid #120B1F !important; border-radius: 0 5px 5px 0 !important; box-shadow: inset 0 0 0 3px #F2B880 !important; animation: grimOpenLeft 0.55s cubic-bezier(0.25, 0.8, 0.25, 1) forwards !important; z-index: 8 !important; }
    `;
  }
// ==================== 11. HÀM TẠO DOM, NÉN ẢNH & QUẢN LÝ TÊN / AVATAR ====================
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'className' || k === 'class') el.className = v;
        else if (k === 'style') el.setAttribute('style', v);
        else if (k === 'on') {
          for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
        } else if (k in el) el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const c of kids.flat()) {
      if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  const getChatId = () => (location.pathname.match(/\/prompts\/([^/?#]+)/) || [])[1] || 'root';
  let NAMES_MAP = Store.get('picoY2K_names_map', {}) || {};
  let NAMES_DEF = Store.get('picoY2K_names_def', { u: CFG.nameUser || 'Người lữ hành', a: CFG.nameAI || 'Người kể chuyện' });
  let AV_MAP = Store.get('picoY2K_av_map', {}) || {};
  let AV_DEF = Store.get('picoY2K_av_def', { u: AVATARS.u || '', a: AVATARS.a || '' });

  function getCurrentNames() {
    const id = getChatId();
    const cur = NAMES_MAP[id] || {};
    return {
      u: (cur.u && cur.u.trim()) || (NAMES_DEF.u && NAMES_DEF.u.trim()) || 'Người lữ hành',
      a: (cur.a && cur.a.trim()) || (NAMES_DEF.a && NAMES_DEF.a.trim()) || 'Người kể chuyện',
      rawU: cur.u || '',
      rawA: cur.a || ''
    };
  }

  function setSessionName(role, val) {
    const id = getChatId();
    if (!NAMES_MAP[id]) NAMES_MAP[id] = { u: '', a: '' };
    NAMES_MAP[id][role] = String(val || '').slice(0, 42);
    Store.set('picoY2K_names_map', NAMES_MAP);
    refreshAll();
    updateVNPromptCast();
  }

  function getCurrentAvatars() {
    const id = getChatId();
    const cur = AV_MAP[id] || {};
    return { u: cur.u || AV_DEF.u || '', a: cur.a || AV_DEF.a || '', rawU: cur.u || '', rawA: cur.a || '' };
  }

  function setSessionAvatar(role, dataUrl) {
    const id = getChatId();
    if (!AV_MAP[id]) AV_MAP[id] = { u: '', a: '' };
    AV_MAP[id][role] = dataUrl || '';
    Store.set('picoY2K_av_map', AV_MAP);
    refreshAll();
    updateVNPromptCast();
  }

  async function loadImageSource(file) {
    if (typeof createImageBitmap === 'function') {
      try { return await createImageBitmap(file); } catch (e) {}
    }
    return await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = err => { URL.revokeObjectURL(url); reject(err); };
      img.src = url;
    });
  }

  function encodeCanvasCompact(cv, quality) {
    try {
      const webp = cv.toDataURL('image/webp', quality);
      if (webp && webp.startsWith('data:image/webp')) return webp;
    } catch (e) {}
    return cv.toDataURL('image/jpeg', quality);
  }

  async function compressAvatarFile(file) {
    const bmp = await loadImageSource(file);
    const bw = bmp.width || bmp.naturalWidth || 160;
    const bh = bmp.height || bmp.naturalHeight || 160;
    const sz = 160;
    const m = Math.min(bw, bh);
    const sx = (bw - m) / 2, sy = (bh - m) / 2;
    const cv = document.createElement('canvas');
    cv.width = cv.height = sz;
    const cx = cv.getContext('2d');
    cx.drawImage(bmp, sx, sy, m, m, 0, 0, sz, sz);
    if (bmp && typeof bmp.close === 'function') bmp.close();
    return encodeCanvasCompact(cv, 0.86);
  }

  async function compressBgFile(file) {
    const bmp = await loadImageSource(file);
    const bw = bmp.width || bmp.naturalWidth || 1200;
    const bh = bmp.height || bmp.naturalHeight || 1200;
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(bw, bh));
    const w = Math.max(1, Math.round(bw * scale));
    const hVal = Math.max(1, Math.round(bh * scale));
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = hVal;
    const cx = cv.getContext('2d');
    cx.drawImage(bmp, 0, 0, w, hVal);
    if (bmp && typeof bmp.close === 'function') bmp.close();
    return encodeCanvasCompact(cv, 0.82);
  }

  // ==================== 12. ÂM THANH 3 GIAI ĐOẠN ====================
  let audioCtx = null;
  function getAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, getAudio, { passive: true }));

  function playTone(ctx, freq, start, dur, vol, type, harm) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(start); o.stop(start + dur);
    if (harm) {
      const o2 = ctx.createOscillator(), g2 = ctx.createGain();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(freq * harm, start);
      g2.gain.setValueAtTime(vol * 0.25, start);
      g2.gain.exponentialRampToValueAtTime(0.0008, start + dur * 0.55);
      o2.connect(g2); g2.connect(ctx.destination);
      o2.start(start); o2.stop(start + dur);
    }
  }

  function playSound(stage) {
    if (!CFG.soundOn) return;
    const masterVol = clamp(typeof CFG.soundVol === 'number' ? CFG.soundVol : 0.85, 0, 1);
    if (masterVol <= 0.01) return;
    const ctx = getAudio();
    if (!ctx) return;
    const trigger = () => {
      try {
        const now = ctx.currentTime + 0.01;
        const v = base => base * masterVol;
        if (CFG.soundType === 'pixel') {
          if (stage === 'send') { playTone(ctx, 587.33, now, 0.08, v(0.16), 'square'); playTone(ctx, 880, now + 0.05, 0.11, v(0.16), 'square'); }
          else if (stage === 'think') [659.25, 987.77].forEach((f, i) => playTone(ctx, f, now + i * 0.08, 0.14, v(0.16), 'triangle'));
          else [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(ctx, f, now + i * 0.08, 0.22, v(0.20), 'square'));
        } else if (CFG.soundType === 'chime') {
          if (stage === 'send') playTone(ctx, 740, now, 0.18, v(0.18), 'sine', 2.0);
          else if (stage === 'think') [880, 1318.5].forEach((f, i) => playTone(ctx, f, now + i * 0.12, 0.7, v(0.18), 'sine', 2.75));
          else [1046.5, 1174.66, 1318.5, 1567.98, 2093].forEach((f, i) => playTone(ctx, f, now + i * 0.12, 1.15, v(0.22), 'sine', 2.75));
        } else {
          if (stage === 'send') playTone(ctx, 440, now, 0.3, v(0.20), 'sine', 2.0);
          else if (stage === 'think') [523.25, 659.25].forEach((f, i) => playTone(ctx, f, now + i * 0.11, 0.55, v(0.20), 'sine', 2.0));
          else [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => playTone(ctx, f, now + i * 0.1, 0.95, v(0.24), 'sine', 2.0));
        }
      } catch (e) {}
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(trigger).catch(() => {});
    } else {
      trigger();
    }
  }

  // ----- ĐỌC GIỌNG NÓI (TTS) CỤC BỘ — 0 TOKEN, TỐI ƯU ANDROID / iOS / PC -----
  const TTS_API = (typeof window !== 'undefined' && window.speechSynthesis) || null;
  let ttsActiveTurn = null, ttsQueue = [], ttsRunId = 0, ttsCurUtter = null;

  if (TTS_API && TTS_API.getVoices) {
    try { TTS_API.getVoices(); } catch (e) {}
    try { TTS_API.addEventListener('voiceschanged', () => { try { TTS_API.getVoices(); } catch (e) {} }); } catch (e) {}
  }

  function getSortedTtsVoices() {
    if (!TTS_API) return [];
    const list = TTS_API.getVoices ? TTS_API.getVoices() : [];
    return list.slice().sort((a, b) => {
      const av = /^vi(?:$|[-_])/i.test(a.lang) ? 0 : (/^en(?:$|[-_])/i.test(a.lang) ? 1 : 2);
      const bv = /^vi(?:$|[-_])/i.test(b.lang) ? 0 : (/^en(?:$|[-_])/i.test(b.lang) ? 1 : 2);
      return av !== bv ? av - bv : a.name.localeCompare(b.name);
    });
  }

  function pickTtsVoice() {
    const list = getSortedTtsVoices();
    if (!list.length) return null;
    if (CFG.ttsVoice) {
      const exact = list.find(v => v.name === CFG.ttsVoice);
      if (exact) return exact;
    }
    return list.find(v => /^vi(?:$|[-_])/i.test(v.lang) && v.localService) ||
      list.find(v => /^vi(?:$|[-_])/i.test(v.lang)) ||
      null;
  }

  function cleanTextForSpeech(raw) {
    return String(raw || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`([^`\n]+)`/g, '$1')
      .replace(/\((?:OOC|ooc)\s*[:：\-]?[\s\S]*?\)/g, ' ')
      .replace(/\[(?:OOC|ooc)\s*[:：\-]?[\s\S]*?\]/g, ' ')
      .replace(/^[ \t]*(?:\/ooc|\/\/).*$/gm, ' ')
      .replace(/[*_~#>]/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitSpeechChunks(text) {
    const out = [];
    const parts = text.match(/[^.!?…\n]+[.!?…\n]*\s*/g) || [text];
    let buf = '';
    for (const p of parts) {
      if (!p) continue;
      if ((buf + ' ' + p).length > 180 && buf) {
        out.push(buf.trim());
        buf = p;
      } else {
        buf = buf ? (buf + ' ' + p) : p;
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }

  function syncTtsButtons() {
    document.querySelectorAll('.grim-tts-btn').forEach(btn => {
      const turn = btn.closest('ms-chat-turn');
      const on = !!(ttsActiveTurn && turn === ttsActiveTurn);
      btn.classList.toggle('is-on', on);
      const sp = btn.querySelector('span');
      if (sp) sp.textContent = on ? 'Dừng' : 'Đọc';
    });
    updateHubTileStates();
  }

  function stopTts() {
    ttsRunId++;
    ttsQueue = [];
    ttsActiveTurn = null;
    ttsCurUtter = null;
    try {
      if (TTS_API && (TTS_API.speaking || TTS_API.pending)) TTS_API.cancel();
    } catch (e) {}
    syncTtsButtons();
  }

  function speakTextChunks(text, turnEl = null) {
    if (!TTS_API || typeof SpeechSynthesisUtterance === 'undefined') {
      showToast('Trình duyệt này không hỗ trợ đọc giọng nói (TTS).');
      return;
    }
    const clean = cleanTextForSpeech(text);
    if (!clean) { showToast('Không có nội dung văn bản để đọc.'); return; }

    const wasBusy = !!(TTS_API.speaking || TTS_API.pending);
    ttsRunId++;
    if (wasBusy) {
      try { TTS_API.cancel(); } catch (e) {}
    }
    if (TTS_API.paused) {
      try { TTS_API.resume(); } catch (e) {}
    }

    ttsActiveTurn = turnEl;
    ttsQueue = splitSpeechChunks(clean);
    const myId = ++ttsRunId;
    const voice = pickTtsVoice();
    syncTtsButtons();

    const next = () => {
      if (myId !== ttsRunId) return;
      if (!ttsQueue.length) {
        ttsActiveTurn = null;
        ttsCurUtter = null;
        syncTtsButtons();
        return;
      }
      const u = new SpeechSynthesisUtterance(ttsQueue.shift());
      ttsCurUtter = u; // Giữ tham chiếu toàn cục chống trình duyệt mobile tự dọn rác giữa chừng
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang || 'vi-VN';
      } else {
        u.lang = 'vi-VN';
      }
      u.rate = clamp(typeof CFG.ttsRate === 'number' ? CFG.ttsRate : 1.0, 0.5, 2.2);
      u.pitch = clamp(typeof CFG.ttsPitch === 'number' ? CFG.ttsPitch : 1.0, 0.5, 1.8);
      u.volume = clamp(typeof CFG.ttsVol === 'number' ? CFG.ttsVol : 1.0, 0, 1);
      u.onend = () => { if (myId === ttsRunId) next(); };
      u.onerror = ev => {
        if (myId !== ttsRunId) return;
        const code = ev && ev.error ? String(ev.error) : '';
        ttsActiveTurn = null;
        ttsCurUtter = null;
        syncTtsButtons();
        if (code && code !== 'canceled' && code !== 'interrupted') {
          showToast('⚠️ Không đọc được trên máy này (' + code + ') — kiểm tra Google TTS trong Cài đặt Android.');
        }
      };
      try {
        TTS_API.speak(u);
      } catch (e) {
        ttsActiveTurn = null;
        ttsCurUtter = null;
        syncTtsButtons();
      }
    };

    if (wasBusy) setTimeout(next, 80);
    else next();
  }

  function toggleSpeakTurn(turn) {
    if (!turn) return;
    if (ttsActiveTurn === turn) { stopTts(); return; }
    const md = extractTurnMarkdown(turn);
    speakTextChunks(md, turn);
  }

  function toggleQuickSpeakLatest() {
    if (ttsActiveTurn || (TTS_API && TTS_API.speaking)) {
      stopTts();
      showToast('⏹ Đã dừng đọc giọng nói');
      return;
    }
    const turns = getNavigableTurns().filter(t => !t.classList.contains('pico-user'));
    const last = turns[turns.length - 1];
    if (!last) { showToast('Chưa có phản hồi AI nào để đọc!'); return; }
    toggleSpeakTurn(last);
    showToast('🔊 Đang đọc phản hồi mới nhất...');
  }

  // ==================== 13. LOADING MỞ SÁCH PIXEL ====================
  function showLoadingIntro(forceShow) {
    if ((!CFG.introOn && !forceShow) || document.getElementById('grim-intro')) return;
    const P = computePalette();

    const segs = Array.from({ length: 10 }, () => h('div', {
      style: `flex:1;height:100%;background:${P.acc};opacity:0.15;transition:opacity 0.12s;`
    }));
    const pctLabel = h('div', {
      style: `margin-top:10px;font-family:var(--font-code);font-size:10.5px;font-weight:800;letter-spacing:1px;color:${P.acc};`,
      textContent: '✦ OPENING GRIMOIRE... 0%'
    });

    const mkSpark = (left, top, delay) => h('span', {
      style: `position:absolute;left:${left};top:${top};color:#F6BD8F;font-size:14px;animation:grimTwinkle 0.9s ease-in-out ${delay}s infinite;pointer-events:none;`,
      textContent: '✦'
    });

    const intro = h('div', { id: 'grim-intro' },
      h('div', {
        style: `position:relative;width:min(310px,86vw);padding:20px 18px 16px;text-align:center;background:${rgba(P.bgCard, 0.92)};border:2.5px solid ${P.acc};border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,0.6);`
      },
        mkSpark('14px', '14px', 0),
        mkSpark('88%', '18px', 0.3),
        mkSpark('18%', '68%', 0.5),
        mkSpark('82%', '62%', 0.2),
        h('div', { className: 'grim-book-stage' },
          h('div', { className: 'grim-bk-base' },
            h('div', { className: 'grim-bk-half' }),
            h('div', { className: 'grim-bk-half' })
          ),
          h('div', { className: 'grim-bk-spine' }),
          h('div', { className: 'grim-bk-leaf l1' }),
          h('div', { className: 'grim-bk-leaf l2' }),
          h('div', { className: 'grim-bk-cover-flap' })
        ),
        h('div', { style: `font-family:var(--font-display);font-size:14px;font-weight:700;color:${P.text};margin-bottom:3px;` }, 'Đang mở trang truyện...'),
        h('div', { style: `font-family:var(--font-code);font-size:9.5px;opacity:0.75;color:${P.acc};margin-bottom:9px;` }, 'Grimoire VN · by ' + GRIM_AUTHOR),
        h('div', {
          style: `width:100%;height:14px;padding:2px;background:rgba(0,0,0,0.35);border:1.5px solid ${P.acc};border-radius:5px;display:flex;gap:3px;box-sizing:border-box;`
        }, ...segs),
        pctLabel
      )
    );

    document.documentElement.append(intro);
    let step = 0;
    const closeIntro = () => {
      clearInterval(tm);
      intro.classList.add('hide');
      setTimeout(() => { try { intro.remove(); } catch (e) {} }, 420);
    };
    const tm = setInterval(() => {
      if (step < segs.length) {
        segs[step].style.opacity = '1';
        step++;
        pctLabel.textContent = '✦ OPENING GRIMOIRE... ' + Math.min(100, Math.round((step / segs.length) * 100)) + '%';
      } else closeIntro();
    }, 95);
    intro.addEventListener('pointerdown', closeIntro, { once: true });
  }

  // ==================== 14. SHORTCUT, KAOMOJI, NÚT CUỐI PHẢN HỒI, THANH TRƯỢT MOBILE & DỌN THINKING ====================
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let toastTm = 0;
  function showToast(msg, ms = 2200) {
    let t = document.getElementById('grim-toast');
    if (!t) { t = h('div', { id: 'grim-toast', 'data-pico': '1' }); document.body.append(t); }
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTm);
    toastTm = setTimeout(() => t.classList.remove('is-show'), ms);
  }

  async function copyTextSafe(txt, okMsg = '✓ Đã copy!') {
    let ok = false;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(txt); ok = true; } } catch (e) {}
    if (!ok) {
      try {
        const ta = h('textarea', { style: 'position:fixed;left:0;top:0;width:2em;height:2em;opacity:0;font-size:16px;' });
        ta.value = txt; document.body.append(ta); ta.focus({ preventScroll: true }); ta.select();
        ok = document.execCommand('copy'); ta.remove();
      } catch (e) {}
    }
    if (!ok) { try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(txt, 'text'); ok = true; } } catch (e) {} }
    showToast(ok ? okMsg : 'Không copy tự động được — hãy thử lại!');
    return ok;
  }

  function nodeToMd(node, inPre = false) {
    if (node.nodeType === 3) return inPre ? node.nodeValue : node.nodeValue.replace(/\s+/g, ' ');
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toLowerCase();
    if (node.hasAttribute('data-pico') || /^(button|svg|mat-icon|style|script|ms-thought-chunk|ms-thinking-chunk)$/.test(tag) || (node.matches && node.matches('.material-symbols-outlined, .material-symbols-rounded, .google-symbols, .material-icons, .mat-icon'))) return '';
    const inner = () => Array.from(node.childNodes).map(c => nodeToMd(c, inPre)).join('');
    switch (tag) {
      case 'br': return '  \n';
      case 'hr': return '\n\n---\n\n';
      case 'strong': case 'b': { const s = inner().trim(); return s ? `**${s}**` : ''; }
      case 'em': case 'i': { const s = inner().trim(); return s ? `*${s}*` : ''; }
      case 'del': case 's': { const s = inner().trim(); return s ? `~~${s}~~` : ''; }
      case 'code': return inPre ? inner() : '`' + node.textContent + '`';
      case 'pre': return '\n\n```\n' + node.textContent.replace(/\n$/, '') + '\n```\n\n';
      case 'ms-code-block': { const p = node.querySelector('pre'); return p ? nodeToMd(p, true) : '\n\n```\n' + node.textContent.trim() + '\n```\n\n'; }
      case 'p': return '\n\n' + inner().trim() + '\n\n';
      case 'blockquote': return '\n\n' + inner().trim().split('\n').map(l => '> ' + l).join('\n') + '\n\n';
      case 'ul': case 'ol': {
        const lis = Array.from(node.querySelectorAll('li')).filter(li => li.closest('ul, ol') === node);
        return '\n\n' + lis.map((li, i) => (tag === 'ol' ? `${i + 1}. ` : '- ') + Array.from(li.childNodes).map(c => nodeToMd(c, inPre)).join('').trim()).join('\n') + '\n\n';
      }
      case 'li': return inner();
      case 'a': { const href = node.getAttribute('href'), t = inner().trim(); return href && t ? `[${t}](${href})` : t; }
      default: return /^h[1-6]$/.test(tag) ? '\n\n' + '#'.repeat(+tag[1]) + ' ' + inner().trim() + '\n\n' : inner();
    }
  }

  function extractTurnMarkdown(turn) {
    const chunks = Array.from(turn.querySelectorAll('ms-text-chunk, ms-cmark-node')).filter(n => !n.closest(THOUGHT_ALL_SEL) && !n.closest('[data-pico]'));
    const top = chunks.filter(n => !chunks.some(o => o !== n && o.contains(n)));
    let md = top.map(n => nodeToMd(n)).join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!md) {
      const fb = Array.from(turn.querySelectorAll('ms-prompt-chunk, .user-chunk, .turn-content')).filter(n => !n.closest(THOUGHT_ALL_SEL) && !n.closest('[data-pico]'));
      const fbTop = fb.filter(n => !fb.some(o => o !== n && o.contains(n)));
      md = fbTop.map(n => nodeToMd(n)).join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
    }
    return md;
  }

  const THOUGHT_ALL_SEL = 'ms-thought-chunk, ms-thinking-chunk, ms-thought-summary, [class*="thought-chunk" i], [class*="thinking-chunk" i], [class*="thoughts-container" i], [class*="thought-container" i], [class*="thought-panel" i], [class*="thought-wrapper" i]';

  // ==================== KHO LỆNH GOOGLE SHEETS & CẬP NHẬT PHIÊN BẢN ====================
  function normExternalUrl(raw) {
    const s = String(raw || '').trim();
    if (!s || /^javascript:/i.test(s)) return '';
    return /^https?:\/\//i.test(s) ? s : 'https://' + s;
  }

  function normalizeSheetUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const m = s.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (m && !/\/pub\b/.test(s) && !/format=csv|output=csv/.test(s)) {
      const gid = (s.match(/gid=(\d+)/) || [])[1];
      return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv` + (gid ? `&gid=${gid}` : '');
    }
    return s;
  }

  function parseCSV(csvText) {
    const rows = []; let row = [], cell = '', inQ = false;
    for (let i = 0; i < csvText.length; i++) {
      const ch = csvText[i];
      if (inQ) {
        if (ch === '"' && csvText[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cell += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { row.push(cell); cell = ''; }
        else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else if (ch !== '\r') cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function fetchSheetText(url) {
    const reqOne = u => new Promise((resolve, reject) => {
      const bust = `${u}${u.includes('?') ? '&' : '?'}_t=${Date.now()}`;
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({
          method: 'GET', url: bust, timeout: 15000, anonymous: true,
          onload: res => (res.status >= 200 && res.status < 400 && res.responseText) ? resolve(res.responseText) : reject(new Error('Lỗi HTTP ' + res.status)),
          onerror: () => reject(new Error('Không kết nối được Google Sheets')),
          ontimeout: () => reject(new Error('Hết thời gian chờ'))
        });
      } else {
        fetch(bust, { credentials: 'omit' })
          .then(r => { if (!r.ok) throw new Error('Lỗi HTTP ' + r.status); return r.text(); })
          .then(resolve, reject);
      }
    });
    const m = String(url || '').match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)\/export/);
    if (!m) return reqOne(url);
    const gid = (String(url).match(/gid=(\d+)/) || [])[1];
    const gviz = `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv&headers=0` + (gid ? `&gid=${gid}` : '');
    return reqOne(gviz).then(txt => (/^\s*<!doctype html/i.test(txt) ? reqOne(url) : txt)).catch(() => reqOne(url));
  }

  function parseTwoColSheet(csv) {
    if (/^\s*<!doctype html/i.test(csv)) throw new Error('Link Google Sheets chưa mở công khai!');
    const rows = parseCSV(csv).filter(r => r.some(c => c.trim())), out = [];
    for (let i = 0; i < rows.length; i++) {
      const colA = (rows[i][0] || '').trim(), colB = (rows[i][1] || '').trim();
      if (i === 0 && /^(tên lệnh|ten lenh|name|title|lệnh|lenh)$/i.test(colA) && /^(nội dung|noi dung|content|prompt|text)$/i.test(colB)) continue;
      if (colA && colB) out.push({ name: colA, text: colB });
    }
    return out;
  }

  async function syncCmdSheet(which, silent = false) {
    const rawUrl = which === 'main' ? GRIM_CMD_SHEET_URL : CFG.userSheetUrl;
    const url = normalizeSheetUrl(rawUrl);
    if (!url) { if (!silent) showToast('Chưa có link Google Sheets!'); return false; }
    try {
      if (!silent) showToast('🔄 Đang đồng bộ Share lệnh...');
      const parsed = parseTwoColSheet(await fetchSheetText(url));
      if (which === 'main') {
        SHEET_CMDS = parsed;
        Store.set('grim_sheetCmds_v2', SHEET_CMDS);
      } else {
        USER_SHEET_CMDS = parsed;
        Store.set('grim_userSheetCmds_v1', USER_SHEET_CMDS);
      }
      if (!silent) showToast(`✓ Đã đồng bộ ${parsed.length} lệnh!`);
      if (qaOpen && qaTab === 'lib') renderShortcutBody();
      return true;
    } catch (e) {
      if (!silent) showToast('Lỗi đồng bộ: ' + (e.message || e));
      return false;
    }
  }

  const UPD_CHECK_MS = 12 * 60 * 60 * 1000;
  const ANN_CHECK_MS = 4 * 60 * 60 * 1000;
  const FIX_CHECK_MS = 3 * 60 * 60 * 1000;

  const updState = (() => {
    const raw = Store.get('grim_ghUpd_' + THEME_ID, null);
    return {
      lastCheck: (raw && +raw.lastCheck) || 0,
      latest: (raw && raw.latest && typeof raw.latest === 'object') ? raw.latest : null,
      dismissedVer: (raw && raw.dismissedVer) ? String(raw.dismissedVer) : ''
    };
  })();
  const saveUpdState = () => Store.set('grim_ghUpd_' + THEME_ID, updState);

  const annState = (() => {
    const raw = Store.get('grim_ghAnn_' + THEME_ID, null);
    return {
      lastCheck: (raw && +raw.lastCheck) || 0,
      items: (raw && Array.isArray(raw.items)) ? raw.items : [],
      seen: (raw && Array.isArray(raw.seen)) ? raw.seen : []
    };
  })();
  const saveAnnState = () => Store.set('grim_ghAnn_' + THEME_ID, annState);

  const fixState = (() => {
    const raw = Store.get('grim_ghFix_' + THEME_ID, null);
    return {
      lastCheck: (raw && +raw.lastCheck) || 0,
      css: (raw && typeof raw.css === 'string') ? raw.css : ''
    };
  })();
  const saveFixState = () => Store.set('grim_ghFix_' + THEME_ID, fixState);

  function fetchRawGitHub(url) {
    const bust = `${url}${url.includes('?') ? '&' : '?'}_t=${Date.now()}`;
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({
          method: 'GET', url: bust, timeout: 15000, anonymous: true,
          onload: res => (res.status >= 200 && res.status < 400 && typeof res.responseText === 'string')
            ? resolve(res.responseText)
            : reject(new Error('HTTP ' + res.status)),
          onerror: () => reject(new Error('Không kết nối được GitHub')),
          ontimeout: () => reject(new Error('Hết thời gian chờ GitHub'))
        });
      } else {
        fetch(bust, { credentials: 'omit', cache: 'no-store' })
          .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
          .then(resolve, reject);
      }
    });
  }

  function isNewerVer(remote, cur) {
    const a = String(remote || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    const b = String(cur || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    }
    return false;
  }

  function hashStr36(str) {
    let hv = 5381;
    for (let i = 0; i < str.length; i++) hv = ((hv * 33) ^ str.charCodeAt(i)) >>> 0;
    return hv.toString(36);
  }

  function annSig(item) {
    return item.id + '#' + hashStr36([item.title, item.body, item.date, item.url, item.linkLabel].join('|'));
  }

  function parseGitHubScriptMeta(rawText) {
    const head = String(rawText || '').slice(0, 3500);
    const verM = head.match(/^\/\/\s*@version\s+([^\s]+)/m);
    const descM = head.match(/^\/\/\s*@description\s+([^\r\n]+)/m);
    return {
      version: verM ? verM[1].trim().replace(/^v/i, '') : '',
      url: GH_SCRIPT_URL,
      note: descM ? descM[1].trim() : ''
    };
  }

  function parseAnnJson(rawText) {
    const data = JSON.parse(String(rawText || '{}'));
    const list = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
    const now = Date.now();
    const out = [];
    const clean = (v, lim) => typeof v === 'string' ? v.trim().slice(0, lim) : '';
    for (const it of list) {
      if (!it || typeof it !== 'object') continue;
      const target = it.target;
      if (target && target !== 'all') {
        const ok = Array.isArray(target)
          ? target.map(x => String(x).toLowerCase()).includes(THEME_ID)
          : String(target).toLowerCase() === THEME_ID;
        if (!ok) continue;
      }
      const id = clean(String(it.id == null ? '' : it.id), 64);
      const title = clean(it.title, 140);
      const body = clean(it.body, 2000);
      if (!id || (!title && !body)) continue;
      if (it.until) {
        const exp = Date.parse(String(it.until));
        if (exp && exp < now) continue;
      }
      const url = normExternalUrl(it.url);
      out.push({
        id,
        title: title || 'Thông báo mới',
        body,
        date: clean(it.date, 28),
        url,
        linkLabel: clean(it.linkLabel, 40) || 'Xem thêm ↗'
      });
    }
    return out.slice(0, 30);
  }

  function getUnreadAnns() {
    const seenSet = new Set(annState.seen || []);
    return (annState.items || []).filter(it => !seenSet.has(annSig(it)));
  }

  function markAllAnnsSeen() {
    const seenSet = new Set(annState.seen || []);
    for (const it of (annState.items || [])) {
      seenSet.add(it.id);
      seenSet.add(annSig(it));
    }
    annState.seen = Array.from(seenSet).slice(-200);
    saveAnnState();
    hideAnnBar();
  }

  function hideUpdateBar() { const b = document.getElementById('grim-upd-bar'); if (b) b.remove(); repositionTopBars(); }
  function hideAnnBar() { const b = document.getElementById('grim-ann-bar'); if (b) b.remove(); repositionTopBars(); }

  function repositionTopBars() {
    const ub = document.getElementById('grim-upd-bar');
    const ab = document.getElementById('grim-ann-bar');
    if (ab) ab.style.setProperty('top', ub ? '52px' : '10px', 'important');
  }

  let updModal = null;
  function openUpdateModal(info) {
    if (updModal) updModal.remove();
    const link = (info && info.url) ? info.url : GH_SCRIPT_URL;
    updModal = h('div', { className: 'grim-submodal-backdrop open', 'data-pico': '1' },
      h('div', { className: 'grim-book-shell', style: 'width:min(420px,94vw);' },
        h('div', { className: 'grim-book-cover' },
          h('div', { className: 'grim-book-page' },
            h('div', { className: 'grim-page-head' },
              h('span', {}, `✨ Grimoire có bản mới v${info.version}`),
              h('button', { className: 'grim-close-x', type: 'button', textContent: '✕', on: { click: () => updModal.remove() } })
            ),
            h('div', { className: 'grim-page-body' },
              h('div', { className: 'grim-card' },
                h('div', { style: 'font-size:12px;font-weight:800;margin-bottom:6px;' }, `Phiên bản mới trên GitHub: v${info.version} (Đang cài: v${APP_VER})`),
                info.note ? h('div', { style: 'font-size:11.5px;line-height:1.5;white-space:pre-wrap;padding:8px;border-radius:6px;border:1px dashed currentColor;opacity:0.9;' }, info.note) : null,
                h('div', { style: 'font-size:10.5px;opacity:0.78;margin-top:6px;' }, 'Tampermonkey / Stay sẽ tự cài đè bản mới khi bạn bấm nút bên dưới (hoặc tự cập nhật ngầm định kỳ).')
              )
            ),
            h('div', { className: 'grim-page-foot' },
              h('button', {
                className: 'grim-btn', style: 'flex:1;', type: 'button', textContent: 'Để sau',
                on: { click: () => { updState.dismissedVer = info.version; saveUpdState(); hideUpdateBar(); updModal.remove(); } }
              }),
              h('a', {
                className: 'grim-save-btn', href: link, target: '_blank', rel: 'noopener noreferrer',
                style: 'flex:1;text-align:center;text-decoration:none;display:inline-block;',
                on: { click: () => updModal.remove() }
              }, '📥 Cập nhật ngay ↗')
            )
          )
        )
      )
    );
    updModal.addEventListener('pointerdown', e => { if (e.target === updModal) updModal.remove(); });
    document.body.append(updModal);
  }

  function showUpdateBar(info) {
    if (!info || !isNewerVer(info.version, APP_VER)) { hideUpdateBar(); return; }
    if (updState.dismissedVer === info.version) { hideUpdateBar(); return; }
    hideUpdateBar();
    const bar = h('div', { id: 'grim-upd-bar', 'data-pico': '1' },
      h('span', {}, `✨ Grimoire đã có bản mới v${info.version}`),
      h('button', { className: 'grim-btn on', style: 'padding:3px 9px;font-size:11px;', type: 'button', textContent: 'Cập nhật', on: { click: () => openUpdateModal(info) } }),
      h('button', {
        className: 'grim-btn', style: 'padding:3px 7px;font-size:11px;', type: 'button', title: 'Ẩn thông báo bản này', textContent: '✕',
        on: { click: () => { updState.dismissedVer = info.version; saveUpdState(); hideUpdateBar(); } }
      })
    );
    document.body.append(bar);
    repositionTopBars();
  }

  let annModal = null;
  function openAnnModal() {
    if (annModal) annModal.remove();
    const items = annState.items || [];
    const seenSet = new Set(annState.seen || []);
    const bodyCards = items.length
      ? items.map(it => {
          const isNew = !seenSet.has(annSig(it));
          return h('div', { className: 'grim-card grim-ann-item' + (isNew ? ' is-new' : '') },
            h('div', { className: 'grim-card-title' },
              h('span', { style: 'text-transform:none;font-size:12px;' }, (isNew ? '● ' : '') + it.title),
              it.date ? h('span', { className: 'grim-badge', style: 'font-size:9px;min-width:auto;padding:2px 6px;' }, it.date) : null
            ),
            it.body ? h('div', { style: 'font-size:11.5px;line-height:1.55;white-space:pre-wrap;opacity:0.92;' }, it.body) : null,
            it.url ? h('div', { style: 'margin-top:7px;' },
              h('a', {
                className: 'grim-btn on', href: it.url, target: '_blank', rel: 'noopener noreferrer',
                style: 'display:inline-block;text-decoration:none;font-size:10.5px;padding:4px 10px;'
              }, it.linkLabel || 'Xem thêm ↗')
            ) : null
          );
        })
      : [h('div', { className: 'grim-card', style: 'text-align:center;font-size:11.5px;opacity:0.8;padding:16px 10px;' }, 'Hiện chưa có thông báo mới từ ' + GRIM_AUTHOR + '. Bấm “🔄 Tải lại” để kiểm tra ngay!')];

    const toggleAnnBtn = h('button', {
      className: 'grim-btn' + (CFG.annOn ? ' on' : ''), type: 'button', style: 'flex:0.9;',
      textContent: CFG.annOn ? '🔔 Báo tin: BẬT' : '🔕 Báo tin: TẮT',
      on: {
        click: () => {
          CFG.annOn = !CFG.annOn;
          saveCfg();
          toggleAnnBtn.classList.toggle('on', CFG.annOn);
          toggleAnnBtn.textContent = CFG.annOn ? '🔔 Báo tin: BẬT' : '🔕 Báo tin: TẮT';
          if (!CFG.annOn) hideAnnBar();
          showToast(CFG.annOn ? '🔔 Đã bật tự động báo tin mới!' : '🔕 Đã tắt báo tin tự động');
        }
      }
    });

    annModal = h('div', { className: 'grim-submodal-backdrop open', 'data-pico': '1' },
      h('div', { className: 'grim-book-shell', style: 'width:min(430px,95vw);' },
        h('div', { className: 'grim-book-cover' },
          h('div', { className: 'grim-book-page' },
            h('div', { className: 'grim-page-head' },
              h('span', {}, '📜 Thư Từ Tác Giả · Grimoire'),
              h('button', { className: 'grim-close-x', type: 'button', textContent: '✕', on: { click: () => { markAllAnnsSeen(); annModal.remove(); } } })
            ),
            h('div', { className: 'grim-page-body' }, ...bodyCards),
            h('div', { className: 'grim-page-foot' },
              toggleAnnBtn,
              h('button', {
                className: 'grim-btn', type: 'button', textContent: '🔄 Tải lại',
                on: { click: async () => { await checkAuthorAnns(false, false); openAnnModal(); } }
              }),
              h('button', {
                className: 'grim-save-btn', style: 'flex:1;', type: 'button', textContent: '✓ Đã đọc',
                on: { click: () => { markAllAnnsSeen(); annModal.remove(); } }
              })
            )
          )
        )
      )
    );
    annModal.addEventListener('pointerdown', e => { if (e.target === annModal) { markAllAnnsSeen(); annModal.remove(); } });
    document.body.append(annModal);
  }

  function showAnnBar() {
    if (!CFG.annOn) { hideAnnBar(); return; }
    const unread = getUnreadAnns();
    if (!unread.length) { hideAnnBar(); return; }
    hideAnnBar();
    const first = unread[0];
    const extra = unread.length > 1 ? ` (+${unread.length - 1})` : '';
    const bar = h('div', { id: 'grim-ann-bar', 'data-pico': '1' },
      h('span', {}, `📜 Tin từ @Mèo-xù: ${first.title}${extra}`),
      h('button', { className: 'grim-btn on', style: 'padding:3px 9px;font-size:11px;', type: 'button', textContent: 'Đọc', on: { click: () => { hideAnnBar(); openAnnModal(); } } }),
      h('button', {
        className: 'grim-btn', style: 'padding:3px 7px;font-size:11px;', type: 'button', title: 'Đánh dấu đã đọc', textContent: '✕',
        on: { click: () => markAllAnnsSeen() }
      })
    );
    document.body.append(bar);
    repositionTopBars();
  }

  function sanitizeHotfixCss(raw) {
    if (typeof raw !== 'string') return '';
    const text = raw.replace(/^\uFEFF/, '');
    if (!text.trim() || text.length > 60000) return '';
    const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (!stripped) return '';
    if (/[\\<]|@import|@font-face|expression\s*\(|javascript:|behavior\s*:|-moz-binding|url\s*\(/i.test(stripped)) return '';
    return text;
  }

  function applyHotfixCss(cssText) {
    const safe = sanitizeHotfixCss(cssText);
    let el = document.getElementById('grim-hotfix-css');
    if (!safe) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = h('style', { id: 'grim-hotfix-css', 'data-pico': '1' });
      (document.head || document.documentElement).append(el);
    }
    if (el.textContent !== safe) el.textContent = safe;
  }

  async function syncHotfixCss(silent = true) {
    try {
      const txt = await fetchRawGitHub(GH_FIX_URL);
      const safe = sanitizeHotfixCss(txt);
      fixState.lastCheck = Date.now();
      fixState.css = safe;
      saveFixState();
      applyHotfixCss(safe);
    } catch (e) {
      if (!silent) showToast('Không tải được fix.css từ GitHub.');
    }
  }

  async function checkAuthorAnns(silent = true, autoShowBar = true) {
    try {
      const txt = await fetchRawGitHub(GH_ANN_URL);
      const items = parseAnnJson(txt);
      annState.lastCheck = Date.now();
      annState.items = items;
      saveAnnState();
      if (autoShowBar) showAnnBar();
      if (!silent) showToast(`✓ Đã tải ${items.length} tin từ ${GRIM_AUTHOR}!`);
      return items;
    } catch (e) {
      if (!silent) showToast('Chưa tải được tin.json từ GitHub (kiểm tra file tin.json trong repo).');
      return null;
    }
  }

  async function checkGrimUpdate(silent = false) {
    try {
      if (!silent) showToast('🔄 Đang kiểm tra bản mới trên GitHub...');
      const raw = await fetchRawGitHub(GH_SCRIPT_URL);
      const info = parseGitHubScriptMeta(raw);
      updState.lastCheck = Date.now();
      if (info.version) updState.latest = info;
      saveUpdState();
      if (!silent) {
        checkAuthorAnns(true, true);
        syncHotfixCss(true);
      }
      if (info.version && isNewerVer(info.version, APP_VER)) {
        if (!silent) openUpdateModal(info);
        else showUpdateBar(info);
      } else {
        hideUpdateBar();
        if (!silent) showToast(`✓ Bạn đang dùng bản mới nhất (v${APP_VER})!`);
      }
    } catch (e) {
      if (!silent) showToast('Không kiểm tra được GitHub: ' + (e.message || e));
    }
  }

  function initUpdateCheck() {
    if (fixState.css) applyHotfixCss(fixState.css);
    if (updState.latest && isNewerVer(updState.latest.version, APP_VER)) showUpdateBar(updState.latest);
    if (CFG.annOn) showAnnBar();
    const now = Date.now();
    if (now - updState.lastCheck >= UPD_CHECK_MS) checkGrimUpdate(true);
    if (CFG.annOn && now - annState.lastCheck >= ANN_CHECK_MS) checkAuthorAnns(true, true);
    if (now - fixState.lastCheck >= FIX_CHECK_MS) syncHotfixCss(true);
  }
  let qaDock = null, qaBadge = null, oocChipsBox = null, oocEditMode = false, qaOpen = false;
  let qaTab = 'shortcut', kaoCat = 'all', kaoSearch = '', libSearch = '';
  let qaBodyWrap = null, qaTabShortBtn = null, qaTabLibBtn = null, qaTabKaoBtn = null;
  let thBusy = false, thStop = false, lastScanMerged = 0;
  const prunedSet = new Set();
  const turnKinds = new Map();

  function turnKey(turn) {
    if (turn.id) return turn.id;
    if (!turn.dataset.grimTurnKey) {
      const txt = (turn.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      let hv = 0;
      for (let i = 0; i < txt.length; i++) hv = ((hv << 5) - hv + txt.charCodeAt(i)) | 0;
      const idx = Array.from(document.querySelectorAll('ms-chat-turn')).indexOf(turn);
      turn.dataset.grimTurnKey = 't-' + Math.abs(hv).toString(36) + '-' + idx;
    }
    return turn.dataset.grimTurnKey;
  }

  function getThoughtRoot(turn) {
    if (!turn) return null;
    const direct = turn.querySelector(THOUGHT_ALL_SEL);
    if (direct && !direct.closest('[data-pico]')) return direct;
    const btns = Array.from(turn.querySelectorAll("mat-expansion-panel-header, summary, button, [role='button']"));
    for (const b of btns) {
      if (b.closest('[data-pico], .actions-container, ms-code-block')) continue;
      const cleanT = (b.textContent || '')
        .replace(/\b(auto_awesome|spark|sparkles|psychology|lightbulb|tips_and_updates|keyboard_arrow_\w+|expand_\w+|chevron_\w+|arrow_drop_\w+)\b/gi, ' ')
        .replace(/[✦✧⌄⌃▾▴▸◂▼▲]/g, ' ')
        .replace(/\s+/g, ' ').trim();
      if (cleanT.length <= 60 && /^(?:thoughts?(?:\s+for\b.*|\s+\d+(?:\.\d+)?\s*s)?|thinking(?:\s+process)?|(?:expand|show|hide)\s+.*thoughts?|suy nghĩ.*|đã suy nghĩ.*)$/i.test(cleanT)) {
        return b.closest('ms-thought-chunk, ms-thinking-chunk, mat-accordion, mat-expansion-panel, details, [class*="thought" i], [class*="thinking" i]') || b.parentElement;
      }
    }
    return null;
  }

  function hasNativeTurnRendered(turn) {
    if (!turn || !turn.isConnected) return false;
    if (getThoughtRoot(turn) || turn.querySelector('ms-chunk-editor, textarea:not([data-pico])')) return true;
    const chunks = Array.from(turn.querySelectorAll('ms-text-chunk, ms-cmark-node, ms-prompt-chunk, ms-code-block, img, video, audio, ms-file-chunk, ms-media-chunk, .turn-content'));
    for (const c of chunks) {
      if (c.closest('[data-pico]')) continue;
      if (/^(IMG|VIDEO|AUDIO)$/.test(c.tagName)) return true;
      if ((c.textContent || '').trim().length > 0) return true;
    }
    const ct = turn.querySelector('.chat-turn-container, .turn-container');
    if (ct) {
      for (const n of ct.querySelectorAll('div, span, p')) {
        if (n.closest('[data-pico], .author-label, .actions-container')) continue;
        if ((n.textContent || '').trim().length > 0) return true;
      }
    }
    return false;
  }

  function classifyTurn(t) {
    const isUser = t.matches('.chat-turn-container.user, [data-turn-role="User"]') || !!t.querySelector('.chat-turn-container.user, [data-turn-role="User"]');
    const thRoot = isUser ? null : getThoughtRoot(t);
    const hasThought = !!thRoot;
    const hasText = Array.from(t.querySelectorAll('ms-text-chunk, ms-cmark-node, ms-code-block, img, video, audio, ms-file-chunk, ms-media-chunk')).some(n => {
      if (n.closest('[data-pico]') || n.closest(THOUGHT_ALL_SEL)) return false;
      if (thRoot && thRoot.contains(n)) return false;
      return /^(IMG|VIDEO|AUDIO)$/.test(n.tagName) || (n.textContent || '').trim().length > 0;
    });
    const isThoughtOnly = !isUser && !hasText && hasThought;
    t.classList.toggle('pico-user', isUser);
    t.classList.toggle('grim-is-thought', isThoughtOnly);
    if (thRoot) thRoot.setAttribute('data-grim-th', '1');
    t.classList.toggle('pico-thought-only', isThoughtOnly && (CFG.hideThinking || CFG.zenMode));
    const key = turnKey(t);
    if (isUser) turnKinds.set(key, 'u');
    else if (isThoughtOnly) turnKinds.set(key, 't');
    else if (hasText) turnKinds.set(key, 'm');
    return { isUser, hasText, hasThought, isThoughtOnly, thRoot };
  }

  function isTurnThoughtOnly(t, forceRecheck = false) {
    if (!t) return false;
    const key = turnKey(t);
    if (!forceRecheck) {
      if (t.classList.contains('grim-is-thought') || t.classList.contains('pico-thought-only') || t.classList.contains('y2k-is-thought')) return true;
      const cached = turnKinds.get(key);
      if (cached === 't') return true;
      if (cached === 'u') return false;
    }
    const isUser = t.matches('.chat-turn-container.user, [data-turn-role="User"]') || !!t.querySelector('.chat-turn-container.user, [data-turn-role="User"]');
    if (isUser) {
      t.classList.remove('grim-is-thought');
      turnKinds.set(key, 'u');
      return false;
    }
    const thRoot = getThoughtRoot(t);
    if (!thRoot) {
      t.classList.remove('grim-is-thought');
      if (hasNativeTurnRendered(t)) turnKinds.set(key, 'm');
      return false;
    }
    const hasText = Array.from(t.querySelectorAll('ms-text-chunk, ms-cmark-node, ms-code-block, img, video, audio, ms-file-chunk, ms-media-chunk')).some(n => {
      if (n.closest('[data-pico]') || n.closest(THOUGHT_ALL_SEL)) return false;
      if (thRoot.contains(n)) return false;
      return /^(IMG|VIDEO|AUDIO)$/.test(n.tagName) || (n.textContent || '').trim().length > 0;
    });
    const isTh = !hasText;
    t.classList.toggle('grim-is-thought', isTh);
    turnKinds.set(key, isTh ? 't' : 'm');
    return isTh;
  }

  function wakeTurnNativeActions(turn) {
    const targets = [
      turn,
      turn.querySelector('.chat-turn-container'),
      turn.querySelector('.turn-container'),
      turn.querySelector('.actions-container'),
      turn.querySelector('ms-chat-turn-options')
    ].filter(Boolean);
    for (const elNode of targets) {
      for (const ev of ['pointerenter', 'pointerover', 'mouseenter', 'mouseover', 'mousemove']) {
        try { elNode.dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true, view: window })); } catch (e) {}
      }
    }
  }

  async function triggerTurnMenuAction(turn, itemRegex, fallbackMsg) {
    wakeTurnNativeActions(turn); await sleep(80);
    const moreBtn = turn.querySelector('ms-chat-turn-options button') ||
      Array.from(turn.querySelectorAll('button')).find(b => !b.closest('[data-pico]') && /more_vert|more options|more actions|tùy chọn/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')));
    if (!moreBtn) { if (fallbackMsg) showToast(fallbackMsg); return false; }
    moreBtn.click();
    let target = null;
    for (let i = 0; i < 24; i++) {
      await sleep(50);
      target = Array.from(document.querySelectorAll('.cdk-overlay-container [role="menuitem"], .cdk-overlay-container .mat-mdc-menu-item'))
        .find(m => itemRegex.test((m.textContent || '') + ' ' + (m.getAttribute('aria-label') || '')));
      if (target) break;
    }
    if (target) { target.click(); return true; }
    const bd = document.querySelector('.cdk-overlay-backdrop');
    if (bd) bd.click();
    if (fallbackMsg) showToast(fallbackMsg);
    return false;
  }

  async function actionEditTurn(turn) {
    wakeTurnNativeActions(turn); await sleep(50);
    const btn = turn.querySelector('button.toggle-edit-button') ||
      Array.from(turn.querySelectorAll('button')).find(b => !b.closest('[data-pico]') && /\bedit\b|stop editing|chỉnh sửa/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')));
    if (btn) { btn.click(); return; }
    await triggerTurnMenuAction(turn, /\bedit\b|chỉnh sửa/i, 'Không mở được trình sửa.');
  }

  async function actionCopyTurn(turn) {
    const md = extractTurnMarkdown(turn);
    if (md) { await copyTextSafe(md, '✓ Đã copy nội dung!'); return; }
    await triggerTurnMenuAction(turn, /copy as markdown|markdown|copy/i, 'Không có nội dung để copy.');
  }

  async function actionReloadTurn(turn) {
    if (isModelGenerating()) { showToast('AI đang trả lời — đợi xong rồi Reload!'); return; }
    wakeTurnNativeActions(turn); await sleep(60);
    const btn = turn.querySelector('button.rerun-button, button[aria-label*="Rerun" i], button[aria-label*="Regenerate" i]') ||
      Array.from(turn.querySelectorAll('button')).find(b =>
        !b.closest('[data-pico], ms-code-block') &&
        /\b(rerun|re-run|regenerate|retry|refresh|replay)\b|tạo lại|chạy lại|thử lại/i.test(
          (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('mattooltip') || '') + ' ' + (b.textContent || '')
        )
      );
    if (btn && !btn.disabled) {
      resetGenTimer();
      btn.click();
      playSound('send');
      showToast('🔄 Đang tạo lại phản hồi...');
      return;
    }
    const ok = await triggerTurnMenuAction(turn, /\b(rerun|re-run|regenerate|retry)\b|tạo lại|chạy lại|thử lại/i, 'Không thấy nút Reload ở lượt này.');
    if (ok) {
      playSound('send');
      showToast('🔄 Đang tạo lại phản hồi...');
    }
  }

  async function actionBranchTurn(turn) {
    if (isModelGenerating()) { showToast('AI đang trả lời — đợi xong rồi Rẽ nhánh!'); return; }
    wakeTurnNativeActions(turn); await sleep(60);
    const btn = turn.querySelector('button[aria-label*="Branch" i], button[mattooltip*="Branch" i]') ||
      Array.from(turn.querySelectorAll('button')).find(b =>
        !b.closest('[data-pico], ms-code-block') &&
        /\b(branch|call_split|fork)\b|rẽ nhánh/i.test(
          (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('mattooltip') || '') + ' ' + (b.textContent || '')
        )
      );
    if (btn && !btn.disabled) {
      btn.click();
      playSound('send');
      showToast('🌿 Đang rẽ nhánh cuộc trò chuyện...');
      return;
    }
    const ok = await triggerTurnMenuAction(turn, /\bbranch(?:\s+from\s+here)?\b|fork|call_split|rẽ nhánh/i, 'Không thấy nút Rẽ nhánh (Branch) ở lượt này.');
    if (ok) {
      playSound('send');
      showToast('🌿 Đang rẽ nhánh cuộc trò chuyện...');
    }
  }

  async function actionDeleteTurn(turn, ask = true) {
    if (ask && !confirm('Xoá tin nhắn này khỏi cuộc trò chuyện?')) return;
    const ok = await triggerTurnMenuAction(turn, /\bdelete\b|xóa|xoá/i, 'Không thấy nút Xoá.');
    if (ok) {
      await sleep(220);
      const cf = Array.from(document.querySelectorAll('.mat-mdc-dialog-container button, .cdk-overlay-container [role="dialog"] button'))
        .find(b => /\bdelete\b|confirm|xóa|xoá|đồng ý/i.test(b.textContent || '') && !/cancel|hủy/i.test(b.textContent || ''));
      if (cf) cf.click();
    }
  }

  function makeSvgIcon(name) {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    const add = (tag, attrs) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      s.appendChild(n);
    };
    if (name === 'edit') {
      add('path', { d: 'M4 20h4L19 9l-4-4L4 16v4z' });
      add('path', { d: 'M13 7l4 4' });
    } else if (name === 'copy') {
      add('rect', { x: '9', y: '9', width: '11', height: '11', rx: '2' });
      add('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' });
    } else if (name === 'reload') {
      add('path', { d: 'M21 12a9 9 0 1 1-2.64-6.36' });
      add('path', { d: 'M21 3v6h-6' });
    } else if (name === 'branch') {
      add('circle', { cx: '6', cy: '6', r: '2.5' });
      add('circle', { cx: '18', cy: '6', r: '2.5' });
      add('circle', { cx: '6', cy: '18', r: '2.5' });
      add('path', { d: 'M6 8.5v7M18 8.5c0 4-3 5.5-12 5.5' });
    } else if (name === 'speaker') {
      add('path', { d: 'M11 5L6 9H2v6h4l5 4V5z' });
      add('path', { d: 'M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' });
    } else if (name === 'trash') {
      add('path', { d: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6' });
    }
    return s;
  }


  let _lastBadgeSig = '';
  function syncTurnNumberBadges(turns, force = false) {
    if (!turns || !turns.length) return;
    const sig = turns.length + '|' + (CFG.showTurnNo ? 1 : 0) + '|' + (CFG.hideThinking ? 1 : 0) + '|' + (CFG.antiLag ? 1 : 0) + '|' + (antiLagSessionAuto ? 1 : 0) + '|' + (antiLagTempAll ? 1 : 0) + '|' + antiLagExtra + '|' + (_wasRunning ? 1 : 0);
    if (!force && sig === _lastBadgeSig) return;
    _lastBadgeSig = sig;
    let num = 0;
    for (let i = 0; i < turns.length; i++) {
      const t = turns[i];
      const isLast = (i === turns.length - 1);
      const isUser = t.classList.contains('pico-user') || t.matches('.chat-turn-container.user, [data-turn-role="User"]') || !!t.querySelector('.chat-turn-container.user, [data-turn-role="User"]');
      const isTh = isTurnThoughtOnly(t, isLast);
      let badge = t.querySelector(':scope > .grim-turn-no');
      if (!CFG.showTurnNo || isUser || isTh || t.classList.contains('pico-pruned')) {
        if (badge) badge.remove();
        continue;
      }
      num++;
      const numStr = num < 10 ? '0' + num : String(num);
      const subStr = 'CHAT';
      if (!badge || !badge.querySelector(':scope > .grim-turn-no-body')) {
        if (badge) badge.remove();
        badge = h('div', { className: 'grim-turn-no', 'data-pico': '1', 'aria-hidden': 'true' },
          h('div', { className: 'grim-turn-no-body' },
            h('span', { className: 'grim-turn-no-num' }, numStr),
            h('span', { className: 'grim-turn-no-sub' }, subStr)
          )
        );
        t.append(badge);
      } else {
        const sp = badge.querySelector('.grim-turn-no-num');
        if (sp && sp.textContent !== numStr) sp.textContent = numStr;
        const sb = badge.querySelector('.grim-turn-no-sub');
        if (sb && sb.textContent !== subStr) sb.textContent = subStr;
      }
    }
  }

  function syncTurnFooter(turn, info) {
    let ft = turn.querySelector(':scope > .grim-turn-foot');
    if (!hasNativeTurnRendered(turn)) {
      if (ft) ft.remove();
      return;
    }
    const wantThMode = info.isThoughtOnly ? '1' : '0';
    if (ft && ft.dataset.thOnly !== wantThMode) {
      ft.remove();
      ft = null;
    }
    if (!ft) {
      const mkBtn = (ico, lbl, title, cls, fn) => h('button', {
        className: 'grim-foot-btn' + (cls ? ' ' + cls : ''), type: 'button', title,
        on: { click: e => { e.stopPropagation(); fn(); } }
      }, makeSvgIcon(ico), h('span', {}, lbl));

      if (info.isThoughtOnly) {
        ft = h('div', { className: 'grim-turn-foot', 'data-pico': '1', 'data-th-only': '1' },
          mkBtn('trash', 'Xoá Thought', 'Xoá khối suy nghĩ (Thought) này', 'is-del', () => actionDeleteTurn(turn, true))
        );
      } else {
        ft = h('div', { className: 'grim-turn-foot', 'data-pico': '1', 'data-th-only': '0' },
          TTS_API ? mkBtn('speaker', 'Đọc', 'Đọc giọng nói (TTS) phản hồi này', 'grim-tts-btn', () => toggleSpeakTurn(turn)) : null,
          mkBtn('edit', 'Sửa', 'Chỉnh sửa phản hồi', 'grim-edit-btn', () => actionEditTurn(turn)),
          mkBtn('copy', 'Copy', 'Copy nội dung', '', () => actionCopyTurn(turn)),
          mkBtn('reload', 'Reload', 'Tạo lại / Chạy lại phản hồi này', '', () => actionReloadTurn(turn)),
          mkBtn('branch', 'Nhánh', 'Rẽ nhánh cuộc trò chuyện từ đây (Branch from here)', '', () => actionBranchTurn(turn)),
          mkBtn('trash', 'Xoá', 'Xoá phản hồi này', 'is-del', () => actionDeleteTurn(turn, true))
        );
      }
      turn.append(ft);
    }
    if (info.isThoughtOnly) return;
    const isEditing = !!turn.querySelector('ms-chunk-editor, textarea:not([data-pico])');
    turn.classList.toggle('grim-turn-editing', isEditing);
    const editBtn = ft.querySelector('.grim-edit-btn');
    if (editBtn) {
      editBtn.classList.toggle('is-on', isEditing);
      const sp = editBtn.querySelector('span');
      if (sp) sp.textContent = isEditing ? 'Xong' : 'Sửa';
    }
    const ttsBtn = ft.querySelector('.grim-tts-btn');
    if (ttsBtn) {
      ttsBtn.style.setProperty('display', CFG.ttsEnabled ? 'inline-flex' : 'none', 'important');
      const isSpk = !!(ttsActiveTurn && ttsActiveTurn === turn);
      ttsBtn.classList.toggle('is-on', isSpk);
      const sp = ttsBtn.querySelector('span');
      if (sp) sp.textContent = isSpk ? 'Dừng' : 'Đọc';
    }
  }

  function findActiveInput() {
    const all = Array.from(document.querySelectorAll('textarea, [contenteditable="true"][role="textbox"]'));
    const vis = all.filter(el => {
      if (el.closest('#grim-modal-backdrop, .grim-submodal-backdrop, .pico-qa-panel, .pico-qa-fab')) return false;
      const r = el.getBoundingClientRect();
      const s = window.getComputedStyle(el);
      return r.width > 30 && r.height > 10 && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
    });
    if (vis.length) {
      vis.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom);
      return vis[0];
    }
    return document.querySelector('ms-prompt-box textarea, ms-prompt-input textarea, textarea');
  }

  function getInputText(el) {
    if (!el) return '';
    return typeof el.value === 'string' ? el.value : (el.textContent || '');
  }

  function setInputText(el, txt) {
    if (!el) return;
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value') && Object.getOwnPropertyDescriptor(proto, 'value').set;
      if (setter) setter.call(el, txt);
      else el.value = txt;
    } else el.textContent = txt;
    el.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true, data: txt }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.focus({ preventScroll: true });
  }

  function insertAtCursor(str) {
    const ta = findActiveInput();
    if (!ta) { showToast('Chưa thấy ô nhập chat!'); return; }
    if (ta.tagName === 'TEXTAREA' || ta.tagName === 'INPUT') {
      const s = ta.selectionStart ?? ta.value.length;
      const e = ta.selectionEnd ?? ta.value.length;
      const next = ta.value.slice(0, s) + str + ta.value.slice(e);
      setInputText(ta, next);
      try { ta.setSelectionRange(s + str.length, s + str.length); } catch (err) {}
    } else {
      setInputText(ta, (ta.textContent || '') + str);
    }
  }

  function getScrollParent(sample) {
    const direct = document.querySelector('ms-autoscroll-container');
    if (direct && direct.scrollHeight > direct.clientHeight + 20) return direct;
    let cur = sample ? sample.parentElement : null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const oy = window.getComputedStyle(cur).overflowY;
      if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && cur.scrollHeight > cur.clientHeight + 20) return cur;
      cur = cur.parentElement;
    }
    return direct || document.scrollingElement || document.documentElement;
  }

  // Sửa triệt để lỗi nút ↑ / ↓ không hoạt động khi phản hồi quá dài hoặc bị ảo hóa (virtual scroll)
  function getNavigableTurns() {
    const hideTh = !!(CFG.hideThinking || CFG.zenMode);
    const hideUser = !!(CFG.zenMode && CFG.zenHideUser);
    return Array.from(document.querySelectorAll('ms-chat-turn')).filter(t => {
      if (t.classList.contains('pico-pruned') || t.classList.contains('grim-collapsed')) return false;
      if (hideTh && t.classList.contains('pico-thought-only')) return false;
      if (hideUser && t.classList.contains('pico-user')) return false;
      return true;
    });
  }

  function scrollToTurnEl(target, scroller) {
    if (!target) return;
    const isDoc = (scroller === document.documentElement || scroller === document.body);
    const sr = isDoc ? { top: 64 } : scroller.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    if (tr.height > 12) {
      const delta = tr.top - sr.top - 16;
      if (isDoc) window.scrollBy({ top: delta, behavior: 'smooth' });
      else scroller.scrollBy({ top: delta, behavior: 'smooth' });
    } else {
      // Turn đang ở ngoài vùng render ảo hóa: nhảy tức thì để GGAI dựng DOM, rồi căn lề nhẹ
      target.scrollIntoView({ block: 'start', behavior: 'auto' });
      setTimeout(() => {
        const tr2 = target.getBoundingClientRect();
        const sr2 = isDoc ? { top: 64 } : scroller.getBoundingClientRect();
        const d2 = tr2.top - sr2.top - 16;
        if (Math.abs(d2) > 8) {
          if (isDoc) window.scrollBy({ top: d2, behavior: 'smooth' });
          else scroller.scrollBy({ top: d2, behavior: 'smooth' });
        }
      }, 90);
    }
  }

  let lastStepIdx = -1, lastStepTs = 0, lastStepScrollY = -1;
  function stepTurn(dir) {
    const turns = getNavigableTurns();
    if (!turns.length) return;
    const scroller = getScrollParent(turns[0]);
    const isDoc = (scroller === document.documentElement || scroller === document.body);
    const sr = isDoc ? { top: 64, height: window.innerHeight } : scroller.getBoundingClientRect();
    const curScrollY = isDoc ? window.scrollY : scroller.scrollTop;
    const anchorY = sr.top + 32;

    let curIdx = -1;
    // Nếu vừa bấm nút lên/xuống liên tiếp (trong 2.5s) thì bước thẳng từ vị trí vừa nhảy để không bao giờ bị kẹt ở lượt ngắn
    if (lastStepIdx >= 0 && lastStepIdx < turns.length && (Date.now() - lastStepTs < 2500) && Math.abs(curScrollY - lastStepScrollY) < 900) {
      curIdx = lastStepIdx;
    } else {
      for (let i = 0; i < turns.length; i++) {
        const r = turns[i].getBoundingClientRect();
        if (r.height > 6 && r.top <= anchorY + 10 && r.bottom >= anchorY - 6) {
          curIdx = i;
          break;
        }
      }
      if (curIdx === -1) {
        let best = Infinity;
        for (let i = 0; i < turns.length; i++) {
          const r = turns[i].getBoundingClientRect();
          if (r.height <= 0 && r.top === 0) continue;
          const d = Math.abs(r.top - anchorY);
          if (d < best) { best = d; curIdx = i; }
        }
        if (curIdx === -1) curIdx = turns.length - 1;
      }
    }

    let nextIdx = clamp(curIdx + dir, 0, turns.length - 1);
    // Nếu lượt đích đã nằm ngay tại mép trên (chênh < 14px) thì tự tiến thêm 1 lượt nữa
    const nr = turns[nextIdx] ? turns[nextIdx].getBoundingClientRect() : null;
    if (nr && nr.height > 6 && Math.abs(nr.top - (sr.top + 16)) < 14 && nextIdx + dir >= 0 && nextIdx + dir < turns.length) {
      nextIdx += dir;
    }

    if (nextIdx === curIdx) {
      showToast(dir < 0 ? 'Đã ở lượt đầu tiên' : 'Đã ở lượt cuối cùng', 1200);
      return;
    }

    lastStepIdx = nextIdx;
    lastStepTs = Date.now();
    lastStepScrollY = curScrollY;
    scrollToTurnEl(turns[nextIdx], scroller);
    setTimeout(() => { lastStepScrollY = isDoc ? window.scrollY : scroller.scrollTop; }, 350);
  }

  function toggleOocCmd(cmd) {
    const ta = findActiveInput();
    if (!ta) return;
    let val = getInputText(ta);
    if (val.includes(cmd.text)) {
      val = val.replace(cmd.text, '').replace(/\n{3,}/g, '\n\n').trim();
    } else {
      val = CFG.oocPos === 'end'
        ? (val.trim() ? val.trim() + '\n' + cmd.text : cmd.text)
        : (val.trim() ? cmd.text + '\n' + val.trim() : cmd.text);
    }
    setInputText(ta, val);
    renderShortcutBody();
  }

  function renderShortcutBody() {
    if (!qaBodyWrap) return;
    if (qaTabShortBtn) qaTabShortBtn.classList.toggle('is-on', qaTab === 'shortcut');
    if (qaTabLibBtn) qaTabLibBtn.classList.toggle('is-on', qaTab === 'lib');
    if (qaTabKaoBtn) qaTabKaoBtn.classList.toggle('is-on', qaTab === 'kao');
    qaBodyWrap.replaceChildren();

    const cur = getInputText(findActiveInput());
    let activeCount = 0;
    OOC_CMDS.forEach(cmd => { if (cur.includes(cmd.text)) activeCount++; });
    if (qaBadge) {
      qaBadge.textContent = String(activeCount);
      qaBadge.hidden = activeCount === 0;
    }

    if (qaTab === 'shortcut') {
      oocChipsBox = h('div', { className: 'pico-ooc-chips' });
      OOC_CMDS.forEach((cmd, idx) => {
        const on = cur.includes(cmd.text);
        const chip = h('div', { className: 'pico-chip' + (on ? ' is-on' : '') },
          h('button', {
            className: 'pico-chip-btn', type: 'button', title: cmd.text, textContent: cmd.label,
            on: {
              click: e => {
                e.preventDefault(); e.stopPropagation();
                if (oocEditMode) {
                  const nl = prompt('Sửa tên nút lệnh:', cmd.label);
                  if (nl === null) return;
                  const nt = prompt('Sửa nội dung shortcut:', cmd.text);
                  if (nt && nt.trim()) {
                    cmd.label = nl.trim() || cmd.label;
                    cmd.text = nt.trim();
                    saveCmds(); renderShortcutBody();
                  }
                } else toggleOocCmd(cmd);
              }
            }
          }),
          oocEditMode ? h('button', {
            className: 'pico-chip-del', type: 'button', textContent: '✕',
            on: {
              click: e => {
                e.preventDefault(); e.stopPropagation();
                OOC_CMDS.splice(idx, 1);
                saveCmds(); renderShortcutBody();
              }
            }
          }) : null
        );
        oocChipsBox.append(chip);
      });
      qaBodyWrap.append(oocChipsBox);
      return;
    }

    if (qaTab === 'lib') {
      const subTab = CFG.cmdSubTab === 'user' ? 'user' : 'main';
      const curList = () => subTab === 'main' ? SHEET_CMDS : USER_SHEET_CMDS;
      const listWrap = h('div', { className: 'grim-cmd-list' });

      const fillLib = () => {
        listWrap.replaceChildren();
        const q = libSearch.trim().toLowerCase();
        const filtered = curList().filter(c => !q || c.name.toLowerCase().includes(q) || c.text.toLowerCase().includes(q));
        if (!filtered.length) {
          listWrap.append(h('div', { style: 'text-align:center;font-size:11px;opacity:0.75;padding:12px 4px;' },
            subTab === 'main'
              ? 'Đang trống — bấm “🔄 Đồng bộ” để tải Share lệnh từ Google Sheets!'
              : 'Chưa có lệnh riêng — dán link Google Sheets 2 cột (A: Tên | B: Nội dung) hoặc bấm “+ Thêm”!'));
          return;
        }
        for (const item of filtered) {
          const copyBtn = h('button', {
            className: 'grim-btn on', style: 'padding:3px 7px;font-size:10px;', type: 'button', textContent: 'Copy',
            on: { click: async () => { await copyTextSafe(item.text, `✓ Đã copy: ${item.name}`); copyBtn.textContent = '✓'; setTimeout(() => { copyBtn.textContent = 'Copy'; }, 950); } }
          });
          const insBtn = h('button', {
            className: 'grim-btn', style: 'padding:3px 7px;font-size:10px;', type: 'button', title: 'Chèn vào ô chat', textContent: '↙',
            on: { click: () => { insertAtCursor(item.text + '\n'); showToast(`✓ Đã chèn: ${item.name}`); } }
          });
          listWrap.append(h('div', { className: 'grim-cmd-row' },
            h('div', { className: 'grim-cmd-info', on: { click: () => showToast(item.text.slice(0, 140) + (item.text.length > 140 ? '…' : ''), 3800) } },
              h('div', { className: 'grim-cmd-name' }, item.name),
              h('div', { className: 'grim-cmd-prev' }, item.text.replace(/\s+/g, ' '))
            ),
            h('div', { className: 'grim-cmd-acts' }, insBtn, copyBtn)
          ));
        }
      };

      const subRow = h('div', { style: 'display:flex;gap:5px;align-items:center;' },
        h('button', {
          className: 'grim-btn' + (subTab === 'main' ? ' on' : ''), style: 'flex:1;padding:4px 6px;font-size:10.5px;', type: 'button',
          textContent: `☁️ Share lệnh (${SHEET_CMDS.length})`,
          on: { click: () => { CFG.cmdSubTab = 'main'; saveCfg(); renderShortcutBody(); if (!SHEET_CMDS.length) syncCmdSheet('main', true); } }
        }),
        h('button', {
          className: 'grim-btn' + (subTab === 'user' ? ' on' : ''), style: 'flex:1;padding:4px 6px;font-size:10.5px;', type: 'button',
          textContent: `📁 Kho riêng (${USER_SHEET_CMDS.length})`,
          on: { click: () => { CFG.cmdSubTab = 'user'; saveCfg(); renderShortcutBody(); } }
        }),
        h('button', {
          className: 'grim-btn', style: 'padding:4px 7px;font-size:10.5px;', type: 'button', title: 'Đồng bộ từ Google Sheets', textContent: '🔄',
          on: { click: () => syncCmdSheet(subTab, false) }
        })
      );

      const searchRow = h('div', { style: 'display:flex;gap:5px;align-items:center;' },
        h('input', {
          className: 'grim-kao-search', type: 'search', placeholder: 'Tìm tên lệnh hoặc nội dung…', value: libSearch,
          on: { input: e => { libSearch = e.target.value; fillLib(); } }
        }),
        subTab === 'user' ? h('button', {
          className: 'grim-btn', style: 'padding:4px 7px;font-size:10px;flex:none;', type: 'button', textContent: '+ Thêm',
          on: {
            click: () => {
              const nm = prompt('Tên lệnh riêng:');
              if (!nm || !nm.trim()) return;
              const tx = prompt('Nội dung lệnh:');
              if (!tx || !tx.trim()) return;
              USER_SHEET_CMDS.unshift({ name: nm.trim(), text: tx.trim() });
              Store.set('grim_userSheetCmds_v1', USER_SHEET_CMDS);
              renderShortcutBody();
            }
          }
        }) : null
      );

      qaBodyWrap.append(subRow);
      if (subTab === 'user') {
        const uInp = h('input', {
          className: 'grim-kao-search', placeholder: 'Dán link Google Sheets 2 cột riêng...', value: CFG.userSheetUrl || '',
          on: { change: e => { CFG.userSheetUrl = e.target.value.trim(); saveCfg(); } }
        });
        qaBodyWrap.append(h('div', { style: 'display:flex;gap:5px;' },
          uInp,
          h('button', {
            className: 'grim-btn on', style: 'padding:4px 8px;font-size:10px;flex:none;', type: 'button', textContent: 'Tải',
            on: { click: () => { CFG.userSheetUrl = uInp.value.trim(); saveCfg(); syncCmdSheet('user', false); } }
          })
        ));
      }
      qaBodyWrap.append(searchRow, listWrap);
      fillLib();
      return;
    }

    // Tab Kaomoji (tham khảo gà love.txt)
    const allItems = () => [...MY_KAO.map(k => ['mine', k, k.includes('\n') || k.length > 16]), ...BUILTIN_KAO];
    const catsWrap = h('div', { className: 'grim-kao-cats' });
    const gridWrap = h('div', { className: 'grim-kao-grid' });

    const fillCats = () => {
      catsWrap.replaceChildren();
      const items = allItems();
      const mk = (id, label, dot, cnt) => h('button', {
        className: 'grim-kao-cat' + (kaoCat === id ? ' is-on' : ''), type: 'button',
        on: { click: () => { kaoCat = id; fillCats(); fillGrid(); } }
      }, dot ? h('i', { style: `background:${dot};` }) : null, label, h('em', {}, String(cnt)));
      catsWrap.append(mk('all', 'Tất cả', null, items.length));
      for (const c of KAOMOJI_CATS) {
        const cnt = items.filter(x => x[0] === c.id).length;
        if (c.id === 'mine' && !cnt) continue;
        catsWrap.append(mk(c.id, c.label, c.dot, cnt));
      }
    };

    const fillGrid = () => {
      gridWrap.replaceChildren();
      const q = kaoSearch.trim().toLowerCase();
      const kwMap = Object.fromEntries(KAOMOJI_CATS.map(c => [c.id, c.kw + ' ' + c.label.toLowerCase()]));
      const items = allItems().filter(([cat, k]) => (kaoCat === 'all' || cat === kaoCat) && (!q || k.toLowerCase().includes(q) || (kwMap[cat] || '').includes(q)));
      if (!items.length) {
        gridWrap.append(h('div', { style: 'grid-column:1/-1;text-align:center;font-size:11px;opacity:0.75;padding:12px 0;' }, 'Không thấy mẫu nào khớp!'));
        return;
      }
      for (const [, k, wide] of items) {
        gridWrap.append(h('button', {
          className: 'grim-kao-item' + (wide ? ' is-wide' : ''), type: 'button',
          on: {
            mousedown: e => e.preventDefault(),
            click: () => {
              if (CFG.kaoMode === 'copy') copyTextSafe(k, '✓ Đã copy Kaomoji!');
              else { insertAtCursor(k); showToast('✓ Đã chèn Kaomoji!'); }
            }
          }
        }, k));
      }
    };

    const searchInp = h('input', {
      className: 'grim-kao-search', type: 'search', placeholder: 'Tìm kaomoji / thanh ngăn cách…', value: kaoSearch,
      on: { input: e => { kaoSearch = e.target.value; fillGrid(); } }
    });
    const modeBtn = h('button', {
      className: 'grim-btn on', style: 'padding:5px 8px;font-size:10.5px;white-space:nowrap;flex:0 0 auto;', type: 'button',
      textContent: CFG.kaoMode === 'copy' ? '📋 Copy' : '↙ Chèn',
      on: { click: () => { CFG.kaoMode = CFG.kaoMode === 'copy' ? 'insert' : 'copy'; saveCfg(); modeBtn.textContent = CFG.kaoMode === 'copy' ? '📋 Copy' : '↙ Chèn'; } }
    });
    const addKaoBtn = h('button', {
      className: 'grim-btn', style: 'padding:5px 8px;font-size:10.5px;white-space:nowrap;flex:0 0 auto;', type: 'button', textContent: '+ Thêm',
      on: {
        click: () => {
          const k = prompt('Dán Kaomoji / Divider riêng của bạn:');
          if (!k || !k.trim()) return;
          MY_KAO.unshift(k.trim());
          saveMyKao(); kaoCat = 'mine'; fillCats(); fillGrid();
        }
      }
    });

    catsWrap.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        catsWrap.scrollLeft += e.deltaY;
      }
    }, { passive: false });
    const catsBar = h('div', { className: 'grim-kao-cats-bar' },
      h('button', { className: 'grim-kao-nav', type: 'button', title: 'Cuộn trái', textContent: '‹', on: { click: () => catsWrap.scrollBy({ left: -140, behavior: 'smooth' }) } }),
      catsWrap,
      h('button', { className: 'grim-kao-nav', type: 'button', title: 'Cuộn phải', textContent: '›', on: { click: () => catsWrap.scrollBy({ left: 140, behavior: 'smooth' }) } })
    );
    fillCats(); fillGrid();
    qaBodyWrap.append(
      h('div', { style: 'flex:0 0 auto;display:flex;gap:5px;align-items:center;' }, searchInp, modeBtn, addKaoBtn),
      catsBar,
      gridWrap
    );
  }

  function renderOocChips() { renderShortcutBody(); }

  function attachDrag(handleEl, targetEl, getPos, setPos, onTap) {
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
    handleEl.addEventListener('pointerdown', e => {
      if (e.target.closest('button:not(.pico-qa-fab):not(#grim-fab), input, select')) return;
      dragging = true; moved = false;
      const cur = getPos();
      ox = cur.x; oy = cur.y;
      sx = e.clientX - ox;
      sy = e.clientY - oy;
      try { handleEl.setPointerCapture(e.pointerId); } catch (err) {}
    });
    handleEl.addEventListener('pointermove', e => {
      if (!dragging) return;
      const nx = e.clientX - sx, ny = e.clientY - sy;
      if (Math.abs(nx - ox) > 4 || Math.abs(ny - oy) > 4) moved = true;
      const cx = clamp(nx, 6, window.innerWidth - 44);
      const cy = clamp(ny, 6, window.innerHeight - 44);
      targetEl.style.setProperty('left', cx + 'px', 'important');
      targetEl.style.setProperty('top', cy + 'px', 'important');
      setPos(cx, cy, false);
    });
    handleEl.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      try { handleEl.releasePointerCapture(e.pointerId); } catch (err) {}
      const r = targetEl.getBoundingClientRect();
      setPos(Math.round(r.left), Math.round(r.top), true);
      if (!moved && onTap) onTap();
    });
  }

  let qaPanelEl = null, qaPanelPos = null;
  function placeQaPanel(panelEl, fabEl) {
    if (!panelEl || !fabEl) return;
    const fr = fabEl.getBoundingClientRect();
    const pw = panelEl.offsetWidth || Math.min(352, window.innerWidth - 24);
    const ph = panelEl.offsetHeight || 280;
    let px = qaPanelPos ? qaPanelPos.x : fr.left;
    let py = qaPanelPos ? qaPanelPos.y : (fr.top - ph - 8);
    if (!qaPanelPos && py < 12) py = fr.bottom + 8;
    px = clamp(px, 8, Math.max(8, window.innerWidth - pw - 8));
    py = clamp(py, 8, Math.max(8, window.innerHeight - ph - 8));
    panelEl.style.setProperty('left', Math.round(px) + 'px', 'important');
    panelEl.style.setProperty('top', Math.round(py) + 'px', 'important');
  }

  function ensureOocDock() {
    if (!qaDock) {
      qaBodyWrap = h('div', { style: 'flex:1 1 auto;display:flex;flex-direction:column;gap:7px;min-height:0;overflow:hidden;' });
      qaBadge = h('span', { className: 'pico-qa-badge', hidden: true }, '0');
      const fabIcon = h('span', {}, '⚡');
      const fabBtn = h('button', {
        className: 'pico-qa-fab', type: 'button', 'data-pico': '1', title: 'Bấm mở Shortcut & Kaomoji · Kéo để di chuyển'
      }, fabIcon, qaBadge);

      const editBtn = h('button', {
        className: 'pico-ib', type: 'button', title: 'Sửa / Xóa Shortcut', textContent: '✎',
        on: {
          click: () => {
            qaTab = 'shortcut';
            oocEditMode = !oocEditMode;
            editBtn.classList.toggle('active', oocEditMode);
            renderShortcutBody();
          }
        }
      });

      const headEl = h('div', { className: 'pico-ooc-head', title: 'Kéo thanh này để di chuyển bảng Shortcut' },
        h('span', { className: 'pico-ooc-title' }, '⚡ SHORTCUT ⠿'),
        h('div', { className: 'pico-ooc-tools' },
          h('button', { className: 'pico-ib', type: 'button', title: 'Lên 1 phản hồi', textContent: '↑', on: { click: () => stepTurn(-1) } }),
          h('button', { className: 'pico-ib', type: 'button', title: 'Xuống 1 phản hồi', textContent: '↓', on: { click: () => stepTurn(1) } }),
          h('button', {
            className: 'pico-ib', type: 'button', title: 'Thêm Shortcut mới', textContent: '+',
            on: {
              click: () => {
                qaTab = 'shortcut';
                const lbl = prompt('Tên nút Shortcut mới (VD: Tả cảnh):');
                if (!lbl) return;
                const txt = prompt('Nội dung Shortcut:', '(OOC: ' + lbl + ')');
                if (txt && txt.trim()) {
                  OOC_CMDS.push({ id: 'c' + Date.now(), label: lbl.trim(), text: txt.trim() });
                  saveCmds(); renderShortcutBody();
                }
              }
            }
          }),
          editBtn,
          h('button', {
            className: 'pico-ib', type: 'button', title: 'Đóng bảng Shortcut', textContent: '✕',
            on: {
              click: () => {
                qaOpen = false;
                qaPanelEl.classList.remove('is-open');
                fabIcon.textContent = '⚡';
              }
            }
          })
        )
      );

      qaTabShortBtn = h('button', {
        className: 'pico-subtab is-on', type: 'button', textContent: '⚡ Shortcut',
        on: { click: () => { qaTab = 'shortcut'; renderShortcutBody(); requestAnimationFrame(() => placeQaPanel(qaPanelEl, fabBtn)); } }
      });
      qaTabLibBtn = h('button', {
        className: 'pico-subtab', type: 'button', textContent: '📚 Share lệnh',
        on: { click: () => { qaTab = 'lib'; renderShortcutBody(); if (CFG.cmdSubTab !== 'user' && !SHEET_CMDS.length) syncCmdSheet('main', true); requestAnimationFrame(() => placeQaPanel(qaPanelEl, fabBtn)); } }
      });
      qaTabKaoBtn = h('button', {
        className: 'pico-subtab', type: 'button', textContent: '(*^^*) Kaomoji',
        on: { click: () => { qaTab = 'kao'; renderShortcutBody(); requestAnimationFrame(() => placeQaPanel(qaPanelEl, fabBtn)); } }
      });

      qaPanelEl = h('div', { className: 'pico-qa-panel', 'data-pico': '1' },
        headEl,
        h('div', { className: 'pico-subtabs' }, qaTabShortBtn, qaTabLibBtn, qaTabKaoBtn),
        qaBodyWrap
      );
      qaDock = fabBtn;
      document.body.append(fabBtn, qaPanelEl);

      if (CFG.oocY == null) {
        const ta = findActiveInput();
        const r = ta ? ta.getBoundingClientRect() : null;
        CFG.oocY = r ? clamp(Math.round(r.top - 52), 60, window.innerHeight - 130) : Math.max(80, window.innerHeight - 190);
      }
      CFG.oocX = clamp(CFG.oocX || 16, 6, Math.max(6, window.innerWidth - 46));
      CFG.oocY = clamp(CFG.oocY, 56, Math.max(56, window.innerHeight - 56));
      fabBtn.style.setProperty('left', CFG.oocX + 'px', 'important');
      fabBtn.style.setProperty('top', CFG.oocY + 'px', 'important');

      const getFabPos = () => ({ x: CFG.oocX, y: CFG.oocY });
      const setFabPos = (x, y, save) => { CFG.oocX = x; CFG.oocY = y; if (save) saveCfg(); };

      attachDrag(fabBtn, fabBtn, getFabPos, setFabPos, () => {
        qaOpen = !qaOpen;
        qaPanelPos = null;
        qaPanelEl.classList.toggle('is-open', qaOpen);
        fabIcon.textContent = qaOpen ? '✕' : '⚡';
        if (qaOpen) {
          renderShortcutBody();
          requestAnimationFrame(() => placeQaPanel(qaPanelEl, fabBtn));
        }
      });

      attachDrag(
        headEl, qaPanelEl,
        () => {
          const r = qaPanelEl.getBoundingClientRect();
          return { x: r.left, y: r.top };
        },
        (x, y) => { qaPanelPos = { x, y }; },
        null
      );
      renderShortcutBody();
    }
    qaDock.style.setProperty('display', CFG.showOocBar ? 'inline-flex' : 'none', 'important');
    if (!CFG.showOocBar && qaPanelEl) {
      qaOpen = false;
      qaPanelEl.classList.remove('is-open');
    }
  }

  // ==================== THANH TRƯỢT TỪNG PHẢN HỒI CHO MOBILE (BÊN PHẢI, THƯA, TỰ ẨN KHI ĐỂ YÊN) ====================
  let scrubEl = null, scrubTip = null, scrubDragging = false, scrubLastIdx = -1, scrubHideTm = 0, scrubScrollBound = false;

  function wakeScrubber(holdMs = 1600) {
    if (!scrubEl || !scrubEl.classList.contains('is-vis')) return;
    scrubEl.classList.add('is-awake');
    clearTimeout(scrubHideTm);
    if (!scrubDragging) {
      scrubHideTm = setTimeout(() => {
        if (!scrubDragging && scrubEl) scrubEl.classList.remove('is-awake');
      }, holdMs);
    }
  }

  function hasNativeScrubberVisible() {
    const nat = document.querySelector('ms-prompt-scrollbar, .prompt-scrollbar, [class*="turn-scrollbar" i]');
    if (!nat) return false;
    const r = nat.getBoundingClientRect();
    const cs = window.getComputedStyle(nat);
    return r.width > 4 && r.height > 40 && cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function getTurnPreviewSnippet(turn, idx) {
    const isUser = turn.classList.contains('pico-user') || !!turn.querySelector('.chat-turn-container.user, [data-turn-role="User"]');
    const role = isUser ? getCurrentNames().u : getCurrentNames().a;
    const nodes = Array.from(turn.querySelectorAll('ms-text-chunk, ms-cmark-node')).filter(n => !n.closest(THOUGHT_ALL_SEL) && !n.closest('[data-pico]'));
    const raw = nodes.map(n => n.textContent || '').join(' ').replace(/\s+/g, ' ').trim();
    return {
      head: `#${idx + 1} · ${role}`,
      body: raw ? (raw.slice(0, 110) + (raw.length > 110 ? '…' : '')) : '(Lượt chưa tải — thả tay để nhảy tới)'
    };
  }

  function ensureMobileScrubber() {
    const turns = getNavigableTurns();
    const shouldShow = CFG.showMobileScrubber && turns.length >= 2 && !hasNativeScrubberVisible() && !/\/library(\/|$)/.test(location.pathname);

    if (!scrubEl) {
      scrubEl = h('div', { id: 'grim-scrubber', 'data-pico': '1', title: 'Vuốt hoặc chạm mép phải để nhảy tới từng phản hồi' });
      scrubTip = h('div', { id: 'grim-scrub-tip', 'data-pico': '1' });
      document.body.append(scrubEl, scrubTip);

      const pickByY = (clientY, doJump) => {
        const list = getNavigableTurns();
        if (!list.length) return;
        const firstTk = scrubEl.firstElementChild;
        const lastTk = scrubEl.lastElementChild;
        let topY, botY;
        if (firstTk && lastTk && firstTk !== lastTk) {
          topY = firstTk.getBoundingClientRect().top;
          botY = lastTk.getBoundingClientRect().bottom;
        } else {
          const r = scrubEl.getBoundingClientRect();
          topY = r.top + 8;
          botY = r.bottom - 8;
        }
        const ratio = clamp((clientY - topY) / Math.max(1, botY - topY), 0, 1);
        const idx = clamp(Math.round(ratio * (list.length - 1)), 0, list.length - 1);
        scrubLastIdx = idx;
        const info = getTurnPreviewSnippet(list[idx], idx);
        scrubTip.replaceChildren(h('b', {}, info.head), document.createTextNode(info.body));
        scrubTip.style.setProperty('top', clamp(clientY - 30, 64, window.innerHeight - 130) + 'px', 'important');
        scrubTip.classList.add('is-show');
        const tCount = scrubEl.childElementCount;
        const activeTick = tCount > 1 ? Math.round(ratio * (tCount - 1)) : 0;
        Array.from(scrubEl.children).forEach((tk, i) => tk.classList.toggle('is-active', i === activeTick));
        if (doJump) {
          if (list[idx] && list[idx].classList.contains('grim-collapsed')) {
            antiLagExtra = 99999;
            applyAntiLag();
          }
          const scroller = getScrollParent(list[0]);
          scrollToTurnEl(list[idx], scroller);
        }
      };

      scrubEl.addEventListener('pointerdown', e => {
        scrubDragging = true;
        wakeScrubber(1800);
        try { scrubEl.setPointerCapture(e.pointerId); } catch (err) {}
        pickByY(e.clientY, false);
        e.preventDefault();
      });
      scrubEl.addEventListener('pointermove', e => {
        if (!scrubDragging) return;
        wakeScrubber(1800);
        pickByY(e.clientY, false);
        e.preventDefault();
      });
      const endScrub = e => {
        if (!scrubDragging) return;
        scrubDragging = false;
        try { scrubEl.releasePointerCapture(e.pointerId); } catch (err) {}
        pickByY(e.clientY, true);
        setTimeout(() => { if (!scrubDragging && scrubTip) scrubTip.classList.remove('is-show'); }, 650);
        wakeScrubber(1500);
      };
      scrubEl.addEventListener('pointerup', endScrub);
      scrubEl.addEventListener('pointercancel', () => {
        scrubDragging = false;
        if (scrubTip) scrubTip.classList.remove('is-show');
        wakeScrubber(1200);
      });
    }

    if (!scrubScrollBound) {
      scrubScrollBound = true;
      document.addEventListener('scroll', e => {
        const t = e.target;
        if (t instanceof Element && t.closest('#grim-modal-backdrop, .grim-submodal-backdrop, .pico-qa-panel')) return;
        wakeScrubber(1600);
      }, { capture: true, passive: true });
    }

    document.documentElement.setAttribute('data-grim-scrubber', shouldShow ? '1' : '0');
    if (shouldShow && turns[0]) {
      const mainSc = getScrollParent(turns[0]);
      if (mainSc && mainSc.setAttribute) mainSc.setAttribute('data-grim-main-scroll', '1');
    }
    scrubEl.classList.toggle('is-vis', shouldShow);
    if (!shouldShow) {
      scrubEl.classList.remove('is-awake');
      return;
    }
    if (scrubDragging) return;

    // Tìm lượt đang hiển thị bằng tìm kiếm nhị phân (chỉ ~8 lần đo thay vì quét toàn bộ 200 lượt)
    const anchorY = window.innerHeight * 0.28;
    let lo = 0, hi = turns.length - 1, activeIdx = turns.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const r = turns[mid].getBoundingClientRect();
      if (r.height > 0 && r.top <= anchorY && r.bottom >= anchorY) { activeIdx = mid; break; }
      if (r.top > anchorY) { activeIdx = mid; hi = mid - 1; }
      else { activeIdx = mid; lo = mid + 1; }
    }

    // Giới hạn số vạch hiển thị sao cho khoảng cách mỗi vạch luôn rộng (~16.5px/vạch), không bị dày đặc
    const railH = Math.max(120, window.innerHeight - 230);
    const maxTicks = clamp(Math.floor((railH + 14) / 17), 3, 24);
    const tickCount = Math.min(turns.length, maxTicks);
    const activeTick = tickCount > 1 ? Math.round((activeIdx / Math.max(1, turns.length - 1)) * (tickCount - 1)) : 0;

    if (scrubEl.childElementCount !== tickCount) {
      const ticks = [];
      for (let i = 0; i < tickCount; i++) {
        const mappedTurnIdx = tickCount > 1 ? Math.round((i / (tickCount - 1)) * (turns.length - 1)) : 0;
        const isU = turns[mappedTurnIdx] && turns[mappedTurnIdx].classList.contains('pico-user');
        ticks.push(h('span', { className: 'grim-scrub-tick' + (isU ? ' is-user' : '') + (i === activeTick ? ' is-active' : '') }));
      }
      scrubEl.replaceChildren(...ticks);
    } else {
      Array.from(scrubEl.children).forEach((tk, i) => tk.classList.toggle('is-active', i === activeTick));
    }
  }

  // ==================== BỘ QUÉT & XOÁ THINKING CHUẨN GGAI MỚI (GIAO DIỆN ĐẾM & CHỌN KHOẢNG) ====================
  let lastScanStats = { replies: 0, unscanned: 0 };

  async function scanAllThoughtsGGAI(onProg) {
    const allTurns = Array.from(document.querySelectorAll('ms-chat-turn'));
    const scroller = getScrollParent(allTurns[0]);
    if (!scroller || !allTurns.length) return [];

    const prevBusy = thBusy;
    thBusy = true;
    antiLagPaused = true;
    applyAntiLag();
    const prevHide = CFG.hideThinking;
    CFG.hideThinking = false;
    document.documentElement.setAttribute('data-grim-hide-th', '0');
    document.documentElement.setAttribute('data-grim-zen', '0');
    document.querySelectorAll('ms-chat-turn.pico-thought-only').forEach(t => t.classList.remove('pico-thought-only'));

    const oldTop = scroller.scrollTop;
    const foundMap = new Map();
    const replySet = new Set();
    const mergedSet = new Set();
    const checkedEls = new Set();

    const recordTurn = (t, idx, scrollY) => {
      if (!t || !t.isConnected || !hasNativeTurnRendered(t)) return false;
      checkedEls.add(t);
      const info = classifyTurn(t);
      const key = turnKey(t);
      if (info.isThoughtOnly) {
        const raw = ((info.thRoot || t).textContent || '')
          .replace(/\s+/g, ' ')
          .replace(/^(?:thoughts?(?:\s+for\s+[^a-z]*s(?:econds?)?)?|thinking(?:\s+process)?|suy nghĩ)\s*/i, '')
          .trim();
        if (!foundMap.has(key)) {
          foundMap.set(key, {
            el: t, id: t.id || '', key, no: idx + 1, scrollY,
            preview: raw.slice(0, 64) || '(Thinking)', chars: raw.length || 600
          });
        }
      } else if (!info.isUser && info.hasText) {
        replySet.add(key);
        if (info.thRoot) mergedSet.add(key);
      }
      return true;
    };

    const recordWindow = centerIdx => {
      const a = Math.max(0, centerIdx - 6);
      const b = Math.min(allTurns.length - 1, centerIdx + 6);
      const curY = scroller.scrollTop;
      for (let j = a; j <= b; j++) {
        if (!checkedEls.has(allTurns[j])) recordTurn(allTurns[j], j, curY);
      }
    };

    try {
      for (let i = 0; i < allTurns.length; i++) recordTurn(allTurns[i], i, scroller.scrollTop);

      // Lượt 1: Nhảy trực tiếp từng lượt chưa tải (không bị giới hạn 500 bước cho chat 400k–500k token)
      for (let i = 0; i < allTurns.length; i++) {
        if (thStop) break;
        const t = allTurns[i];
        if (!checkedEls.has(t)) {
          t.scrollIntoView({ block: 'center', behavior: 'auto' });
          for (let w = 0; w < 14; w++) {
            await sleep(45);
            if (hasNativeTurnRendered(t)) break;
          }
          recordTurn(t, i, scroller.scrollTop);
          recordWindow(i);
        }
        if (onProg && (i === allTurns.length - 1 || i % 2 === 0)) {
          onProg(i + 1, allTurns.length, foundMap.size);
        }
      }

      // Lượt 2 (vét sót): Thử lại những lượt chưa kịp tải ở lượt 1
      for (let i = 0; i < allTurns.length; i++) {
        if (thStop) break;
        const t = allTurns[i];
        if (checkedEls.has(t)) continue;
        t.scrollIntoView({ block: 'center', behavior: 'auto' });
        for (let w = 0; w < 18; w++) {
          await sleep(55);
          if (hasNativeTurnRendered(t)) break;
        }
        recordTurn(t, i, scroller.scrollTop);
        if (onProg) onProg(i + 1, allTurns.length, foundMap.size);
      }
    } finally {
      scroller.scrollTop = oldTop;
      CFG.hideThinking = prevHide;
      applyZenState();
      antiLagPaused = false;
      applyAntiLag();
      thBusy = prevBusy;
    }

    lastScanMerged = mergedSet.size;
    const finalTurns = Array.from(document.querySelectorAll('ms-chat-turn'));
    const unscannedCnt = finalTurns.filter(t => !checkedEls.has(t) && !hasNativeTurnRendered(t)).length;
    lastScanStats = { replies: replySet.size, unscanned: unscannedCnt };

    const orderMap = new Map(finalTurns.map((t, idx) => [turnKey(t), idx + 1]));
    const list = Array.from(foundMap.values());
    list.forEach(it => { if (orderMap.has(it.key)) it.no = orderMap.get(it.key); });
    return list.sort((a, b) => a.no - b.no);
  }

  async function deleteOneThoughtGGAI(item) {
    const prevHide = CFG.hideThinking;
    const prevPaused = antiLagPaused;
    CFG.hideThinking = false;
    antiLagPaused = true;
    applyAntiLag();
    document.documentElement.setAttribute('data-grim-hide-th', '0');
    document.documentElement.setAttribute('data-grim-zen', '0');
    try {
      const scroller = getScrollParent(document.querySelector('ms-chat-turn'));
      const findTurn = () =>
        (item.id && document.getElementById(item.id)) ||
        (item.el && item.el.isConnected ? item.el : null) ||
        Array.from(document.querySelectorAll('ms-chat-turn')).find(t => turnKey(t) === item.key) ||
        null;

      let turn = findTurn();
      if (!turn && scroller && typeof item.scrollY === 'number') {
        scroller.scrollTop = item.scrollY;
        for (let w = 0; w < 10; w++) {
          await sleep(60);
          turn = findTurn();
          if (turn) break;
        }
      }
      if (!turn) return { ok: false, gone: true };

      turn.classList.remove('pico-thought-only', 'pico-pruned');
      turn.scrollIntoView({ block: 'center' });
      for (let w = 0; w < 14; w++) {
        await sleep(55);
        if (hasNativeTurnRendered(turn)) break;
      }
      await sleep(90);

      const info = classifyTurn(turn);
      if (!info.isThoughtOnly || info.hasText) return { ok: false, reason: 'Không phải khối chỉ-Thinking' };

      const nextId = turn.nextElementSibling && turn.nextElementSibling.id;
      const okClick = await triggerTurnMenuAction(turn, /\bdelete\b|xóa|xoá/i);
      if (!okClick) return { ok: false, reason: 'Không thấy mục Delete' };

      await sleep(220);
      const cf = Array.from(document.querySelectorAll('.mat-mdc-dialog-container button, .cdk-overlay-container [role="dialog"] button'))
        .find(b => /\bdelete\b|confirm|xóa|xoá|đồng ý/i.test(b.textContent || '') && !/cancel|hủy/i.test(b.textContent || ''));
      if (cf) cf.click();

      for (let k = 0; k < 35; k++) {
        await sleep(80);
        if (!turn.isConnected || (item.id && !document.getElementById(item.id))) break;
      }
      if (turn.isConnected) return { ok: false, reason: 'Chưa xoá được' };
      if (nextId && !document.getElementById(nextId)) return { ok: false, fatal: true, reason: 'Tự dừng an toàn!' };
      return { ok: true };
    } finally {
      CFG.hideThinking = prevHide;
      if (!prevPaused) {
        antiLagPaused = false;
        applyAntiLag();
      }
      applyZenState();
    }
  }

  let thinkModal = null;
  function openThinkingCleanerModal() {
    if (thinkModal) thinkModal.remove();
    const initialTurns = Array.from(document.querySelectorAll('ms-chat-turn'));
    let totalTurns = Math.max(1, initialTurns.length);
    let fromVal = 1;
    let toVal = Math.max(1, totalTurns - 2);
    let items = [];
    let hasFullScan = false;

    const statThinking = h('b', {}, '0');
    const statReplies = h('b', {}, '0');
    const statTokens = h('b', {}, '0');
    const statUnknown = h('b', {}, '0');
    const progFill = h('i', {});
    const progWrap = h('div', { className: 'grim-th-prog', style: 'display:none;' }, progFill);
    const noteBox = h('div', { style: 'padding:7px 10px;border-radius:7px;border:1px dashed currentColor;font-size:11px;opacity:0.86;margin:6px 0;' });
    const summaryBar = h('div', { style: 'padding:9px 11px;border-radius:7px;border:1.5px solid currentColor;border-left:4px solid #8B7EC8;font-size:11.5px;font-weight:700;margin:8px 0;' });
    const stopBtn = h('button', { className: 'grim-btn', style: 'display:none;', type: 'button', textContent: '⏹ Dừng', on: { click: () => { thStop = true; } } });

    const inpFrom = h('input', {
      type: 'number', className: 'grim-input', min: 1, value: fromVal,
      on: { input: e => { fromVal = clamp(parseInt(e.target.value, 10) || 1, 1, Math.max(1, totalTurns)); updateStats(); } }
    });
    const inpTo = h('input', {
      type: 'number', className: 'grim-input', min: 1, value: toVal,
      on: { input: e => { toVal = clamp(parseInt(e.target.value, 10) || totalTurns, 1, Math.max(1, totalTurns)); updateStats(); } }
    });

    function collectVisibleSnapshot() {
      const all = Array.from(document.querySelectorAll('ms-chat-turn'));
      totalTurns = Math.max(1, all.length);
      let repCount = 0, unkCount = 0;
      const visItems = [];
      all.forEach((t, idx) => {
        if (!hasNativeTurnRendered(t)) {
          unkCount++;
          return;
        }
        const info = classifyTurn(t);
        if (info.isThoughtOnly) {
          const raw = ((info.thRoot || t).textContent || '').replace(/\s+/g, ' ').replace(/^thoughts?\s*/i, '').trim();
          visItems.push({ el: t, id: t.id || '', key: turnKey(t), no: idx + 1, preview: raw.slice(0, 64) || '(Thinking)', chars: raw.length || 600 });
        } else if (!info.isUser && info.hasText) {
          repCount++;
        }
      });
      items = visItems;
      lastScanStats = { replies: repCount, unscanned: unkCount };
    }

    function getSelectedItems(allMode) {
      if (allMode) return items.slice();
      return items.filter(it => it.no >= fromVal && it.no <= toVal);
    }

    function updateStats() {
      const allNow = document.querySelectorAll('ms-chat-turn');
      totalTurns = Math.max(1, allNow.length);
      const thCount = items.length;
      const charSum = items.reduce((s, it) => s + (it.chars || 600), 0);
      const estTokens = Math.round(charSum / 3.4);

      statThinking.textContent = String(thCount);
      statReplies.textContent = String(lastScanStats.replies || 0);
      statTokens.textContent = estTokens.toLocaleString('vi-VN');
      statUnknown.textContent = String(lastScanStats.unscanned || 0);

      if (!thBusy) {
        if (lastScanStats.unscanned > 0) {
          noteBox.textContent = `Còn ${lastScanStats.unscanned} lượt chưa quét — bấm “Quét chat” để nhận diện đầy đủ.`;
        } else if (hasFullScan) {
          noteBox.textContent = `Đã nhận diện đầy đủ (${thCount} khối thinking xoá được` + (lastScanMerged ? `, giữ an toàn ${lastScanMerged} khối gộp chung truyện).` : ').');
        } else {
          noteBox.textContent = 'Đã nhận diện các lượt hiện có — bấm “Quét chat” để quét toàn bộ phiên chat.';
        }
      }

      const sel = getSelectedItems(false);
      const keep = Math.max(0, thCount - sel.length);
      summaryBar.textContent = `Đang chọn xóa ${sel.length} lượt thinking (giữ lại ${keep} lượt gần nhất)`;
    }

    async function runFullScan() {
      if (thBusy) return;
      if (isModelGenerating()) { showToast('AI đang trả lời — đợi xong rồi quét!'); return; }
      thBusy = true; thStop = false; stopBtn.style.display = ''; progWrap.style.display = '';
      try {
        items = await scanAllThoughtsGGAI((c, tot, foundCnt = 0) => {
          progFill.style.width = Math.round((c / Math.max(1, tot)) * 100) + '%';
          noteBox.textContent = `Đang quét: ${c}/${tot} lượt (đã thấy ${foundCnt} thinking)…`;
        });
        hasFullScan = true;
        const curTotal = Math.max(1, document.querySelectorAll('ms-chat-turn').length);
        totalTurns = curTotal;
        if (toVal > totalTurns) { toVal = totalTurns; inpTo.value = toVal; }
      } catch (e) {
        noteBox.textContent = '⚠️ Lỗi khi quét — hãy thử lại!';
      } finally {
        thBusy = false; stopBtn.style.display = 'none'; progWrap.style.display = 'none';
        updateStats();
      }
    }

    async function runDeleteList(list) {
      if (!list.length || thBusy) return;
      thBusy = true; thStop = false; stopBtn.style.display = ''; progWrap.style.display = '';
      antiLagPaused = true; applyAntiLag();
      let okN = 0, failN = 0;
      const rev = list.slice().reverse();
      const removedKeys = new Set();
      try {
        for (let i = 0; i < rev.length; i++) {
          if (thStop) break;
          progFill.style.width = Math.round(((i + 1) / rev.length) * 100) + '%';
          noteBox.textContent = `Đang xóa thật ${i + 1}/${rev.length} (Lượt #${rev[i].no})…`;
          const res = await deleteOneThoughtGGAI(rev[i]);
          if (res.ok) { okN++; removedKeys.add(rev[i].key); }
          else if (res.gone) { removedKeys.add(rev[i].key); }
          else { failN++; if (res.fatal) { noteBox.textContent = '⚠️ ' + res.reason; break; } }
          await sleep(120);
        }
        items = items.filter(x => !removedKeys.has(x.key));
        noteBox.textContent = `Xong! Đã xóa thật ${okN} khối thinking` + (failN ? ` (${failN} lỗi).` : '.');
        showToast(`🧹 Đã xóa thật ${okN} thinking!`);
      } finally {
        antiLagPaused = false; applyAntiLag(); applyZenState();
        thBusy = false; stopBtn.style.display = 'none'; progWrap.style.display = 'none';
        updateStats();
      }
    }

    collectVisibleSnapshot();
    updateStats();

    thinkModal = h('div', { className: 'grim-submodal-backdrop open', 'data-pico': '1' },
      h('div', { className: 'grim-book-shell', style: 'width:min(440px,95vw);' },
        h('div', { className: 'grim-book-cover' },
          h('div', { className: 'grim-book-page' },
            h('div', { className: 'grim-page-head' },
              h('span', {}, '🧹 Dọn Token & Khối Thinking'),
              h('button', { className: 'grim-close-x', textContent: '✕', on: { click: () => thinkModal.remove() } })
            ),
            h('div', { className: 'grim-page-body' },
              h('p', { style: 'margin:0;font-size:11.5px;opacity:0.85;' }, 'Xóa khối Thoughts cũ để giảm token. Nội dung truyện của AI vẫn được giữ nguyên.'),
              h('div', { className: 'grim-stats-grid' },
                h('div', { className: 'grim-stat-cell' }, statThinking, h('small', {}, 'thinking')),
                h('div', { className: 'grim-stat-cell' }, statReplies, h('small', {}, 'trả lời')),
                h('div', { className: 'grim-stat-cell' }, statTokens, h('small', {}, '≈ token')),
                h('div', { className: 'grim-stat-cell' }, statUnknown, h('small', {}, 'chưa quét'))
              ),
              h('div', { style: 'display:flex;gap:6px;align-items:center;' },
                h('button', { className: 'grim-btn on', style: 'flex:1;', type: 'button', textContent: '🔍 Quét chat', on: { click: runFullScan } }),
                stopBtn
              ),
              progWrap,
              noteBox,
              h('div', { style: 'display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:end;' },
                h('label', { style: 'font-size:11px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:3px;' }, 'Từ lượt'), inpFrom),
                h('span', { style: 'padding-bottom:7px;font-weight:700;' }, '→'),
                h('label', { style: 'font-size:11px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:3px;' }, 'Đến lượt'), inpTo)
              ),
              summaryBar,
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' },
                h('button', {
                  className: 'grim-btn', type: 'button', textContent: 'Ẩn tạm',
                  on: {
                    click: () => {
                      const sel = getSelectedItems(false);
                      sel.forEach(it => {
                        const t = (it.id && document.getElementById(it.id)) || (it.el && it.el.isConnected ? it.el : null);
                        if (!t) return;
                        prunedSet.add(t);
                        const th = getThoughtRoot(t);
                        if (th) th.style.display = 'none';
                        t.classList.add('pico-pruned');
                      });
                      showToast(`Đã ẩn tạm ${sel.length} khối thinking!`);
                    }
                  }
                }),
                h('button', {
                  className: 'grim-btn', type: 'button', textContent: 'Hoàn tác',
                  on: {
                    click: () => {
                      prunedSet.forEach(t => {
                        t.classList.remove('pico-pruned');
                        const th = getThoughtRoot(t);
                        if (th) th.style.display = '';
                      });
                      prunedSet.clear();
                      CFG.hideThinking = false;
                      saveCfg(); refreshAll(); updateStats();
                      showToast('Đã hiện lại các khối thinking ẩn tạm!');
                    }
                  }
                }),
                h('button', {
                  className: 'grim-btn on', type: 'button', textContent: 'Xóa khoảng chọn...',
                  on: {
                    click: async () => {
                      const list = getSelectedItems(false);
                      if (!list.length) { showToast('Không có khối thinking nào trong khoảng đã chọn!'); return; }
                      if (!confirm(`⚠️ XOÁ THẬT ${list.length} khối thinking trong khoảng từ lượt ${fromVal} đến ${toVal}?\nNội dung truyện vẫn giữ nguyên 100%.`)) return;
                      await runDeleteList(list);
                    }
                  }
                })
              ),
              h('div', { className: 'grim-danger-zone' },
                h('div', { style: 'font-weight:800;font-size:12px;margin-bottom:4px;' }, 'Xóa toàn bộ thinking'),
                h('button', {
                  className: 'grim-save-btn', type: 'button', textContent: 'Xóa tất cả thinking...',
                  on: {
                    click: async () => {
                      if (!hasFullScan) await runFullScan();
                      const allTh = getSelectedItems(true);
                      if (!allTh.length) { showToast('Không tìm thấy khối thinking nào để xóa!'); return; }
                      if (!confirm(`⚠️ XOÁ THẬT toàn bộ ${allTh.length} khối thinking?\nNội dung truyện vẫn giữ nguyên 100%.`)) return;
                      await runDeleteList(allTh);
                    }
                  }
                })
              )
            ),
            h('div', { className: 'grim-page-foot' },
              h('button', { className: 'grim-save-btn', type: 'button', textContent: 'Đóng', on: { click: () => thinkModal.remove() } })
            )
          )
        )
      )
    );
    thinkModal.addEventListener('pointerdown', e => { if (e.target === thinkModal) thinkModal.remove(); });
    document.body.append(thinkModal);
  }

  // ==================== 15. XỬ LÝ VĂN BẢN AN TOÀN, KÍNH MỜ PLAYGROUND/INPUT & FONT MARKDOWN ====================
  const QUOTE_RX = /("[^"\n]+"|“[^”\n]+”)/g;
  const BACKTICK_RX = /`([^`\n]+)`/g;
  const ITALIC_RX = /(?:^|[^*])\*([^*\n]+)\*(?!\*)/g;
  const styledTurnSet = new WeakSet();
  const styledLenMap = new WeakMap();
  const lastLenMap = new WeakMap();

  let _genWatchLen = 0, _genWatchTs = 0, _wasRunning = false, _genSilentTicks = 0;

  function isModelGenerating() {
    const isVis = el => {
      if (!el || !el.isConnected) return false;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      const cs = window.getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
    };

    const directHits = document.querySelectorAll(
      'button.run-button.stoppable, ms-run-button button.stoppable, .stoppable-spinner, [data-streaming="true"]'
    );
    for (let i = 0; i < directHits.length; i++) {
      if (isVis(directHits[i])) return true;
    }

    const runBtns = document.querySelectorAll('button.run-button, ms-run-button button');
    for (let i = 0; i < runBtns.length; i++) {
      const b = runBtns[i];
      if (!isVis(b)) continue;
      const txt = (b.textContent || '').trim();
      const aria = (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('mattooltip') || '');
      if (/\b(Stop|Cancel|Dừng)\b/i.test(txt) || /\b(Stop|Cancel|Dừng)\b/i.test(aria)) return true;
      const icons = b.querySelectorAll('mat-icon, .material-symbols-outlined, .google-symbols, .material-icons');
      for (let j = 0; j < icons.length; j++) {
        if (/^(stop|stop_circle|cancel)$/i.test((icons[j].textContent || '').trim())) return true;
      }
      if (Array.from(b.querySelectorAll('.stop-icon, [class*="stop" i]')).some(isVis)) return true;
    }

    // Dự phòng khi GGAI đổi class nút: chỉ tính đang viết khi độ dài chữ của phản hồi cuối thực sự TĂNG thêm
    const turns = document.querySelectorAll('ms-chat-turn');
    if (turns.length) {
      const last = turns[turns.length - 1];
      if (last && !last.classList.contains('pico-user')) {
        const curLen = (last.textContent || '').length;
        const now = Date.now();
        if (curLen > _genWatchLen) {
          if (_genWatchLen > 0) _genWatchTs = now;
          _genWatchLen = curLen;
        } else if (curLen < _genWatchLen) {
          _genWatchLen = curLen;
        }
        if (_genWatchTs && (now - _genWatchTs) < 1600) return true;
      }
    }
    return false;
  }

  let pipDoneAlertUntil = 0, lastGenDoneTs = 0, pendingFinishStyle = false;

  function styleFinishedLastTurn() {
    if (thBusy || isModelGenerating()) return false;
    const turns = document.querySelectorAll('ms-chat-turn');
    if (!turns.length) return false;
    const last = turns[turns.length - 1];
    if (!last) return false;
    const P = getPalette();
    const svg = getPixelSVGs(P);
    const info = classifyTurn(last);
    syncTurnSpeaker(last, info.isUser, P, svg);
    syncTurnFooter(last, info);
    if (info.isUser) flattenUserBubble(last);
    wrapQuotesInContainer(last, P);
    traverseAndStyleElements(last, P, true);
    styledTurnSet.add(last);
    styledLenMap.set(last, (last.textContent || '').length);
    pendingFinishStyle = false;
    return true;
  }

  function resetGenTimer() {
    pipGenStart = 0;
    _wasRunning = false;
    _genSilentTicks = 0;
    _genWatchLen = 0;
    _genWatchTs = 0;
  }

  function checkGenTransition() {
    const running = isModelGenerating();
    if (running) {
      _genSilentTicks = 0;
      if (!_wasRunning) {
        _wasRunning = true;
        pipGenStart = Date.now();
        pipDoneAlertUntil = 0;
        pendingFinishStyle = true;
        startBgKeepAlive();
        playSound('think');
      } else if (!pipGenStart) {
        pipGenStart = Date.now();
      }
    } else if (_wasRunning) {
      _genSilentTicks++;
      if (_genSilentTicks >= 2) {
        _wasRunning = false;
        _genSilentTicks = 0;
        pipGenStart = 0;
        lastGenDoneTs = Date.now();
        pipDoneAlertUntil = lastGenDoneTs + 14000;
        pendingFinishStyle = true;
        _lastBadgeSig = '';
        stopBgKeepAlive(2500);
        playSound('finish');
        if (typeof drawPiPFrame === 'function' && isPiPActive()) drawPiPFrame();
        // Tô màu luôn phản hồi vừa xong (kể cả khi tab đang chạy nền qua PiP)
        setTimeout(() => { styleFinishedLastTurn(); }, 550);
      }
    } else if (pipGenStart) {
      pipGenStart = 0;
    }
  }

  function hasTurnStoppedGrowing(turn) {
    const len = (turn.textContent || '').length;
    if (len === 0) return false;
    const now = Date.now();
    if (pendingFinishStyle && !isModelGenerating() && (now - lastGenDoneTs >= 450)) {
      lastLenMap.set(turn, { len, t: now - 3000 });
      return true;
    }
    const rec = lastLenMap.get(turn);
    if (!rec || rec.len !== len) {
      lastLenMap.set(turn, { len, t: now });
      return false;
    }
    return (now - rec.t) >= 1200;
  }

  function styleInlineCodeEl(el, P) {
    el.style.setProperty('font-family', 'var(--font-code)', 'important');
    el.style.setProperty('font-size', '0.86em', 'important');
    el.style.setProperty('font-weight', '700', 'important');
    el.style.setProperty('background', rgba(P.codeCol, P.dark ? 0.16 : 0.11), 'important');
    el.style.setProperty('background-color', rgba(P.codeCol, P.dark ? 0.16 : 0.11), 'important');
    el.style.setProperty('color', P.codeCol, 'important');
    el.style.setProperty('-webkit-text-fill-color', P.codeCol, 'important');
    el.style.setProperty('padding', '1px 7px', 'important');
    el.style.setProperty('margin', '0 2px', 'important');
    el.style.setProperty('border', '1.2px solid ' + rgba(P.codeCol, 0.55), 'important');
    el.style.setProperty('border-radius', '5px', 'important');
    el.style.setProperty('display', 'inline-block', 'important');
    el.style.setProperty('line-height', '1.32', 'important');
  }

  function injectShadowEmphCSS(shadowRoot, P) {
    let s = shadowRoot.getElementById('grim-shadow-emph');
    if (!s) {
      s = document.createElement('style');
      s.id = 'grim-shadow-emph';
      shadowRoot.appendChild(s);
    }
    const css = `
      ms-code-block, .code-block:not(ms-code-block .code-block) {
        background: var(--grim-md-bg) !important;
        background-color: var(--grim-md-bg) !important;
        border: 1.5px solid var(--grim-md-bd) !important;
        border-radius: 12px !important;
        box-shadow: 0 4px 18px rgba(0,0,0,0.28) !important;
        --mat-expansion-container-background-color: transparent !important;
      }
      ms-code-block .code-block, ms-code-block mat-expansion-panel, ms-code-block mat-expansion-panel-header,
      ms-code-block .code-block-header, ms-code-block div, ms-code-block pre, ms-code-block code {
        background: transparent !important; background-color: transparent !important;
        border: none !important; box-shadow: none !important;
      }
      ms-code-block mat-expansion-panel-header, ms-code-block .code-block-header, ms-code-block [class*="header" i] {
        position: relative !important; top: auto !important; transform: none !important;
        border-bottom: none !important;
      }
      ms-code-block *:not(mat-icon):not(.material-symbols-outlined):not(.google-symbols):not([class*="icon"]),
      .code-block *:not(mat-icon):not(.material-symbols-outlined):not(.google-symbols):not([class*="icon"]),
      pre, pre *, code, code * {
        font-family: var(--font-code) !important;
      }
      :not(pre) > code, blockquote code, p code, li code, .pico-inline-code, .sl-inline-code, .inline-code {
        font-family: var(--font-code) !important; font-size: 0.86em !important; font-weight: 700 !important;
        background: ${rgba(P.codeCol, P.dark ? 0.16 : 0.11)} !important;
        background-color: ${rgba(P.codeCol, P.dark ? 0.16 : 0.11)} !important;
        color: ${P.codeCol} !important; -webkit-text-fill-color: ${P.codeCol} !important;
        padding: 1px 7px !important; margin: 0 2px !important;
        border: 1.2px solid ${rgba(P.codeCol, 0.55)} !important; border-radius: 5px !important;
        display: inline-block !important; line-height: 1.32 !important;
      }
      strong, b, strong *, b * { color: var(--grim-bold, ${P.boldCol}) !important; -webkit-text-fill-color: var(--grim-bold, ${P.boldCol}) !important; font-weight: 700 !important; }
      em, i, .pico-italic, .sl-italic, em *, i *, .pico-italic *, .sl-italic * { color: var(--grim-em, ${P.emCol}) !important; -webkit-text-fill-color: var(--grim-em, ${P.emCol}) !important; font-style: italic !important; }
      .pico-quote, .sl-quote, q, .pico-quote *, .sl-quote *, q * { color: var(--grim-quote, ${P.quoteCol}) !important; -webkit-text-fill-color: var(--grim-quote, ${P.quoteCol}) !important; font-weight: 600 !important; }
    `;
    if (s.textContent !== css) s.textContent = css;
  }

  function applyMarkdownCodeStyles(root, P) {
    if (!root || !root.querySelectorAll) return;
    const blocks = root.querySelectorAll('ms-code-block, .code-block:not(ms-code-block .code-block)');
    for (let i = 0; i < blocks.length; i++) {
      const blk = blocks[i];
      blk.style.setProperty('background', 'var(--grim-md-bg)', 'important');
      blk.style.setProperty('background-color', 'var(--grim-md-bg)', 'important');
      blk.style.setProperty('border', '1.5px solid var(--grim-md-bd)', 'important');
      blk.style.setProperty('border-radius', '12px', 'important');
      blk.style.setProperty('box-shadow', '0 4px 18px rgba(0, 0, 0, 0.28)', 'important');
      const inner = blk.querySelectorAll('.code-block, mat-expansion-panel, mat-expansion-panel-header, .code-block-header, .mat-expansion-panel-body, .mat-expansion-panel-content, div, pre, code');
      for (let j = 0; j < inner.length; j++) {
        inner[j].style.setProperty('background', 'transparent', 'important');
        inner[j].style.setProperty('background-color', 'transparent', 'important');
        inner[j].style.setProperty('border', 'none', 'important');
        inner[j].style.setProperty('box-shadow', 'none', 'important');
      }
      const hdrs = blk.querySelectorAll('mat-expansion-panel-header, .mat-expansion-panel-header, .code-block-header, [class*="header" i]');
      for (let j = 0; j < hdrs.length; j++) {
        hdrs[j].style.setProperty('position', 'relative', 'important');
        hdrs[j].style.setProperty('top', 'auto', 'important');
        hdrs[j].style.setProperty('transform', 'none', 'important');
        hdrs[j].style.setProperty('border-bottom', 'none', 'important');
      }
      const txtEls = blk.querySelectorAll('pre, code, pre *, code *, span:not([class*="icon"])');
      for (let k = 0; k < txtEls.length; k++) {
        txtEls[k].style.setProperty('font-family', 'var(--font-code)', 'important');
      }
    }
  }

  function tagRenderedItalics(root) {
    if (!root || !root.querySelectorAll) return;
    const skipSel = 'ms-thought-chunk, ms-code-block, pre, code, button, [data-pico]';
    const direct = root.querySelectorAll('em, i, .italic, [class*="italic" i], [style*="italic" i]');
    for (let i = 0; i < direct.length; i++) {
      const el = direct[i];
      if (!el.classList.contains('pico-italic') && !el.closest(skipSel)) el.classList.add('pico-italic');
    }
    // Gom toàn bộ thao tác đọc getComputedStyle trước rồi mới ghi class (tránh Forced Reflow gây khựng khi lướt)
    const spans = root.querySelectorAll('span:not(.pico-italic):not(.pico-quote):not(.pico-inline-code)');
    const toTag = [];
    for (let i = 0; i < spans.length; i++) {
      const el = spans[i];
      if (el.children.length > 0) continue;
      if (el.closest('ms-thought-chunk, ms-code-block, pre, code, button, [data-pico], .pico-italic, em, i')) continue;
      const fs = window.getComputedStyle(el).fontStyle;
      if (fs !== 'italic' && fs !== 'oblique') continue;
      const pFs = el.parentElement ? window.getComputedStyle(el.parentElement).fontStyle : 'normal';
      if (pFs !== 'italic' && pFs !== 'oblique') toTag.push(el);
    }
    for (let i = 0; i < toTag.length; i++) toTag[i].classList.add('pico-italic');
  }

  function traverseAndStyleElements(root, P, allowMutateText) {
    if (!root) return;
    if (root instanceof ShadowRoot) injectShadowEmphCSS(root, P);
    if (root.querySelector && root.querySelector('ms-code-block, .code-block')) {
      applyMarkdownCodeStyles(root, P);
    }
    if (allowMutateText) tagRenderedItalics(root);
    const hosts = root.querySelectorAll ? root.querySelectorAll('ms-cmark-node') : [];
    for (let i = 0; i < hosts.length; i++) {
      if (hosts[i].shadowRoot) traverseAndStyleElements(hosts[i].shadowRoot, P, allowMutateText);
    }
  }

  function wrapQuotesInContainer(root, P) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest('code, pre, ms-code-block, ms-thought-chunk, .grim-turn-speaker, .pico-quote, .pico-inline-code, .pico-italic, .sl-quote, .sl-italic, em, i, button, script, style, [data-pico]')) {
          return NodeFilter.FILTER_REJECT;
        }
        const val = n.nodeValue || '';
        QUOTE_RX.lastIndex = 0; BACKTICK_RX.lastIndex = 0; ITALIC_RX.lastIndex = 0;
        return (QUOTE_RX.test(val) || BACKTICK_RX.test(val) || ITALIC_RX.test(val)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const textNodes = [];
    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);

    for (let j = 0; j < textNodes.length; j++) {
      const tn = textNodes[j];
      const txt = tn.nodeValue;
      const combinedRx = /(`[^`\n]+`|"[^"\n]+"|“[^”\n]+”|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
      const frag = document.createDocumentFragment();
      let last = 0, m;
      while ((m = combinedRx.exec(txt)) !== null) {
        if (m.index > last) frag.append(document.createTextNode(txt.slice(last, m.index)));
        const token = m[0];
        if (token.startsWith('`') && token.endsWith('`')) {
          const codeEl = h('code', { className: 'pico-inline-code' }, token.slice(1, -1));
          styleInlineCodeEl(codeEl, P);
          frag.append(codeEl);
        } else if (token.startsWith('**') && token.endsWith('**')) {
          frag.append(document.createTextNode(token));
        } else if (token.startsWith('*') && token.endsWith('*')) {
          frag.append(h('em', { className: 'pico-italic' }, token.slice(1, -1)));
        } else {
          frag.append(h('span', { className: 'pico-quote' }, token));
        }
        last = combinedRx.lastIndex;
      }
      if (last < txt.length) frag.append(document.createTextNode(txt.slice(last)));
      if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
    }

    const hosts = root.querySelectorAll ? root.querySelectorAll('ms-cmark-node') : [];
    for (let i = 0; i < hosts.length; i++) {
      if (hosts[i].shadowRoot) wrapQuotesInContainer(hosts[i].shadowRoot, P);
    }
  }

  function flattenUserBubble(turn) {
    if (!turn) return;
    const clean = root => {
      if (!root) return;
      if (root instanceof ShadowRoot) {
        let st = root.getElementById('grim-user-shadow-flat');
        if (!st) {
          st = document.createElement('style');
          st.id = 'grim-user-shadow-flat';
          st.textContent = `
            div, p, section, article, ms-prompt-chunk, ms-text-chunk, ms-cmark-node {
              background: transparent !important; background-color: transparent !important;
              border: none !important; box-shadow: none !important; border-radius: 0 !important;
              max-width: 100% !important; width: 100% !important;
              margin-left: 0 !important; margin-right: 0 !important;
              padding-left: 0 !important; padding-right: 0 !important;
              text-align: left !important; box-sizing: border-box !important;
            }
          `;
          root.appendChild(st);
        }
      }
      const els = root.querySelectorAll ? root.querySelectorAll('div, p, section, article, ms-prompt-chunk, ms-text-chunk, ms-cmark-node') : [];
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        if (el.shadowRoot) clean(el.shadowRoot);
        if (el.closest('[data-pico], .grim-turn-speaker, .actions, .actions-container, .turn-footer, ms-chat-turn-options, button, pre, ms-code-block')) continue;
        const cs = window.getComputedStyle(el);
        if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
          el.style.setProperty('background', 'transparent', 'important');
          el.style.setProperty('background-color', 'transparent', 'important');
          el.style.setProperty('border-radius', '0', 'important');
          el.style.setProperty('border', 'none', 'important');
          el.style.setProperty('box-shadow', 'none', 'important');
        }
        el.style.setProperty('max-width', '100%', 'important');
        el.style.setProperty('width', '100%', 'important');
        el.style.setProperty('margin-left', '0', 'important');
        el.style.setProperty('margin-right', '0', 'important');
        el.style.setProperty('padding-left', '0', 'important');
        el.style.setProperty('padding-right', '0', 'important');
        el.style.setProperty('text-align', 'left', 'important');
        el.style.setProperty('box-sizing', 'border-box', 'important');
      }
    };
    clean(turn);
  }

  // Ép trong suốt kính mờ cho Playground, 2 thanh bên (PC + Mobile) và khung Input
  function applyGlassToChrome(P) {
    const op = clamp(typeof CFG.opacity === 'number' ? CFG.opacity : 0.58, 0, 1);
    const chromeGlassBg = rgba(P.bgPanel, clamp(op * 0.35, 0.12, 0.35));
    const sideGlassBg = rgba(P.bgPanel, clamp(op + 0.38, 0.88, 0.96));
    const vnBoxBg = rgba(P.bgCard, clamp(op * 0.72, 0.18, 0.88));
    const blurVal = 'blur(12px) saturate(135%)';

    // 0. Gỡ sạch nền đục & lớp làm mờ trên mọi khung bọc chính từ Playground/Chat lên tới body ngay khi tải trang
    const mainAnchors = [
      document.querySelector('ms-autoscroll-container'),
      document.querySelector('ms-chat-session-view'),
      document.querySelector('ms-playground'),
      document.querySelector('main'),
      findActiveInput()
    ].filter(Boolean);
    for (const anchor of mainAnchors) {
      for (let p = anchor; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        if (p.matches('.prompt-box-container, .grim-vn-cast, #grim-modal-backdrop, .grim-submodal-backdrop, .pico-qa-dock')) continue;
        if (p.getAttribute('data-pico-pc')) continue;
        p.setAttribute('data-pico-lib', 'page');
        p.style.setProperty('background', 'transparent', 'important');
        p.style.setProperty('background-color', 'transparent', 'important');
        p.style.setProperty('background-image', 'none', 'important');
        p.style.setProperty('backdrop-filter', 'none', 'important');
        p.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
      }
    }

    // 1. Làm trong suốt lớp nền đen bọc ngoài & bên trong ô Input
    const ta = findActiveInput();
    if (ta) {
      const box = ta.closest('.prompt-box-container') || ta.closest('.prompt-input-wrapper, ms-prompt-input');
      if (box) {
        box.style.setProperty('background', vnBoxBg, 'important');
        box.style.setProperty('background-color', vnBoxBg, 'important');
        box.style.setProperty('backdrop-filter', blurVal, 'important');
        box.style.setProperty('-webkit-backdrop-filter', blurVal, 'important');
        box.querySelectorAll('div:not(.grim-vn-cast):not(.grim-vn-cast *), textarea, form').forEach(el => {
          if (el.closest('button, .grim-vn-cast')) return;
          el.style.setProperty('background', 'transparent', 'important');
          el.style.setProperty('background-color', 'transparent', 'important');
        });
      }
    }

    const isBarSized = (el, maxH) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top >= -4 && r.top <= 16 && r.height >= 36 && r.height <= maxH && r.width >= window.innerWidth * 0.78;
    };
    const isSideSized = (el, side) => {
      if (!el) return false;
      if (el.querySelector('ms-autoscroll-container, ms-chat-session-view, ms-playground, ms-prompt-box, main')) return false;
      const r = el.getBoundingClientRect();
      const maxSideW = Math.min(420, Math.round(window.innerWidth * 0.86));
      if (r.height < window.innerHeight * 0.55 || r.width < 150 || r.width > maxSideW) return false;
      return side === 'left' ? (r.left >= -4 && r.left <= 12) : (r.right >= window.innerWidth - 12);
    };

    // 2. Làm trong suốt thanh tiêu đề phía trên (kiểm tra kích thước thật <= 95px để không làm mờ nền chính)
    const topEl = findTopbarScope();
    if (topEl) {
      document.querySelectorAll('[data-pico-pc="topbar"]').forEach(old => {
        if (old !== topEl) {
          old.removeAttribute('data-pico-pc');
          old.style.setProperty('background', 'transparent', 'important');
          old.style.setProperty('background-color', 'transparent', 'important');
          old.style.setProperty('backdrop-filter', 'none', 'important');
          old.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
        }
      });
      topEl.setAttribute('data-pico-pc', 'topbar');
      topEl.style.setProperty('background', chromeGlassBg, 'important');
      topEl.style.setProperty('background-color', chromeGlassBg, 'important');
      topEl.style.setProperty('backdrop-filter', blurVal, 'important');
      topEl.style.setProperty('-webkit-backdrop-filter', blurVal, 'important');
      topEl.style.setProperty('border', 'none', 'important');
      topEl.style.setProperty('box-shadow', 'none', 'important');
      topEl.querySelectorAll('div, section, header, ms-toolbar').forEach(d => {
        if (d.closest('button, input') || d.classList.contains('grim-top-av')) return;
        d.style.setProperty('background', 'transparent', 'important');
        d.style.setProperty('background-color', 'transparent', 'important');
        d.style.setProperty('backdrop-filter', 'none', 'important');
        d.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
      });
    }

    // 3. Làm trong suốt thanh Menu Google AI Studio bên trái (chỉ nhận phần tử rộng <= 420px, không dính khung toàn trang)
    const leftCandidates = Array.from(document.querySelectorAll('ms-navbar, ms-nav-bar, ms-nav-sidebar, ms-side-nav, mat-sidenav, nav, aside, [data-pico-pc="leftnav"]'));
    const leftNav = leftCandidates.find(el => isSideSized(el, 'left'));
    if (leftNav) {
      leftNav.setAttribute('data-pico-pc', 'leftnav');
      leftNav.style.setProperty('background', sideGlassBg, 'important');
      leftNav.style.setProperty('background-color', sideGlassBg, 'important');
      leftNav.style.setProperty('backdrop-filter', 'blur(16px) saturate(140%)', 'important');
      leftNav.style.setProperty('-webkit-backdrop-filter', 'blur(16px) saturate(140%)', 'important');
      leftNav.querySelectorAll('div, nav, aside, ul, footer, section, header').forEach(d => {
        if (d.closest('[data-pico], button, a.active, [aria-current="page"]')) return;
        const cs = window.getComputedStyle(d);
        if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
          d.style.setProperty('background', 'transparent', 'important');
          d.style.setProperty('background-color', 'transparent', 'important');
        }
      });
    }

    // 4. Làm nền mờ đọc rõ cho cột Run settings bên phải
    const rightCandidates = Array.from(document.querySelectorAll('ms-run-settings, ms-right-side-panel, .right-side-panel, aside, [data-pico-pc="rightpanel"]'));
    const rightPanel = rightCandidates.find(el => isSideSized(el, 'right'));
    if (rightPanel) {
      rightPanel.setAttribute('data-pico-pc', 'rightpanel');
      rightPanel.style.setProperty('background', sideGlassBg, 'important');
      rightPanel.style.setProperty('background-color', sideGlassBg, 'important');
      rightPanel.style.setProperty('backdrop-filter', 'blur(16px) saturate(140%)', 'important');
      rightPanel.style.setProperty('-webkit-backdrop-filter', 'blur(16px) saturate(140%)', 'important');
      rightPanel.querySelectorAll(':scope > div, :scope > section, :scope > form').forEach(d => {
        if (d.closest('[data-pico], button, [class*="card"]')) return;
        d.style.setProperty('background', 'transparent', 'important');
        d.style.setProperty('background-color', 'transparent', 'important');
      });
    }
  }

  function syncTurnSpeaker(turn, isUser, P, svg) {
    const names = getCurrentNames();
    const avs = getCurrentAvatars();
    const nameTxt = isUser ? names.u : names.a;
    const avBg = isUser ? (avs.u ? `url("${avs.u}")` : svg.userDefaultAv) : (avs.a ? `url("${avs.a}")` : svg.aiDefaultAv);

    let sp = turn.querySelector(':scope > .grim-turn-speaker');
    if (!sp) {
      sp = h('div', { className: 'grim-turn-speaker', 'data-pico': '1' },
        h('span', { className: 'grim-turn-av' }),
        h('span', { className: 'grim-turn-name' })
      );
      turn.prepend(sp);
    }
    const avEl = sp.querySelector('.grim-turn-av');
    const nmEl = sp.querySelector('.grim-turn-name');
    if (avEl && avEl.style.backgroundImage !== avBg) avEl.style.backgroundImage = avBg;
    if (nmEl && nmEl.textContent !== nameTxt) nmEl.textContent = nameTxt;
  }

  function getSavedChatTitle() {
    const clean = s => String(s || '')
      .replace(/\s*[|–—-]\s*Google AI Studio.*$/i, '')
      .replace(/^Google AI Studio\s*[|–—-]?\s*/i, '')
      .trim();
    const docT = clean(document.title);
    if (docT && !/^(playground|untitled prompt|new prompt|prompts|history|my library)$/i.test(docT)) return docT;
    const inp = document.querySelector('input[aria-label*="prompt name" i], input[aria-label*="title" i], .prompt-title-input');
    if (inp && inp.value && inp.value.trim() && !/^untitled/i.test(inp.value.trim())) return inp.value.trim();
    return '';
  }

  function findTopbarScope() {
    const direct = document.querySelector('ms-toolbar, header, .playground-header, ms-playground-header, [data-pico-pc="topbar"]');
    if (direct && direct.isConnected) {
      const r = direct.getBoundingClientRect();
      if (r.width > 120 && r.height >= 36 && r.height <= 96 && r.top <= 20) return direct;
    }
    if (typeof document.elementsFromPoint === 'function') {
      const xs = [Math.round(window.innerWidth * 0.28), Math.round(window.innerWidth * 0.45)];
      for (const x of xs) {
        const els = document.elementsFromPoint(x, 26) || [];
        for (const el of els) {
          if (!el || el.closest('#grim-modal-backdrop, .grim-submodal-backdrop, #grim-hub-menu, .pico-qa-panel, .pico-qa-fab, #grim-fab, ms-chat-turn, nav, mat-sidenav')) continue;
          const r = el.getBoundingClientRect();
          if (r.width >= window.innerWidth * 0.5 && r.height >= 40 && r.height <= 96 && r.top >= -4 && r.top <= 18) {
            return el;
          }
        }
      }
    }
    return null;
  }

  function updateTopbarCast(P, svg, names, avs) {
    const isLib = /\/library(\/|$)/.test(location.pathname);
    const wantTop = CFG.castPos === 'topbar' && !isLib;

    if (!wantTop) {
      document.querySelectorAll('.grim-top-cast').forEach(el => el.remove());
      document.querySelectorAll('[data-grim-pg-hidden="1"]').forEach(el => el.removeAttribute('data-grim-pg-hidden'));
      return;
    }

    const savedTitle = getSavedChatTitle();
    const isVisibleEl = el => {
      if (!el || !el.isConnected) return false;
      const cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
      const r = el.getBoundingClientRect();
      return r.width > 12 && r.height > 8 && r.top >= -4 && r.top < 85 && r.height < 64;
    };

    // 1. Tìm tiêu đề gốc trên PC (chỉ quét trong thanh topbar/header, tuyệt đối không quét vào vùng chat dài)
    let nativeTitleEl = null;
    const topScope = findTopbarScope();
    const titleCands = topScope
      ? topScope.querySelectorAll('h1, h2, span, div, a, p')
      : document.querySelectorAll('ms-toolbar h1, header h1, .playground-header h1, ms-header h1');
    for (let i = 0; i < titleCands.length; i++) {
      const n = titleCands[i];
      if (n.closest('button, [data-pico], .grim-top-cast, nav, mat-sidenav, ms-navbar, ms-run-settings, ms-right-side-panel, [data-pico-pc="leftnav"], [data-pico-pc="rightpanel"], ms-chat-turn')) continue;
      if (n.getAttribute('data-grim-pg-hidden') === '1') continue;
      if (!isVisibleEl(n)) continue;
      const txt = (n.textContent || '').trim();
      if (!txt || /^Playground$/i.test(txt) || /tokens?$/i.test(txt) || /^Google AI Studio$/i.test(txt) || /^Run settings$/i.test(txt)) continue;
      if (n.children.length === 0 && (
        (savedTitle && txt === savedTitle) ||
        n.tagName === 'H1' ||
        (n.parentElement && n.parentElement.querySelector('button[aria-label*="edit" i], button[aria-label*="rename" i], mat-icon'))
      )) {
        nativeTitleEl = n;
        break;
      }
    }

    // 2. Tìm chữ "Playground" trên giao diện thu nhỏ / Mobile (dùng TreeWalker quét mọi thẻ kể cả a/p/button)
    let pgEl = document.querySelector('[data-grim-pg-hidden="1"]');
    if (pgEl && (!pgEl.isConnected || pgEl.closest('[data-pico-pc="leftnav"], nav, mat-sidenav'))) pgEl = null;
    if (!pgEl) {
      const scopeRoot = topScope || document.body;
      const walker = document.createTreeWalker(scopeRoot, NodeFilter.SHOW_TEXT, {
        acceptNode(tn) {
          if (!tn.nodeValue || !/^\s*Playground\s*$/i.test(tn.nodeValue)) return NodeFilter.FILTER_SKIP;
          const p = tn.parentElement;
          if (!p || p.closest('[data-pico], .grim-top-cast, nav, mat-sidenav, ms-navbar, [data-pico-pc="leftnav"], ms-chat-turn, #grim-modal-backdrop, .grim-submodal-backdrop, #grim-hub-menu')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let tn;
      while ((tn = walker.nextNode())) {
        const p = tn.parentElement;
        if (p && isVisibleEl(p)) {
          pgEl = p;
          break;
        }
      }
    }

    // Đánh dấu thanh topbar cha để Zen Mode ẩn sạch
    const anchorForBar = nativeTitleEl || pgEl;
    if (anchorForBar) {
      let bar = anchorForBar.parentElement, chosenBar = null;
      for (let k = 0; k < 7 && bar && bar !== document.body; k++, bar = bar.parentElement) {
        const br = bar.getBoundingClientRect();
        if (br.width >= window.innerWidth * 0.5 && br.height >= 40 && br.height <= 96 && br.top <= 16) chosenBar = bar;
      }
      if (chosenBar) {
        document.querySelectorAll('[data-pico-pc="topbar"]').forEach(old => { if (old !== chosenBar) old.removeAttribute('data-pico-pc'); });
        chosenBar.setAttribute('data-pico-pc', 'topbar');
      }
    }

    const aBg = avs.a ? `url("${avs.a}")` : svg.aiDefaultAv;
    const titleTxt = savedTitle || names.a;

    // Ưu tiên chế độ PC (đã có tiêu đề gốc -> chỉ chèn Avatar ngay trước tiêu đề, không nhân đôi chữ)
    if (nativeTitleEl && nativeTitleEl.parentElement) {
      if (pgEl) pgEl.removeAttribute('data-grim-pg-hidden');
      const host = nativeTitleEl.parentElement;
      document.querySelectorAll('.grim-top-cast').forEach(el => { if (el.parentElement !== host) el.remove(); });
      let badge = host.querySelector(':scope > .grim-top-cast');
      if (!badge) {
        badge = h('div', { className: 'grim-top-cast is-av-only', 'data-pico': '1' },
          h('span', { className: 'grim-top-av' }),
          h('span', { className: 'grim-top-name' })
        );
        host.insertBefore(badge, nativeTitleEl);
      } else {
        badge.classList.add('is-av-only');
        if (badge.nextSibling !== nativeTitleEl) host.insertBefore(badge, nativeTitleEl);
      }
      const avEl = badge.querySelector('.grim-top-av');
      if (avEl) {
        avEl.style.setProperty('background-image', aBg, 'important');
        avEl.style.setProperty('background-size', 'cover', 'important');
        avEl.style.setProperty('background-position', 'center', 'important');
      }
      return;
    }

    // Chế độ Mobile / Cửa sổ thu nhỏ (có chữ "Playground" -> ẩn "Playground" và hiện Avatar + Tên truyện)
    if (!pgEl || !pgEl.parentElement) return;
    pgEl.setAttribute('data-grim-pg-hidden', '1');
    const host = pgEl.parentElement;
    document.querySelectorAll('.grim-top-cast').forEach(el => { if (el.parentElement !== host) el.remove(); });

    let badge = host.querySelector(':scope > .grim-top-cast');
    if (!badge) {
      badge = h('div', { className: 'grim-top-cast', 'data-pico': '1' },
        h('span', { className: 'grim-top-av' }),
        h('span', { className: 'grim-top-name' })
      );
      host.insertBefore(badge, pgEl);
    } else {
      badge.classList.remove('is-av-only');
    }
    const avEl = badge.querySelector('.grim-top-av');
    const nmEl = badge.querySelector('.grim-top-name');
    if (avEl) {
      avEl.style.setProperty('background-image', aBg, 'important');
      avEl.style.setProperty('background-size', 'cover', 'important');
      avEl.style.setProperty('background-position', 'center', 'important');
    }
    if (nmEl && nmEl.textContent !== titleTxt) {
      nmEl.textContent = titleTxt;
      nmEl.title = titleTxt;
    }
  }

  function updateVNPromptCast() {
    const P = computePalette();
    const svg = getPixelSVGs(P);
    const names = getCurrentNames();
    const avs = getCurrentAvatars();
    updateTopbarCast(P, svg, names, avs);

    const host = document.querySelector('.prompt-box-container') || document.querySelector('.prompt-input-wrapper, ms-prompt-input');
    if (!host) return;
    let cast = host.querySelector(':scope > .grim-vn-cast');
    if (CFG.castPos !== 'prompt') {
      if (cast) cast.remove();
      return;
    }
    const uBg = avs.u ? `url("${avs.u}")` : svg.userDefaultAv;
    const aBg = avs.a ? `url("${avs.a}")` : svg.aiDefaultAv;

    if (!cast) {
      cast = h('div', { className: 'grim-vn-cast', 'data-pico': '1' },
        h('div', { className: 'grim-vn-actor is-user' },
          h('div', { className: 'grim-vn-portrait' }),
          h('div', { className: 'grim-vn-tag' }, h('small', {}, 'USER'), h('span', { className: 'grim-u-name' }))
        ),
        h('div', { className: 'grim-vn-actor is-ai' },
          h('div', { className: 'grim-vn-portrait' }),
          h('div', { className: 'grim-vn-tag' }, h('small', {}, 'PARTNER'), h('span', { className: 'grim-a-name' }))
        )
      );
      host.prepend(cast);
    }
    const uAv = cast.querySelector('.is-user .grim-vn-portrait');
    const aAv = cast.querySelector('.is-ai .grim-vn-portrait');
    const uNm = cast.querySelector('.grim-u-name');
    const aNm = cast.querySelector('.grim-a-name');
    if (uAv) {
      uAv.style.setProperty('background-image', uBg, 'important');
      uAv.style.setProperty('background-size', 'cover', 'important');
      uAv.style.setProperty('background-position', 'center', 'important');
    }
    if (aAv) {
      aAv.style.setProperty('background-image', aBg, 'important');
      aAv.style.setProperty('background-size', 'cover', 'important');
      aAv.style.setProperty('background-position', 'center', 'important');
    }
    if (uNm && uNm.textContent !== names.u) uNm.textContent = names.u;
    if (aNm && aNm.textContent !== names.a) aNm.textContent = names.a;
  }

  let lastKnownChatId = getChatId();
  let lastScrollTs = 0, lastTypeTs = 0, lastChromeTs = 0, lastLibTs = 0, lastPathScanned = '';
  const flattenedTurnSet = new WeakSet();

  function isTurnContentStyled(t) {
    const nodes = t.querySelectorAll('ms-text-chunk, ms-cmark-node');
    let hasBody = false;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.closest(THOUGHT_ALL_SEL) || n.closest('[data-pico]')) continue;
      hasBody = true;
      if (n.dataset.grimStyled !== '1') return false;
    }
    return hasBody;
  }

  function markTurnContentStyled(t) {
    const nodes = t.querySelectorAll('ms-text-chunk, ms-cmark-node');
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.closest(THOUGHT_ALL_SEL) || n.closest('[data-pico]')) continue;
      n.dataset.grimStyled = '1';
    }
  }

  function scanPage(force = false) {
    if (document.hidden || thBusy) return;
    const now = Date.now();
    // Tạm dừng quét DOM nặng khi người dùng đang vuốt cuộn hoặc đang gõ để tránh giật khung hình
    if (!force && (now - lastScrollTs < 550 || now - lastTypeTs < 500)) return;

    const curId = getChatId();
    const pathChanged = location.pathname !== lastPathScanned;
    if (curId !== lastKnownChatId) {
      lastKnownChatId = curId;
      lastChromeTs = 0;
      lastLibTs = 0;
      antiLagTempAll = false;
      antiLagExtra = 0;
      antiLagAway = false;
      sysTempUnlocked = false;
      _lastBadgeSig = '';
      antiLagSessionAuto = false;
      resetGenTimer();
      refreshAll();
    }
    if (pathChanged) {
      lastPathScanned = location.pathname;
      lastChromeTs = 0;
      lastLibTs = 0;
    }

    const isLib = /\/library(\/|$)/.test(location.pathname);
    if (isLib && (force || now - lastLibTs > 2600)) {
      lastLibTs = now;
      const W = window.innerWidth;
      let anchorEl = null;
      // Nhận diện bảng History trên PC
      const libTable = document.querySelector('ms-library table, ms-my-library table, table.mat-mdc-table, mat-table, table');
      if (libTable && !libTable.closest('#grim-modal-backdrop, .grim-submodal-backdrop')) {
        libTable.setAttribute('data-pico-lib', 'table');
        anchorEl = libTable;
      }
      document.body.querySelectorAll('div, mat-card, a, h1, h2').forEach(e => {
        if (e.closest('nav, mat-sidenav, .cdk-overlay-container, ms-run-settings, ms-right-side-panel, #grim-modal-backdrop')) return;
        const txt = (e.textContent || '').trim();
        if (txt === 'History' && e.children.length === 0) {
          e.setAttribute('data-pico-lib', 'Title');
          if (!anchorEl) anchorEl = e;
        }
        const r = e.getBoundingClientRect();
        if (r.width >= W * 0.5 && r.height >= 64 && r.height <= 340) {
          const cs = getComputedStyle(e);
          if (parseFloat(cs.borderTopLeftRadius) >= 8 && (parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== 'none')) {
            e.setAttribute('data-pico-lib', 'card');
            if (!anchorEl) anchorEl = e;
          }
        }
      });
      if (anchorEl) {
        for (let p = anchorEl.parentElement; p && p !== document.documentElement && p !== document.body; p = p.parentElement) {
          p.setAttribute('data-pico-lib', 'page');
          p.style.setProperty('background', 'transparent', 'important');
          p.style.setProperty('background-color', 'transparent', 'important');
          p.style.setProperty('background-image', 'none', 'important');
        }
      }
    }

    ensureOocDock();
    updateVNPromptCast();

    const P = getPalette();
    // Chỉ quét lại khung viền (topbar/sidebar/input) mỗi 4 giây hoặc khi mới mở/đổi trang
    if (force || now - lastChromeTs > 4000) {
      applyGlassToChrome(P);
      lastChromeTs = now;
    }
    const svg = getPixelSVGs(P);
    const turns = document.querySelectorAll('ms-chat-turn');
    const generating = isModelGenerating();

    applyAntiLag();
    syncSysPromptFreeze();
    ensureMobileScrubber();

    const viewH = window.innerHeight || 800;
    let wrapBudget = 8; // Đủ để bọc mượt mọi lượt vừa cuộn tới khi lướt lên/xuống
    for (let i = 0; i < turns.length; i++) {
      const t = turns[i];
      const isLast = (i === turns.length - 1);
      if (!isLast && isTurnContentStyled(t)) continue;

      const r = t.getBoundingClientRect();
      if (!isLast && (r.bottom < -500 || r.top > viewH + 500)) continue;
      if (!isLast && !hasNativeTurnRendered(t)) continue;

      const info = classifyTurn(t);
      syncTurnSpeaker(t, info.isUser, P, svg);
      syncTurnFooter(t, info);
      if (info.isUser && (!flattenedTurnSet.has(t) || isLast)) {
        flattenUserBubble(t);
        if (!isLast) flattenedTurnSet.add(t);
      }

      const curLen = isLast ? (t.textContent || '').length : 0;
      const lastStyledLen = isLast ? (styledLenMap.get(t) || -1) : -1;
      const safeToWrap = !isLast || (!generating && hasTurnStoppedGrowing(t));
      const needWrap = !isTurnContentStyled(t) || (isLast && curLen !== lastStyledLen);
      if (safeToWrap && needWrap) {
        if (!isLast && wrapBudget <= 0) continue;
        wrapBudget--;
        wrapQuotesInContainer(t, P);
        traverseAndStyleElements(t, P, true);
        styledTurnSet.add(t);
        markTurnContentStyled(t);
        if (isLast) {
          styledLenMap.set(t, (t.textContent || '').length);
          pendingFinishStyle = false;
        }
      } else if (isLast && generating && curLen !== lastStyledLen) {
        traverseAndStyleElements(t, P, false);
        styledLenMap.set(t, curLen);
      }
    }

    syncTurnNumberBadges(turns, force);

    const runTxt = 'GỬI ↵ ✦';
    document.querySelectorAll('button.run-button, ms-run-button button').forEach(btn => {
      const w = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        if (n.nodeValue && (/\bRun\b/i.test(n.nodeValue) || n._grimRun) && !/Stop/i.test(n.nodeValue)) {
          n._grimRun = true;
          if (n.nodeValue !== runTxt) n.nodeValue = runTxt;
        }
      }
    });
  }


  // ==================== 15C. ĐỘNG CƠ CHỐNG ĐƠ CHAT ĐƯỜNG DÀI (TỪ AI STUDIO PROMPT STUDIO) ====================
  let sysTempUnlocked = false;
  let bgKeepOsc = null, bgKeepGain = null, bgKeepStopTm = 0;

  function applyPerfAttrs() {
    document.documentElement.setAttribute('data-grim-turbo', CFG.turboRender ? '1' : '0');
  }

  function hardenTextareaPerf(ta) {
    if (!ta || ta.__grimHardened) return;
    ta.__grimHardened = true;
    try {
      ta.spellcheck = false;
      ta.setAttribute('spellcheck', 'false');
      ta.setAttribute('autocomplete', 'off');
      ta.setAttribute('autocorrect', 'off');
      ta.setAttribute('autocapitalize', 'off');
    } catch (e) {}
  }

  function findSysPromptTextarea() {
    const direct = document.querySelector(
      'ms-system-instructions textarea, .system-instructions-card textarea, textarea[aria-label*="System instruction" i], textarea[placeholder*="System instruction" i], textarea[placeholder*="tone and style" i]'
    );
    if (direct && !direct.closest('#grim-modal-backdrop, .grim-submodal-backdrop, .pico-qa-panel, ms-chat-turn')) return direct;
    const scopes = document.querySelectorAll('ms-right-side-panel textarea, ms-run-settings textarea');
    for (let i = 0; i < scopes.length; i++) {
      if (!scopes[i].closest('#grim-modal-backdrop, .grim-submodal-backdrop, .pico-qa-panel, ms-chat-turn')) return scopes[i];
    }
    return null;
  }

  function syncSysPromptFreeze() {
    // Nếu đang chạy song song AI Studio Prompt Studio thì nhường quyền Freeze tránh trùng thanh
    if (document.querySelector('.sph-freeze-bar')) {
      document.querySelectorAll('.grim-sys-freeze-bar').forEach(el => el.remove());
      document.querySelectorAll('[data-grim-sys-frozen="1"]').forEach(el => el.removeAttribute('data-grim-sys-frozen'));
      return;
    }
    const ta = findSysPromptTextarea();
    const chatTa = findActiveInput();
    if (chatTa && (getInputText(chatTa).length > 800)) hardenTextareaPerf(chatTa);
    if (!ta) return;
    hardenTextareaPerf(ta);

    const host = ta.closest('ms-system-instructions, .system-instructions-card') || ta.parentElement;
    if (!host) return;
    const len = (ta.value || '').length;
    const shouldFreeze = !!(CFG.freezeSys && len >= 12000);

    let bar = host.querySelector(':scope > .grim-sys-freeze-bar');
    if (!shouldFreeze) {
      host.removeAttribute('data-grim-sys-frozen');
      if (bar) bar.remove();
      return;
    }
    const isFrozen = !sysTempUnlocked;
    host.setAttribute('data-grim-sys-frozen', isFrozen ? '1' : '0');
    const tokK = Math.max(1, Math.round(len / 3400));
    const sig = (isFrozen ? 'F:' : 'U:') + tokK;
    if (!bar) {
      bar = h('div', { className: 'grim-sys-freeze-bar', 'data-pico': '1' });
      host.insertBefore(bar, host.firstChild);
    }
    if (bar.dataset.sig === sig) return;
    bar.dataset.sig = sig;
    bar.replaceChildren(
      h('span', {}, isFrozen ? `🧊 Đang đóng băng SysPrompt (~${tokK}k tok) cho mượt` : `🔓 Đang mở sửa SysPrompt (~${tokK}k tok)`),
      h('button', {
        className: 'grim-btn' + (isFrozen ? ' on' : ''), type: 'button',
        style: 'padding:3px 9px;font-size:10px;flex:none;',
        textContent: isFrozen ? '🔓 Mở sửa' : '🧊 Đóng băng lại',
        on: {
          click: e => {
            e.stopPropagation();
            sysTempUnlocked = !sysTempUnlocked;
            syncSysPromptFreeze();
            if (!sysTempUnlocked) showToast('🧊 Đã đóng băng lại System Prompt cho mượt máy!');
          }
        }
      })
    );
  }

  function startBgKeepAlive() {
    if (!CFG.bgKeepAlive) return;
    clearTimeout(bgKeepStopTm);
    bgKeepStopTm = 0;
    if (bgKeepOsc) return;
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 180;
      g.gain.value = 0.00004;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      bgKeepOsc = osc;
      bgKeepGain = g;
    } catch (e) {}
  }

  function stopBgKeepAlive(delayMs = 2500) {
    clearTimeout(bgKeepStopTm);
    bgKeepStopTm = setTimeout(() => {
      bgKeepStopTm = 0;
      if (bgKeepOsc) {
        try { bgKeepOsc.stop(); bgKeepOsc.disconnect(); } catch (e) {}
        bgKeepOsc = null;
      }
      if (bgKeepGain) {
        try { bgKeepGain.disconnect(); } catch (e) {}
        bgKeepGain = null;
      }
    }, delayMs);
  }

  // ==================== 15B. ĐỌC TRUYỆN (ZEN), TOÀN CẢNH, GỌN LUỒNG, GIỮ PHIÊN PiP, ĐÓNG SÁCH & GÓP Ý ====================
  let antiLagExtra = 0, antiLagPaused = false;
  let zenBarEl = null;

  function updateHubTileStates() {
    if (typeof window.__grimUpdateHubStates === 'function') window.__grimUpdateHubStates();
  }

  function applyZenState() {
    const root = document.documentElement;
    root.setAttribute('data-grim-zen', CFG.zenMode ? '1' : '0');
    root.setAttribute('data-grim-zen-nouser', CFG.zenHideUser ? '1' : '0');
    root.setAttribute('data-grim-hide-th', CFG.hideThinking ? '1' : '0');
    if (!zenBarEl && document.body) {
      const toggleUserBtn = h('button', {
        className: 'grim-zen-pill', type: 'button',
        textContent: CFG.zenHideUser ? '👁️ Hiện User' : '🙈 Ẩn User',
        on: {
          click: () => {
            CFG.zenHideUser = !CFG.zenHideUser;
            saveCfg();
            toggleUserBtn.textContent = CFG.zenHideUser ? '👁️ Hiện User' : '🙈 Ẩn User';
            applyZenState();
          }
        }
      });
      const exitBtn = h('button', {
        className: 'grim-zen-pill', type: 'button', textContent: '✕ Thoát đọc',
        on: {
          click: () => {
            CFG.zenMode = false;
            saveCfg();
            applyZenState();
            updateHubTileStates();
          }
        }
      });
      zenBarEl = h('div', { id: 'grim-zen-bar', 'data-pico': '1' }, toggleUserBtn, exitBtn);
      document.body.append(zenBarEl);
    }
    updateHubTileStates();
  }

  function toggleZenMode() {
    CFG.zenMode = !CFG.zenMode;
    saveCfg();
    applyZenState();
    showToast(CFG.zenMode ? '📖 Đã bật chế độ Đọc truyện!' : 'Đã thoát chế độ Đọc truyện');
  }

  function isFullscreenActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  let fsExitBtn = null;
  function syncFullscreenState() {
    const active = isFullscreenActive();
    document.documentElement.setAttribute('data-grim-fs', active ? '1' : '0');
    if (!fsExitBtn && document.body) {
      fsExitBtn = h('button', {
        id: 'grim-fs-exit', className: 'grim-zen-pill', type: 'button', 'data-pico': '1',
        textContent: '✕ Thoát toàn màn hình',
        on: { click: e => { e.stopPropagation(); toggleFullscreen(); } }
      });
      document.body.append(fsExitBtn);
    }
    updateHubTileStates();
  }

  function toggleFullscreen() {
    const de = document.documentElement;
    if (isFullscreenActive()) {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex) Promise.resolve(ex.call(document)).catch(() => {});
      setTimeout(syncFullscreenState, 150);
      return;
    }
    const req = de.requestFullscreen || de.webkitRequestFullscreen;
    if (!req) {
      showToast('Trình duyệt này (iOS Safari) không cho bật Toàn màn hình — hãy dùng “Thêm vào Màn hình chính”!');
      return;
    }
    Promise.resolve(req.call(de)).then(() => {
      syncFullscreenState();
    }).catch(() => {
      showToast('Không thể bật Toàn màn hình trên trình duyệt này.');
    });
  }

  let antiLagTempAll = false, antiLagAway = false, antiLagSessionAuto = false, antiLagUserDisabled = false;

  function withScrollAnchor(fn) {
    const firstVis = Array.from(document.querySelectorAll('ms-chat-turn')).find(t =>
      !t.classList.contains('grim-collapsed') && !t.classList.contains('pico-thought-only') && !t.classList.contains('pico-pruned')
    );
    const sc = firstVis ? getScrollParent(firstVis) : null;
    const isDoc = sc === document.documentElement || sc === document.body;
    const prevTop = firstVis ? firstVis.getBoundingClientRect().top : 0;
    fn();
    if (firstVis && sc && firstVis.isConnected) {
      const delta = firstVis.getBoundingClientRect().top - prevTop;
      if (Math.abs(delta) > 1) {
        if (isDoc) window.scrollBy(0, delta);
        else sc.scrollTop += delta;
      }
    }
  }

  function applyAntiLag() {
    const turns = Array.from(document.querySelectorAll('ms-chat-turn'));
    let bar = document.getElementById('grim-antilag-bar');
    if (!CFG.antiLag && CFG.antiLagAuto && !antiLagUserDisabled && !antiLagPaused && turns.length >= 22 && !/\/library(\/|$)/.test(location.pathname)) {
      let visMain = 0;
      for (let i = 0; i < turns.length; i++) {
        if (!turns[i].classList.contains('pico-thought-only') && !turns[i].classList.contains('pico-pruned')) visMain++;
      }
      if (visMain >= 18) antiLagSessionAuto = true;
    }
    const antiLagEff = !!(CFG.antiLag || antiLagSessionAuto);
    if (!antiLagEff || antiLagPaused || !turns.length || /\/library(\/|$)/.test(location.pathname)) {
      turns.forEach(t => t.classList.remove('grim-collapsed'));
      if (bar) bar.remove();
      return;
    }
    const mainIdx = [];
    turns.forEach((t, idx) => {
      if (!t.classList.contains('pico-thought-only') && !t.classList.contains('pico-pruned')) mainIdx.push(idx);
    });
    const keepCount = antiLagTempAll ? 999999 : ((CFG.antiLagKeep || 8) + antiLagExtra);
    const hiddenByCount = Math.max(0, mainIdx.length - keepCount);

    if (hiddenByCount <= 0 && !antiLagTempAll) {
      turns.forEach(t => t.classList.remove('grim-collapsed'));
      if (bar) bar.remove();
      return;
    }

    const firstKeep = hiddenByCount > 0 ? mainIdx[mainIdx.length - keepCount] : 0;
    const cutoff = (firstKeep > 0 && turns[firstKeep - 1].classList.contains('pico-thought-only')) ? firstKeep - 1 : firstKeep;
    let hiddenMain = 0;
    turns.forEach((t, idx) => {
      const hide = idx < cutoff;
      t.classList.toggle('grim-collapsed', hide);
      if (hide && !t.classList.contains('pico-thought-only')) hiddenMain++;
    });

    if (hiddenMain <= 0 && (!antiLagTempAll || mainIdx.length <= (CFG.antiLagKeep || 8))) {
      if (bar) bar.remove();
      return;
    }
    const anchor = turns[cutoff] || turns[0];
    if (!anchor || !anchor.parentNode) return;
    if (!bar) bar = h('div', { id: 'grim-antilag-bar', 'data-pico': '1' });
    if (bar.nextSibling !== anchor) anchor.parentNode.insertBefore(bar, anchor);
    const sig = antiLagTempAll ? ('all:' + mainIdx.length) : ('hid:' + hiddenMain);
    if (bar.dataset.hiddenCnt === sig) return;
    bar.dataset.hiddenCnt = sig;
    bar.replaceChildren(
      h('span', {}, antiLagTempAll ? `📖 Đang mở cả ${mainIdx.length} tin` : `⚡ Đang gọn ${hiddenMain} tin cũ`),
      h('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;' },
        !antiLagTempAll ? h('button', {
          className: 'grim-btn', style: 'padding:4px 8px;font-size:10.5px;', type: 'button', textContent: 'Hiện thêm 6',
          on: { click: () => { withScrollAnchor(() => { antiLagExtra += 6; applyAntiLag(); }); scanPage(true); } }
        }) : null,
        h('button', {
          className: 'grim-btn on', style: 'padding:4px 8px;font-size:10.5px;', type: 'button',
          textContent: antiLagTempAll ? 'Thu gọn lại' : 'Mở tất cả',
          on: {
            click: () => {
              if (antiLagTempAll) {
                antiLagTempAll = false; antiLagExtra = 0; antiLagAway = false;
                applyAntiLag();
                showToast('⚡ Đã thu gọn lại các tin cũ!');
              } else {
                withScrollAnchor(() => { antiLagTempAll = true; antiLagAway = false; applyAntiLag(); });
                scanPage(true);
                showToast('📖 Đã mở toàn bộ tin nhắn!');
              }
            }
          }
        })
      )
    );
  }

  function checkAntiLagAutoRefold() {
    if (!(CFG.antiLag || antiLagSessionAuto) || !CFG.antiLagAutoFold || !antiLagTempAll || antiLagPaused || document.hidden) return;
    const turns = document.querySelectorAll('ms-chat-turn');
    if (!turns.length) return;
    const last = turns[turns.length - 1];
    const sc = getScrollParent(last);
    if (!sc) return;
    const isDoc = sc === document.documentElement || sc === document.body;
    const viewH = isDoc ? window.innerHeight : sc.clientHeight;
    const curTop = isDoc ? window.scrollY : sc.scrollTop;
    const distBot = sc.scrollHeight - curTop - viewH;
    if (distBot > viewH * 1.4) { antiLagAway = true; return; }
    if (!antiLagAway || distBot > viewH * 0.75) return;
    const prevTop = last.getBoundingClientRect().top;
    antiLagTempAll = false;
    antiLagExtra = 0;
    antiLagAway = false;
    applyAntiLag();
    const d = last.getBoundingClientRect().top - prevTop;
    if (Math.abs(d) > 1) {
      if (isDoc) window.scrollBy(0, d);
      else sc.scrollTop += d;
    }
    showToast('⚡ Đã tự thu gọn tin cũ cho mượt máy!', 1600);
  }

  function scrollChatEdge(dir) {
    if (dir === 'top' && (CFG.antiLag || antiLagSessionAuto) && !antiLagTempAll) {
      const hiddenNow = document.querySelectorAll('ms-chat-turn.grim-collapsed').length;
      if (hiddenNow > 120 && (window.innerWidth || 0) <= 768) {
        if (!confirm(`Phiên này đang thu gọn ${hiddenNow} tin cũ. Mở tất cả để lên đầu trang?`)) return;
      }
      antiLagTempAll = true;
      antiLagAway = false;
      applyAntiLag();
      showToast('📖 Đã mở tạm tin cũ — cuộn về cuối sẽ tự gọn lại');
    } else if (dir === 'bottom' && (CFG.antiLag || antiLagSessionAuto) && antiLagTempAll && CFG.antiLagAutoFold) {
      antiLagTempAll = false;
      antiLagExtra = 0;
      antiLagAway = false;
      applyAntiLag();
    }
    const sc = getScrollParent(document.querySelector('ms-chat-turn'));
    if (!sc) return;
    const isDoc = sc === document.documentElement || sc === document.body;
    if (dir === 'top') {
      if (isDoc) window.scrollTo({ top: 0, behavior: 'smooth' });
      else sc.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const go = () => {
        const y = Math.max(0, sc.scrollHeight - sc.clientHeight);
        if (isDoc) window.scrollTo({ top: y, behavior: 'smooth' });
        else sc.scrollTo({ top: y, behavior: 'smooth' });
      };
      go();
      setTimeout(go, 380);
    }
  }

  // ----- GIỮ PHIÊN PiP: MÈO PIXEL ĐANG VIẾT / ĐANG ĐI + CHUÔNG BÁO KHI XONG -----
  let pipCanvas = null, pipVideo = null, pipTimer = 0, pipGenStart = 0, pipPrimed = false, pipFrame = 0;

  function isPiPActive() {
    return !!(document.pictureInPictureElement || (pipVideo && pipVideo.webkitPresentationMode === 'picture-in-picture'));
  }

  function drawPixelCat(ctx, ox, oy, mode, frame, P) {
    const s = 3; // 1 pixel art unit = 3x3 px
    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(ox + x * s), Math.round(oy + y * s), Math.round(w * s), Math.round(h * s));
    };
    const fur = P.dark ? '#F5EFE6' : '#3B3347';
    const shade = P.dark ? '#D6C7B2' : '#262030';
    const earIn = '#F9A8D4';
    const eye = P.dark ? '#1E1B2E' : '#FFFDF8';
    const cheek = '#FDA4AF';
    const acc = P.acc || '#E2C275';

    if (mode === 'writing') {
      // Mèo ngồi bàn viết truyện + bút lông gõ nhịp + đuôi vẫy
      const bob = frame % 4 < 2 ? 0 : 1;
      const pawY = frame % 2 === 0 ? 0 : -1;
      const tailShift = frame % 4 < 2 ? 0 : 1;
      // Đuôi cong vẫy phía sau
      px(-3, 7 + tailShift, 2, 2, shade);
      px(-2, 9, 3, 2, fur);
      // Tai mèo
      px(1, 0 + bob, 2, 2, fur); px(2, 1 + bob, 1, 1, earIn);
      px(7, 0 + bob, 2, 2, fur); px(7, 1 + bob, 1, 1, earIn);
      // Đầu mèo
      px(1, 2 + bob, 8, 5, fur);
      px(0, 3 + bob, 10, 3, fur);
      // Mắt (chớp mắt định kỳ)
      if (frame % 14 === 0) {
        px(2, 4 + bob, 2, 1, eye); px(6, 4 + bob, 2, 1, eye);
      } else {
        px(2, 3 + bob, 1, 2, eye); px(7, 3 + bob, 1, 2, eye);
      }
      px(1, 5 + bob, 1, 1, cheek); px(8, 5 + bob, 1, 1, cheek);
      px(4, 5 + bob, 2, 1, earIn);
      // Thân mèo
      px(1, 7, 8, 5, fur);
      px(2, 8, 6, 3, shade);
      // Tay cầm bút viết động
      px(7, 9 + pawY, 3, 2, fur);
      // Bút lông pixel
      px(10, 6 + pawY, 1, 4, acc);
      px(11, 5 + pawY, 2, 2, '#F9A8D4');
      // Bàn gỗ & trang sách phát sáng
      px(-2, 12, 20, 2, '#8C5E3C');
      px(9, 10, 7, 2, '#FFFBEB');
      px(10, 10, 5, 1, acc);
      // Tia sao lấp lánh trên trang giấy
      if (frame % 3 === 0) px(13, 7, 1, 1, '#FDE047');
      if (frame % 3 === 1) px(15, 6, 1, 1, '#FFFFFF');
    } else if (mode === 'done') {
      // Mèo nhảy mừng + lắc chuông vàng + tim bay
      const jump = frame % 2 === 0 ? -2 : 0;
      const bellX = frame % 2 === 0 ? 11 : 12;
      // Tim bay trên đầu
      px(4, -3 + (frame % 2), 1, 1, '#F472B6'); px(6, -3 + (frame % 2), 1, 1, '#F472B6');
      px(4, -2 + (frame % 2), 3, 1, '#F472B6'); px(5, -1 + (frame % 2), 1, 1, '#F472B6');
      // Tai & Đầu
      px(1, 0 + jump, 2, 2, fur); px(7, 0 + jump, 2, 2, fur);
      px(1, 2 + jump, 8, 5, fur); px(0, 3 + jump, 10, 3, fur);
      // Mắt cười ^ ^
      px(2, 4 + jump, 2, 1, eye); px(6, 4 + jump, 2, 1, eye);
      px(1, 5 + jump, 1, 1, cheek); px(8, 5 + jump, 1, 1, cheek);
      // Thân & hai tay giơ lên
      px(2, 7 + jump, 6, 5, fur);
      px(0, 6 + jump, 2, 2, fur); px(8, 6 + jump, 2, 2, fur);
      // Chuông vàng lắc
      px(bellX, 3 + jump, 3, 3, '#FACC15');
      px(bellX - 1, 6 + jump, 5, 1, '#FACC15');
      px(bellX + 1, 7 + jump, 1, 1, '#FFFFFF');
      // Chân
      px(2, 12 + jump, 2, 2, shade); px(6, 12 + jump, 2, 2, shade);
    } else {
      // Mèo đi dạo qua lại (walking 2-frame)
      const step = frame % 2;
      const bob = step ? 0 : -1;
      // Đuôi vẫy
      px(-3, 4 + bob, 2, 2, fur); px(-2, 6 + bob, 2, 2, shade);
      // Thân ngang
      px(0, 6 + bob, 9, 5, fur);
      px(1, 7 + bob, 7, 3, shade);
      // Đầu mèo hướng phải
      px(7, 2 + bob, 6, 5, fur);
      px(7, 0 + bob, 2, 2, fur); px(11, 0 + bob, 2, 2, fur);
      px(11, 4 + bob, 1, 1, eye); px(9, 4 + bob, 1, 1, eye);
      px(12, 5 + bob, 1, 1, cheek);
      // 4 chân bước luân phiên
      px(1 + step, 11, 2, 2, fur);
      px(6 - step, 11, 2, 2, fur);
      px(3 - step, 11, 2, 2, shade);
      px(8 + step, 11, 2, 2, shade);
    }
  }

  function drawPiPFrame() {
    if (!pipCanvas) return;
    const ctx = pipCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const P = getPalette();
    const gen = isModelGenerating();
    if (gen && !pipGenStart) pipGenStart = Date.now();
    if (!gen) pipGenStart = 0;
    const sec = pipGenStart ? Math.floor((Date.now() - pipGenStart) / 1000) : 0;
    const isDoneAlert = !gen && pipDoneAlertUntil > Date.now();
    pipFrame++;

    // Nền & viền
    ctx.fillStyle = P.bgCard;
    ctx.fillRect(0, 0, 320, 180);
    const borderCol = isDoneAlert ? (pipFrame % 2 === 0 ? '#4ADE80' : '#FACC15') : (gen ? P.acc : P.pri);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 308, 168);

    // Sao pixel lấp lánh nhẹ trên nền
    ctx.fillStyle = P.acc;
    [[26, 26], [286, 30], [54, 52], [262, 54], [296, 86]].forEach(([sx, sy], idx) => {
      ctx.globalAlpha = ((pipFrame + idx) % 4 === 0) ? 0.9 : 0.25;
      ctx.fillRect(sx, sy, 3, 3);
    });
    ctx.globalAlpha = 1;

    // Header nhỏ
    ctx.fillStyle = P.muted;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Grimoire VN · ' + GRIM_AUTHOR, 160, 26);

    // Mặt sàn pixel
    ctx.fillStyle = P.dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(24, 114, 272, 3);

    // Vẽ Mèo Pixel theo trạng thái
    if (gen) {
      drawPixelCat(ctx, 134, 72, 'writing', pipFrame, P);
    } else if (isDoneAlert) {
      drawPixelCat(ctx, 136, 72, 'done', pipFrame, P);
    } else {
      const walkX = 48 + ((pipFrame * 6) % 190);
      drawPixelCat(ctx, walkX, 76, 'walk', pipFrame, P);
    }

    // Dòng thông báo chính & phụ
    const dots = '.'.repeat((pipFrame % 3) + 1);
    if (gen) {
      ctx.fillStyle = P.acc;
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.fillText(`🐾 Mèo đang viết${dots} (${sec}s)`, 160, 142);
      ctx.fillStyle = P.text;
      ctx.font = '500 11.5px system-ui, sans-serif';
      ctx.fillText('Giữ màn hình này · xong sẽ reo chuông báo!', 160, 162);
    } else if (isDoneAlert) {
      ctx.fillStyle = '#4ADE80';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.fillText('🔔 XONG RỒI! ĐẾN GIỜ ĐỌC!', 160, 142);
      ctx.fillStyle = '#FACC15';
      ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.fillText('Chạm vào khung để quay lại đọc truyện ✦', 160, 162);
    } else {
      ctx.fillStyle = P.pri;
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.fillText('🐾 Mèo đang đi dạo · Sẵn sàng', 160, 142);
      ctx.fillStyle = P.muted;
      ctx.font = '500 11.5px system-ui, sans-serif';
      ctx.fillText('Gửi tin nhắn mới để mèo bắt đầu viết nhé', 160, 162);
    }
  }

  function primePiP() {
    if (!document.body) return;
    if (pipPrimed && pipVideo && pipVideo.isConnected) {
      try {
        drawPiPFrame();
        if (pipVideo.paused && !isPiPActive()) pipVideo.play().catch(() => {});
      } catch (e) {}
      return;
    }
    pipPrimed = true;
    try {
      pipCanvas = document.createElement('canvas');
      pipCanvas.width = 320; pipCanvas.height = 180;
      drawPiPFrame();
      // Đặt thẻ video trong vùng hiển thị hợp lệ (góc dưới phải, mờ 1%) để iOS Safari cho phép bật PiP
      pipVideo = h('video', {
        muted: true, playsinline: true, autoplay: true, 'data-pico': '1',
        style: 'position:fixed;right:2px;bottom:2px;width:16px;height:9px;opacity:0.01;pointer-events:none;z-index:1;'
      });
      pipVideo.muted = true;
      pipVideo.playsInline = true;
      pipVideo.disablePictureInPicture = false;
      pipVideo.setAttribute('muted', '');
      pipVideo.setAttribute('playsinline', '');
      pipVideo.setAttribute('webkit-playsinline', '');
      if (typeof pipCanvas.captureStream === 'function') {
        try { pipVideo.srcObject = pipCanvas.captureStream(6); }
        catch (err) { pipVideo.srcObject = pipCanvas.captureStream(); }
      }
      document.body.append(pipVideo);
      pipVideo.play().catch(() => {});
      // Vẽ thêm 2 khung hình khởi động để iOS Safari nạp sẵn readyState >= 2 trước khi người dùng chạm nút Giữ phiên
      setTimeout(drawPiPFrame, 90);
      setTimeout(drawPiPFrame, 240);
      const onChange = () => {
        if (!isPiPActive()) {
          clearInterval(pipTimer); pipTimer = 0;
          if (!isModelGenerating()) pipGenStart = 0;
        }
        updateHubTileStates();
      };
      pipVideo.addEventListener('enterpictureinpicture', onChange);
      pipVideo.addEventListener('leavepictureinpicture', onChange);
      pipVideo.addEventListener('webkitpresentationmodechanged', onChange);
    } catch (e) {}
  }

  function togglePiP() {
    getAudio(); // mở khóa AudioContext khi người dùng chạm bật PiP
    checkGenTransition();
    primePiP();
    if (!pipVideo) { showToast('Trình duyệt không hỗ trợ PiP.'); return; }
    drawPiPFrame();
    const startLoop = () => {
      clearInterval(pipTimer);
      pipTimer = setInterval(() => {
        checkGenTransition();
        drawPiPFrame();
      }, 450);
    };
    const enterStdPiP = () => {
      if (typeof pipVideo.requestPictureInPicture !== 'function') {
        showToast('Chạm lại nút Giữ phiên 1 lần nữa (hoặc bật Hình trong hình trong Cài đặt iPhone) nhé!');
        return;
      }
      pipVideo.requestPictureInPicture().then(() => {
        startLoop();
        updateHubTileStates();
        showToast('🐾 Đã bật Màn hình Mèo Giữ phiên (PiP)!');
      }).catch(() => showToast('Chạm lại nút Giữ phiên thêm 1 lần nữa nhé!'));
    };
    try {
      if (isPiPActive()) {
        if (document.pictureInPictureElement) document.exitPictureInPicture().finally(updateHubTileStates);
        else if (pipVideo.webkitSetPresentationMode) { pipVideo.webkitSetPresentationMode('inline'); setTimeout(updateHubTileStates, 120); }
        showToast('Đã tắt cửa sổ Giữ phiên (PiP)');
        return;
      }
      const playPr = pipVideo.paused ? pipVideo.play() : null;
      if (playPr && playPr.catch) playPr.catch(() => {});

      const hasWebkitPiP = typeof pipVideo.webkitSupportsPresentationMode === 'function' &&
        pipVideo.webkitSupportsPresentationMode('picture-in-picture') &&
        typeof pipVideo.webkitSetPresentationMode === 'function';

      if (hasWebkitPiP) {
        try {
          pipVideo.webkitSetPresentationMode('picture-in-picture');
          startLoop();
          setTimeout(() => {
            updateHubTileStates();
            if (isPiPActive()) {
              showToast('🐾 Đã bật Màn hình Mèo Giữ phiên (PiP)!');
            } else if (typeof pipVideo.requestPictureInPicture === 'function') {
              enterStdPiP();
            } else {
              clearInterval(pipTimer); pipTimer = 0;
              showToast('iOS đang nạp video — chạm lại nút Giữ phiên thêm 1 lần nữa nhé!');
            }
          }, 280);
        } catch (err) {
          enterStdPiP();
        }
      } else if (typeof pipVideo.requestPictureInPicture === 'function') {
        if (pipVideo.readyState < 2 && playPr && playPr.then) {
          playPr.then(() => { drawPiPFrame(); enterStdPiP(); }).catch(enterStdPiP);
        } else {
          enterStdPiP();
        }
      } else {
        showToast('Trình duyệt này chưa hỗ trợ PiP.');
      }
    } catch (e) {
      showToast('Chạm lại nút Giữ phiên thêm 1 lần nữa nhé!');
    }
  }

  // ----- ĐÓNG SÁCH: XUẤT FILE PDF & EPUB THUẦN JS -----
  function escXml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function mdToBookHtml(md) {
    const blocks = String(md || '').replace(/\r\n?/g, '\n').split(/\n{2,}/);
    const out = [];
    for (let b of blocks) {
      b = b.trim();
      if (!b) continue;
      if (/^---+$/.test(b)) { out.push('<hr/>'); continue; }
      const hm = b.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const lvl = Math.min(4, hm[1].length + 1);
        out.push(`<h${lvl}>${escXml(hm[2])}</h${lvl}>`);
        continue;
      }
      let safe = escXml(b)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
        .replace(/\n/g, '<br/>');
      out.push(`<p>${safe}</p>`);
    }
    return out.join('\n');
  }

  // Pure JS ZIP (STORE) để đóng gói file .epub chuẩn mở được trên mọi app đọc sách
  function makeZipBlob(files, mimeType) {
    const enc = new TextEncoder();
    const crcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[i] = c >>> 0;
    }
    const crc32 = bytes => {
      let c = 0xFFFFFFFF;
      for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
      return (c ^ 0xFFFFFFFF) >>> 0;
    };
    const u16 = n => [n & 0xFF, (n >>> 8) & 0xFF];
    const u32 = n => [n & 0xFF, (n >>> 8) & 0xFF, (n >>> 16) & 0xFF, (n >>> 24) & 0xFF];

    const localParts = [], centralParts = [];
    let offset = 0;
    for (const f of files) {
      const nameB = enc.encode(f.name);
      const dataB = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const crc = crc32(dataB);
      const sz = dataB.length;
      const lh = new Uint8Array([
        0x50, 0x4B, 0x03, 0x04, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nameB.length), 0, 0
      ]);
      localParts.push(lh, nameB, dataB);
      const ch = new Uint8Array([
        0x50, 0x4B, 0x01, 0x02, 20, 0, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nameB.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        ...u32(offset)
      ]);
      centralParts.push(ch, nameB);
      offset += lh.length + nameB.length + sz;
    }
    const cdSize = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new Uint8Array([
      0x50, 0x4B, 0x05, 0x06, 0, 0, 0, 0,
      ...u16(files.length), ...u16(files.length),
      ...u32(cdSize), ...u32(offset), 0, 0
    ]);
    return new Blob([...localParts, ...centralParts, eocd], { type: mimeType || 'application/epub+zip' });
  }

  async function collectStoryTurnsForExport(onlyModel, loIdx, hiIdx, onProg, shouldStop) {
    const allTurns = Array.from(document.querySelectorAll('ms-chat-turn'));
    const scroller = getScrollParent(allTurns[0]);
    if (!scroller || !allTurns.length) return [];

    const startI = clamp(loIdx ?? 0, 0, allTurns.length - 1);
    const endI = clamp(hiIdx ?? (allTurns.length - 1), startI, allTurns.length - 1);
    const span = Math.max(1, endI - startI + 1);

    const prevBusy = thBusy;
    thBusy = true;
    antiLagPaused = true;
    applyAntiLag();
    const prevHide = CFG.hideThinking;
    document.documentElement.setAttribute('data-grim-zen-nouser', '0');
    const oldTop = scroller.scrollTop;
    const map = new Map();
    const checked = new Set();

    const grab = (t, idx) => {
      if (!t || !t.isConnected || !hasNativeTurnRendered(t)) return false;
      checked.add(t);
      const info = classifyTurn(t);
      if (info.isThoughtOnly) return true;
      if (onlyModel && info.isUser) return true;
      const md = extractTurnMarkdown(t);
      if (!md) return true;
      const key = turnKey(t);
      const prev = map.get(key);
      if (!prev || md.length > prev.md.length) {
        map.set(key, { key, idx, isUser: info.isUser, md });
      }
      return true;
    };

    const grabWindow = (centerIdx) => {
      const a = Math.max(startI, centerIdx - 6);
      const b = Math.min(endI, centerIdx + 6);
      for (let j = a; j <= b; j++) {
        if (!checked.has(allTurns[j])) grab(allTurns[j], j);
      }
    };

    try {
      // Gom trước các lượt đã dựng sẵn trên màn hình
      for (let i = startI; i <= endI; i++) grab(allTurns[i], i);

      // Lượt 1: Cuộn trực tiếp từng lượt chưa tải trong khoảng [startI..endI] và chờ GGAI dựng DOM xong
      for (let i = startI; i <= endI; i++) {
        if (shouldStop && shouldStop()) return null;
        const t = allTurns[i];
        if (!checked.has(t)) {
          t.scrollIntoView({ block: 'center', behavior: 'auto' });
          for (let w = 0; w < 16; w++) {
            await sleep(45);
            if (shouldStop && shouldStop()) return null;
            if (hasNativeTurnRendered(t)) break;
          }
          grab(t, i);
          grabWindow(i);
        }
        if (onProg && (i === endI || (i - startI) % 2 === 0)) {
          onProg(Math.round(((i - startI + 1) / span) * 95), map.size);
        }
      }

      // Lượt 2 (vét sót): Kiểm tra lại những lượt vẫn chưa kịp tải ở lượt 1 với thời gian chờ lâu hơn
      for (let i = startI; i <= endI; i++) {
        if (shouldStop && shouldStop()) return null;
        const t = allTurns[i];
        if (checked.has(t)) continue;
        t.scrollIntoView({ block: 'center', behavior: 'auto' });
        for (let w = 0; w < 22; w++) {
          await sleep(55);
          if (shouldStop && shouldStop()) return null;
          if (hasNativeTurnRendered(t)) break;
        }
        grab(t, i);
      }
      if (onProg) onProg(100, map.size);

      return Array.from(map.values()).sort((a, b) => a.idx - b.idx);
    } finally {
      scroller.scrollTop = oldTop;
      CFG.hideThinking = prevHide;
      applyZenState();
      antiLagPaused = false;
      applyAntiLag();
      thBusy = prevBusy;
    }
  }

  const BOOK_FONTS = {
    serif: { name: 'Noto Serif (Tiểu thuyết)', css: '"Noto Serif", Georgia, serif' },
    georgia: { name: 'Georgia (Cổ điển)', css: 'Georgia, "Times New Roman", serif' },
    lora: { name: 'Lora (Sách in)', css: '"Lora", Georgia, serif' },
    sans: { name: 'Be Vietnam Pro (Hiện đại)', css: '"Be Vietnam Pro", system-ui, sans-serif' }
  };
  const BOOK_PAPERS = {
    cream: { name: '📜 Giấy kem', bg: '#FAF5E8', fg: '#2B2118', muted: '#6E5F52', rule: '#D9CBB2' },
    white: { name: '📄 Trắng sạch', bg: '#FFFFFF', fg: '#1F2328', muted: '#656D76', rule: '#D8DEE4' },
    mist:  { name: '🌫️ Xám dịu', bg: '#F1F3F5', fg: '#212529', muted: '#5C646D', rule: '#CED4DA' },
    night: { name: '🌙 Ban đêm', bg: '#16181F', fg: '#E6E8EE', muted: '#9AA0AE', rule: '#2E3342' }
  };

  function stripOocForBook(md) {
    return String(md || '')
      .replace(/\((?:OOC|ooc|Out of Character)\s*[:：\-]?[\s\S]*?\)/g, '')
      .replace(/\[(?:OOC|ooc|Out of Character)\s*[:：\-]?[\s\S]*?\]/g, '')
      .replace(/^[ \t]*(?:\/ooc|\/\/).*$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function buildBookChapters(entries, chapEvery) {
    const per = Math.max(0, parseInt(chapEvery, 10) || 0);
    if (!per) return [{ title: '', items: entries }];
    const chapters = [];
    let cur = [], aiCount = 0;
    for (const e of entries) {
      cur.push(e);
      if (!e.isUser) {
        aiCount++;
        if (aiCount >= per) {
          chapters.push({ title: `Chương ${chapters.length + 1}`, items: cur });
          cur = [];
          aiCount = 0;
        }
      }
    }
    if (cur.length) chapters.push({ title: `Chương ${chapters.length + 1}`, items: cur });
    return chapters.length ? chapters : [{ title: '', items: entries }];
  }

  function exportBookAsTxt(title, author, chapters, names, showSpeaker) {
    const safeTitle = title.trim() || 'Truyen_Grimoire';
    const lines = [safeTitle.toUpperCase()];
    if (author.trim()) lines.push(author.trim());
    lines.push('='.repeat(36), '');
    chapters.forEach(ch => {
      if (ch.title) lines.push('', `--- ${ch.title} ---`, '');
      ch.items.forEach(e => {
        if (showSpeaker) lines.push(`[${e.isUser ? names.u : names.a}]`);
        lines.push(e.md, '');
      });
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const fname = safeTitle.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 60) + '.txt';
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: fname, style: 'display:none;' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(`📝 Đã tải file ${fname}!`);
  }

  function exportBookAsEpub(title, author, chapters, names, opts) {
    const safeTitle = title.trim() || 'Truyen_Grimoire';
    const uidStr = 'grim-' + Date.now();
    const paper = BOOK_PAPERS[opts.paper] || BOOK_PAPERS.cream;
    const font = BOOK_FONTS[opts.font] || BOOK_FONTS.serif;
    const showSpk = !opts.onlyModel;

    const css = `body{font-family:${font.css};font-size:${opts.size}pt;line-height:1.82;margin:1.1em;background:${paper.bg};color:${paper.fg}}
.hdr{margin:0 0 1.4em;padding-bottom:.8em;border-bottom:1px solid ${paper.rule}}
.hdr h1{font-size:1.45em;margin:0 0 .25em}.hdr p{font-size:.9em;color:${paper.muted};margin:0;text-indent:0}
h2.ch{font-size:1.25em;margin:1.2em 0 .8em;padding-bottom:.3em;border-bottom:1px dashed ${paper.rule}}
.spk{font-weight:bold;font-size:.82em;letter-spacing:.05em;color:${paper.muted};margin:1.1em 0 .35em;text-transform:uppercase}
p{text-indent:1.2em;margin:0 0 .85em;text-align:justify}
.sep{text-align:center;color:${paper.muted};margin:1.3em 0}`;

    const files = [
      { name: 'mimetype', data: 'application/epub+zip' },
      { name: 'META-INF/container.xml', data: `<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>` },
      { name: 'OEBPS/style.css', data: css }
    ];
    const manifestItems = [
      '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
      '<item id="css" href="style.css" media-type="text/css"/>'
    ];
    const spineItems = [];
    const navPoints = [];

    chapters.forEach((ch, ci) => {
      const chId = `ch${ci + 1}`;
      const chHref = `${chId}.xhtml`;
      const chLabel = ch.title || safeTitle;
      const headBlock = ci === 0
        ? `<div class="hdr"><h1>${escXml(safeTitle)}</h1>${author.trim() ? `<p>${escXml(author)}</p>` : ''}</div>`
        : '';
      const chHeading = ch.title ? `<h2 class="ch">${escXml(ch.title)}</h2>` : '';
      const bodyHtml = ch.items.map((e, i) => {
        const who = e.isUser ? names.u : names.a;
        const lbl = showSpk ? `<div class="spk">${escXml(who)}</div>` : '';
        return `<section>${lbl}${mdToBookHtml(e.md)}</section>${i < ch.items.length - 1 ? '<div class="sep">✦</div>' : ''}`;
      }).join('\n');

      const xhtml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="vi">
<head><meta charset="UTF-8"/><title>${escXml(chLabel)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>${headBlock}${chHeading}${bodyHtml}</body></html>`;

      files.push({ name: `OEBPS/${chHref}`, data: xhtml });
      manifestItems.push(`<item id="${chId}" href="${chHref}" media-type="application/xhtml+xml"/>`);
      spineItems.push(`<itemref idref="${chId}"/>`);
      navPoints.push(`<navPoint id="n${ci + 1}" playOrder="${ci + 1}"><navLabel><text>${escXml(chLabel)}</text></navLabel><content src="${chHref}"/></navPoint>`);
    });

    const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${escXml(safeTitle)}</dc:title>
    <dc:creator>${escXml(author)}</dc:creator>
    <dc:language>vi</dc:language>
    <dc:identifier id="BookId">${uidStr}</dc:identifier>
  </metadata>
  <manifest>${manifestItems.join('\n')}</manifest>
  <spine toc="ncx">${spineItems.join('\n')}</spine>
</package>`;

    const ncx = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="${uidStr}"/></head>
  <docTitle><text>${escXml(safeTitle)}</text></docTitle>
  <navMap>${navPoints.join('\n')}</navMap>
</ncx>`;

    files.push({ name: 'OEBPS/content.opf', data: opf }, { name: 'OEBPS/toc.ncx', data: ncx });

    const blob = makeZipBlob(files, 'application/epub+zip');
    const fname = safeTitle.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 60) + '.epub';
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: fname, style: 'display:none;' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(`📚 Đã tải file ${fname}!`);
  }

  function exportBookAsPdf(title, author, chapters, names, opts, preWin) {
    const safeTitle = title.trim() || 'Truyen_Grimoire';
    const paper = BOOK_PAPERS[opts.paper] || BOOK_PAPERS.cream;
    const font = BOOK_FONTS[opts.font] || BOOK_FONTS.serif;
    const showSpk = !opts.onlyModel;

    const bodyHtml = chapters.map((ch, ci) => {
      const chHeading = ch.title ? `<h2 class="ch${ci > 0 ? ' brk' : ''}">${escXml(ch.title)}</h2>` : '';
      const segs = ch.items.map((e, i) => {
        const who = e.isUser ? names.u : names.a;
        const lbl = showSpk ? `<div class="spk">${escXml(who)}</div>` : '';
        return `<section>${lbl}${mdToBookHtml(e.md)}</section>${i < ch.items.length - 1 ? '<div class="sep">✦</div>' : ''}`;
      }).join('\n');
      return chHeading + segs;
    }).join('\n');

    const htmlDoc = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><title>${escXml(safeTitle)}</title>
<style>
  @page { margin: 18mm 16mm; }
  body { font-family: ${font.css}; font-size: ${opts.size}pt; line-height: 1.82; color: ${paper.fg}; max-width: 720px; margin: 0 auto; padding: 24px 18px; background: ${paper.bg}; }
  .hdr { margin: 0 0 24px; padding-bottom: 12px; border-bottom: 1.5px solid ${paper.rule}; }
  .hdr h1 { font-size: 19pt; margin: 0 0 4px; }
  .hdr p { font-size: 10.5pt; color: ${paper.muted}; margin: 0; text-indent: 0; }
  h2.ch { font-size: 14.5pt; margin: 26px 0 12px; padding-bottom: 4px; border-bottom: 1px dashed ${paper.rule}; }
  h2.ch.brk { page-break-before: always; break-before: page; }
  .spk { font-family: system-ui, sans-serif; font-size: 9pt; font-weight: 700; letter-spacing: .06em; color: ${paper.muted}; margin: 16px 0 5px; text-transform: uppercase; }
  p { margin: 0 0 10px; text-align: justify; }
  .sep { text-align: center; color: ${paper.muted}; margin: 16px 0; }
  .no-print { position: sticky; top: 0; background: #22202A; color: #fff; padding: 10px 14px; border-radius: 10px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; font-family: system-ui, sans-serif; font-size: 13px; }
  .no-print button { background: #e2c275; color: #1a1410; border: 0; border-radius: 8px; padding: 6px 14px; font-weight: 700; cursor: pointer; }
  @media print { .no-print { display: none !important; } body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style></head><body>
  <div class="no-print"><span>📖 Chọn <b>Lưu dưới dạng PDF</b> trong hộp thoại in</span><button onclick="window.print()">🖨️ Lưu PDF</button></div>
  <div class="hdr"><h1>${escXml(safeTitle)}</h1>${author.trim() ? `<p>${escXml(author)}</p>` : ''}</div>
  ${bodyHtml}
</body></html>`;

    const w = (preWin && !preWin.closed) ? preWin : window.open('', '_blank');
    if (w) {
      w.document.open(); w.document.write(htmlDoc); w.document.close();
      setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 450);
      showToast('📄 Đã mở bản in sách — chọn Lưu thành PDF!');
    } else {
      const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = h('a', { href: url, download: safeTitle.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 60) + '_Sach.html' });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      showToast('📄 Trình duyệt chặn popup — đã tải bản HTML (mở lên rồi In → PDF)!');
    }
  }

  let exportModal = null;
  function openExportBookModal() {
    if (exportModal) exportModal.remove();
    const names = getCurrentNames();
    const totalTurns = Math.max(1, document.querySelectorAll('ms-chat-turn').length);
    let onlyModel = false;
    let fromTurn = 1, toTurn = totalTurns;
    let cleanOoc = CFG.bookCleanOoc !== false;
    let chapEvery = typeof CFG.bookChapEvery === 'number' ? CFG.bookChapEvery : 6;
    let bookFont = BOOK_FONTS[CFG.bookFont] ? CFG.bookFont : 'serif';
    let bookSize = CFG.bookSize || 13.5;
    let bookPaper = BOOK_PAPERS[CFG.bookPaper] ? CFG.bookPaper : 'cream';

    const titleInp = h('input', { className: 'grim-input', value: getSavedChatTitle() || names.a || 'Truyện Grimoire', placeholder: 'Tên truyện...' });
    const authorInp = h('input', { className: 'grim-input', value: `${names.u} & ${names.a}`, placeholder: 'Tác giả / Nhân vật (có thể bỏ trống)...' });
    const fromInp = h('input', { type: 'number', className: 'grim-input', min: 1, max: totalTurns, value: fromTurn, on: { input: e => { fromTurn = clamp(parseInt(e.target.value, 10) || 1, 1, totalTurns); } } });
    const toInp = h('input', { type: 'number', className: 'grim-input', min: 1, max: totalTurns, value: toTurn, on: { input: e => { toTurn = clamp(parseInt(e.target.value, 10) || totalTurns, 1, totalTurns); } } });
    const chapSel = h('select', { className: 'grim-select', on: { change: e => { chapEvery = parseInt(e.target.value, 10) || 0; CFG.bookChapEvery = chapEvery; saveCfg(); } } },
      ...[
        [0, 'Một mạch (không chia chương)'],
        [3, 'Chia chương mỗi 3 lượt AI'],
        [6, 'Chia chương mỗi 6 lượt AI'],
        [10, 'Chia chương mỗi 10 lượt AI'],
        [15, 'Chia chương mỗi 15 lượt AI']
      ].map(([v, lbl]) => h('option', { value: String(v), selected: chapEvery === v, textContent: lbl }))
    );
    const fontSel = h('select', { className: 'grim-select', on: { change: e => { bookFont = e.target.value; CFG.bookFont = bookFont; saveCfg(); } } },
      ...Object.entries(BOOK_FONTS).map(([k, o]) => h('option', { value: k, selected: bookFont === k, textContent: 'Font: ' + o.name }))
    );
    const sizeSel = h('select', { className: 'grim-select', on: { change: e => { bookSize = parseFloat(e.target.value) || 13.5; CFG.bookSize = bookSize; saveCfg(); } } },
      ...[12, 13.5, 15, 16.5].map(sz => h('option', { value: String(sz), selected: bookSize === sz, textContent: `Cỡ chữ: ${sz}pt` }))
    );
    const paperSel = h('select', { className: 'grim-select', on: { change: e => { bookPaper = e.target.value; CFG.bookPaper = bookPaper; saveCfg(); } } },
      ...Object.entries(BOOK_PAPERS).map(([k, o]) => h('option', { value: k, selected: bookPaper === k, textContent: o.name }))
    );
    const onlyCb = h('input', { type: 'checkbox', checked: onlyModel, on: { change: e => { onlyModel = e.target.checked; } } });
    const oocCb = h('input', { type: 'checkbox', checked: cleanOoc, on: { change: e => { cleanOoc = e.target.checked; CFG.bookCleanOoc = cleanOoc; saveCfg(); } } });
    let expStop = false;
    const progFill = h('i', {});
    const progWrap = h('div', { className: 'grim-th-prog', style: 'display:none;' }, progFill);
    const stopExpBtn = h('button', {
      className: 'grim-btn', style: 'display:none;width:100%;', type: 'button', textContent: '⏹ Dừng xuất sách',
      on: { click: () => { expStop = true; } }
    });
    const statusEl = h('div', { style: 'font-size:11px;opacity:0.86;' }, `Phiên hiện có ${totalTurns} lượt. Chọn PDF, EPUB hoặc TXT để xuất gọn sạch (không bìa thừa).`);

    const runExport = async fmt => {
      if (thBusy) return;
      if (isModelGenerating()) { showToast('AI đang viết — đợi xong rồi xuất sách nhé!'); return; }
      expStop = false;
      // Mở sẵn tab in PDF ngay trong sự kiện chạm tay để iOS Safari / Android Chrome không chặn popup
      let preWin = null;
      if (fmt === 'pdf') {
        try {
          preWin = window.open('', '_blank');
          if (preWin) {
            preWin.document.open();
            preWin.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><title>Đang gom sách...</title><style>body{font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:90vh;background:#171526;color:#f2effa;text-align:center;padding:24px}</style></head><body><div><h2>📖 Đang gom nội dung truyện...</h2><p>Vui lòng giữ tab này mở, bản in PDF sẽ hiện ngay khi quét xong.</p></div></body></html>');
            preWin.document.close();
          }
        } catch (err) { preWin = null; }
      }
      progWrap.style.display = '';
      stopExpBtn.style.display = '';
      progFill.style.width = '5%';
      statusEl.textContent = 'Đang quét nội dung phiên chat...';
      try {
        const lo = Math.min(fromTurn, toTurn) - 1;
        const hi = Math.max(fromTurn, toTurn) - 1;
        const rawEntries = await collectStoryTurnsForExport(onlyModel, lo, hi, (pct, cnt) => {
          progFill.style.width = pct + '%';
          statusEl.textContent = `Đang gom nội dung: ${pct}% (${cnt} đoạn)...`;
        }, () => expStop);
        if (expStop || rawEntries === null) {
          if (preWin && !preWin.closed) preWin.close();
          statusEl.textContent = '⏹ Đã dừng xuất sách.';
          return;
        }
        const filtered = [];
        for (const e of rawEntries) {
          if (e.idx < lo || e.idx > hi) continue;
          const cleaned = cleanOoc ? stripOocForBook(e.md) : e.md;
          if (!cleaned) continue;
          filtered.push({ ...e, md: cleaned });
        }
        if (!filtered.length) {
          if (preWin && !preWin.closed) preWin.close();
          statusEl.textContent = 'Không có đoạn truyện nào khớp khoảng lượt đã chọn!';
          return;
        }
        const chapters = buildBookChapters(filtered, chapEvery);
        const words = filtered.reduce((s, e) => s + e.md.split(/\s+/).filter(Boolean).length, 0);
        const estPages = Math.max(1, Math.round(words / 260));
        statusEl.textContent = `✓ ${chapters.length} chương · ${words.toLocaleString('vi-VN')} từ (≈ ${estPages} trang) — đang xuất ${fmt.toUpperCase()}...`;
        const opts = { font: bookFont, size: bookSize, paper: bookPaper, onlyModel };
        if (fmt === 'txt') exportBookAsTxt(titleInp.value, authorInp.value, chapters, names, !onlyModel);
        else if (fmt === 'epub') exportBookAsEpub(titleInp.value, authorInp.value, chapters, names, opts);
        else exportBookAsPdf(titleInp.value, authorInp.value, chapters, names, opts, preWin);
      } catch (e) {
        if (preWin && !preWin.closed) preWin.close();
        statusEl.textContent = '⚠️ Lỗi khi xuất sách: ' + (e.message || e);
      } finally {
        progWrap.style.display = 'none';
        stopExpBtn.style.display = 'none';
      }
    };

    exportModal = h('div', { className: 'grim-submodal-backdrop open', 'data-pico': '1' },
      h('div', { className: 'grim-book-shell', style: 'width:min(440px,95vw);' },
        h('div', { className: 'grim-book-cover' },
          h('div', { className: 'grim-book-page' },
            h('div', { className: 'grim-page-head' },
              h('span', {}, '📚 Đóng Sách (PDF · EPUB · TXT)'),
              h('button', { className: 'grim-close-x', textContent: '✕', on: { click: () => exportModal.remove() } })
            ),
            h('div', { className: 'grim-page-body' },
              h('div', { className: 'grim-card', style: 'display:flex;flex-direction:column;gap:7px;' },
                h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:6px;' },
                  h('label', { style: 'font-size:10.5px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:2px;' }, 'Tên truyện'), titleInp),
                  h('label', { style: 'font-size:10.5px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:2px;' }, 'Tác giả / Nhân vật'), authorInp)
                ),
                h('div', { style: 'display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:end;' },
                  h('label', { style: 'font-size:10.5px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:2px;' }, 'Từ lượt'), fromInp),
                  h('span', { style: 'padding-bottom:6px;font-weight:800;' }, '→'),
                  h('label', { style: 'font-size:10.5px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:2px;' }, 'Đến lượt'), toInp)
                ),
                chapSel,
                h('div', { style: 'display:grid;grid-template-columns:1.25fr 0.75fr;gap:6px;' }, fontSel, sizeSel),
                paperSel,
                h('label', { style: 'display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;cursor:pointer;' }, onlyCb, h('span', {}, 'Chỉ xuất truyện AI (ẩn lượt của bạn)')),
                h('label', { style: 'display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;cursor:pointer;' }, oocCb, h('span', {}, 'Tự lọc dòng OOC / ghi chú thừa')),
                progWrap,
                stopExpBtn,
                statusEl
              )
            ),
            h('div', { className: 'grim-page-foot' },
              h('button', { className: 'grim-btn on', style: 'flex:1;', type: 'button', textContent: '📄 PDF', on: { click: () => runExport('pdf') } }),
              h('button', { className: 'grim-save-btn', style: 'flex:1;', type: 'button', textContent: '📚 EPUB', on: { click: () => runExport('epub') } }),
              h('button', { className: 'grim-btn', style: 'flex:0.7;', type: 'button', textContent: '📝 TXT', on: { click: () => runExport('txt') } })
            )
          )
        )
      )
    );
    exportModal.addEventListener('pointerdown', e => { if (e.target === exportModal) exportModal.remove(); });
    document.body.append(exportModal);
  }

  // ----- GÓP Ý & BÁO LỖI + COPY THÔNG SỐ MÁY -----
  function buildDiagnosticsText() {
    const turns = Array.from(document.querySelectorAll('ms-chat-turn'));
    const uCnt = turns.filter(t => t.classList.contains('pico-user')).length;
    const thCnt = turns.filter(t => t.classList.contains('pico-thought-only')).length;
    const mCnt = turns.length - uCnt - thCnt;
    const tokEl = document.querySelector('[data-pico-pc="topbar"], ms-toolbar, header');
    const tokMatch = tokEl ? (tokEl.textContent || '').match(/[\d,.]+\s*tokens?/i) : null;
    const ua = navigator.userAgent || '';
    const isMob = /Android|iPhone|iPad|Mobile/i.test(ua);
    const lines = [
      `=== GRIMOIRE VN DIAGNOSTICS (${GRIM_AUTHOR}) ===`,
      `Version: v${APP_VER}`,
      `Device: ${isMob ? 'Mobile' : 'Desktop'} | Viewport: ${window.innerWidth}x${window.innerHeight} | DPR: ${(window.devicePixelRatio || 1).toFixed(2)}`,
      `UA: ${ua.slice(0, 140)}`,
      `Path: ${location.pathname.replace(/\/prompts\/[^/?#]+/, '/prompts/<id>')}`,
      `Tokens: ${tokMatch ? tokMatch[0] : 'N/A'}`,
      `Turns: total=${turns.length} (user=${uCnt}, model=${mCnt}, thoughtOnly=${thCnt})`,
      `Theme: ${CFG.theme} | Mode: ${CFG.mode} (dark=${isDarkActive()}) | Opacity: ${Math.round(CFG.opacity * 100)}%`,
      `CastPos: ${CFG.castPos} | Zen: ${CFG.zenMode} | AntiLag: ${CFG.antiLag} (keep=${CFG.antiLagKeep}) | PiP: ${isPiPActive()}`,
      `DOM: topbar=${!!document.querySelector('[data-pico-pc="topbar"]')} leftnav=${!!document.querySelector('[data-pico-pc="leftnav"]')} rightpanel=${!!document.querySelector('[data-pico-pc="rightpanel"]')} input=${!!findActiveInput()}`,
      `CustomBg: ${CUSTOM_BG ? 'yes' : 'no'} | PresetBg: ${CFG.bgPreset} | FX: ${CFG.fxEnabled ? CFG.fxList.join(',') : 'off'}`
    ];
    return lines.join('\n');
  }

  let feedbackModal = null;
  function openFeedbackModal() {
    if (feedbackModal) feedbackModal.remove();
    const diagTxt = buildDiagnosticsText();
    const diagBox = h('textarea', {
      className: 'grim-input', readOnly: true, rows: 7,
      style: 'font-family:var(--font-code);font-size:10px;line-height:1.45;resize:none;white-space:pre;overflow:auto;'
    });
    diagBox.value = diagTxt;

    feedbackModal = h('div', { className: 'grim-submodal-backdrop open', 'data-pico': '1' },
      h('div', { className: 'grim-book-shell', style: 'width:min(440px,95vw);' },
        h('div', { className: 'grim-book-cover' },
          h('div', { className: 'grim-book-page' },
            h('div', { className: 'grim-page-head' },
              h('span', {}, `💌 Góp ý & Báo lỗi · ${GRIM_AUTHOR}`),
              h('button', { className: 'grim-close-x', textContent: '✕', on: { click: () => feedbackModal.remove() } })
            ),
            h('div', { className: 'grim-page-body' },
              h('div', { className: 'grim-card', style: 'display:flex;flex-direction:column;gap:8px;' },
                h('div', { style: 'font-size:11.5px;line-height:1.5;' },
                  'Gặp lỗi giao diện hoặc muốn góp ý tính năng? Bấm ',
                  h('strong', {}, 'Copy thông số máy'),
                  ' bên dưới (không chứa nội dung truyện) rồi dán vào biểu mẫu để ',
                  h('strong', {}, GRIM_AUTHOR),
                  ' kiểm tra nhanh nhất nhé!'
                ),
                diagBox
              )
            ),
            h('div', { className: 'grim-page-foot' },
              h('button', {
                className: 'grim-btn on', style: 'flex:1;', type: 'button', textContent: '📋 Copy thông số',
                on: { click: () => copyTextSafe(diagTxt, '✓ Đã copy thông số máy — dán vào biểu mẫu nhé!') }
              }),
              h('a', {
                className: 'grim-save-btn', href: GRIM_FEEDBACK_URL, target: '_blank', rel: 'noopener noreferrer',
                style: 'flex:1;text-align:center;text-decoration:none;display:inline-block;'
              }, '📝 Mở biểu mẫu ↗')
            )
          )
        )
      )
    );
    feedbackModal.addEventListener('pointerdown', e => { if (e.target === feedbackModal) feedbackModal.remove(); });
    document.body.append(feedbackModal);
  }

  // ==================== 16. HIỆU ỨNG PIXEL 30 FPS ====================
  function initPixelEffects() {
    const cv = h('canvas', { id: 'grim-fx-canvas' });
    document.documentElement.append(cv);
    const ctx = cv.getContext('2d', { alpha: true });
    let W = window.innerWidth, H = window.innerHeight;
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W; cv.height = H;
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const R = Math.random;

    const DEFS = {
      star: {
        n: 12,
        make: f => ({ x: R() * W, y: f ? R() * H : -14, s: 2, vy: 0.45 + R() * 0.45, vx: (R() - 0.5) * 0.2, a: 0.45 + R() * 0.35 }),
        upd: o => { o.x += o.vx; o.y += o.vy; return o.y < H + 14; },
        draw: (o, P) => {
          const x = Math.round(o.x), y = Math.round(o.y), s = o.s;
          ctx.globalAlpha = o.a; ctx.fillStyle = P.acc;
          ctx.fillRect(x, y - s * 2, s, s * 5); ctx.fillRect(x - s * 2, y, s * 5, s);
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, s, s);
        }
      },
      flower: {
        n: 9,
        make: f => ({ x: R() * W, y: f ? R() * H : -18, s: 2, vy: 0.4 + R() * 0.35, ph: R() * 6.28, isLeaf: R() > 0.58, a: 0.5 + R() * 0.3 }),
        upd: o => { o.ph += 0.03; o.x += Math.sin(o.ph) * 0.35; o.y += o.vy; return o.y < H + 18; },
        draw: o => {
          const x = Math.round(o.x), y = Math.round(o.y), s = o.s;
          ctx.globalAlpha = o.a;
          if (o.isLeaf) {
            ctx.fillStyle = '#86EFAC';
            ctx.fillRect(x - s, y, s * 3, s); ctx.fillRect(x, y - s, s * 2, s); ctx.fillRect(x - s * 2, y + s, s * 2, s);
          } else {
            ctx.fillStyle = '#F9A8D4';
            ctx.fillRect(x - s, y - s * 2, s * 2, s); ctx.fillRect(x - s, y + s, s * 2, s);
            ctx.fillRect(x - s * 2, y - s, s, s * 2); ctx.fillRect(x + s, y - s, s, s * 2);
            ctx.fillStyle = '#FEF08A'; ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s);
          }
        }
      },
      firefly: {
        n: 11,
        make: () => ({ x: R() * W, y: R() * H, s: 2, ph: R() * 6.28, spd: 0.035 + R() * 0.03, a: 0.35 + R() * 0.5 }),
        upd: o => { o.ph += o.spd; o.x += Math.sin(o.ph) * 0.4; o.y += Math.cos(o.ph * 0.7) * 0.25; return true; },
        draw: o => {
          const x = Math.round(o.x), y = Math.round(o.y);
          const pulse = 0.3 + 0.7 * Math.pow(Math.sin(o.ph), 2);
          ctx.globalAlpha = o.a * pulse;
          ctx.fillStyle = '#FDE68A'; ctx.fillRect(x - 2, y, 6, 2); ctx.fillRect(x, y - 2, 2, 6);
          ctx.fillStyle = '#FFFBEB'; ctx.fillRect(x, y, 2, 2);
        }
      },
      paw: {
        n: 7,
        make: f => ({ x: R() * W, y: f ? R() * H : -20, s: 2, vy: 0.35 + R() * 0.3, a: 0.38 + R() * 0.28 }),
        upd: o => { o.y += o.vy; o.x += Math.sin(o.y * 0.015) * 0.2; return o.y < H + 20; },
        draw: (o, P) => {
          const x = Math.round(o.x), y = Math.round(o.y), s = o.s;
          ctx.globalAlpha = o.a; ctx.fillStyle = P.acc;
          ctx.fillRect(x - s, y, s * 3, s * 2);
          ctx.fillRect(x - s * 3, y - s * 2, s * 1.5, s * 1.5);
          ctx.fillRect(x - s * 0.5, y - s * 3, s * 1.5, s * 1.5);
          ctx.fillRect(x + s * 2, y - s * 2, s * 1.5, s * 1.5);
        }
      },
      snow: {
        n: 14,
        make: f => ({ x: R() * W, y: f ? R() * H : -16, s: 2, vy: 0.55 + R() * 0.45, sway: R() * 6.28, a: 0.5 + R() * 0.3 }),
        upd: o => { o.sway += 0.03; o.x += Math.sin(o.sway) * 0.28; o.y += o.vy; return o.y < H + 16; },
        draw: o => {
          const x = Math.round(o.x), y = Math.round(o.y), s = o.s;
          ctx.globalAlpha = o.a; ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x, y - s, s, s * 3); ctx.fillRect(x - s, y, s * 3, s);
        }
      },
      bubble: {
        n: 10,
        make: f => ({ x: R() * W, y: f ? R() * H : H + 18, s: 2, vy: -(0.45 + R() * 0.4), sway: R() * 6.28, a: 0.4 + R() * 0.3 }),
        upd: o => { o.sway += 0.035; o.x += Math.sin(o.sway) * 0.3; o.y += o.vy; return o.y > -20; },
        draw: (o, P) => {
          const x = Math.round(o.x), y = Math.round(o.y), s = o.s;
          ctx.globalAlpha = o.a; ctx.fillStyle = P.pri;
          ctx.fillRect(x - s, y - s * 2, s * 3, s); ctx.fillRect(x - s, y + s * 2, s * 3, s);
          ctx.fillRect(x - s * 2, y - s, s, s * 3); ctx.fillRect(x + s * 2, y - s, s, s * 3);
        }
      }
    };

    const pools = {};
    let lastFrameTime = 0;
    const FPS_INTERVAL = 1000 / 30;

    (function loop(now) {
      requestAnimationFrame(loop);
      if (document.hidden || !CFG.fxEnabled || !CFG.fxList.length) return;
      if (Date.now() - lastScrollTs < 320) return;
      if (now - lastFrameTime < FPS_INTERVAL) return;
      lastFrameTime = now;

      ctx.clearRect(0, 0, W, H);
      const P = getPalette();
      for (const k of CFG.fxList) {
        const d = DEFS[k];
        if (!d) continue;
        const count = Math.max(2, Math.min(28, Math.round(d.n * CFG.fxDensity)));
        const pl = pools[k] || (pools[k] = []);
        while (pl.length < count) pl.push(d.make(true));
        if (pl.length > count) pl.length = count;
        for (let i = 0; i < pl.length; i++) {
          if (d.upd(pl[i])) d.draw(pl[i], P);
          else pl[i] = d.make(false);
        }
      }
    })(0);
  }

  // ==================== 17. BẢNG ĐIỀU KHIỂN DẠNG CUỐN SỔ TAY PIXEL ====================
  let styleNode = null;
  const loadedFonts = new Set();

  function loadGoogleFont(q) {
    if (!q || loadedFonts.has(q)) return;
    loadedFonts.add(q);
    const link = h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap' });
    (document.head || document.documentElement).append(link);
  }

  function loadAllPreviewFonts() {
    [...FONTS.body, ...FONTS.head, ...FONTS.code].forEach(f => loadGoogleFont(f.q));
  }

  function refreshAll() {
    _cachedPal = computePalette();
    if (!document.getElementById('grim-bg-layer')) {
      document.documentElement.prepend(h('div', { id: 'grim-bg-layer', 'data-pico': '1', 'aria-hidden': 'true' }));
    }
    loadGoogleFont(getFontObj('body', CFG.bodyFont).q);
    loadGoogleFont(getFontObj('head', CFG.headFont).q);
    loadGoogleFont(getFontObj('code', CFG.codeFont).q);
    if (!styleNode) {
      styleNode = h('style', { id: 'grim-classic-vn-css' });
      (document.head || document.documentElement).append(styleNode);
    }
    applyPerfAttrs();
    styleNode.textContent = buildMasterCSS();
  }

  function buildGrimoireModal() {
    let activeTab = 'tab1';
    const backdrop = h('div', { id: 'grim-modal-backdrop', 'data-pico': '1' });
    const pageTitle = h('span', {}, '📖 Trang 1 · Ảnh Nền & Bộ Màu');
    const bodyBox = h('div', { className: 'grim-page-body' });

    const tabMeta = [
      ['tab1', '🎨', 'Nền', '📖 Trang 1 · Ảnh Nền & Bộ Màu'],
      ['tab2', '🪪', 'VN', '🪪 Trang 2 · Nhân Vật Visual Novel'],
      ['tab3', '🔤', 'Chữ', '🔤 Trang 3 · Font Gốc, Màu Chữ & Nhấn Mạnh'],
      ['tab4', '✨', 'Tiện', '✨ Trang 4 · Giảm Nhẹ & Tiện Ích'],
      ['tabAudio', '🔊', 'Âm', '🔊 Âm Thanh, Âm Lượng & Giọng Đọc (TTS)']
    ];
    const sideBtns = {};
    tabMeta.forEach(([key, ico, lbl], idx) => {
      sideBtns[key] = h('button', {
        className: 'grim-side-tab' + (key === activeTab ? ' active' : ''),
        'data-idx': String(idx), type: 'button', title: lbl,
        on: { click: () => switchTab(key) }
      }, h('span', {}, ico), h('small', {}, lbl));
    });

    function switchTab(k) {
      activeTab = k;
      if (k === 'tab3') loadAllPreviewFonts();
      const found = tabMeta.find(x => x[0] === k);
      if (found) pageTitle.textContent = found[3];
      Object.entries(sideBtns).forEach(([key, b]) => b.classList.toggle('active', key === k));
      renderPage();
    }

    function makeStepperRow(label, getVal, setVal, min, max, step, fmt) {
      const badge = h('span', { className: 'grim-badge' }, fmt(getVal()));
      const slider = h('input', {
        type: 'range', min, max, step, value: getVal(),
        style: 'flex:1;min-width:0;width:100%;margin:0;accent-color:#8B7EC8;',
        on: { input: e => { setVal(parseFloat(e.target.value)); badge.textContent = fmt(getVal()); } }
      });
      const nudge = delta => {
        const next = clamp(Math.round((getVal() + delta) * 100) / 100, min, max);
        setVal(next); slider.value = next; badge.textContent = fmt(next);
      };
      return h('div', { style: 'display:flex;flex-direction:column;gap:4px;margin-bottom:8px;width:100%;box-sizing:border-box;' },
        h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;font-weight:700;' },
          h('span', { style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, label),
          badge
        ),
        h('div', { style: 'display:flex;align-items:center;gap:6px;width:100%;min-width:0;' },
          h('button', { className: 'grim-step-btn', type: 'button', textContent: '−', on: { click: () => nudge(-step) } }),
          slider,
          h('button', { className: 'grim-step-btn', type: 'button', textContent: '+', on: { click: () => nudge(step) } })
        )
      );
    }

    function renderPage() {
      bodyBox.replaceChildren();
      const P = computePalette();
      const bookPage = P.dark ? '#171526' : '#FCF7EC';
      const bookLine = P.dark ? rgba(P.pri, 0.38) : rgba('#8C6A4A', 0.35);

      if (activeTab === 'tab1') {
        const curN = getCurrentNames();

        const demoOuter = h('div', { className: 'grim-live-demo' });
        const demoVn = h('div', { className: 'grim-demo-vn' },
          h('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-family:var(--font-display);font-size:10.5px;font-weight:700;' },
            h('span', { style: `color:${P.acc}` }, '◈ ' + curN.u),
            h('span', { style: `color:${P.pri}` }, curN.a + ' ✦')
          ),
          h('div', {}, 'Demo trực tiếp: ', h('strong', { style: `color:${P.boldCol}` }, 'Chữ đậm'), ' · ', h('span', { style: `color:${P.quoteCol}` }, '“Lời thoại”'), ' · ', h('code', { className: 'pico-inline-code' }, 'Code'))
        );
        demoOuter.append(
          h('div', { style: `position:absolute;top:5px;left:8px;font-family:var(--font-code);font-size:9px;font-weight:800;color:${P.muted};` }, '👁️ DEMO TRỰC TIẾP (Nền + Hộp thoại VN)'),
          demoVn
        );

        const updateLiveDemo = () => {
          const np = computePalette();
          const nsvg = getPixelSVGs(np);
          const nbg = getEffectiveBg(np, nsvg);
          demoOuter.style.backgroundColor = np.bgMain;
          demoOuter.style.backgroundImage = nbg.img;
          demoOuter.style.backgroundSize = nbg.size;
          demoOuter.style.backgroundPosition = nbg.pos;
          demoVn.style.background = rgba(np.bgCard, clamp(CFG.opacity * 0.72, 0.18, 0.88));
          demoVn.style.borderColor = np.acc;
          demoVn.style.color = np.text;
        };

        const randCombo = () => {
          const rHex = (sMin, sMax, lMin, lMax) => {
            const hVal = Math.floor(Math.random() * 360);
            const sVal = sMin + Math.floor(Math.random() * (sMax - sMin));
            const lVal = lMin + Math.floor(Math.random() * (lMax - lMin));
            const l = lVal / 100, a = sVal * Math.min(l, 1 - l) / 100;
            const f = n => {
              const k = (n + hVal / 30) % 12;
              return Math.round(255 * (l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1))).toString(16).padStart(2, '0');
            };
            return ('#' + f(0) + f(8) + f(4)).toUpperCase();
          };
          const dark = isDarkActive();
          CFG.custom = {
            p: rHex(45, 80, 55, 75),
            c: dark ? rHex(15, 30, 8, 14) : rHex(20, 45, 95, 98),
            s: dark ? rHex(18, 35, 13, 19) : rHex(25, 50, 89, 94),
            b: dark ? rHex(15, 30, 4, 9) : rHex(25, 45, 84, 90),
            a: rHex(50, 85, 55, 78)
          };
          CFG.customText = dark ? '#F4F3F8' : '#241F2E';
          CFG.customBold = dark ? rHex(55, 85, 70, 84) : rHex(55, 85, 32, 46);
          CFG.customCode = dark ? rHex(55, 85, 68, 82) : rHex(55, 85, 30, 44);
          CFG.customQuote = dark ? rHex(55, 85, 70, 84) : rHex(55, 85, 34, 48);
          CFG.customEm = dark ? rHex(55, 85, 70, 84) : rHex(55, 85, 34, 48);
          CFG.customMdBorder = CFG.custom.a;
          CFG.theme = 'custom';
          saveCfg(); refreshAll(); renderPage();
        };

        const bgFileInp = h('input', {
          type: 'file', accept: 'image/*', style: 'display:none;',
          on: {
            change: async e => {
              if (e.target.files?.[0]) {
                try { saveBg(await compressBgFile(e.target.files[0])); refreshAll(); renderPage(); }
                catch (err) { alert('Không đọc được tệp ảnh này.'); }
              }
            }
          }
        });

        const bgCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' },
            h('span', {}, '🖼️ NỀN DỰNG SẴN, TẢI ẢNH & ĐỘ TRONG SUỐT'),
            h('span', { style: 'font-size:9px;opacity:0.8;' }, CUSTOM_BG ? (/^https?:\/\//i.test(CUSTOM_BG) ? 'Ảnh từ link' : 'Ảnh từ máy') : 'Nền mặc định')
          ),
          h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:6px;' },
            Object.entries(PRESET_BGS).map(([k, obj]) =>
              h('button', {
                className: 'grim-btn' + (!CUSTOM_BG && CFG.bgPreset === k ? ' on' : ''),
                style: 'font-size:10.5px;padding:5px 6px;', textContent: obj.name,
                on: { click: () => { saveBg(''); CFG.bgPreset = k; saveCfg(); refreshAll(); renderPage(); } }
              })
            )
          ),
          h('div', { style: 'display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:6px;' },
            h('button', { className: 'grim-btn on', textContent: '📁 Tải ảnh nền từ máy...', on: { click: () => bgFileInp.click() } }),
            h('button', { className: 'grim-btn', textContent: '🗑️ Xóa ảnh', on: { click: () => { saveBg(''); refreshAll(); renderPage(); } } })
          ),
          (() => {
            const bgUrlInp = h('input', {
              className: 'grim-input',
              placeholder: '🔗 Hoặc dán link ảnh nền (URL)...',
              value: /^https?:\/\//i.test(CUSTOM_BG) ? CUSTOM_BG : '',
              on: {
                keydown: e => { if (e.key === 'Enter') applyBgUrl(); }
              }
            });
            const applyBgUrl = () => {
              const u = normImgUrl(bgUrlInp.value);
              if (!u) { showToast('⚠️ Link ảnh không hợp lệ (cần bắt đầu bằng https://...)'); return; }
              saveBg(u); refreshAll(); renderPage();
              showToast('✓ Đã đặt ảnh nền bằng link!');
            };
            return h('div', { style: 'display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:8px;' },
              bgUrlInp,
              h('button', { className: 'grim-btn on', type: 'button', textContent: '🔗 Áp dụng', on: { click: applyBgUrl } })
            );
          })(),
          !CUSTOM_BG && CFG.bgPreset === 'none' ? h('div', { style: 'margin-bottom:7px;' },
            h('select', {
              className: 'grim-select',
              on: { change: e => { CFG.bgPattern = e.target.value; saveCfg(); refreshAll(); updateLiveDemo(); } }
            }, ...Object.entries(BG_PATTERNS).map(([k, v]) => h('option', { value: k, selected: CFG.bgPattern === k, textContent: 'Họa tiết: ' + v })))
          ) : null,
          makeStepperRow('💧 Độ đục Box:', () => Math.round(CFG.opacity * 100), v => { CFG.opacity = v / 100; saveCfg(); refreshAll(); updateLiveDemo(); }, 0, 100, 5, v => v + '%'),
          makeStepperRow('🌫️ Độ hiện nền:', () => Math.round(CFG.bgOpacity * 100), v => { CFG.bgOpacity = v / 100; saveCfg(); refreshAll(); updateLiveDemo(); }, 0, 100, 5, v => v + '%'),
          makeStepperRow('🌒 Làm tối ảnh:', () => Math.round(CFG.bgDim * 100), v => { CFG.bgDim = v / 100; saveCfg(); refreshAll(); updateLiveDemo(); }, 0, 80, 5, v => v + '%'),
          bgFileInp
        );

        const themeCard = h('div', { className: 'grim-card' },
          demoOuter,
          h('div', { className: 'grim-card-title', style: 'margin-top:9px;' },
            h('span', {}, '🕯️ 17 BẢNG MÀU (TỰ ĐỔI THEO MÀN HÌNH TỐI / SÁNG)'),
            h('button', { className: 'grim-btn on', style: 'padding:2px 8px;font-size:10px;', textContent: '🎲 Random', on: { click: randCombo } })
          ),
          h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:6px;' },
            [['auto', '🌗 Tự động'], ['light', '☀️ Sáng'], ['dark', '🌙 Tối']].map(([m, lbl]) =>
              h('button', {
                className: 'grim-btn' + (CFG.mode === m ? ' on' : ''), textContent: lbl,
                on: { click: () => { CFG.mode = m; saveCfg(); refreshAll(); renderPage(); } }
              })
            )
          ),
          h('select', {
            className: 'grim-select',
            on: {
              change: e => {
                CFG.theme = e.target.value;
                if (CFG.theme !== 'custom') {
                  CFG.customText = ''; CFG.customBold = ''; CFG.customCode = '';
                  CFG.customQuote = ''; CFG.customEm = ''; CFG.customMdBorder = '';
                }
                saveCfg(); refreshAll(); renderPage();
              }
            }
          }, ...THEMES.map(t => h('option', { value: t.id, selected: CFG.theme === t.id, textContent: t.name })))
        );

        bodyBox.append(bgCard, themeCard);
      }

      if (activeTab === 'tab2') {
        const curN = getCurrentNames();
        const curA = getCurrentAvatars();
        const isDefName = (curN.u === NAMES_DEF.u && curN.a === NAMES_DEF.a);

        const inpU = h('input', { className: 'grim-input', placeholder: NAMES_DEF.u, value: curN.rawU, on: { input: e => setSessionName('u', e.target.value) } });
        const inpA = h('input', { className: 'grim-input', placeholder: NAMES_DEF.a, value: curN.rawA, on: { input: e => setSessionName('a', e.target.value) } });
        const chkDefName = h('input', {
          type: 'checkbox', checked: isDefName,
          on: { change: e => { if (e.target.checked) { const n = getCurrentNames(); NAMES_DEF = { u: n.u, a: n.a }; Store.set('picoY2K_names_def', NAMES_DEF); refreshAll(); updateVNPromptCast(); } } }
        });

        const makeAvCell = (role, label) => {
          const effUrl = role === 'u' ? curA.u : curA.a;
          const isDefAv = Boolean(effUrl && effUrl === AV_DEF[role]);
          const circle = h('div', { className: 'grim-av-circle' + (effUrl ? '' : ' is-empty'), style: effUrl ? `background-image:url("${effUrl}")` : '' });
          const fileInp = h('input', {
            type: 'file', accept: 'image/*', style: 'display:none;',
            on: { change: async e => { if (e.target.files?.[0]) { setSessionAvatar(role, await compressAvatarFile(e.target.files[0])); renderPage(); } } }
          });
          const chkDefAv = h('input', {
            type: 'checkbox', checked: isDefAv,
            on: { change: e => { const latest = getCurrentAvatars()[role]; AV_DEF[role] = (e.target.checked && latest) ? latest : ''; Store.set('picoY2K_av_def', AV_DEF); refreshAll(); updateVNPromptCast(); renderPage(); } }
          });
          return h('div', { className: 'grim-av-box' },
            circle,
            h('div', { style: 'font-family:var(--font-code);font-size:10.5px;font-weight:700;' }, label),
            h('div', { style: 'display:flex;gap:4px;flex-wrap:wrap;justify-content:center;' },
              h('button', { className: 'grim-btn', style: 'padding:5px 7px;font-size:10.5px;', textContent: 'Chọn ảnh', on: { click: () => fileInp.click() } }),
              h('button', {
                className: 'grim-btn', style: 'padding:5px 7px;font-size:10.5px;', textContent: '🔗 Link',
                on: {
                  click: () => {
                    const cur = /^https?:\/\//i.test(effUrl || '') ? effUrl : '';
                    const raw = prompt(`Dán link ảnh cho ${label} (URL https://...):`, cur);
                    if (raw === null) return;
                    const u = normImgUrl(raw);
                    if (!u) { showToast('⚠️ Link ảnh không hợp lệ!'); return; }
                    setSessionAvatar(role, u);
                    renderPage();
                    showToast(`✓ Đã cập nhật ${label} bằng link!`);
                  }
                }
              }),
              h('button', { className: 'grim-btn', style: 'padding:5px 7px;font-size:10.5px;', textContent: 'Xóa', on: { click: () => { setSessionAvatar(role, ''); if (AV_DEF[role]) { AV_DEF[role] = ''; Store.set('picoY2K_av_def', AV_DEF); } refreshAll(); updateVNPromptCast(); renderPage(); } } })
            ),
            h('label', { style: 'display:flex;align-items:center;gap:4px;font-size:10.5px;cursor:pointer;' }, chkDefAv, h('span', {}, 'Làm mặc định')),
            fileInp
          );
        };

        const castCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' }, '🪪 TÊN & AVATAR HỘP THOẠI VISUAL NOVEL'),
          h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;' },
            h('label', { style: 'font-size:11px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:3px;' }, 'Tên của bạn (User)'), inpU),
            h('label', { style: 'font-size:11px;font-weight:700;' }, h('span', { style: 'display:block;margin-bottom:3px;' }, 'Tên nhân vật (AI)'), inpA)
          ),
          h('label', { style: 'display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;cursor:pointer;margin-bottom:8px;' },
            chkDefName, h('span', {}, 'Dùng tên này làm mặc định cho mọi cuộc trò chuyện')
          ),
          h('div', { className: 'grim-av-grid' }, makeAvCell('u', 'Avatar User'), makeAvCell('a', 'Avatar AI')),
          h('div', { style: 'margin-top:10px;' },
            h('div', { style: 'font-size:10.5px;font-weight:800;margin-bottom:5px;opacity:0.85;' }, '📍 VỊ TRÍ HIỂN THỊ AVATAR & TÊN CHAT:'),
            h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;' },
              [['topbar', '📌 Thanh trên'], ['prompt', '💬 Ô nhập VN'], ['none', '🙈 Ẩn gọn']].map(([posId, lbl]) =>
                h('button', {
                  className: 'grim-btn' + (CFG.castPos === posId ? ' on' : ''), type: 'button', textContent: lbl,
                  on: { click: () => { CFG.castPos = posId; saveCfg(); refreshAll(); updateVNPromptCast(); renderPage(); } }
                })
              )
            )
          ),
          h('div', { style: 'margin-top:8px;' },
            h('button', {
              className: 'grim-btn' + (CFG.showTurnSpeakers ? ' on' : ''), style: 'width:100%;',
              textContent: CFG.showTurnSpeakers ? '👁️ Đang HIỆN nhãn tên nhỏ trên mỗi lượt truyện' : '🙈 Đang ẨN nhãn tên trên mỗi lượt truyện (chỉ giữ chữ thuần)',
              on: { click: () => { CFG.showTurnSpeakers = !CFG.showTurnSpeakers; saveCfg(); refreshAll(); renderPage(); } }
            })
          )
        );

        const profList = h('div', { style: 'display:flex;flex-direction:column;gap:5px;max-height:175px;overflow-y:auto;' });
        const fillProfiles = () => {
          profList.replaceChildren();
          if (!PROFILES.length) {
            profList.append(h('div', { style: 'font-size:11px;opacity:0.72;text-align:center;padding:8px 0;' }, 'Chưa lưu bộ hồ sơ nào — bấm “+ Lưu bộ hiện tại” để đổi 1 chạm khi chuyển truyện!'));
            return;
          }
          PROFILES.forEach((pf, idx) => {
            const avMini = h('span', {
              style: `width:26px;height:26px;border-radius:6px;flex:none;background-color:${bookPage};border:1.5px solid ${P.acc};background-size:cover;background-position:center;` + (pf.avA ? `background-image:url("${pf.avA}");` : '')
            });
            profList.append(h('div', {
              style: `display:flex;align-items:center;gap:7px;padding:6px 7px;border-radius:7px;border:1px solid ${bookLine};background:${bookPage};`
            },
              avMini,
              h('div', { style: 'flex:1;min-width:0;' },
                h('div', { style: 'font-size:11.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, pf.title),
                h('div', { style: 'font-size:9.5px;opacity:0.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, `${pf.u} ↔ ${pf.a}`)
              ),
              h('button', {
                className: 'grim-btn on', style: 'padding:3px 8px;font-size:10px;flex:none;', type: 'button', textContent: 'Dùng',
                on: {
                  click: () => {
                    const id = getChatId();
                    NAMES_MAP[id] = { u: pf.u || '', a: pf.a || '' };
                    AV_MAP[id] = { u: pf.avU || '', a: pf.avA || '' };
                    Store.set('picoY2K_names_map', NAMES_MAP);
                    Store.set('picoY2K_av_map', AV_MAP);
                    refreshAll(); updateVNPromptCast(); renderPage();
                    showToast(`✓ Đã áp dụng hồ sơ: ${pf.title}`);
                  }
                }
              }),
              h('button', {
                className: 'grim-btn', style: 'padding:3px 6px;font-size:10px;flex:none;', type: 'button', textContent: '✕',
                on: {
                  click: () => {
                    PROFILES.splice(idx, 1);
                    saveProfiles(); fillProfiles();
                  }
                }
              })
            ));
          });
        };
        fillProfiles();

        const profileCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' },
            h('span', {}, `📚 THƯ VIỆN HỒ SƠ (${PROFILES.length})`),
            h('button', {
              className: 'grim-btn on', style: 'padding:2px 8px;font-size:10px;', type: 'button', textContent: '+ Lưu bộ hiện tại',
              on: {
                click: () => {
                  const n = getCurrentNames();
                  const a = getCurrentAvatars();
                  const defTitle = `${n.a} & ${n.u}`;
                  const title = prompt('Đặt tên cho bộ hồ sơ này:', defTitle);
                  if (!title || !title.trim()) return;
                  PROFILES.unshift({ id: 'p' + Date.now(), title: title.trim().slice(0, 48), u: n.u, a: n.a, avU: a.u || '', avA: a.a || '' });
                  if (PROFILES.length > 24) PROFILES.length = 24;
                  saveProfiles(); renderPage();
                  showToast(`✓ Đã lưu hồ sơ: ${title.trim()}`);
                }
              }
            })
          ),
          profList
        );

        bodyBox.append(castCard, profileCard);
      }

      if (activeTab === 'tab3') {
        let fontTab = 'body';
        const fontListBox = h('div', { className: 'grim-font-list' });
        const fGroupBtns = {
          body: h('button', { className: 'grim-btn on', textContent: '📖 Font Đọc', on: { click: () => switchFontGroup('body') } }),
          head: h('button', { className: 'grim-btn', textContent: '✒️ Tiêu Đề', on: { click: () => switchFontGroup('head') } }),
          code: h('button', { className: 'grim-btn', textContent: '⌨️ Ô Code / MD', on: { click: () => switchFontGroup('code') } })
        };

        function renderFontButtons() {
          fontListBox.replaceChildren();
          const cfgKey = fontTab === 'body' ? 'bodyFont' : (fontTab === 'head' ? 'headFont' : 'codeFont');
          FONTS[fontTab].forEach(f => {
            const isSel = CFG[cfgKey] === f.id;
            fontListBox.append(
              h('button', {
                className: 'grim-font-item' + (isSel ? ' on' : ''),
                type: 'button',
                style: `font-family: ${f.stack} !important;`,
                on: {
                  click: () => {
                    CFG[cfgKey] = f.id;
                    saveCfg(); refreshAll(); renderFontButtons();
                  }
                }
              },
                h('span', { style: `font-family: ${f.stack} !important;` }, f.name),
                isSel ? h('span', { style: 'font-size:12px;' }, '✦') : null
              )
            );
          });
        }

        function switchFontGroup(g) {
          fontTab = g;
          Object.entries(fGroupBtns).forEach(([k, b]) => b.classList.toggle('on', k === g));
          renderFontButtons();
        }
        renderFontButtons();

        const previewBox = h('div', { className: 'grim-preview' },
          h('h4', { style: `margin:0 0 6px 0;font-family:var(--font-display);color:${P.boldCol};` }, '✦ Chương I · Dưới Ánh Trăng Bạc'),
          h('p', { style: 'margin:0 0 6px 0;' },
            h('span', { className: 'pico-quote' }, '“Cậu vẫn thức muộn như vậy sao?”'), ' ',
            h('strong', {}, 'Điểm nhấn quan trọng.'), ' ',
            h('em', {}, 'Gió đêm khẽ lay trang sách.')
          ),
          h('p', { style: 'margin:0;' }, 'Chữ nội dung tiếng Việt: ắ ằ ẳ ẵ ặ ơ ư đ · ', h('code', { className: 'pico-inline-code' }, 'status = "READY"'))
        );

        const fontCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' }, '🔤 CHỌN FONT CHỮ (TÊN HIỂN THỊ BẰNG FONT GỐC)'),
          h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:6px;' },
            fGroupBtns.body, fGroupBtns.head, fGroupBtns.code
          ),
          fontListBox,
          h('div', { style: 'margin-top:8px;' },
            makeStepperRow('🔠 Cỡ chữ:', () => CFG.fontSize, v => { CFG.fontSize = v; saveCfg(); refreshAll(); }, 11, 22, 0.5, v => v + 'px'),
            makeStepperRow('↕️ Giãn dòng:', () => CFG.lineHeight, v => { CFG.lineHeight = v; saveCfg(); refreshAll(); }, 1.3, 2.3, 0.05, v => v.toFixed(2)),
            makeStepperRow('↔️ Khoảng chữ:', () => CFG.letterSpacing || 0, v => { CFG.letterSpacing = v; saveCfg(); refreshAll(); }, -0.5, 2.5, 0.1, v => v.toFixed(1) + 'px')
          ),
          h('div', { style: 'margin-top:4px;' },
            h('select', {
              className: 'grim-select',
              on: { change: e => { CFG.emphStyle = e.target.value; saveCfg(); refreshAll(); renderPage(); } }
            }, ...Object.entries(EMPH_MODES).map(([k, v]) => h('option', { value: k, selected: CFG.emphStyle === k, textContent: 'Kiểu nhấn mạnh: ' + v })))
          ),
          previewBox
        );

        const DARK_SWATCHES = [
          '#FFFBFF', '#F1EDF7', '#E8FDFF', '#FFF7D6', '#F1DABF', '#F6E0B6',
          '#FFF2B2', '#FFE08A', '#E7CB9C', '#E0C58F', '#D9CBC2', '#A8C6E7',
          '#70C6E2', '#A6BCC9', '#BBCFFF', '#B9C0FF', '#C8B6FF', '#C6B6DD',
          '#E7C6FF', '#FFD6FF', '#F9B4CE', '#F28B82', '#E06C68', '#6EE7B7'
        ];
        const LIGHT_SWATCHES = [
          '#1E202C', '#362417', '#2A123F', '#3D1534', '#112250', '#3E4B8E',
          '#3C5070', '#364958', '#0F766E', '#2E6B52', '#5A7538', '#7F1D1A',
          '#9E3A5A', '#8C4F79', '#4B1F6F', '#5B459E', '#2D6A8E', '#745C4E',
          '#8A5A1E', '#9A4A2E', '#A63A66', '#6D559E', '#6B5E58', '#2C3533'
        ];

        function openSimpleColorPicker(cfgKey, curHex, labelTxt) {
          const oldCp = document.getElementById('grim-cp-modal');
          if (oldCp) oldCp.remove();
          const darkNow = isDarkActive();
          const swatches = darkNow ? DARK_SWATCHES : LIGHT_SWATCHES;
          let [curH, curS, curL] = hexToHsl(curHex || (darkNow ? '#F1EDF7' : '#241F2E'));
          // Ánh xạ thanh Đậm <-> Nhạt (0..100) trong ngưỡng luôn dễ đọc, không bao giờ mất màu thành đen/trắng
          const lMin = darkNow ? 58 : 22;
          const lMax = darkNow ? 91 : 52;
          let tonePct = clamp(Math.round(((curL - lMin) / Math.max(1, lMax - lMin)) * 100), 0, 100);
          let activeHex = (curHex || '#F1EDF7').toUpperCase();

          const prevSample = h('div', {
            style: `padding:10px 12px;border-radius:8px;text-align:center;font-size:14px;font-weight:700;background:${darkNow ? '#141320' : '#FAF6EE'};border:1.5px solid ${bookLine};color:${activeHex};`
          }, `Xem thử: ${labelTxt} · “Cậu vẫn ổn chứ?”`);

          const hexInp = h('input', {
            className: 'grim-input', value: activeHex, maxLength: 7, style: 'font-family:var(--font-code);text-transform:uppercase;text-align:center;',
            on: {
              input: e => {
                const v = e.target.value.trim();
                if (/^#[0-9A-Fa-f]{6}$/.test(v)) {
                  activeHex = v.toUpperCase();
                  const [nh, , nl] = hexToHsl(activeHex);
                  curH = nh; hueRng.value = curH;
                  tonePct = clamp(Math.round(((nl - lMin) / Math.max(1, lMax - lMin)) * 100), 0, 100);
                  toneRng.value = tonePct;
                  applyPicked(activeHex, false);
                }
              }
            }
          });

          const hueRng = h('input', {
            type: 'range', className: 'grim-cp-hue', min: 0, max: 359, value: curH,
            on: { input: e => { curH = parseInt(e.target.value, 10) || 0; computeFromSliders(); } }
          });

          const toneRng = h('input', {
            type: 'range', className: 'grim-cp-tone', min: 0, max: 100, value: tonePct,
            on: { input: e => { tonePct = parseInt(e.target.value, 10) || 0; computeFromSliders(); } }
          });

          const toneLabel = h('span', { style: 'font-family:var(--font-code);font-size:10px;opacity:0.85;' }, tonePct + '%');
          const swBtns = [];

          function updateToneTrack() {
            const cDeep = hslToHex(curH, darkNow ? 84 : 78, lMin);
            const cPastel = hslToHex(curH, darkNow ? 48 : 44, lMax);
            toneRng.style.setProperty('background', `linear-gradient(90deg, ${cDeep} 0%, ${cPastel} 100%)`, 'important');
          }

          function applyPicked(hex, syncInp = true) {
            activeHex = hex.toUpperCase();
            CFG[cfgKey] = activeHex;
            saveCfg();
            refreshAll();
            prevSample.style.color = activeHex;
            if (syncInp) hexInp.value = activeHex;
            toneLabel.textContent = tonePct + '%';
            updateToneTrack();
            swBtns.forEach(b => b.classList.toggle('is-on', b.dataset.hex === activeHex));
          }

          function computeFromSliders() {
            const t = tonePct / 100;
            const sat = Math.round(darkNow ? (84 - t * 36) : (78 - t * 34));
            const lit = Math.round(lMin + t * (lMax - lMin));
            applyPicked(hslToHex(curH, sat, lit), true);
          }

          const swGrid = h('div', { className: 'grim-cp-swatches' },
            ...swatches.map(col => {
              const btn = h('button', {
                className: 'grim-cp-sw' + (col.toUpperCase() === activeHex ? ' is-on' : ''),
                type: 'button', title: col, 'data-hex': col.toUpperCase(),
                style: `background:${col} !important;`,
                on: {
                  click: () => {
                    const [nh, , nl] = hexToHsl(col);
                    curH = nh; hueRng.value = curH;
                    tonePct = clamp(Math.round(((nl - lMin) / Math.max(1, lMax - lMin)) * 100), 0, 100);
                    toneRng.value = tonePct;
                    applyPicked(col, true);
                  }
                }
              });
              swBtns.push(btn);
              return btn;
            })
          );

          updateToneTrack();

          const cpModal = h('div', { id: 'grim-cp-modal', className: 'grim-submodal-backdrop open', 'data-pico': '1' },
            h('div', { className: 'grim-book-shell', style: 'width:min(380px,94vw);' },
              h('div', { className: 'grim-book-cover' },
                h('div', { className: 'grim-book-page' },
                  h('div', { className: 'grim-page-head' },
                    h('span', {}, `🎨 Chọn màu: ${labelTxt} (${darkNow ? 'Nền tối' : 'Nền sáng'})`),
                    h('button', { className: 'grim-close-x', textContent: '✕', on: { click: () => { cpModal.remove(); renderPage(); } } })
                  ),
                  h('div', { className: 'grim-page-body' },
                    prevSample,
                    h('div', { style: 'font-size:10.5px;font-weight:800;opacity:0.85;' }, `✨ CHỌN NHANH 1 CHẠM (${darkNow ? 'Chuẩn màn hình tối' : 'Chuẩn màn hình sáng'}):`),
                    swGrid,
                    h('div', { className: 'grim-card', style: 'display:flex;flex-direction:column;gap:8px;' },
                      h('div', { style: 'display:flex;flex-direction:column;gap:4px;' },
                        h('span', { style: 'font-size:11px;font-weight:700;' }, '🌈 Tông màu'),
                        hueRng
                      ),
                      h('div', { style: 'display:flex;flex-direction:column;gap:4px;' },
                        h('div', { style: 'display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;' },
                          h('span', {}, '✨ Đậm ↔ Nhạt (Pastel — không mất màu)'),
                          toneLabel
                        ),
                        toneRng
                      ),
                      h('div', { style: 'display:flex;gap:6px;align-items:center;' },
                        h('span', { style: 'font-size:11px;font-weight:700;flex:none;' }, 'Mã #HEX:'),
                        hexInp,
                        h('button', {
                          className: 'grim-btn', style: 'flex:none;', type: 'button', textContent: 'Mặc định',
                          on: { click: () => { CFG[cfgKey] = ''; saveCfg(); refreshAll(); cpModal.remove(); renderPage(); } }
                        })
                      )
                    )
                  ),
                  h('div', { className: 'grim-page-foot' },
                    h('button', { className: 'grim-save-btn', type: 'button', textContent: '✓ Xong', on: { click: () => { cpModal.remove(); renderPage(); } } })
                  )
                )
              )
            )
          );
          cpModal.addEventListener('pointerdown', e => { if (e.target === cpModal) { cpModal.remove(); renderPage(); } });
          document.body.append(cpModal);
        }

        const textColorCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' },
            h('span', {}, `🎨 MÀU CHỮ & VIỀN MARKDOWN (${P.dark ? '🌙 Nền tối' : '☀️ Nền sáng'})`),
            h('button', {
              className: 'grim-btn', style: 'padding:2px 7px;font-size:10px;', textContent: 'Mặc định',
              on: { click: () => { CFG.customText = ''; CFG.customBold = ''; CFG.customCode = ''; CFG.customQuote = ''; CFG.customEm = ''; CFG.customMdBorder = ''; saveCfg(); refreshAll(); renderPage(); } }
            })
          ),
          h('div', { style: 'display:grid;grid-template-columns:repeat(2,1fr);gap:6px;' },
            [
              ['customText', P.text, 'Nội dung'],
              ['customBold', P.boldCol, '**Đậm**'],
              ['customCode', P.codeCol, 'Ô `Code`'],
              ['customQuote', P.quoteCol, '"Thoại"'],
              ['customEm', P.emCol, '*Nghiêng*'],
              ['customMdBorder', P.mdBorder, 'Viền Markdown']
            ].map(([cfgKey, curCol, lbl]) =>
              h('button', {
                className: 'grim-cp-chip', type: 'button',
                on: { click: () => openSimpleColorPicker(cfgKey, curCol, lbl) }
              },
                h('span', { className: 'grim-cp-dot', style: `background:${curCol} !important;` }),
                h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' }, lbl)
              )
            )
          )
        );

        bodyBox.append(fontCard, textColorCard);
      }

      if (activeTab === 'tab4') {
        const perfCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' },
            h('span', {}, '⚡ CHỐNG LAG CHAT ĐƯỜNG DÀI (PROMPT STUDIO CORE)'),
            h('button', {
              className: 'grim-btn' + ((CFG.antiLag || antiLagSessionAuto) ? ' on' : ''), style: 'padding:2px 8px;font-size:10px;', type: 'button',
              textContent: (CFG.antiLag || antiLagSessionAuto) ? 'Đang BẬT' : 'Đang TẮT',
              on: {
                click: () => {
                  const next = !(CFG.antiLag || antiLagSessionAuto);
                  CFG.antiLag = next;
                  antiLagSessionAuto = false;
                  antiLagUserDisabled = !next;
                  antiLagExtra = 0; antiLagTempAll = false;
                  saveCfg(); applyAntiLag(); updateHubTileStates(); renderPage();
                }
              }
            })
          ),
          makeStepperRow('⚡ Giữ mở X tin mới nhất:', () => CFG.antiLagKeep || 8, v => { CFG.antiLagKeep = Math.round(v); antiLagExtra = 0; saveCfg(); applyAntiLag(); }, 4, 30, 2, v => v + ' tin'),
          h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:5px;' },
            h('button', { className: 'grim-btn' + (CFG.turboRender ? ' on' : ''), type: 'button', textContent: '🚀 Turbo Render', on: { click: () => { CFG.turboRender = !CFG.turboRender; saveCfg(); applyPerfAttrs(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.freezeSys ? ' on' : ''), type: 'button', textContent: '🧊 Đóng băng SysPrompt', on: { click: () => { CFG.freezeSys = !CFG.freezeSys; sysTempUnlocked = false; saveCfg(); syncSysPromptFreeze(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.antiLagAuto ? ' on' : ''), type: 'button', textContent: '🤖 Tự gọn khi >18 tin', on: { click: () => { CFG.antiLagAuto = !CFG.antiLagAuto; antiLagUserDisabled = false; saveCfg(); applyAntiLag(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.antiLagAutoFold ? ' on' : ''), type: 'button', textContent: '↩️ Tự gọn khi về cuối', on: { click: () => { CFG.antiLagAutoFold = !CFG.antiLagAutoFold; saveCfg(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.bgKeepAlive ? ' on' : ''), type: 'button', textContent: '🔋 Giữ tab chạy nền', on: { click: () => { CFG.bgKeepAlive = !CFG.bgKeepAlive; if (!CFG.bgKeepAlive) stopBgKeepAlive(0); saveCfg(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.idleSleep ? ' on' : ''), type: 'button', textContent: '💤 Ngủ đông khi đọc', on: { click: () => { CFG.idleSleep = !CFG.idleSleep; saveCfg(); renderPage(); } } })
          ),
          h('div', { style: 'font-size:10px;opacity:0.76;margin-top:6px;line-height:1.4;' },
            'Đóng băng System Prompt lớn · Turbo Render bỏ vẽ khung ngoài màn hình · Tự gọn tin cũ và ngủ đông vòng quét nền.'
          )
        );
        const fxCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' },
            h('span', {}, '✨ HIỆU ỨNG PIXEL NHẸ (30 FPS)'),
            h('button', {
              className: 'grim-btn' + (CFG.fxEnabled ? ' on' : ''), style: 'padding:2px 8px;font-size:10px;',
              textContent: CFG.fxEnabled ? 'Đang BẬT' : 'Đang TẮT',
              on: { click: () => { CFG.fxEnabled = !CFG.fxEnabled; saveCfg(); refreshAll(); renderPage(); } }
            })
          ),
          h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px;' },
            Object.entries(FX_ITEMS).map(([k, lbl]) =>
              h('button', {
                className: 'grim-btn' + (CFG.fxList.includes(k) ? ' on' : ''), textContent: lbl,
                on: {
                  click: () => {
                    const idx = CFG.fxList.indexOf(k);
                    if (idx >= 0) CFG.fxList.splice(idx, 1); else CFG.fxList.push(k);
                    CFG.fxEnabled = true;
                    saveCfg(); refreshAll(); renderPage();
                  }
                }
              })
            )
          ),
          makeStepperRow('✨ Mật độ:', () => Math.round(CFG.fxDensity * 100), v => { CFG.fxDensity = v / 100; saveCfg(); }, 25, 175, 25, v => v + '%'),
          h('button', { className: 'grim-btn on', style: 'width:100%;margin-top:4px;', textContent: '📖 Xem Hiệu Ứng Loading Mở Sách', on: { click: () => showLoadingIntro(true) } })
        );

        const toolsCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' }, '🛠️ TIỆN ÍCH KHÁC'),
          h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:5px;' },
            h('button', { className: 'grim-btn' + (CFG.showOocBar ? ' on' : ''), textContent: '⚡ Nút Thẻ lệnh riêng', on: { click: () => { CFG.showOocBar = !CFG.showOocBar; saveCfg(); refreshAll(); ensureOocDock(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.introOn ? ' on' : ''), textContent: '📖 Loading Mở Sách', on: { click: () => { CFG.introOn = !CFG.introOn; saveCfg(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.showMobileScrubber ? ' on' : ''), textContent: '📏 Thanh trượt Mobile', on: { click: () => { CFG.showMobileScrubber = !CFG.showMobileScrubber; saveCfg(); ensureMobileScrubber(); renderPage(); } } }),
            h('button', { className: 'grim-btn' + (CFG.showTurnNo ? ' on' : ''), type: 'button', textContent: '🔢 Bộ đếm No.', on: { click: () => { CFG.showTurnNo = !CFG.showTurnNo; saveCfg(); refreshAll(); scanPage(true); renderPage(); } } }),
            h('button', { className: 'grim-btn', type: 'button', textContent: '🔊 Mở bảng Âm thanh', on: { click: () => switchTab('tabAudio') } }),
            h('button', { className: 'grim-btn' + (getUnreadAnns().length ? ' on' : ''), type: 'button', textContent: getUnreadAnns().length ? `💌 Tin tác giả (${getUnreadAnns().length})` : '💌 Tin tác giả', on: { click: () => { backdrop.classList.remove('open'); openAnnModal(); } } }),
            h('button', { className: 'grim-btn' + (CFG.annOn ? ' on' : ''), type: 'button', textContent: CFG.annOn ? '🔔 Báo tin mới: BẬT' : '🔕 Báo tin mới: TẮT', on: { click: () => { CFG.annOn = !CFG.annOn; saveCfg(); if (!CFG.annOn) hideAnnBar(); else showAnnBar(); renderPage(); } } })
          ),
          h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:8px;padding-top:7px;border-top:1px dashed currentColor;font-size:10.5px;font-weight:700;' },
            h('span', {}, `v${APP_VER} · ${GRIM_AUTHOR}`),
            h('div', { style: 'display:flex;gap:5px;' },
              h('button', { className: 'grim-btn', style: 'padding:4px 8px;font-size:10px;', textContent: '🔄 Share lệnh', on: { click: () => syncCmdSheet('main', false) } }),
              h('button', { className: 'grim-btn on', style: 'padding:4px 8px;font-size:10px;', textContent: '🔄 Bản mới', on: { click: () => { backdrop.classList.remove('open'); checkGrimUpdate(false); } } })
            )
          )
        );

        bodyBox.append(perfCard, fxCard, toolsCard);
      }

      if (activeTab === 'tabAudio') {
        const soundCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' },
            h('span', {}, '🔔 ÂM BÁO 3 GIAI ĐOẠN'),
            h('button', {
              className: 'grim-btn' + (CFG.soundOn ? ' on' : ''), style: 'padding:2px 8px;font-size:10px;',
              textContent: CFG.soundOn ? 'Đang BẬT' : 'Đang TẮT',
              on: { click: () => { CFG.soundOn = !CFG.soundOn; if (CFG.soundOn) playSound('send'); saveCfg(); renderPage(); } }
            })
          ),
          h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;' },
            Object.entries(SOUND_ITEMS).map(([k, lbl]) =>
              h('button', {
                className: 'grim-btn' + (CFG.soundType === k ? ' on' : ''), style: 'font-size:10.5px;', textContent: lbl,
                on: { click: () => { CFG.soundType = k; CFG.soundOn = true; playSound('finish'); saveCfg(); renderPage(); } }
              })
            )
          ),
          makeStepperRow('🔊 Âm lượng chuông:', () => Math.round((typeof CFG.soundVol === 'number' ? CFG.soundVol : 0.85) * 100), v => { CFG.soundVol = v / 100; saveCfg(); }, 0, 100, 5, v => v + '%'),
          h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;' },
            h('button', { className: 'grim-btn', type: 'button', textContent: '▶ Gửi', on: { click: () => { CFG.soundOn = true; playSound('send'); } } }),
            h('button', { className: 'grim-btn', type: 'button', textContent: '▶ Nghĩ', on: { click: () => { CFG.soundOn = true; playSound('think'); } } }),
            h('button', { className: 'grim-btn', type: 'button', textContent: '▶ Xong', on: { click: () => { CFG.soundOn = true; playSound('finish'); } } })
          )
        );

        const voices = getSortedTtsVoices();
        const voiceSel = h('select', {
          className: 'grim-select', style: 'margin-bottom:8px;',
          on: { change: e => { CFG.ttsVoice = e.target.value; saveCfg(); } }
        },
          h('option', { value: '', selected: !CFG.ttsVoice, textContent: 'Giọng đọc: Tự động (ưu tiên Tiếng Việt)' }),
          ...voices.slice(0, 40).map(v => h('option', { value: v.name, selected: CFG.ttsVoice === v.name, textContent: `${v.name} (${v.lang})` }))
        );

        const ttsCard = h('div', { className: 'grim-card' },
          h('div', { className: 'grim-card-title' },
            h('span', {}, '🗣️ ĐỌC GIỌNG NÓI (TTS · 0 TOKEN)'),
            h('button', {
              className: 'grim-btn' + (CFG.ttsEnabled ? ' on' : ''), style: 'padding:2px 8px;font-size:10px;',
              textContent: CFG.ttsEnabled ? 'Đang HIỆN nút' : 'Đang ẨN nút',
              on: { click: () => { CFG.ttsEnabled = !CFG.ttsEnabled; saveCfg(); scanPage(true); renderPage(); } }
            })
          ),
          TTS_API ? h('div', {},
            voiceSel,
            makeStepperRow('🔊 Âm lượng đọc:', () => Math.round((typeof CFG.ttsVol === 'number' ? CFG.ttsVol : 1) * 100), v => { CFG.ttsVol = v / 100; saveCfg(); }, 0, 100, 5, v => v + '%'),
            makeStepperRow('⏩ Tốc độ đọc:', () => CFG.ttsRate || 1.0, v => { CFG.ttsRate = v; saveCfg(); }, 0.75, 2.0, 0.05, v => v.toFixed(2) + 'x'),
            makeStepperRow('🎵 Cao độ giọng:', () => CFG.ttsPitch || 1.0, v => { CFG.ttsPitch = v; saveCfg(); }, 0.6, 1.6, 0.05, v => v.toFixed(2)),
            h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:6px;' },
              h('button', { className: 'grim-btn on', type: 'button', textContent: '▶ Đọc thử', on: { click: () => speakTextChunks('Xin chào, đây là giọng đọc truyện của Grimoire Classic VN.', null) } }),
              h('button', { className: 'grim-btn', type: 'button', textContent: '⏹ Dừng đọc', on: { click: () => stopTts() } })
            ),
            h('div', { style: 'font-size:10px;opacity:0.75;margin-top:6px;' }, 'Chạm vào khung phản hồi → bấm nút “Đọc” ở góc dưới để nghe đọc trực tiếp.')
          ) : h('div', { style: 'font-size:11px;opacity:0.78;' }, 'Trình duyệt này chưa hỗ trợ Web Speech TTS.')
        );

        bodyBox.append(soundCard, ttsCard);
      }
    }

    const shell = h('div', { className: 'grim-book-shell' },
      h('div', { className: 'grim-book-cover' },
        h('div', { className: 'grim-book-page' },
          h('div', { className: 'grim-page-head' },
            pageTitle,
            h('button', { className: 'grim-close-x', textContent: '✕', on: { click: () => backdrop.classList.remove('open') } })
          ),
          bodyBox,
          h('div', { className: 'grim-page-foot' },
            h('button', {
              className: 'grim-save-btn', textContent: '← Lưu & Quay lại Sổ Tay',
              on: { click: () => { saveCfg(); backdrop.classList.remove('open'); openHub(); } }
            })
          )
        )
      ),
      null
    );

    backdrop.append(shell);
    backdrop.addEventListener('pointerdown', e => { if (e.target === backdrop) backdrop.classList.remove('open'); });
    document.body.append(backdrop);

    const openModal = tabKey => {
      if (tabKey) switchTab(tabKey);
      else renderPage();
      backdrop.classList.add('open');
    };

    // Hộp điều khiển 4x3 phong cách Cuốn Sổ Grimoire + SVG Vector sắc nét (không bao giờ lỗi font)
    const makeHubSvg = name => {
      const NS = 'http://www.w3.org/2000/svg';
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', '0 0 24 24');
      const add = (tag, attrs) => {
        const n = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
        s.appendChild(n);
      };
      if (name === 'palette') {
        add('circle', { cx: '12', cy: '12', r: '9' });
        add('circle', { cx: '9', cy: '10', r: '1.2' });
        add('circle', { cx: '12', cy: '7.5', r: '1.2' });
        add('circle', { cx: '15.5', cy: '10', r: '1.2' });
        add('circle', { cx: '14.5', cy: '14.5', r: '1.5' });
      } else if (name === 'font') {
        add('path', { d: 'M4 7V5h16v2M12 5v14M9 19h6' });
      } else if (name === 'cast') {
        add('rect', { x: '3', y: '5', width: '18', height: '14', rx: '2' });
        add('circle', { cx: '9', cy: '11', r: '2' });
        add('path', { d: 'M6 16c.8-1.5 2-2 3-2s2.2.5 3 2M14 10h4M14 14h4' });
      } else if (name === 'audio') {
        add('path', { d: 'M11 5L6 9H2v6h4l5 4V5z' });
        add('path', { d: 'M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' });
      } else if (name === 'ttsQuick') {
        add('path', { d: 'M4 9v6h3l4 3.5V5.5L7 9H4z' });
        add('path', { d: 'M15 9.5l4 2.5-4 2.5v-5z' });
      } else if (name === 'zen') {
        add('path', { d: 'M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2V5z' });
        add('path', { d: 'M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8V5z' });
      } else if (name === 'full') {
        add('path', { d: 'M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4' });
      } else if (name === 'lag') {
        add('path', { d: 'M4 12h16M8 6l4 4 4-4M8 18l4-4 4 4' });
      } else if (name === 'pip') {
        add('rect', { x: '3', y: '5', width: '18', height: '14', rx: '2' });
        add('rect', { x: '12', y: '11', width: '7', height: '5', rx: '1' });
      } else if (name === 'book') {
        add('path', { d: 'M12 3v12M7 10l5 5 5-5M5 20h14' });
      } else if (name === 'clean') {
        add('path', { d: 'M3 21l7-7M14 4l6 6-9 9-6-6 9-9zM15 3l6 6' });
      } else if (name === 'tools') {
        add('path', { d: 'M4 7h16M4 17h16' });
        add('circle', { cx: '9', cy: '7', r: '2' });
        add('circle', { cx: '15', cy: '17', r: '2' });
      } else if (name === 'fb') {
        add('rect', { x: '3', y: '5', width: '18', height: '14', rx: '2' });
        add('path', { d: 'M3 7l9 6 9-6' });
      } else if (name === 'qOoc') {
        add('rect', { x: '4', y: '4', width: '16', height: '16', rx: '4' });
        add('path', { d: 'M13 7l-4 5h3l-1 5 4-5h-3l1-5z' });
      } else if (name === 'qScrub') {
        add('path', { d: 'M16 4v16M12 7h4M10 12h6M12 17h4M6 9l2 3-2 3' });
      } else if (name === 'qTh') {
        add('path', { d: 'M3 3l18 18M10.5 6.5A5 5 0 0 1 18 11c0 1.4-.6 2.6-1.5 3.5M14.5 16H8a4 4 0 0 1-.8-7.9' });
      } else if (name === 'cat') {
        add('path', { d: 'M5 10V5l3.5 2.5A7.5 7.5 0 0 1 15.5 7.5L19 5v5a6.5 6.5 0 0 1-14 0z' });
        add('circle', { cx: '9.5', cy: '11.5', r: '0.9' });
        add('circle', { cx: '14.5', cy: '11.5', r: '0.9' });
        add('path', { d: 'M11 14l1 1 1-1M4 12.5h2M18 12.5h2' });
      }
      return s;
    };

    const hubTiles = {};
    const mkTile = (id, iconName, label, fn) => {
      const btn = h('button', {
        className: 'grim-hub-tile', type: 'button',
        on: { click: e => { e.stopPropagation(); closeHub(); fn(); } }
      },
        h('span', { className: 'grim-hub-ic' }, makeHubSvg(iconName)),
        h('span', { className: 'grim-hub-lbl' }, label)
      );
      hubTiles[id] = btn;
      return btn;
    };
    const mkToggleTile = (id, iconName, label, fn) => {
      const btn = h('button', {
        className: 'grim-hub-tile', type: 'button',
        on: { click: e => { e.stopPropagation(); fn(); } }
      },
        h('span', { className: 'grim-hub-ic' }, makeHubSvg(iconName)),
        h('span', { className: 'grim-hub-lbl' }, label)
      );
      hubTiles[id] = btn;
      return btn;
    };

    const openShortcutFromHub = () => {
      ensureOocDock();
      qaOpen = !qaOpen;
      qaPanelPos = null;
      if (qaPanelEl) {
        qaPanelEl.classList.toggle('is-open', qaOpen);
        if (qaOpen) {
          renderShortcutBody();
          requestAnimationFrame(() => {
            const pw = qaPanelEl.offsetWidth || Math.min(352, window.innerWidth - 24);
            const ph = qaPanelEl.offsetHeight || 280;
            qaPanelEl.style.setProperty('left', Math.round(clamp((window.innerWidth - pw) / 2, 8, window.innerWidth - pw - 8)) + 'px', 'important');
            qaPanelEl.style.setProperty('top', Math.round(clamp((window.innerHeight - ph) / 2, 8, window.innerHeight - ph - 8)) + 'px', 'important');
          });
        }
      }
    };

    const hubMenu = h('div', { id: 'grim-hub-menu', 'data-pico': '1' },
      h('div', { className: 'grim-hub-page' },
        h('div', { className: 'grim-hub-head' },
          h('span', { className: 'grim-hub-brand' }, '📖 Sổ Tay Grimoire'),
          h('div', { className: 'grim-hub-nav' },
            h('button', { className: 'grim-hub-pill', type: 'button', textContent: '↑ Đầu', on: { click: () => { closeHub(); scrollChatEdge('top'); } } }),
            h('button', { className: 'grim-hub-pill', type: 'button', textContent: '↓ Cuối', on: { click: () => { closeHub(); scrollChatEdge('bottom'); } } }),
            h('button', { className: 'grim-hub-pill', type: 'button', textContent: '✕', on: { click: () => closeHub() } })
          )
        ),
        h('div', { className: 'grim-hub-grid' },
          mkTile('theme', 'palette', 'Sắc diện', () => openModal('tab1')),
          mkTile('font', 'font', 'Chữ & Bút', () => openModal('tab3')),
          mkTile('cast', 'cast', 'Hồ sơ', () => openModal('tab2')),
          mkTile('audio', 'audio', 'Âm thanh', () => openModal('tabAudio')),
          mkTile('zen', 'zen', 'Đọc truyện', toggleZenMode),
          mkTile('full', 'full', 'Toàn cảnh', toggleFullscreen),
          mkTile('lag', 'lag', 'Gọn luồng', () => { const next = !(CFG.antiLag || antiLagSessionAuto); CFG.antiLag = next; antiLagSessionAuto = false; antiLagUserDisabled = !next; antiLagExtra = 0; antiLagTempAll = false; saveCfg(); applyAntiLag(); updateHubTileStates(); showToast(next ? `⚡ Đã gọn luồng, giữ ${CFG.antiLagKeep} tin mới nhất!` : 'Đã tắt Gọn luồng'); }),
          mkTile('pip', 'pip', 'Giữ phiên', togglePiP),
          mkTile('book', 'book', 'Đóng sách', openExportBookModal),
          mkTile('clean', 'clean', 'Lọc nháp', openThinkingCleanerModal),
          mkTile('tools', 'tools', 'Tiện ích', () => openModal('tab4')),
          mkTile('fb', 'fb', 'Góp ý', openFeedbackModal),
          mkToggleTile('qOoc', 'qOoc', 'Nút lệnh', () => { CFG.showOocBar = !CFG.showOocBar; saveCfg(); refreshAll(); ensureOocDock(); updateHubTileStates(); }),
          mkToggleTile('qScrub', 'qScrub', 'Thanh trượt', () => { CFG.showMobileScrubber = !CFG.showMobileScrubber; saveCfg(); ensureMobileScrubber(); updateHubTileStates(); }),
          mkToggleTile('qTh', 'qTh', 'Ẩn Thought', () => { CFG.hideThinking = !CFG.hideThinking; saveCfg(); applyZenState(); scanPage(true); updateHubTileStates(); }),
          mkToggleTile('cat', 'cat', 'Mèo xù', () => {
            const msgs = ['Meow~ 🐾 Chúc bạn đọc truyện vui!', 'Purr purr~ 🐱 Nghỉ mắt chút nhé!', 'Meo~ ✨ Grimoire luôn sẵn sàng!', '(=^･ω･^=) 🐾 @Mèo-xù chào bạn!'];
            playSound('send');
            showToast(msgs[Math.floor(Math.random() * msgs.length)]);
          })
        ),
        h('div', { className: 'grim-hub-foot' },
          h('span', {}, `Grimoire Classic VN v${APP_VER}`),
          h('span', {}, `by ${GRIM_AUTHOR}`)
        )
      )
    );
    document.body.append(hubMenu);

    let hubOpen = false;
    function openHub() {
      hubOpen = true;
      primePiP();
      updateHubTileStates();
      hubMenu.classList.add('is-open');
      requestAnimationFrame(placeHub);
    }
    function closeHub() {
      hubOpen = false;
      hubMenu.classList.remove('is-open');
    }
    function placeHub() {
      const mw = hubMenu.offsetWidth || Math.min(332, window.innerWidth - 20);
      const mh = hubMenu.offsetHeight || 295;
      const fx = clamp(Math.round((window.innerWidth - mw) / 2), 10, Math.max(10, window.innerWidth - mw - 10));
      const fy = clamp(Math.round((window.innerHeight - mh) / 2), 10, Math.max(10, window.innerHeight - mh - 10));
      hubMenu.style.setProperty('left', fx + 'px', 'important');
      hubMenu.style.setProperty('top', fy + 'px', 'important');
    }

    window.__grimUpdateHubStates = () => {
      if (hubTiles.zen) hubTiles.zen.classList.toggle('is-on', !!CFG.zenMode);
      if (hubTiles.full) hubTiles.full.classList.toggle('is-on', isFullscreenActive());
      if (hubTiles.lag) hubTiles.lag.classList.toggle('is-on', !!(CFG.antiLag || antiLagSessionAuto));
      if (hubTiles.pip) hubTiles.pip.classList.toggle('is-pip-on', isPiPActive());
      if (hubTiles.qOoc) hubTiles.qOoc.classList.toggle('is-on', !!CFG.showOocBar);
      if (hubTiles.qScrub) hubTiles.qScrub.classList.toggle('is-on', !!CFG.showMobileScrubber);
      if (hubTiles.qTh) hubTiles.qTh.classList.toggle('is-on', !!CFG.hideThinking);
    };

    const toggleHub = () => {
      hubOpen = !hubOpen;
      if (hubOpen) {
        primePiP();
        updateHubTileStates();
        hubMenu.classList.add('is-open');
        requestAnimationFrame(placeHub);
      } else {
        hubMenu.classList.remove('is-open');
      }
    };

    document.addEventListener('pointerdown', e => {
      if (hubOpen && !e.target.closest('#grim-hub-menu, #grim-fab')) closeHub();
    }, true);

    const fab = h('button', { id: 'grim-fab', type: 'button', title: 'Mở bảng điều khiển Grimoire VN (Kéo để di chuyển)' });
    attachDrag(
      fab, fab,
      () => ({ x: CFG.fabX, y: CFG.fabY }),
      (x, y, save) => { CFG.fabX = x; CFG.fabY = y; if (save) saveCfg(); },
      toggleHub
    );
    document.body.append(fab);

    return openModal;
  }

  // ==================== 18. KHỞI ĐỘNG HỆ THỐNG ====================
  function boot() {
    refreshAll();
    showLoadingIntro(false);
    initPixelEffects();
    buildGrimoireModal();
    applyZenState();
    syncFullscreenState();
    document.addEventListener('fullscreenchange', syncFullscreenState);
    document.addEventListener('webkitfullscreenchange', syncFullscreenState);
    let grimDomGen = 1, lastScannedGen = 0, lastScanDoneTs = 0, refoldTm = 0;
    const bumpDomGen = () => { grimDomGen++; };
    try {
      const mo = new MutationObserver(recs => {
        for (let i = 0; i < recs.length; i++) {
          const t = recs[i].target;
          const el = t && (t.nodeType === 1 ? t : t.parentElement);
          if (el && el.closest && el.closest('[data-pico], #grim-modal-backdrop, .grim-submodal-backdrop, #grim-hub-menu, #grim-toast, #grim-upd-bar, #grim-ann-bar, #grim-scrubber, #grim-scrub-tip, .grim-sys-freeze-bar')) continue;
          bumpDomGen();
          break;
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    document.addEventListener('scroll', () => {
      lastScrollTs = Date.now();
      bumpDomGen();
      clearTimeout(refoldTm);
      refoldTm = setTimeout(() => { checkAntiLagAutoRefold(); scanPage(true); }, 360);
    }, { capture: true, passive: true });
    window.addEventListener('resize', () => { bumpDomGen(); updateVNPromptCast(); }, { passive: true });
    document.addEventListener('input', () => { lastTypeTs = Date.now(); bumpDomGen(); }, true);
    const onWakeTab = () => {
      if (document.hidden) return;
      bumpDomGen();
      checkGenTransition();
      if (!isModelGenerating()) styleFinishedLastTurn();
      scanPage(true);
      setTimeout(() => { if (!document.hidden) { if (!isModelGenerating()) styleFinishedLastTurn(); scanPage(true); } }, 500);
    };
    document.addEventListener('visibilitychange', onWakeTab);
    window.addEventListener('focus', onWakeTab);

    scanPage(true);
    setTimeout(() => scanPage(true), 250);
    setTimeout(() => {
      syncCmdSheet('main', true);
      if (CFG.userSheetUrl) syncCmdSheet('user', true);
      initUpdateCheck();
    }, 1800);

    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        const ta = findActiveInput();
        if (ta && document.activeElement === ta && getInputText(ta).trim()) { resetGenTimer(); playSound('send'); }
      }
    }, true);
    document.addEventListener('click', e => {
      const b = e.target.closest('button.run-button, ms-run-button button, button[aria-label*="Run" i], button[type="submit"]');
      if (b && !b.disabled && !/stop|dừng|cancel/i.test((b.textContent || '') + ' ' + (b.getAttribute('aria-label') || ''))) { resetGenTimer(); playSound('send'); }

      // Chỉ hiện nút Sửa / Copy / Xoá khi bấm vào khung phản hồi
      const target = e.target instanceof Element ? e.target : e.target?.parentElement;
      if (!target) return;
      if (target.closest('#grim-modal-backdrop, .grim-submodal-backdrop, #grim-hub-menu, #grim-zen-bar, #grim-fs-exit, #grim-antilag-bar, .pico-qa-panel, .pico-qa-fab, #grim-fab, #grim-scrubber, .cdk-overlay-container')) return;
      const clickedTurn = target.closest('ms-chat-turn');
      document.querySelectorAll('ms-chat-turn.grim-turn-active').forEach(el => {
        if (el !== clickedTurn) el.classList.remove('grim-turn-active');
      });
      if (clickedTurn) clickedTurn.classList.add('grim-turn-active');
    }, true);

    setInterval(() => {
      checkGenTransition();
      const now = Date.now();
      const lastT = document.querySelector('ms-chat-turn:last-of-type');
      const needStyleLast = !!(pendingFinishStyle || (lastT && !styledTurnSet.has(lastT)));
      if (CFG.idleSleep && !needStyleLast && grimDomGen === lastScannedGen && !_wasRunning && (now - lastScanDoneTs < 6000)) return;
      lastScannedGen = grimDomGen;
      lastScanDoneTs = now;
      scanPage();
    }, 1400);
  }

  if (document.body) boot();
  else window.addEventListener('DOMContentLoaded', boot, { once: true });
})();