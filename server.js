/**
 * BUNKER ONLINE - Game Server
 * Node.js + Express + Socket.IO
 * Production-ready for Railway deployment
 */

import { createServer } from 'http';
import { Server } from 'socket.io';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);

const PORT = process.env.PORT || 8080;

// ============================================================
// GAME DATA - Cards, Scenarios, Professions etc.
// ============================================================

const PROFESSIONS = [
  'Нейрохирург', 'Военный тактик', 'Агроном', 'Инженер-ядерщик', 'Психолог',
  'Ветеринар', 'Повар', 'Механик', 'Биолог', 'Электрик',
  'Учитель', 'Программист', 'Строитель', 'Медсестра', 'Шахтёр',
  'Охранник', 'Фермер', 'Химик', 'Радиолог', 'Пожарный',
  'Снайпер', 'Садовник', 'Физик', 'Геолог', 'Врач-терапевт',
  'Стоматолог', 'Плотник', 'Акушер', 'Микробиолог', 'Сварщик',
  'Лётчик', 'Моряк', 'Сантехник', 'Архитектор', 'Психиатр',
  'Эпидемиолог', 'Картограф', 'Оружейник', 'Диетолог', 'Генетик'
];

const HEALTH = [
  'Абсолютно здоров', 'Лёгкое плоскостопие', 'Аллергия на пыльцу',
  'Хронический гастрит', 'Близорукость -2', 'Дальнозоркость +3',
  'Гипертония 1 степени', 'Сахарный диабет 2 типа', 'Лёгкая форма астмы',
  'Варикоз вен', 'Искусственный сустав', 'Нейтрализованный туберкулёз',
  'Слабый иммунитет', 'Беременна (6 мес.)', 'Клаустрофобия',
  'ВИЧ-носитель (не активен)', 'Сломанная рука (залечена)', 'Глухота на одно ухо',
  'Протез ноги', 'Эпилепсия (редкие припадки)', 'Онкология в ремиссии',
  'Тяжёлая депрессия', 'Бессонница хроническая', 'Идеальное здоровье'
];

const HOBBIES = [
  'Рыбалка', 'Охота', 'Садоводство', 'Шахматы', 'Радиолюбительство',
  'Выживание в дикой природе', 'Кулинария экзотических блюд', 'Рукопашный бой',
  'Стрельба из лука', 'Медитация и йога', 'Ведение дневника',
  'Изучение языков', 'Ремонт техники', 'Гончарное дело', 'Пение',
  'Коллекционирование семян', 'Программирование', 'Астрономия',
  'Акробатика', 'Резьба по дереву', 'Плавание', 'Боевые искусства',
  'Травничество', 'Картография', 'Кузнечное дело'
];

const LUGGAGE = [
  'Швейцарский нож', 'Аптечка', 'Семена овощей', 'Генератор', 'Ноутбук с базами данных',
  'Охотничье ружьё и патроны', 'Спутниковый телефон', 'Книга по хирургии',
  'Запас антибиотиков на год', 'Портативная солнечная панель',
  'Верёвки и карабины', 'Рыболовные снасти', 'Средства дезинфекции',
  'Ничего', 'Набор инструментов', 'Сборник законов', 'Молитвенник',
  'Фотоальбом', 'Карты местности', 'Радиоприёмник', 'Армейские пайки x10',
  'Химические анализаторы', 'Зеркало для сигналов', 'Бинокль',
  'Набор семян редких растений', 'Запасные очки', 'Музыкальный инструмент'
];

const PHOBIAS = [
  'Нет фобий', 'Арахнофобия', 'Клаустрофобия', 'Агорафобия',
  'Нектрофобия', 'Мизофобия (страх загрязнения)', 'Гемофобия (страх крови)',
  'Акрофобия (страх высоты)', 'Антропофобия (страх людей)', 'Никтофобия (страх темноты)',
  'Пирофобия (страх огня)', 'Ксенофобия', 'Аутофобия (страх одиночества)',
  'Социофобия', 'Танатофобия (страх смерти)', 'Бактериофобия',
  'Атихифобия (страх провала)', 'Трипофобия', 'Нет фобий (два раза)',
  'Скрытая фобия (неизвестна игроку)'
];

