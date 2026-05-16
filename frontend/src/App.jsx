import { useEffect, useMemo, useRef, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Request failed");
  }

  return response.json();
}

function loadSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("coding-duel-user")) || null;
  } catch {
    return null;
  }
}

function App() {
  const [user, setUser] = useState(loadSavedUser);
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState(null);
  const [joinCode, setJoinCode] = useState("");
  const [exercises, setExercises] = useState([]);
  const [syncStatus, setSyncStatus] = useState("offline");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [solution, setSolution] = useState(
    "function solve(input) {\n  // write your solution here\n}",
  );

  const advancingSkipKey = useRef("");
  const applyingEloKey = useRef("");

  const role = useMemo(() => {
    if (!room || !user) return "none";
    if (room.p1_id === user.id) return "p1";
    if (room.p2_id === user.id) return "p2";
    return "spectator";
  }, [room, user]);

  const currentExercise = useMemo(
    () => exercises.find((exercise) => exercise.id === room?.exercise_id),
    [exercises, room?.exercise_id],
  );

  const hasVoted = role === "p1" ? room?.p1_vote : role === "p2" ? room?.p2_vote : false;
  const opponentReady =
    role === "p1" ? Boolean(room?.p2_id) : role === "p2" ? Boolean(room?.p1_id) : false;

  useEffect(() => {
    api("/api/exercises")
      .then(setExercises)
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    setSubmissionMessage("");
  }, [room?.exercise_id]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("coding-duel-user", JSON.stringify(user));
    }
  }, [user]);

  useEffect(() => {
    if (!room?.room_code) return undefined;

    const events = new EventSource(`${API_BASE_URL}/api/rooms/${room.room_code}/watch`);
    setSyncStatus("connecting");

    events.addEventListener("open", () => {
      setSyncStatus("live");
    });

    events.addEventListener("room", (event) => {
      setRoom(JSON.parse(event.data));
      setSyncStatus("live");
    });

    events.addEventListener("error", () => {
      setSyncStatus(events.readyState === EventSource.CLOSED ? "closed" : "reconnecting");
    });

    return () => {
      events.close();
    };
  }, [room?.room_code]);

  useEffect(() => {
    if (
      !room ||
      !user ||
      role !== "p1" ||
      room.status !== "playing" ||
      !room.p1_vote ||
      !room.p2_vote
    ) {
      return;
    }

    const skipKey = `${room.id}:${room.exercise_id}`;

    if (advancingSkipKey.current === skipKey) {
      return;
    }

    advancingSkipKey.current = skipKey;

    api(`/api/rooms/${room.room_code}/next-exercise`, {
      method: "POST",
      body: JSON.stringify({ userId: user.id }),
    }).catch((requestError) => setError(requestError.message));
  }, [room, role, user]);

  useEffect(() => {
    if (!room || !user || room.status !== "finished" || !room.winner) {
      return;
    }

    const eloKey = `${room.id}:${room.winner}`;

    if (applyingEloKey.current === eloKey) {
      return;
    }

    applyingEloKey.current = eloKey;

    api(`/api/rooms/${room.room_code}/apply-elo`, {
      method: "POST",
      body: JSON.stringify({ userId: user.id }),
    })
      .then((result) => {
        setRoom(result.room);

        if (result.winner.id === user.id) {
          setUser(result.winner);
        }

        if (result.loser.id === user.id) {
          setUser(result.loser);
        }
      })
      .catch((requestError) => setError(requestError.message));
  }, [room, user]);

  async function handleCreateUser(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const createdUser = await api("/api/users", {
        method: "POST",
        body: JSON.stringify({ username }),
      });

      setUser(createdUser);
      setUsername("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateRoom() {
    setBusy(true);
    setError("");

    try {
      const createdRoom = await api("/api/rooms", {
        method: "POST",
        body: JSON.stringify({ userId: user.id }),
      });

      setRoom(createdRoom);
      setJoinCode(createdRoom.room_code);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleJoinRoom(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const joinedRoom = await api(`/api/rooms/${joinCode}/join`, {
        method: "POST",
        body: JSON.stringify({ userId: user.id }),
      });

      setRoom(joinedRoom);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSkip() {
    setBusy(true);
    setError("");

    try {
      const updatedRoom = await api(`/api/rooms/${room.room_code}/skip`, {
        method: "POST",
        body: JSON.stringify({ userId: user.id }),
      });

      setRoom(updatedRoom);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitSolution() {
    setBusy(true);
    setError("");
    setSubmissionMessage("");

    try {
      const result = await api(`/api/rooms/${room.room_code}/submit`, {
        method: "POST",
        body: JSON.stringify({ userId: user.id, solution }),
      });

      if (!result.correct) {
        setSubmissionMessage(result.message);
        return;
      }

      setSubmissionMessage("Correct answer submitted.");
      setRoom(result.room);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <section className="mx-auto grid max-w-6xl gap-6">
        <header className="flex flex-col gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-emerald-300">Coding Duel</p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              1v1 real-time arena
            </h1>
          </div>

          <div className="rounded-md border border-slate-800 bg-slate-900 px-4 py-3 text-sm">
            <span className="font-semibold text-slate-400">Sync:</span>{" "}
            <span className="font-bold text-emerald-300">{syncStatus}</span>
          </div>
        </header>

        {error && (
          <div className="rounded-md border border-red-500/40 bg-red-950 px-4 py-3 text-red-100">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="grid gap-4">
            <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-3 text-lg font-bold">Player</h2>
              {user ? (
                <div className="grid gap-2">
                  <p className="text-xl font-black">{user.username}</p>
                  <p className="text-slate-300">ELO {user.elo}</p>
                  <p className="text-sm text-slate-500">Role: {role}</p>
                </div>
              ) : (
                <form className="grid gap-3" onSubmit={handleCreateUser}>
                  <input
                    className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-emerald-400"
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Username"
                    required
                    value={username}
                  />
                  <button
                    className="rounded-md bg-emerald-400 px-4 py-2 font-black text-slate-950 disabled:opacity-60"
                    disabled={busy}
                    type="submit"
                  >
                    Save player
                  </button>
                </form>
              )}
            </section>

            <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-3 text-lg font-bold">Room</h2>
              <div className="grid gap-3">
                <button
                  className="rounded-md bg-cyan-300 px-4 py-2 font-black text-slate-950 disabled:opacity-60"
                  disabled={!user || busy}
                  onClick={handleCreateRoom}
                  type="button"
                >
                  Host room
                </button>

                <form className="grid gap-3" onSubmit={handleJoinRoom}>
                  <input
                    className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-cyan-300"
                    inputMode="numeric"
                    maxLength={6}
                    onChange={(event) => setJoinCode(event.target.value.replace(/\D/g, ""))}
                    placeholder="6-digit room code"
                    required
                    value={joinCode}
                  />
                  <button
                    className="rounded-md border border-slate-700 px-4 py-2 font-black text-slate-100 disabled:opacity-60"
                    disabled={!user || busy || joinCode.length !== 6}
                    type="submit"
                  >
                    Join room
                  </button>
                </form>
              </div>
            </section>

            {room && (
              <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <h2 className="mb-3 text-lg font-bold">Room state</h2>
                <div className="grid gap-2 text-sm text-slate-300">
                  <p>
                    Code: <span className="font-black text-white">{room.room_code}</span>
                  </p>
                  <p>Status: {room.status}</p>
                  <p>P1 skip: {room.p1_vote ? "yes" : "no"}</p>
                  <p>P2 skip: {room.p2_vote ? "yes" : "no"}</p>
                  <p>Winner: {room.winner || "none"}</p>
                </div>
              </section>
            )}
          </aside>

          <section className="grid gap-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase text-slate-500">
                    Exercise #{room?.exercise_id ?? "-"}
                  </p>
                  <h2 className="text-2xl font-black">
                    {currentExercise?.title || "Create or join a room"}
                  </h2>
                </div>

                {room && (
                  <div className="rounded-md bg-slate-950 px-3 py-2 text-sm font-bold text-slate-300">
                    {room.status}
                  </div>
                )}
              </div>

              {currentExercise ? (
                <div className="grid gap-4">
                  <p className="text-slate-300">{currentExercise.prompt}</p>
                  <div className="grid gap-2">
                    {currentExercise.examples.map((example) => (
                      <pre
                        className="overflow-x-auto rounded-md bg-slate-950 p-3 text-sm text-emerald-200"
                        key={example}
                      >
                        {example}
                      </pre>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-slate-400">
                  Create a player, host a room, or join a room code to start.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Solution</h2>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="rounded-md border border-slate-700 px-4 py-2 font-black disabled:opacity-60"
                    disabled={!room || room.status !== "playing" || busy || hasVoted}
                    onClick={handleSkip}
                    type="button"
                  >
                    {hasVoted ? "Skip voted" : "Vote skip"}
                  </button>
                  <button
                    className="rounded-md bg-emerald-400 px-4 py-2 font-black text-slate-950 disabled:opacity-60"
                    disabled={!room || room.status !== "playing" || !opponentReady || busy}
                    onClick={handleSubmitSolution}
                    type="button"
                  >
                    Submit
                  </button>
                </div>
              </div>

              {submissionMessage && (
                <div className="mb-3 rounded-md border border-amber-400/40 bg-amber-950 px-4 py-3 text-amber-100">
                  {submissionMessage}
                </div>
              )}

              <textarea
                className="min-h-80 w-full resize-y rounded-md border border-slate-700 bg-slate-950 p-4 font-mono text-sm text-slate-100 outline-none focus:border-emerald-400"
                onChange={(event) => {
                  setSolution(event.target.value);
                  setSubmissionMessage("");
                }}
                spellCheck="false"
                value={solution}
              />
            </div>

            {room?.status === "finished" && (
              <div className="rounded-lg border border-emerald-400/40 bg-emerald-950 p-5">
                <h2 className="text-xl font-black">Match finished</h2>
                <p className="mt-2 text-emerald-100">
                  Winner gains +20 ELO. Loser loses -25 ELO.
                </p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

export default App;
