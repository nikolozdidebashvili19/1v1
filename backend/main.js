const cors = require("cors");
const express = require("express");
const { ObjectId } = require("mongodb");
const { connectDB } = require("./connection/main");
const {
  getPublicExercises,
  getRandomExerciseId,
  validateExerciseSolution,
} = require("./exercises");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: "1mb" }));

function roomsCollection() {
  return connectDB().then((db) => db.collection("rooms"));
}

function usersCollection() {
  return connectDB().then((db) => db.collection("users"));
}

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function toObjectId(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return new ObjectId(id);
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    elo: user.elo,
  };
}

function serializeRoom(room) {
  return {
    id: room._id.toString(),
    room_code: room.room_code,
    exercise_id: room.exercise_id,
    p1_id: room.p1_id?.toString() || null,
    p2_id: room.p2_id?.toString() || null,
    p1_vote: Boolean(room.p1_vote),
    p2_vote: Boolean(room.p2_vote),
    winner: room.winner?.toString() || null,
    status: room.status,
    elo_applied: Boolean(room.elo_applied),
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
  };
}

async function findRoomByCode(roomCode) {
  const rooms = await roomsCollection();
  return rooms.findOne({ room_code: roomCode });
}

function sendSse(res, event, data) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

app.get("/", (req, res) => {
  res.json({ ok: true, service: "coding-duel-api" });
});

app.get("/api/health", async (req, res, next) => {
  try {
    await connectDB();
    res.json({ ok: true, database: "connected" });
  } catch (error) {
    next(error);
  }
});

app.get("/api/exercises", (req, res) => {
  res.json(getPublicExercises());
});

app.post("/api/users", async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim();

    if (!username) {
      return res.status(400).json({ message: "Username is required." });
    }

    const users = await usersCollection();
    let user = await users.findOne({ username });

    if (!user) {
      const newUser = {
        username,
        elo: 1000,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await users.insertOne(newUser);
      user = { ...newUser, _id: result.insertedId };
    }

    res.json(serializeUser(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Username already exists." });
    }

    next(error);
  }
});

app.get("/api/users/:id", async (req, res, next) => {
  try {
    const userId = toObjectId(req.params.id);

    if (!userId) {
      return res.status(400).json({ message: "Invalid user id." });
    }

    const users = await usersCollection();
    const user = await users.findOne({ _id: userId });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(serializeUser(user));
  } catch (error) {
    next(error);
  }
});

app.post("/api/rooms", async (req, res, next) => {
  try {
    const hostUserId = toObjectId(req.body.userId);

    if (!hostUserId) {
      return res.status(400).json({ message: "Valid host user id is required." });
    }

    const users = await usersCollection();
    const host = await users.findOne({ _id: hostUserId });

    if (!host) {
      return res.status(404).json({ message: "Host user not found." });
    }

    const rooms = await roomsCollection();
    let insertedRoom;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const now = new Date();
      const room = {
        room_code: generateSixDigitCode(),
        exercise_id: getRandomExerciseId(),
        p1_id: hostUserId,
        p2_id: null,
        p1_vote: false,
        p2_vote: false,
        winner: null,
        status: "waiting",
        elo_applied: false,
        createdAt: now,
        updatedAt: now,
      };

      try {
        const result = await rooms.insertOne(room);
        insertedRoom = { ...room, _id: result.insertedId };
        break;
      } catch (error) {
        if (error.code !== 11000) {
          throw error;
        }
      }
    }

    if (!insertedRoom) {
      return res.status(500).json({ message: "Could not generate a room code." });
    }

    res.status(201).json(serializeRoom(insertedRoom));
  } catch (error) {
    next(error);
  }
});

app.get("/api/rooms/:roomCode", async (req, res, next) => {
  try {
    const room = await findRoomByCode(req.params.roomCode);

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    res.json(serializeRoom(room));
  } catch (error) {
    next(error);
  }
});