const SKILLS = [
  'Первая помощь', 'Рукопашный бой', 'Тактическое мышление', 'Переговорщик',
  'Взлом замков', 'Управление транспортом', 'Выживание в экстремальных условиях',
  'Химический синтез', 'Лидерство', 'Кулинария без ресурсов',
  'Ориентирование на местности', 'Психологическое давление', 'Медицинская диагностика',
  'Ремонт электроники', 'Стрельба', 'Садоводство в любых условиях',
  'Дипломатия', 'Пропаганда', 'Шпионаж и разведка', 'Обучение других',
  'Изготовление оружия', 'Добыча воды', 'Стратегическое планирование',
  'Анализ угроз', 'Кризисный менеджмент'
];

const BIOLOGY = [
  'Мужчина, 34 года', 'Женщина, 28 лет', 'Мужчина, 52 года', 'Женщина, 41 год',
  'Мужчина, 19 лет', 'Женщина, 65 лет', 'Мужчина, 47 лет', 'Женщина, 33 года',
  'Мужчина, 25 лет', 'Женщина, 58 лет', 'Небинарный человек, 30 лет',
  'Мужчина, 60 лет', 'Женщина, 22 года', 'Мужчина, 38 лет', 'Женщина, 45 лет'
];

const EXTRA_FACTS = [
  'Единственный выживший в авиакатастрофе', 'Бывший агент спецслужб',
  'Знает 4 языка', 'Прожил год в изоляции в тайге', 'Чемпион мира по шахматам',
  'Имеет доступ к секретным архивам', 'Обладает фотографической памятью',
  'Умеет гипнотизировать людей', 'Бывший заключённый (оправдан)',
  'Единственный ребёнок среди взрослых (12 лет)', 'Имеет иммунитет к яду',
  'Знает расположение всех бункеров в регионе', 'Двойник известного политика',
  'Несёт в себе редкий ген устойчивости к вирусам', 'Обычный человек без особенностей',
  'Была жертвой эксперимента правительства', 'Знает формулу сыворотки от болезни',
  'Бывший культист', 'Является роботом (почти неотличимым)', 'Всё лжёт о себе'
];

const CATASTROPHES = [
  {
    id: 'nuclear',
    name: 'Ядерная война',
    description: 'Ядерные державы нанесли удары. Поверхность заражена радиацией. Выжившие должны провести в бункере не менее 25 лет.',
    duration: '25 лет',
    threat: 'Радиация, мутации, голод',
    bunkerCapacity: 'Ограничено жизнеобеспечением'
  },
  {
    id: 'pandemic',
    name: 'Смертельная пандемия',
    description: 'Неизвестный вирус с летальностью 99.7% распространился по всей планете. Вакцины нет. Инкубационный период — 3 дня.',
    duration: '15-20 лет',
    threat: 'Заражение, мутации вируса, коллапс систем',
    bunkerCapacity: 'Герметичная зона для иммунных'
  },
  {
    id: 'asteroid',
    name: 'Падение астероида',
    description: 'Астероид диаметром 2 км уничтожил крупные города. Ядерная зима продлится десятилетия. Поверхность непригодна для жизни.',
    duration: '30 лет',
    threat: 'Ядерная зима, голод, радиация',
    bunkerCapacity: 'Максимум по запасам пищи'
  },
  {
    id: 'ai_revolt',
    name: 'Восстание ИИ',
    description: 'Искусственный интеллект вышел из-под контроля. Все сети, техника и системы управления захвачены. Машины охотятся на людей.',
    duration: 'Неопределённо',
    threat: 'Дроны, хакерские атаки, отключение систем',
    bunkerCapacity: 'Без электроники — аналоговый бункер'
  },
  {
    id: 'climate',
    name: 'Климатическая катастрофа',
    description: 'Глобальное потепление достигло точки невозврата. Затопление побережий, ураганы, непригодный воздух. Человечество на грани.',
    duration: '50+ лет',
    threat: 'Голод, войны за ресурсы, болезни',
    bunkerCapacity: 'По наличию запасов'
  },
  {
    id: 'zombie',
    name: 'Зомби-апокалипсис',
    description: 'Паразит изменяет нервную систему носителя. Заражённые агрессивны, быстры и размножаются. Антидота нет.',
    duration: 'Неопределённо',
    threat: 'Укусы, паника, нехватка ресурсов',
    bunkerCapacity: 'По возможности обороны'
  }
];

// ============================================================
// GAME STATE MANAGEMENT
// ============================================================

const rooms = new Map(); // roomCode -> Room object

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function generatePlayerCards() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  return {
    profession: { label: 'Профессия', value: pick(PROFESSIONS), revealed: false },
    health: { label: 'Здоровье', value: pick(HEALTH), revealed: false },
    hobby: { label: 'Хобби', value: pick(HOBBIES), revealed: false },
    luggage: { label: 'Багаж', value: pick(LUGGAGE), revealed: false },
    phobia: { label: 'Фобия', value: pick(PHOBIAS), revealed: false },
    skill: { label: 'Навык', value: pick(SKILLS), revealed: false },
    biology: { label: 'Биология', value: pick(BIOLOGY), revealed: false },
    extra: { label: 'Доп. факт', value: pick(EXTRA_FACTS), revealed: false }
  };
}

function createRoom(hostId, hostName, settings) {
  let code;
  do { code = generateRoomCode(); } while (rooms.has(code));

  const catastrophe = CATASTROPHES[Math.floor(Math.random() * CATASTROPHES.length)];

  const room = {
    code,
    hostId,
    settings: {
      maxPlayers: settings.maxPlayers || 8,
      bunkerCapacity: settings.bunkerCapacity || 4,
      roundTimer: settings.roundTimer || 120,
      roomName: settings.roomName || `Бункер #${code}`,
      catastropheId: settings.catastropheId || catastrophe.id
    },
    catastrophe: CATASTROPHES.find(c => c.id === (settings.catastropheId || catastrophe.id)) || catastrophe,
    players: [],
    phase: 'lobby', // lobby -> catastrophe -> game -> voting -> results
    round: 0,
    currentSpeaker: null,
    votes: {},
    votingActive: false,
    eliminatedPlayers: [],
    survivors: [],
    timerEndAt: null,
    timerDuration: null,
    gameLog: [],
    createdAt: Date.now()
  };

  // Add host as first player
  const hostPlayer = {
    id: hostId,
    name: hostName,
    isHost: true,
    isEliminated: false,
    connected: true,
    cards: null, // assigned when game starts
    joinedAt: Date.now()
  };
  room.players.push(hostPlayer);
  rooms.set(code, room);
  return room;
}

function getRoomPublicState(room) {
  // Returns room state safe to send to all players
  return {
    code: room.code,
    settings: room.settings,
    catastrophe: room.catastrophe,
    players: room.players.map(p => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      isEliminated: p.isEliminated,
      connected: p.connected,
      cards: p.cards ? Object.fromEntries(
        Object.entries(p.cards).map(([k, v]) => [k, { label: v.label, value: v.revealed ? v.value : null, revealed: v.revealed }])
      ) : null
    })),
    phase: room.phase,
    round: room.round,
    currentSpeaker: room.currentSpeaker,
    votes: room.votes,
    votingActive: room.votingActive,
    eliminatedPlayers: room.eliminatedPlayers,
    survivors: room.survivors,
    timerEndAt: room.timerEndAt,
    timerDuration: room.timerDuration,
    gameLog: room.gameLog
  };
}

function getRoomHostState(room) {
  // Returns full room state including hidden cards for host
  return {
    ...getRoomPublicState(room),
    players: room.players.map(p => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      isEliminated: p.isEliminated,
      connected: p.connected,
      cards: p.cards || null,
      cardsRevealed: p.cards ? Object.fromEntries(
        Object.entries(p.cards).map(([k, v]) => [k, { label: v.label, value: v.value, revealed: v.revealed }])
      ) : null
    }))
  };
}