app.post("/api/rooms/:roomCode/join", async (req, res, next) => {
  try {
    const playerUserId = toObjectId(req.body.userId);

    if (!playerUserId) {
      return res.status(400).json({ message: "Valid player user id is required." });
    }

    const users = await usersCollection();
    const player = await users.findOne({ _id: playerUserId });

    if (!player) {
      return res.status(404).json({ message: "Player user not found." });
    }

    const rooms = await roomsCollection();
    const room = await rooms.findOne({ room_code: req.params.roomCode });

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    if (room.p1_id.equals(playerUserId) || room.p2_id?.equals(playerUserId)) {
      return res.json(serializeRoom(room));
    }

    if (room.status !== "waiting" || room.p2_id) {
      return res.status(409).json({ message: "Room is already full." });
    }

    const result = await rooms.findOneAndUpdate(
      { room_code: req.params.roomCode, status: "waiting", p2_id: null },
      {
        $set: {
          p2_id: playerUserId,
          status: "playing",
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    res.json(serializeRoom(result));
  } catch (error) {
    next(error);
  }
});

app.post("/api/rooms/:roomCode/skip", async (req, res, next) => {
  try {
    const playerUserId = toObjectId(req.body.userId);

    if (!playerUserId) {
      return res.status(400).json({ message: "Valid player user id is required." });
    }

    const rooms = await roomsCollection();
    const room = await rooms.findOne({ room_code: req.params.roomCode });

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    let voteField;

    if (room.p1_id.equals(playerUserId)) {
      voteField = "p1_vote";
    } else if (room.p2_id?.equals(playerUserId)) {
      voteField = "p2_vote";
    } else {
      return res.status(403).json({ message: "Only room players can vote." });
    }

    const result = await rooms.findOneAndUpdate(
      { room_code: req.params.roomCode, status: "playing" },
      {
        $set: {
          [voteField]: true,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!result) {
      return res.status(409).json({ message: "Room is not currently playing." });
    }

    res.json(serializeRoom(result));
  } catch (error) {
    next(error);
  }
});

app.post("/api/rooms/:roomCode/next-exercise", async (req, res, next) => {
  try {
    const hostUserId = toObjectId(req.body.userId);

    if (!hostUserId) {
      return res.status(400).json({ message: "Valid host user id is required." });
    }

    const room = await findRoomByCode(req.params.roomCode);

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    if (!room.p1_id.equals(hostUserId)) {
      return res.status(403).json({ message: "Only the host can advance the exercise." });
    }

    const rooms = await roomsCollection();
    const result = await rooms.findOneAndUpdate(
      {
        room_code: req.params.roomCode,
        p1_vote: true,
        p2_vote: true,
        status: "playing",
      },
      {
        $set: {
          exercise_id: getRandomExerciseId(room.exercise_id),
          p1_vote: false,
          p2_vote: false,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!result) {
      return res.status(409).json({ message: "Both players have not voted to skip." });
    }

    res.json(serializeRoom(result));
  } catch (error) {
    next(error);
  }
});

app.post("/api/rooms/:roomCode/submit", async (req, res, next) => {
  try {
    const playerUserId = toObjectId(req.body.userId);

    if (!playerUserId) {
      return res.status(400).json({ message: "Valid player user id is required." });
    }

    const room = await findRoomByCode(req.params.roomCode);

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    if (room.status !== "playing") {
      return res.status(409).json({ message: "Room is not currently playing." });
    }

    if (!room.p1_id.equals(playerUserId) && !room.p2_id?.equals(playerUserId)) {
      return res.status(403).json({ message: "Only room players can submit." });
    }

    const validation = validateExerciseSolution(room.exercise_id, req.body.solution);

    if (!validation.correct) {
      return res.json({
        correct: false,
        message: validation.message,
      });
    }

    const rooms = await roomsCollection();
    const result = await rooms.findOneAndUpdate(
      { room_code: req.params.roomCode, status: "playing", winner: null },
      {
        $set: {
          winner: playerUserId,
          status: "finished",
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!result) {
      return res.status(409).json({ message: "Winner already set or room is not playing." });
    }

    res.json({
      correct: true,
      room: serializeRoom(result),
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/rooms/:roomCode/win", async (req, res, next) => {
  try {
    const winnerUserId = toObjectId(req.body.userId);

    if (!winnerUserId) {
      return res.status(400).json({ message: "Valid winner user id is required." });
    }

    const room = await findRoomByCode(req.params.roomCode);

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    if (!room.p1_id.equals(winnerUserId) && !room.p2_id?.equals(winnerUserId)) {
      return res.status(403).json({ message: "Only room players can win." });
    }

    const validation = validateExerciseSolution(room.exercise_id, req.body.solution);

    if (!validation.correct) {
      return res.json({
        correct: false,
        message: validation.message,
      });
    }

    const rooms = await roomsCollection();
    const result = await rooms.findOneAndUpdate(
      { room_code: req.params.roomCode, status: "playing", winner: null },
      {
        $set: {
          winner: winnerUserId,
          status: "finished",
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!result) {
      return res.status(409).json({ message: "Winner already set or room is not playing." });
    }

    res.json({
      correct: true,
      room: serializeRoom(result),
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/rooms/:roomCode/apply-elo", async (req, res, next) => {
  try {
    const room = await findRoomByCode(req.params.roomCode);

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    if (room.status !== "finished" || !room.winner) {
      return res.status(409).json({ message: "Room does not have a winner yet." });
    }

    const winnerId = room.winner;
    const loserId = room.winner.equals(room.p1_id) ? room.p2_id : room.p1_id;

    if (!loserId) {
      return res.status(409).json({ message: "Cannot apply ELO without two players." });
    }

    const rooms = await roomsCollection();
    const claim = await rooms.updateOne(
      { room_code: req.params.roomCode, status: "finished", elo_applied: false },
      {
        $set: {
          elo_applied: true,
          updatedAt: new Date(),
        },
      },
    );

    const users = await usersCollection();

    if (claim.modifiedCount === 1) {
      await users.bulkWrite([
        {
          updateOne: {
            filter: { _id: winnerId },
            update: { $inc: { elo: 20 }, $set: { updatedAt: new Date() } },
          },
        },
        {
          updateOne: {
            filter: { _id: loserId },
            update: { $inc: { elo: -25 }, $set: { updatedAt: new Date() } },
          },
        },
      ]);
    }

    const [winner, loser, updatedRoom] = await Promise.all([
      users.findOne({ _id: winnerId }),
      users.findOne({ _id: loserId }),
      rooms.findOne({ room_code: req.params.roomCode }),
    ]);

    res.json({
      applied: claim.modifiedCount === 1,
      room: serializeRoom(updatedRoom),
      winner: serializeUser(winner),
      loser: serializeUser(loser),
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/rooms/:roomCode/watch", async (req, res, next) => {
  try {
    const room = await findRoomByCode(req.params.roomCode);

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    res.writeHead(200, {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream",
      "X-Accel-Buffering": "no",
    });

    sendSse(res, "room", serializeRoom(room));

    const rooms = await roomsCollection();
    const stream = rooms.watch(
      [
        {
          $match: {
            "documentKey._id": room._id,
          },
        },
      ],
      { fullDocument: "updateLookup" },
    );

    const heartbeat = setInterval(() => {
      res.write(": keep-alive\n\n");
    }, 25000);

    stream.on("change", (change) => {
      if (change.fullDocument) {
        sendSse(res, "room", serializeRoom(change.fullDocument));
      }
    });

    stream.on("error", (error) => {
      sendSse(res, "error", { message: error.message });
    });

    req.on("close", async () => {
      clearInterval(heartbeat);
      await stream.close().catch(() => {});
    });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: error.message || "Server error" });
});

connectDB()
  .then(() => {
    return Promise.all([
      roomsCollection().then((rooms) => rooms.createIndex({ room_code: 1 }, { unique: true })),
      usersCollection().then((users) => users.createIndex({ username: 1 }, { unique: true })),
    ]);
  })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