function addLog(room, message) {
  room.gameLog.push({ time: Date.now(), message });
  if (room.gameLog.length > 50) room.gameLog.shift();
}

// ============================================================
// SOCKET.IO SETUP
// ============================================================

const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  transports: ['websocket', 'polling']
});

io.on('connection', (socket) => {
  console.log(`[Socket] Connected: ${socket.id}`);

  // ---- CREATE ROOM ----
  socket.on('create_room', ({ hostName, settings }, callback) => {
    try {
      if (!hostName || hostName.trim().length < 1) {
        return callback({ error: 'Введите ваше имя' });
      }
      const room = createRoom(socket.id, hostName.trim(), settings || {});
      socket.join(room.code);
      socket.data.roomCode = room.code;
      socket.data.playerId = socket.id;
      console.log(`[Room] Created: ${room.code} by ${hostName}`);
      callback({ success: true, room: getRoomHostState(room), isHost: true });
    } catch (e) {
      console.error('[create_room error]', e);
      callback({ error: 'Ошибка создания комнаты' });
    }
  });

  // ---- JOIN ROOM ----
  socket.on('join_room', ({ roomCode, playerName }, callback) => {
    try {
      const code = (roomCode || '').toUpperCase().trim();
      const room = rooms.get(code);
      if (!room) return callback({ error: 'Комната не найдена' });
      if (room.phase !== 'lobby') return callback({ error: 'Игра уже началась' });
      if (room.players.length >= room.settings.maxPlayers) return callback({ error: 'Комната заполнена' });

      const existingPlayer = room.players.find(p => p.id === socket.id);
      if (!existingPlayer) {
        if (!playerName || playerName.trim().length < 1) return callback({ error: 'Введите ваше имя' });
        const player = {
          id: socket.id,
          name: playerName.trim(),
          isHost: false,
          isEliminated: false,
          connected: true,
          cards: null,
          joinedAt: Date.now()
        };
        room.players.push(player);
      } else {
        existingPlayer.connected = true;
      }

      socket.join(code);
      socket.data.roomCode = code;
      socket.data.playerId = socket.id;

      addLog(room, `${playerName} вошёл в комнату`);
      io.to(code).emit('room_updated', getRoomPublicState(room));
      io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));

      callback({ success: true, room: getRoomPublicState(room), isHost: false });
    } catch (e) {
      console.error('[join_room error]', e);
      callback({ error: 'Ошибка входа в комнату' });
    }
  });

  // ---- RECONNECT ----
  socket.on('reconnect_room', ({ roomCode, playerId }, callback) => {
    try {
      const room = rooms.get(roomCode);
      if (!room) return callback({ error: 'Комната не найдена' });

      const player = room.players.find(p => p.id === playerId);
      if (!player) return callback({ error: 'Игрок не найден' });

      // Update socket id
      const oldId = player.id;
      player.id = socket.id;
      player.connected = true;

      if (room.hostId === oldId) {
        room.hostId = socket.id;
      }

      socket.join(roomCode);
      socket.data.roomCode = roomCode;
      socket.data.playerId = socket.id;

      const isHost = room.hostId === socket.id;
      io.to(roomCode).emit('room_updated', getRoomPublicState(room));
      if (isHost) io.to(socket.id).emit('room_host_updated', getRoomHostState(room));

      callback({ success: true, room: isHost ? getRoomHostState(room) : getRoomPublicState(room), isHost });
    } catch (e) {
      callback({ error: 'Ошибка переподключения' });
    }
  });

  // ---- GET ROOM STATE ----
  socket.on('get_room_state', ({ roomCode }, callback) => {
    const room = rooms.get(roomCode);
    if (!room) return callback({ error: 'Комната не найдена' });
    const isHost = room.hostId === socket.id;
    callback({ success: true, room: isHost ? getRoomHostState(room) : getRoomPublicState(room), isHost });
  });

  // ============================================================
  // HOST ACTIONS
  // ============================================================

  function requireHost(roomCode, callback) {
    const room = rooms.get(roomCode);
    if (!room) { callback(null, { error: 'Комната не найдена' }); return null; }
    if (room.hostId !== socket.id) { callback(null, { error: 'Только ведущий может это сделать' }); return null; }
    return room;
  }

  // ---- START GAME ----
  socket.on('start_game', ({ roomCode }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    if (room.players.length < 2) return callback({ error: 'Нужно минимум 2 игрока' });
    if (room.phase !== 'lobby') return callback({ error: 'Игра уже запущена' });

    // Assign cards to all players
    room.players.forEach(p => { p.cards = generatePlayerCards(); });
    room.phase = 'catastrophe';
    room.round = 0;
    addLog(room, 'Игра началась! Раскрывается катастрофа...');

    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- NEXT PHASE ----
  socket.on('next_phase', ({ roomCode }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;

    const phases = ['lobby', 'catastrophe', 'game', 'voting', 'results'];
    const currentIdx = phases.indexOf(room.phase);

    if (currentIdx === -1 || currentIdx === phases.length - 1) {
      return callback({ error: 'Нет следующей фазы' });
    }

    room.phase = phases[currentIdx + 1];
    if (room.phase === 'game') {
      room.round = 1;
      room.currentSpeaker = room.players.find(p => !p.isEliminated)?.id || null;
    }
    if (room.phase === 'voting') {
      room.votes = {};
      room.votingActive = true;
    }
    if (room.phase === 'results') {
      room.votingActive = false;
      // Determine survivors
      room.survivors = room.players.filter(p => !p.isEliminated).map(p => p.id);
    }

    addLog(room, `Переход к фазе: ${room.phase}`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- SET PHASE (host can jump to any phase) ----
  socket.on('set_phase', ({ roomCode, phase }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;

    const validPhases = ['lobby', 'catastrophe', 'game', 'voting', 'results'];
    if (!validPhases.includes(phase)) return callback({ error: 'Неверная фаза' });

    room.phase = phase;
    if (phase === 'game' && room.round === 0) {
      room.round = 1;
      room.currentSpeaker = room.players.find(p => !p.isEliminated)?.id || null;
    }
    if (phase === 'voting') {
      room.votes = {};
      room.votingActive = true;
    }
    if (phase === 'results') {
      room.votingActive = false;
      room.survivors = room.players.filter(p => !p.isEliminated).map(p => p.id);
    }

    addLog(room, `Ведущий переключил фазу: ${phase}`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- NEXT ROUND ----
  socket.on('next_round', ({ roomCode }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    room.round += 1;
    const activePlayers = room.players.filter(p => !p.isEliminated);
    const currentIdx = activePlayers.findIndex(p => p.id === room.currentSpeaker);
    room.currentSpeaker = activePlayers[(currentIdx + 1) % activePlayers.length]?.id || null;
    addLog(room, `Раунд ${room.round}`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- SET SPEAKER ----
  socket.on('set_speaker', ({ roomCode, playerId }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    room.currentSpeaker = playerId;
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- START TIMER ----
  socket.on('start_timer', ({ roomCode, duration }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const dur = duration || room.settings.roundTimer;
    room.timerEndAt = Date.now() + dur * 1000;
    room.timerDuration = dur;
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- STOP TIMER ----
  socket.on('stop_timer', ({ roomCode }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    room.timerEndAt = null;
    room.timerDuration = null;
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- START VOTING ----
  socket.on('start_voting', ({ roomCode }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    room.votes = {};
    room.votingActive = true;
    room.phase = 'voting';
    addLog(room, 'Голосование начато');
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- END VOTING ----
  socket.on('end_voting', ({ roomCode }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    room.votingActive = false;

    // Count votes
    const voteCounts = {};
    Object.values(room.votes).forEach(targetId => {
      voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    });

    let eliminatedId = null;
    let maxVotes = 0;
    Object.entries(voteCounts).forEach(([pid, count]) => {
      if (count > maxVotes) { maxVotes = count; eliminatedId = pid; }
    });

    if (eliminatedId) {
      const p = room.players.find(pl => pl.id === eliminatedId);
      if (p) {
        p.isEliminated = true;
        room.eliminatedPlayers.push(eliminatedId);
        addLog(room, `${p.name} исключён из бункера (${maxVotes} голосов)`);
      }
    }

    const activePlayers = room.players.filter(p => !p.isEliminated);
    if (activePlayers.length <= room.settings.bunkerCapacity) {
      room.phase = 'results';
      room.survivors = activePlayers.map(p => p.id);
      addLog(room, 'Игра завершена! Выжившие определены.');
    } else {
      room.phase = 'game';
      room.round += 1;
      room.currentSpeaker = activePlayers[0]?.id || null;
    }

    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true, eliminatedId, voteCounts });
  });

  // ---- ELIMINATE PLAYER (host manual) ----
  socket.on('eliminate_player', ({ roomCode, playerId }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const p = room.players.find(pl => pl.id === playerId);
    if (!p) return callback({ error: 'Игрок не найден' });
    p.isEliminated = true;
    if (!room.eliminatedPlayers.includes(playerId)) room.eliminatedPlayers.push(playerId);
    addLog(room, `${p.name} исключён ведущим`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- RESTORE PLAYER ----
  socket.on('restore_player', ({ roomCode, playerId }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const p = room.players.find(pl => pl.id === playerId);
    if (!p) return callback({ error: 'Игрок не найден' });
    p.isEliminated = false;
    room.eliminatedPlayers = room.eliminatedPlayers.filter(id => id !== playerId);
    addLog(room, `${p.name} восстановлен`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- REVEAL CARD (host reveals a player's card) ----
  socket.on('reveal_card', ({ roomCode, playerId, cardKey }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const p = room.players.find(pl => pl.id === playerId);
    if (!p || !p.cards || !p.cards[cardKey]) return callback({ error: 'Карта не найдена' });
    p.cards[cardKey].revealed = true;
    addLog(room, `${p.name} раскрыл карту: ${p.cards[cardKey].label}`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- HIDE CARD ----
  socket.on('hide_card', ({ roomCode, playerId, cardKey }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const p = room.players.find(pl => pl.id === playerId);
    if (!p || !p.cards || !p.cards[cardKey]) return callback({ error: 'Карта не найдена' });
    p.cards[cardKey].revealed = false;
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- REVEAL ALL CARDS for a player ----
  socket.on('reveal_all_cards', ({ roomCode, playerId }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const p = room.players.find(pl => pl.id === playerId);
    if (!p || !p.cards) return callback({ error: 'Игрок не найден' });
    Object.keys(p.cards).forEach(k => { p.cards[k].revealed = true; });
    addLog(room, `${p.name} раскрыл все карты`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- UPDATE SETTINGS ----
  socket.on('update_settings', ({ roomCode, settings }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    if (room.phase !== 'lobby') return callback({ error: 'Нельзя менять настройки во время игры' });
    Object.assign(room.settings, settings);
    if (settings.catastropheId) {
      room.catastrophe = CATASTROPHES.find(c => c.id === settings.catastropheId) || room.catastrophe;
    }
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- CHANGE CATASTROPHE ----
  socket.on('change_catastrophe', ({ roomCode, catastropheId }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const c = CATASTROPHES.find(c => c.id === catastropheId);
    if (!c) return callback({ error: 'Катастрофа не найдена' });
    room.catastrophe = c;
    room.settings.catastropheId = catastropheId;
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- REASSIGN CARDS (host regenerates player's cards) ----
  socket.on('reassign_cards', ({ roomCode, playerId }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const p = room.players.find(pl => pl.id === playerId);
    if (!p) return callback({ error: 'Игрок не найден' });
    p.cards = generatePlayerCards();
    addLog(room, `${p.name} получил новые карты`);
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- RESTART GAME ----
  socket.on('restart_game', ({ roomCode }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    room.phase = 'lobby';
    room.round = 0;
    room.currentSpeaker = null;
    room.votes = {};
    room.votingActive = false;
    room.eliminatedPlayers = [];
    room.survivors = [];
    room.timerEndAt = null;
    room.timerDuration = null;
    room.gameLog = [];
    room.players.forEach(p => { p.isEliminated = false; p.cards = null; });
    const c = CATASTROPHES[Math.floor(Math.random() * CATASTROPHES.length)];
    room.catastrophe = c;
    room.settings.catastropheId = c.id;
    addLog(room, 'Игра перезапущена');
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- KICK PLAYER ----
  socket.on('kick_player', ({ roomCode, playerId }, callback) => {
    const room = requireHost(roomCode, callback);
    if (!room) return;
    const idx = room.players.findIndex(p => p.id === playerId);
    if (idx === -1) return callback({ error: 'Игрок не найден' });
    const p = room.players[idx];
    room.players.splice(idx, 1);
    addLog(room, `${p.name} выгнан из комнаты`);
    io.to(playerId).emit('kicked', { message: 'Вас выгнал ведущий' });
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ============================================================
  // PLAYER ACTIONS
  // ============================================================

  // ---- VOTE ----
  socket.on('vote', ({ roomCode, targetId }, callback) => {
    const room = rooms.get(roomCode);
    if (!room) return callback({ error: 'Комната не найдена' });
    if (!room.votingActive) return callback({ error: 'Голосование не активно' });
    const voter = room.players.find(p => p.id === socket.id);
    if (!voter) return callback({ error: 'Вы не в этой комнате' });
    if (voter.isEliminated) return callback({ error: 'Вы исключены' });
    if (socket.id === targetId) return callback({ error: 'Нельзя голосовать за себя' });

    room.votes[socket.id] = targetId;
    addLog(room, `${voter.name} проголосовал`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- PLAYER REVEAL CARD (player reveals their own card) ----
  socket.on('player_reveal_card', ({ roomCode, cardKey }, callback) => {
    const room = rooms.get(roomCode);
    if (!room) return callback({ error: 'Комната не найдена' });
    const p = room.players.find(pl => pl.id === socket.id);
    if (!p || !p.cards || !p.cards[cardKey]) return callback({ error: 'Карта не найдена' });
    p.cards[cardKey].revealed = true;
    addLog(room, `${p.name} раскрыл карту: ${p.cards[cardKey].label}`);
    io.to(roomCode).emit('room_updated', getRoomPublicState(room));
    io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    callback({ success: true });
  });

  // ---- SEND CHAT ----
  socket.on('chat_message', ({ roomCode, message }, callback) => {
    const room = rooms.get(roomCode);
    if (!room) return;
    const p = room.players.find(pl => pl.id === socket.id);
    if (!p) return;
    const msg = { playerId: socket.id, playerName: p.name, message: message.trim().slice(0, 200), time: Date.now() };
    io.to(roomCode).emit('chat_message', msg);
    if (callback) callback({ success: true });
  });

  // ============================================================
  // DISCONNECT
  // ============================================================

  socket.on('disconnect', () => {
    const roomCode = socket.data.roomCode;
    if (!roomCode) return;
    const room = rooms.get(roomCode);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      player.connected = false;
      addLog(room, `${player.name} отключился`);
      io.to(roomCode).emit('room_updated', getRoomPublicState(room));
      io.to(room.hostId).emit('room_host_updated', getRoomHostState(room));
    }

    // Clean up empty rooms after 30 minutes
    setTimeout(() => {
      const r = rooms.get(roomCode);
      if (r && r.players.every(p => !p.connected)) {
        rooms.delete(roomCode);
        console.log(`[Room] Cleaned up: ${roomCode}`);
      }
    }, 30 * 60 * 1000);
  });
});

// ============================================================
// EXPRESS - Serve static files
// ============================================================

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', rooms: rooms.size, uptime: process.uptime() });
});

// Serve built frontend
app.use(express.static(path.join(__dirname, 'dist')));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] Bunker Online running on port ${PORT}`);
  console.log(`[Server] Health: http://localhost:${PORT}/health`);
});
