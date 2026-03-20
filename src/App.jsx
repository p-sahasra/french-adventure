import { useState, useEffect, useRef, useCallback } from "react";

// ─── Speech Synthesis Helper ────────────────────────────
function speak(text, rate = 0.85) {
  if (!window.speechSynthesis) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  u.rate = rate;
  // Try to find a French voice
  const voices = window.speechSynthesis.getVoices();
  const frVoice = voices.find(v => v.lang.startsWith("fr"));
  if (frVoice) u.voice = frVoice;
  window.speechSynthesis.speak(u);
  return true;
}

function SpeakerButton({ text, size = 32, color = "#2196F3" }) {
  const [playing, setPlaying] = useState(false);
  const handleClick = (e) => {
    e.stopPropagation();
    setPlaying(true);
    speak(text);
    setTimeout(() => setPlaying(false), 1200);
  };
  return (
    <button onClick={handleClick} style={{
      background: color + "18", border: "none", borderRadius: "50%",
      width: size, height: size, display: "inline-flex", alignItems: "center", justifyContent: "center",
      cursor: "pointer", fontSize: size * 0.55, transition: "transform 0.15s",
      transform: playing ? "scale(1.2)" : "scale(1)", flexShrink: 0,
    }} aria-label={`Pronounce: ${text}`}>
      🔊
    </button>
  );
}

function SayAgainButton({ text, color = "#2196F3" }) {
  return (
    <button onClick={() => speak(text)} style={{
      fontFamily: "'Fredoka', sans-serif", fontSize: 14, fontWeight: 600,
      background: color + "15", color: color, border: `2px solid ${color}33`,
      borderRadius: 14, padding: "6px 16px", cursor: "pointer", display: "inline-flex",
      alignItems: "center", gap: 6,
    }}>
      🔄 Say it again
    </button>
  );
}

// ─── Scene Card Component ───────────────────────────────
function SceneCard({ emoji, french, phonetic, english, color = "#2196F3", size = "normal" }) {
  const isSmall = size === "small";
  return (
    <div style={{
      background: "white", borderRadius: 18, padding: isSmall ? "12px 14px" : "16px 20px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.05)", border: `2px solid ${color}22`,
      display: "flex", alignItems: "center", gap: isSmall ? 10 : 14, minWidth: 0,
    }}>
      <div style={{ fontSize: isSmall ? 32 : 44, flexShrink: 0 }}>{emoji}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: isSmall ? 18 : 22, fontWeight: 700, color: "#2D3436" }}>{french}</span>
          <SpeakerButton text={french} size={isSmall ? 26 : 30} color={color} />
        </div>
        <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: isSmall ? 13 : 15, color: "#999", fontStyle: "italic" }}>({phonetic})</div>
        <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: isSmall ? 14 : 16, color: "#666" }}>{english}</div>
      </div>
    </div>
  );
}

// ─── Phrase Builder Component ───────────────────────────
function PhraseBuilder({ slots, options, onComplete, color = "#2196F3" }) {
  const [filled, setFilled] = useState(slots.map(s => s.fixed || null));
  const [feedback, setFeedback] = useState(null);

  const nextEmpty = filled.findIndex((f, i) => !f && !slots[i].fixed);

  const handlePick = (option) => {
    if (nextEmpty === -1) return;
    const newFilled = [...filled];
    newFilled[nextEmpty] = option;
    setFilled(newFilled);
    speak(option);
    if (newFilled.every(f => f)) {
      const sentence = newFilled.join(" ");
      setTimeout(() => speak(sentence), 600);
      const correct = slots.every((s, i) => s.fixed || s.answer === newFilled[i]);
      setFeedback(correct ? "correct" : "try-again");
      if (correct && onComplete) setTimeout(onComplete, 1500);
    }
  };

  const reset = () => { setFilled(slots.map(s => s.fixed || null)); setFeedback(null); };

  return (
    <div style={{ background: "#F9F9F9", borderRadius: 18, padding: "16px 18px" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14, justifyContent: "center" }}>
        {filled.map((f, i) => (
          <div key={i} style={{
            fontFamily: "'Fredoka', sans-serif", fontSize: 20, fontWeight: 600,
            padding: "8px 16px", borderRadius: 14, minWidth: 60, textAlign: "center",
            background: f ? (slots[i].fixed ? color + "15" : "#E8F5E9") : "white",
            border: f ? `2px solid ${slots[i].fixed ? color + "44" : "#66BB6A55"}` : "2px dashed #CCC",
            color: f ? "#2D3436" : "#CCC",
          }}>{f || "___"}</div>
        ))}
      </div>
      {nextEmpty !== -1 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          {options.map((opt, i) => (
            <button key={i} onClick={() => handlePick(opt)} style={{
              fontFamily: "'Fredoka', sans-serif", fontSize: 17, fontWeight: 600,
              padding: "10px 18px", borderRadius: 14, border: `2px solid ${color}33`,
              background: "white", color: color, cursor: "pointer",
            }}>{opt}</button>
          ))}
        </div>
      )}
      {feedback === "correct" && (
        <div style={{ textAlign: "center", marginTop: 12, fontFamily: "'Fredoka', sans-serif", fontSize: 20, color: "#43A047" }}>
          🎉 Magnifique!
        </div>
      )}
      {feedback === "try-again" && (
        <div style={{ textAlign: "center", marginTop: 12 }}>
          <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 18, color: "#F59E0B" }}>Almost! </span>
          <button onClick={reset} style={{
            fontFamily: "'Fredoka', sans-serif", fontSize: 15, fontWeight: 600,
            padding: "6px 16px", borderRadius: 12, border: "none",
            background: color + "15", color: color, cursor: "pointer", marginLeft: 8,
          }}>Try again</button>
        </div>
      )}
    </div>
  );
}

// ─── Matching Grid Component ────────────────────────────
function MatchingGrid({ pairs, color = "#2196F3" }) {
  const [selected, setSelected] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrongPair, setWrongPair] = useState(null);

  const frenchItems = pairs.map((p, i) => ({ ...p, idx: i, side: "french" }));
  const meaningItems = pairs.map((p, i) => ({ ...p, idx: i, side: "meaning" }));

  const handleTap = (side, idx) => {
    if (matched.includes(idx)) return;
    if (!selected) {
      setSelected({ side, idx });
      if (side === "french") speak(pairs[idx].french);
    } else if (selected.side === side) {
      if (side === "french") speak(pairs[idx].french);
      setSelected({ side, idx });
    } else {
      const frIdx = side === "french" ? idx : selected.idx;
      const mIdx = side === "meaning" ? idx : selected.idx;
      if (frIdx === mIdx) {
        setMatched([...matched, frIdx]);
        speak(pairs[frIdx].french);
        setSelected(null);
      } else {
        setWrongPair({ frIdx, mIdx });
        setTimeout(() => { setWrongPair(null); setSelected(null); }, 800);
      }
    }
  };

  const allDone = matched.length === pairs.length;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 14, color: color, textAlign: "center", fontWeight: 600 }}>French</div>
          {frenchItems.map((item) => {
            const isMatched = matched.includes(item.idx);
            const isSelected = selected?.side === "french" && selected?.idx === item.idx;
            const isWrong = wrongPair?.frIdx === item.idx;
            return (
              <button key={item.idx} onClick={() => handleTap("french", item.idx)} style={{
                fontFamily: "'Fredoka', sans-serif", fontSize: 17, fontWeight: 600,
                padding: "12px 10px", borderRadius: 14, border: "2px solid",
                borderColor: isMatched ? "#66BB6A" : isWrong ? "#E53935" : isSelected ? color : "#E0E0E0",
                background: isMatched ? "#E8F5E9" : isSelected ? color + "12" : "white",
                color: isMatched ? "#43A047" : "#2D3436", cursor: isMatched ? "default" : "pointer",
                opacity: isMatched ? 0.7 : 1, transition: "all 0.2s",
              }}>
                {item.emoji} {item.french}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 14, color: color, textAlign: "center", fontWeight: 600 }}>Meaning</div>
          {meaningItems.map((item) => {
            const isMatched = matched.includes(item.idx);
            const isSelected = selected?.side === "meaning" && selected?.idx === item.idx;
            const isWrong = wrongPair?.mIdx === item.idx;
            return (
              <button key={item.idx} onClick={() => handleTap("meaning", item.idx)} style={{
                fontFamily: "'Fredoka', sans-serif", fontSize: 16, fontWeight: 600,
                padding: "12px 10px", borderRadius: 14, border: "2px solid",
                borderColor: isMatched ? "#66BB6A" : isWrong ? "#E53935" : isSelected ? color : "#E0E0E0",
                background: isMatched ? "#E8F5E9" : isSelected ? color + "12" : "white",
                color: isMatched ? "#43A047" : "#555", cursor: isMatched ? "default" : "pointer",
                opacity: isMatched ? 0.7 : 1, transition: "all 0.2s",
              }}>
                {item.meaningEmoji || item.emoji} {item.english}
              </button>
            );
          })}
        </div>
      </div>
      {allDone && (
        <div style={{ textAlign: "center", marginTop: 14, fontFamily: "'Fredoka', sans-serif", fontSize: 22, color: "#43A047" }}>
          🎉 Parfait! All matched!
        </div>
      )}
    </div>
  );
}

// ─── Sorting Bins Component ─────────────────────────────
function SortingBins({ bins, cards, color = "#2196F3" }) {
  const [remaining, setRemaining] = useState(cards.map((_, i) => i));
  const [sorted, setSorted] = useState(bins.map(() => []));
  const [lastResult, setLastResult] = useState(null);

  const currentIdx = remaining[0];
  const current = currentIdx != null ? cards[currentIdx] : null;

  const handleSort = (binIdx) => {
    if (!current) return;
    const correct = current.bin === binIdx;
    if (correct) {
      speak(current.french);
      const newSorted = sorted.map((b, i) => i === binIdx ? [...b, current] : b);
      setSorted(newSorted);
      setRemaining(remaining.slice(1));
      setLastResult("correct");
    } else {
      setLastResult("wrong");
    }
    setTimeout(() => setLastResult(null), 800);
  };

  const allDone = remaining.length === 0;

  return (
    <div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 14 }}>
        {bins.map((bin, i) => (
          <button key={i} onClick={() => handleSort(i)} style={{
            fontFamily: "'Fredoka', sans-serif", fontSize: 16, fontWeight: 700,
            padding: "12px 20px", borderRadius: 16, border: `3px solid ${bin.color || color}`,
            background: bin.color ? bin.color + "12" : color + "12",
            color: bin.color || color, cursor: "pointer", flex: 1, textAlign: "center",
          }}>
            {bin.emoji} {bin.label}
            <div style={{ fontSize: 12, fontWeight: 400, color: "#999", marginTop: 4 }}>
              {sorted[i].length} items
            </div>
          </button>
        ))}
      </div>

      {current && (
        <div style={{
          textAlign: "center", padding: "18px 20px",
          background: lastResult === "correct" ? "#E8F5E9" : lastResult === "wrong" ? "#FFEBEE" : "white",
          borderRadius: 18, boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
          transition: "background 0.3s",
        }}>
          <div style={{ fontSize: 36, marginBottom: 6 }}>{current.emoji}</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 22, fontWeight: 700, color: "#2D3436" }}>{current.french}</span>
            <SpeakerButton text={current.french} size={28} color={color} />
          </div>
          <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 14, color: "#999", fontStyle: "italic" }}>({current.phonetic})</div>
          <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 16, color: "#666", marginTop: 4 }}>{current.english}</div>
        </div>
      )}

      {allDone && (
        <div style={{ textAlign: "center", padding: 18, fontFamily: "'Fredoka', sans-serif", fontSize: 22, color: "#43A047" }}>
          🎉 Très bien! All sorted!
        </div>
      )}
    </div>
  );
}

// ─── Conversation Flow Component ────────────────────────
function ConversationFlow({ lines, color = "#2196F3" }) {
  const [currentLine, setCurrentLine] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showAll, setShowAll] = useState(false);

  const handlePick = (lineIdx, choice) => {
    setAnswers({ ...answers, [lineIdx]: choice });
    speak(choice);
    setTimeout(() => setCurrentLine(lineIdx + 1), 800);
  };

  const playAll = () => {
    setShowAll(true);
    let delay = 0;
    lines.forEach((line, i) => {
      const text = line.fixed || answers[i] || "";
      if (text) {
        setTimeout(() => speak(text), delay);
        delay += 2000;
      }
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {lines.map((line, i) => {
        if (i > currentLine && !showAll) return null;
        const isHer = line.speaker === "child";
        const text = line.fixed || answers[i];

        return (
          <div key={i} style={{
            display: "flex", justifyContent: isHer ? "flex-end" : "flex-start",
            animation: "fadeSlideUp 0.3s ease-out",
          }}>
            <div style={{
              maxWidth: "80%", padding: "12px 16px", borderRadius: 18,
              borderBottomRightRadius: isHer ? 4 : 18,
              borderBottomLeftRadius: isHer ? 18 : 4,
              background: isHer ? color + "15" : "#F5F5F5",
              border: `2px solid ${isHer ? color + "33" : "#E0E0E0"}`,
            }}>
              <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 12, color: "#999", marginBottom: 4 }}>
                {line.speakerLabel || (isHer ? "You" : "Other")}
              </div>
              {text ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 18, fontWeight: 600, color: "#2D3436" }}>{text}</span>
                  <SpeakerButton text={text} size={26} color={color} />
                </div>
              ) : line.choices ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 14, color: "#999" }}>Pick your response:</div>
                  {line.choices.map((c, ci) => (
                    <button key={ci} onClick={() => handlePick(i, c)} style={{
                      fontFamily: "'Fredoka', sans-serif", fontSize: 16, fontWeight: 600,
                      padding: "10px 16px", borderRadius: 12, border: `2px solid ${color}33`,
                      background: "white", color: color, cursor: "pointer", textAlign: "left",
                    }}>{c}</button>
                  ))}
                </div>
              ) : null}
              {line.english && text && (
                <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 13, color: "#999", marginTop: 4 }}>{line.english}</div>
              )}
            </div>
          </div>
        );
      })}

      {(currentLine >= lines.length || showAll) && (
        <div style={{ textAlign: "center", marginTop: 10 }}>
          <button onClick={playAll} style={{
            fontFamily: "'Fredoka', sans-serif", fontSize: 15, fontWeight: 600,
            padding: "10px 22px", borderRadius: 14, border: "none",
            background: color, color: "white", cursor: "pointer",
          }}>▶️ Play All</button>
        </div>
      )}
    </div>
  );
}

// ─── Feeling Picker Component ───────────────────────────
function FeelingPicker({ feelings, targetIdx, onCorrect, color = "#9C27B0" }) {
  const [picked, setPicked] = useState(null);

  const handlePick = (idx) => {
    setPicked(idx);
    speak(feelings[idx].french);
    if (idx === targetIdx && onCorrect) setTimeout(onCorrect, 1000);
  };

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
      {feelings.map((f, i) => {
        const isCorrect = picked === i && i === targetIdx;
        const isWrong = picked === i && i !== targetIdx;
        return (
          <button key={i} onClick={() => handlePick(i)} style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            padding: "14px 12px", borderRadius: 18, border: "2px solid",
            borderColor: isCorrect ? "#66BB6A" : isWrong ? "#E5393533" : "#E0E0E0",
            background: isCorrect ? "#E8F5E9" : isWrong ? "#FFEBEE" : "white",
            cursor: "pointer", minWidth: 80, transition: "all 0.2s",
          }}>
            <span style={{ fontSize: 32 }}>{f.emoji}</span>
            <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 13, fontWeight: 600, color: "#555" }}>{f.french}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Weather Card Component ─────────────────────────────
function WeatherCard({ weather, color = "#2196F3" }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${color}15, ${color}08)`,
      borderRadius: 22, padding: "20px 24px", textAlign: "center",
      border: `2px solid ${color}22`,
    }}>
      <div style={{ fontSize: 60, marginBottom: 8 }}>{weather.emoji}</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 24, fontWeight: 700, color: "#2D3436" }}>{weather.french}</span>
        <SpeakerButton text={weather.french} size={32} color={color} />
      </div>
      <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 15, color: "#999", fontStyle: "italic" }}>({weather.phonetic})</div>
      <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 17, color: "#666", marginTop: 4 }}>{weather.english}</div>
    </div>
  );
}

// ─── Scavenger Checklist Component ──────────────────────
function ScavengerChecklist({ items, color = "#4CAF50" }) {
  const [found, setFound] = useState([]);

  const toggle = (idx) => {
    if (found.includes(idx)) {
      setFound(found.filter(i => i !== idx));
    } else {
      setFound([...found, idx]);
      speak(items[idx].french);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((item, i) => {
        const isFound = found.includes(i);
        return (
          <button key={i} onClick={() => toggle(i)} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
            borderRadius: 14, border: `2px solid ${isFound ? "#66BB6A" : "#E0E0E0"}`,
            background: isFound ? "#E8F5E9" : "white", cursor: "pointer", textAlign: "left",
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", border: `2px solid ${isFound ? "#66BB6A" : "#CCC"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: isFound ? "#66BB6A" : "transparent", color: "white", fontSize: 14,
            }}>{isFound ? "✓" : ""}</div>
            <span style={{ fontSize: 24, flexShrink: 0 }}>{item.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 17, fontWeight: 600, color: "#2D3436" }}>{item.french}</span>
                <SpeakerButton text={item.french} size={24} color={color} />
              </div>
              <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: 14, color: "#999" }}>{item.english}</span>
            </div>
          </button>
        );
      })}
      {found.length === items.length && (
        <div style={{ textAlign: "center", fontFamily: "'Fredoka', sans-serif", fontSize: 20, color: "#43A047", marginTop: 8 }}>
          🎉 All found! Bravo!
        </div>
      )}
    </div>
  );
}

// ─── Sequence Strip Component ───────────────────────────
function SequenceStrip({ steps, color = "#FF9800" }) {
  const [order, setOrder] = useState([]);
  const remaining = steps.filter((_, i) => !order.includes(i));
  const allDone = order.length === steps.length;
  const isCorrect = allDone && order.every((val, i) => val === i);

  const handlePick = (idx) => {
    const newOrder = [...order, idx];
    setOrder(newOrder);
    speak(steps[idx].french);
  };

  const reset = () => setOrder([]);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 12 }}>
        {order.map((stepIdx, i) => (
          <div key={i} style={{
            background: color + "15", borderRadius: 16, padding: "10px 14px", minWidth: 90,
            textAlign: "center", border: `2px solid ${color}33`, flexShrink: 0,
          }}>
            <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 12, color: color, fontWeight: 700 }}>Step {i + 1}</div>
            <div style={{ fontSize: 28 }}>{steps[stepIdx].emoji}</div>
            <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 13, fontWeight: 600, color: "#2D3436" }}>{steps[stepIdx].french}</div>
          </div>
        ))}
        {!allDone && (
          <div style={{
            background: "#F5F5F5", borderRadius: 16, padding: "10px 14px", minWidth: 90,
            textAlign: "center", border: "2px dashed #CCC", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 14, color: "#CCC" }}>Next?</span>
          </div>
        )}
      </div>

      {!allDone && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          {remaining.map((step) => {
            const origIdx = steps.indexOf(step);
            return (
              <button key={origIdx} onClick={() => handlePick(origIdx)} style={{
                fontFamily: "'Fredoka', sans-serif", fontSize: 15, fontWeight: 600,
                padding: "10px 16px", borderRadius: 14, border: `2px solid ${color}33`,
                background: "white", color: "#2D3436", cursor: "pointer",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                <span style={{ fontSize: 22 }}>{step.emoji}</span> {step.french}
              </button>
            );
          })}
        </div>
      )}

      {allDone && (
        <div style={{ textAlign: "center", marginTop: 10 }}>
          {isCorrect ? (
            <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 20, color: "#43A047" }}>🎉 Parfait! Perfect order!</div>
          ) : (
            <div>
              <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 18, color: "#F59E0B" }}>Good try! Not quite the right order.</div>
              <button onClick={reset} style={{
                fontFamily: "'Fredoka', sans-serif", fontSize: 15, fontWeight: 600,
                padding: "8px 20px", borderRadius: 12, border: "none",
                background: color + "15", color: color, cursor: "pointer", marginTop: 8,
              }}>Try again</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Tap Quiz Component (Hear → Pick) ───────────────────
function TapQuiz({ questions, color = "#2196F3" }) {
  const [current, setCurrent] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [bestStreak, setBestStreak] = useState(0);

  const q = questions[current];

  useEffect(() => {
    if (q && q.autoSpeak) speak(q.autoSpeak);
  }, [current]);

  const handlePick = (optIdx) => {
    const correct = optIdx === q.correctIdx;
    setFeedback(correct ? "correct" : "wrong");
    if (correct) {
      speak(q.options[optIdx].french || q.autoSpeak || "");
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > bestStreak) setBestStreak(newStreak);
    } else {
      setStreak(0);
    }
    setTimeout(() => {
      setFeedback(null);
      setCurrent((current + 1) % questions.length);
    }, correct ? 1000 : 1500);
  };

  if (!q) return null;

  return (
    <div>
      {/* Streak dots */}
      <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 14 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} style={{
            width: 12, height: 12, borderRadius: "50%",
            background: i < streak % 5 ? "#66BB6A" : streak >= 5 && i < 5 ? "#FFD700" : "#E0E0E0",
            transition: "background 0.3s",
          }} />
        ))}
      </div>

      <div style={{
        textAlign: "center", padding: "18px 20px", marginBottom: 14,
        background: feedback === "correct" ? "#E8F5E9" : feedback === "wrong" ? "#FFEBEE" : "#FAFAFA",
        borderRadius: 18, transition: "background 0.3s",
      }}>
        {q.prompt && <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 17, color: "#555", marginBottom: 8 }}>{q.prompt}</div>}
        {q.emoji && <div style={{ fontSize: 48, marginBottom: 8 }}>{q.emoji}</div>}
        {q.autoSpeak && (
          <div style={{ marginBottom: 8 }}>
            <SayAgainButton text={q.autoSpeak} color={color} />
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {q.options.map((opt, i) => (
          <button key={i} onClick={() => !feedback && handlePick(i)} style={{
            fontFamily: "'Fredoka', sans-serif", fontSize: 18, fontWeight: 600,
            padding: "14px 20px", borderRadius: 16, border: "2px solid",
            borderColor: feedback && i === q.correctIdx ? "#66BB6A" : feedback && feedback === "wrong" ? "#E0E0E0" : color + "33",
            background: feedback && i === q.correctIdx ? "#E8F5E9" : "white",
            color: "#2D3436", cursor: feedback ? "default" : "pointer",
            display: "flex", alignItems: "center", gap: 10, transition: "all 0.2s",
            opacity: feedback && i !== q.correctIdx ? 0.5 : 1,
          }}>
            {opt.emoji && <span style={{ fontSize: 24 }}>{opt.emoji}</span>}
            {opt.label || opt.french || opt.english}
          </button>
        ))}
      </div>

      {feedback === "correct" && (
        <div style={{ textAlign: "center", marginTop: 12, fontFamily: "'Fredoka', sans-serif", fontSize: 20, color: "#43A047" }}>
          🎉 Oui! Bravo!
        </div>
      )}
      {feedback === "wrong" && (
        <div style={{ textAlign: "center", marginTop: 12, fontFamily: "'Fredoka', sans-serif", fontSize: 18, color: "#F59E0B" }}>
          Not quite — listen again! 🔊
        </div>
      )}
    </div>
  );
}


// ─── Level & Lesson Data ────────────────────────────────
const LEVELS = [
  { id: 0, title: "Bonjour!", subtitle: "Hellos, goodbyes & being polite", emoji: "👋", color: "#E53935", colorLight: "#FFEBEE" },
  { id: 1, title: "Ma famille", subtitle: "Family & people", emoji: "👨‍👩‍👧", color: "#E91E90", colorLight: "#FCE4EC" },
  { id: 2, title: "Le matin", subtitle: "Morning routine", emoji: "🌅", color: "#FF9800", colorLight: "#FFF3E0" },
  { id: 3, title: "À table!", subtitle: "Food & meals", emoji: "🍽️", color: "#F59E0B", colorLight: "#FFF8E1" },
  { id: 4, title: "Comment ça va?", subtitle: "Feelings & body", emoji: "💜", color: "#9C27B0", colorLight: "#F3E5F5" },
  { id: 5, title: "Je vois...", subtitle: "Colors, numbers & describing", emoji: "🌈", color: "#2196F3", colorLight: "#E3F2FD" },
  { id: 6, title: "On joue!", subtitle: "Playing & activities", emoji: "🎮", color: "#4CAF50", colorLight: "#E8F5E9" },
  { id: 7, title: "La nature", subtitle: "Outside, weather & animals", emoji: "🌿", color: "#2E7D32", colorLight: "#E8F5E9" },
  { id: 8, title: "Le soir", subtitle: "Evening routine & bedtime", emoji: "🌙", color: "#1565C0", colorLight: "#E3F2FD" },
  { id: 9, title: "Petites conversations", subtitle: "Putting it all together", emoji: "💬", color: "#FF6F00", colorLight: "#FFF8E1" },
];

const LESSONS_BY_LEVEL = {
  // ══════════════════════════════════════════════════════
  // LEVEL A-0: "Bonjour!" — Hellos, Goodbyes & Being Polite
  // ══════════════════════════════════════════════════════
  0: [
    {
      id: 1, title: "Morning & Night", subtitle: "Your first French greetings!",
      emoji: "🌅", color: "#E53935", colorLight: "#FFEBEE",
      objective: "Learn Bonjour, Bonsoir, Bonne nuit, and Au revoir — the greetings for every part of the day.",
      readyWhen: "She says 'Bonjour' in the morning and 'Bonne nuit' at bedtime without being reminded.",
      exercises: [
        {
          name: "See It — Greetings Through the Day", icon: "👀",
          type: "see-it",
          goal: "See and hear each greeting paired with its moment in the day.",
          howTo: [
            "Tap each greeting to hear how it sounds in French.",
            "Each greeting belongs to a moment — morning, evening, or leaving.",
            "Listen a few times — let the sounds become familiar!",
          ],
          scenes: [
            { emoji: "🌅", french: "Bonjour", phonetic: "bohn-ZHOOR", english: "Hello / Good morning" },
            { emoji: "🌆", french: "Bonsoir", phonetic: "bohn-SWAHR", english: "Good evening" },
            { emoji: "🌙", french: "Bonne nuit", phonetic: "bun NWEE", english: "Good night" },
            { emoji: "👋", french: "Au revoir", phonetic: "oh ruh-VWAHR", english: "Goodbye" },
          ],
          successTarget: "Listen to each greeting at least 3 times.",
          parentNote: "Tonight, try saying 'Bonne nuit!' at bedtime instead of goodnight. If she says it, say it back — even if your accent is terrible. She'll love it. Your willingness to try matters more than your pronunciation.",
        },
        {
          name: "Spot It — Which Moment?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French greeting and pick the right moment.",
          quiz: [
            { autoSpeak: "Bonjour", prompt: "When do you say this?", emoji: "🔊", options: [
              { emoji: "🌅", label: "Waking up in the morning" },
              { emoji: "🌙", label: "Going to bed" },
            ], correctIdx: 0 },
            { autoSpeak: "Bonne nuit", prompt: "When do you say this?", emoji: "🔊", options: [
              { emoji: "👋", label: "Leaving for school" },
              { emoji: "🌙", label: "Going to sleep" },
            ], correctIdx: 1 },
            { autoSpeak: "Au revoir", prompt: "When do you say this?", emoji: "🔊", options: [
              { emoji: "👋", label: "Saying goodbye" },
              { emoji: "🌅", label: "Saying good morning" },
            ], correctIdx: 0 },
            { autoSpeak: "Bonsoir", prompt: "When do you say this?", emoji: "🔊", options: [
              { emoji: "🌅", label: "Morning time" },
              { emoji: "🌆", label: "Evening time" },
            ], correctIdx: 1 },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "If she gets one wrong, just replay the audio. No correction needed — hearing it again is the lesson.",
        },
        {
          name: "Do It — What Do You Say?", icon: "🎯",
          type: "do-it",
          goal: "See a daily moment and pick the right French greeting.",
          quiz: [
            { prompt: "You wake up and see Amma.", emoji: "🌅👩", options: [
              { french: "Bonjour!", label: "Bonjour!" },
              { french: "Bonne nuit!", label: "Bonne nuit!" },
            ], correctIdx: 0, autoSpeak: "Bonjour" },
            { prompt: "Time for bed — you're going to sleep.", emoji: "🛏️🌙", options: [
              { french: "Au revoir!", label: "Au revoir!" },
              { french: "Bonne nuit!", label: "Bonne nuit!" },
            ], correctIdx: 1, autoSpeak: "Bonne nuit" },
            { prompt: "Leaving for school — wave to Papa!", emoji: "🎒👋", options: [
              { french: "Au revoir!", label: "Au revoir!" },
              { french: "Bonsoir!", label: "Bonsoir!" },
            ], correctIdx: 0, autoSpeak: "Au revoir" },
            { prompt: "Papa comes home from work — it's evening.", emoji: "🌆👨", options: [
              { french: "Bonjour!", label: "Bonjour!" },
              { french: "Bonsoir!", label: "Bonsoir!" },
            ], correctIdx: 1, autoSpeak: "Bonsoir" },
          ],
          successTarget: "Get 3 out of 4 right on the first try.",
          parentNote: "Tonight, try saying 'Bonne nuit!' at bedtime instead of goodnight. If she says it, say it back — even if your accent is terrible. Your willingness to try matters more than your pronunciation.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Say 'Bonjour' to everyone in the morning before any English.",
          "When someone leaves the house: 'Au revoir!'",
          "At bedtime: 'Bonne nuit!' to everyone — in three languages if you want!",
        ],
      },
    },
    {
      id: 2, title: "Magic Words", subtitle: "Please, thank you & you're welcome",
      emoji: "✨", color: "#E53935", colorLight: "#FFEBEE",
      objective: "Learn S'il te plaît, Merci, and De rien — the three magic words in French.",
      readyWhen: "She says 'Merci' instead of 'thank you' at least once today without being prompted.",
      exercises: [
        {
          name: "See It — The Magic Words", icon: "👀",
          type: "see-it",
          goal: "Meet the three magic words and hear how they sound.",
          howTo: [
            "These three words work together — like a little conversation.",
            "'S'il te plaît' = please, 'Merci' = thank you, 'De rien' = you're welcome.",
            "Tap each one to hear it. Say it out loud with the app!",
          ],
          scenes: [
            { emoji: "🙏", french: "S'il te plaît", phonetic: "seel tuh PLEH", english: "Please (to family/friends)" },
            { emoji: "😊", french: "Merci", phonetic: "mair-SEE", english: "Thank you" },
            { emoji: "🤗", french: "De rien", phonetic: "duh RYEHN", english: "You're welcome" },
          ],
          successTarget: "Say each magic word out loud at least twice.",
          parentNote: "Start a house rule: if she says 'merci' instead of 'thank you,' she gets a smile and 'de rien' back. Don't correct if she doesn't — just model it yourself. Acquisition happens through use, not correction.",
        },
        {
          name: "Spot It — What Did They Say?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French magic word and pick what it means.",
          quiz: [
            { autoSpeak: "Merci", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "🙏", label: "Please" },
              { emoji: "😊", label: "Thank you" },
            ], correctIdx: 1 },
            { autoSpeak: "S'il te plaît", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "🙏", label: "Please" },
              { emoji: "🤗", label: "You're welcome" },
            ], correctIdx: 0 },
            { autoSpeak: "De rien", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "😊", label: "Thank you" },
              { emoji: "🤗", label: "You're welcome" },
            ], correctIdx: 1 },
            { prompt: "Someone gives you a cookie. What do you say?", emoji: "🍪", options: [
              { french: "Merci!", label: "Merci!" },
              { french: "De rien!", label: "De rien!" },
            ], correctIdx: 0, autoSpeak: "Merci" },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "The flow is: ask with 's'il te plaît' → receive → say 'merci' → hear 'de rien.' Practice this at snack time!",
        },
        {
          name: "Do It — Mini Conversations", icon: "🎯",
          type: "do-it-conversation",
          goal: "Complete a little conversation using the magic words.",
          conversation: [
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Un cookie, s'il te plaît!", "Un cookie, merci!"], english: "A cookie, please!" },
            { speaker: "parent", speakerLabel: "Amma", fixed: "Voilà!", english: "Here you go!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Merci!", "De rien!"], english: "Thank you!" },
            { speaker: "parent", speakerLabel: "Amma", fixed: "De rien!", english: "You're welcome!" },
          ],
          successTarget: "Complete the conversation with the right words.",
          parentNote: "Start a house rule: if she says 'merci' instead of 'thank you,' she gets a smile and 'de rien' back. Don't correct if she doesn't — just model it yourself. Acquisition happens through use, not correction.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Replace 'please' and 'thank you' with French for one whole meal.",
          "When you give her something, wait for 'Merci' — then say 'De rien!'",
          "Family challenge: count how many times everyone uses the magic words today!",
        ],
      },
    },
    {
      id: 3, title: "Yes, No & Excuse Me", subtitle: "Oui, Non & Excuse-moi",
      emoji: "👍", color: "#E53935", colorLight: "#FFEBEE",
      objective: "Learn Oui, Non, and Excuse-moi — the quick-response words.",
      readyWhen: "She uses Oui or Non naturally in answer to a question (even an English one).",
      exercises: [
        {
          name: "See It — Quick Responses", icon: "👀",
          type: "see-it",
          goal: "Meet the three quick-response words.",
          howTo: [
            "Oui = Yes, Non = No, Excuse-moi = Excuse me.",
            "These are the easiest French words — use them all day!",
            "Tap to hear them. They're short and fun to say!",
          ],
          scenes: [
            { emoji: "👍", french: "Oui", phonetic: "WEE", english: "Yes" },
            { emoji: "👎", french: "Non", phonetic: "NOHN", english: "No" },
            { emoji: "🙏", french: "Excuse-moi", phonetic: "eks-KOOZ mwah", english: "Excuse me" },
          ],
          successTarget: "Say each word 3 times — Oui! Non! Excuse-moi!",
          parentNote: "Oui and Non are her easy wins. Once she's using these naturally, she'll start code-switching between three languages at home — that's the goal.",
        },
        {
          name: "Spot It — Oui ou Non?", icon: "👂",
          type: "spot-it",
          goal: "Pick the right answer for fun scenarios!",
          quiz: [
            { prompt: "Do you want ice cream? 🍦", emoji: "🍦", options: [
              { french: "Oui!", label: "Oui! 👍" },
              { french: "Non!", label: "Non! 👎" },
            ], correctIdx: 0, autoSpeak: "Oui" },
            { prompt: "Do you want to eat a shoe? 👟", emoji: "👟", options: [
              { french: "Oui!", label: "Oui! 👍" },
              { french: "Non!", label: "Non! 👎" },
            ], correctIdx: 1, autoSpeak: "Non" },
            { prompt: "Do you want to play outside? 🌳", emoji: "🌳", options: [
              { french: "Oui!", label: "Oui! 👍" },
              { french: "Non!", label: "Non! 👎" },
            ], correctIdx: 0, autoSpeak: "Oui" },
            { prompt: "Do you want to eat broccoli soup with bugs? 🐛🥦", emoji: "🐛", options: [
              { french: "Oui!", label: "Oui! 👍" },
              { french: "Non!", label: "Non! 👎" },
            ], correctIdx: 1, autoSpeak: "Non" },
            { prompt: "You accidentally bump into someone.", emoji: "💥", options: [
              { french: "Excuse-moi!", label: "Excuse-moi! 🙏" },
              { french: "Oui!", label: "Oui! 👍" },
            ], correctIdx: 0, autoSpeak: "Excuse-moi" },
            { prompt: "Do you want a story before bed? 📖", emoji: "📖", options: [
              { french: "Oui!", label: "Oui! 👍" },
              { french: "Non!", label: "Non! 👎" },
            ], correctIdx: 0, autoSpeak: "Oui" },
          ],
          successTarget: "Get 5 out of 6 right (the silly ones count!).",
          parentNote: "The silly scenarios ('eat a shoe') make her laugh AND practice. Humour is a vehicle for language — the funnier, the stickier.",
        },
        {
          name: "Do It — Rapid Fire!", icon: "🎯",
          type: "do-it",
          goal: "Answer as fast as you can! Oui, Non, or Excuse-moi?",
          quiz: [
            { prompt: "Do you want a cookie?", emoji: "🍪", options: [{ french: "Oui!", label: "Oui!" }, { french: "Non!", label: "Non!" }, { french: "Excuse-moi!", label: "Excuse-moi!" }], correctIdx: 0, autoSpeak: "Oui" },
            { prompt: "You need to get past someone.", emoji: "🚶", options: [{ french: "Oui!", label: "Oui!" }, { french: "Non!", label: "Non!" }, { french: "Excuse-moi!", label: "Excuse-moi!" }], correctIdx: 2, autoSpeak: "Excuse-moi" },
            { prompt: "Do you want to clean the bathroom?", emoji: "🧹", options: [{ french: "Oui!", label: "Oui!" }, { french: "Non!", label: "Non!" }, { french: "Excuse-moi!", label: "Excuse-moi!" }], correctIdx: 1, autoSpeak: "Non" },
            { prompt: "Do you want pizza for dinner?", emoji: "🍕", options: [{ french: "Oui!", label: "Oui!" }, { french: "Non!", label: "Non!" }, { french: "Excuse-moi!", label: "Excuse-moi!" }], correctIdx: 0, autoSpeak: "Oui" },
          ],
          successTarget: "Answer 4 in a row!",
          parentNote: "Oui and Non are her easy wins. Once she's using these naturally, she'll start code-switching between three languages at home — that's the goal.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Ask her yes/no questions — she answers in French! 'Do you want milk?' → 'Oui!' or 'Non!'",
          "Play 'Oui ou Non?' at dinner — ask silly and real questions.",
          "Practice 'Excuse-moi' whenever you pass someone in a tight space.",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-1: "Ma famille" — Family & People
  // ══════════════════════════════════════════════════════
  1: [
    {
      id: 4, title: "My People", subtitle: "Family words in French",
      emoji: "👨‍👩‍👧", color: "#E91E90", colorLight: "#FCE4EC",
      objective: "Learn Maman, Papa, ma sœur, mon frère, mon ami(e), and ma famille.",
      readyWhen: "She calls you Maman or Papa in French at least once today.",
      exercises: [
        {
          name: "See It — Meet the Family", icon: "👀",
          type: "see-it",
          goal: "See and hear the French words for your family members.",
          howTo: [
            "Your Amma is Maman. Your Nanna is Papa.",
            "In French, that's how you say it! Tap each to hear.",
            "Ma famille = My family. Everyone together!",
          ],
          scenes: [
            { emoji: "👩", french: "Maman", phonetic: "mah-MAHN", english: "Mom" },
            { emoji: "👨", french: "Papa", phonetic: "pah-PAH", english: "Dad" },
            { emoji: "👧", french: "Ma sœur", phonetic: "mah SUR", english: "My sister" },
            { emoji: "👦", french: "Mon frère", phonetic: "mohn FREHR", english: "My brother" },
            { emoji: "🧒", french: "Mon ami", phonetic: "mohn ah-MEE", english: "My friend" },
            { emoji: "👨‍👩‍👧‍👦", french: "Ma famille", phonetic: "mah fah-MEE", english: "My family" },
          ],
          successTarget: "Listen to each family word at least 3 times.",
          parentNote: "In French, 'my' changes depending on the word — 'mon' for some, 'ma' for others. Do NOT explain this to her. If she says 'mon Maman' instead of 'ma Maman,' that's GREAT — she's producing French. Correction comes naturally through hearing it right over months, not being told she's wrong.",
        },
        {
          name: "Spot It — Who Is That?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French word and pick the right person.",
          quiz: [
            { autoSpeak: "Maman", prompt: "Who is this?", emoji: "🔊", options: [
              { emoji: "👩", label: "Mom" },
              { emoji: "👨", label: "Dad" },
            ], correctIdx: 0 },
            { autoSpeak: "Papa", prompt: "Who is this?", emoji: "🔊", options: [
              { emoji: "👩", label: "Mom" },
              { emoji: "👨", label: "Dad" },
            ], correctIdx: 1 },
            { autoSpeak: "Mon ami", prompt: "Who is this?", emoji: "🔊", options: [
              { emoji: "🧒", label: "My friend" },
              { emoji: "👧", label: "My sister" },
            ], correctIdx: 0 },
            { autoSpeak: "Ma famille", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "👨‍👩‍👧‍👦", label: "My family" },
              { emoji: "🧒", label: "My friend" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "Maman and Papa are easy — they sound almost the same in many languages. Mon ami might take a few more listens.",
        },
        {
          name: "Do It — Match the Family", icon: "🎯",
          type: "do-it-matching",
          goal: "Match French family words to their English meanings.",
          pairs: [
            { emoji: "👩", french: "Maman", english: "Mom", meaningEmoji: "👩" },
            { emoji: "👨", french: "Papa", english: "Dad", meaningEmoji: "👨" },
            { emoji: "🧒", french: "Mon ami", english: "My friend", meaningEmoji: "🧒" },
            { emoji: "👨‍👩‍👧‍👦", french: "Ma famille", english: "My family", meaningEmoji: "👨‍👩‍👧‍👦" },
          ],
          successTarget: "Match all 4 pairs.",
          parentNote: "In French, 'my' changes depending on the word — 'mon' for some, 'ma' for others. Do NOT explain this to her. Just let her hear the patterns naturally.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Point to each family member: 'C'est Maman! C'est Papa!'",
          "At dinner, go around the table and name everyone in French.",
          "Ask: 'Who is your mon ami at school?'",
        ],
      },
    },
    {
      id: 5, title: "Who Am I?", subtitle: "Introducing yourself in French",
      emoji: "🙋", color: "#E91E90", colorLight: "#FCE4EC",
      objective: "Learn 'Je m'appelle...' (My name is) and 'J'ai six ans' (I'm six years old).",
      readyWhen: "She can say 'Je m'appelle Sahasra. J'ai six ans.' without help.",
      exercises: [
        {
          name: "See It — This Is Me!", icon: "👀",
          type: "see-it",
          goal: "Learn two sentences that are all about YOU.",
          howTo: [
            "Je m'appelle Sahasra = My name is Sahasra.",
            "J'ai six ans = I'm six years old.",
            "These are YOUR sentences — practice saying them!",
          ],
          scenes: [
            { emoji: "👋", french: "Je m'appelle Sahasra", phonetic: "zhuh mah-PEL Sahasra", english: "My name is Sahasra" },
            { emoji: "🎂", french: "J'ai six ans", phonetic: "zhay SEE zahn", english: "I'm six years old" },
            { emoji: "❓", french: "Comment tu t'appelles?", phonetic: "koh-MAHN too tah-PEL?", english: "What's your name?" },
          ],
          successTarget: "Say 'Je m'appelle Sahasra' three times, getting smoother each time.",
          parentNote: "This is her first multi-word sentence in French. Have her practice introducing herself to a stuffed animal or a mirror. Making it playful takes the pressure off.",
        },
        {
          name: "Spot It — What Did They Say?", icon: "👂",
          type: "spot-it",
          goal: "Hear someone introduce themselves and understand what they said.",
          quiz: [
            { autoSpeak: "Je m'appelle Sahasra", prompt: "What did she say?", emoji: "🔊", options: [
              { emoji: "👋", label: "My name is Sahasra" },
              { emoji: "🎂", label: "I'm six years old" },
            ], correctIdx: 0 },
            { autoSpeak: "J'ai six ans", prompt: "What did she say?", emoji: "🔊", options: [
              { emoji: "👋", label: "My name is..." },
              { emoji: "🎂", label: "I'm six years old" },
            ], correctIdx: 1 },
            { autoSpeak: "Comment tu t'appelles?", prompt: "What is this asking?", emoji: "🔊", options: [
              { emoji: "❓", label: "What's your name?" },
              { emoji: "🎂", label: "How old are you?" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get all 3 right.",
          parentNote: "Comment tu t'appelles? is a long phrase. She doesn't need to produce it yet — just recognizing the question is enough for now.",
        },
        {
          name: "Do It — Introduce Yourself!", icon: "🎯",
          type: "do-it-builder",
          goal: "Build your own introduction by picking the right parts.",
          builder: {
            slots: [
              { fixed: "Je m'appelle" },
              { answer: "Sahasra" },
              { fixed: "." },
              { fixed: "J'ai" },
              { answer: "six" },
              { fixed: "ans." },
            ],
            options: ["Sahasra", "six", "Maman", "dix"],
          },
          successTarget: "Build your complete introduction!",
          parentNote: "This is her first multi-word sentence in the app. Have her practice introducing herself in French to a stuffed animal or a mirror. Making it playful takes the pressure off.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Practice saying 'Je m'appelle Sahasra. J'ai six ans.' to a mirror or stuffed animal.",
          "Introduce yourself in French to each family member at dinner.",
          "Ask Amma and Nanna to introduce themselves in French too!",
        ],
      },
    },
    {
      id: 6, title: "Introducing Others", subtitle: "C'est mon... / C'est ma...",
      emoji: "👉", color: "#E91E90", colorLight: "#FCE4EC",
      objective: "Learn to point and introduce family members: 'C'est mon Papa. C'est ma Maman.'",
      readyWhen: "She can point to each family member and say 'C'est mon/ma...' for each one.",
      exercises: [
        {
          name: "See It — This Is My...", icon: "👀",
          type: "see-it",
          goal: "Learn to introduce your people!",
          howTo: [
            "'C'est mon Papa' = This is my Dad.",
            "'C'est ma Maman' = This is my Mom.",
            "Mon = my (for some words), Ma = my (for others). Don't worry about which!",
          ],
          scenes: [
            { emoji: "👨", french: "C'est mon Papa", phonetic: "say mohn pah-PAH", english: "This is my Dad" },
            { emoji: "👩", french: "C'est ma Maman", phonetic: "say mah mah-MAHN", english: "This is my Mom" },
            { emoji: "🧒", french: "C'est mon ami", phonetic: "say mohn ah-MEE", english: "This is my friend" },
            { emoji: "👧", french: "C'est ma sœur", phonetic: "say mah SUR", english: "This is my sister" },
          ],
          successTarget: "Say 'C'est mon Papa' and 'C'est ma Maman' while pointing to them.",
          parentNote: "If she naturally starts hearing that 'mon' and 'ma' sound different with different words, great. If not, don't push it — gendered articles are absorbed over months and years of exposure, not in one lesson.",
        },
        {
          name: "Spot It — Is It Right?", icon: "👂",
          type: "spot-it",
          goal: "Hear an introduction and pick if it sounds right.",
          quiz: [
            { autoSpeak: "C'est mon Papa", prompt: "Who are they introducing?", emoji: "🔊", options: [
              { emoji: "👨", label: "Dad" },
              { emoji: "👩", label: "Mom" },
            ], correctIdx: 0 },
            { autoSpeak: "C'est ma Maman", prompt: "Who are they introducing?", emoji: "🔊", options: [
              { emoji: "👩", label: "Mom" },
              { emoji: "🧒", label: "Friend" },
            ], correctIdx: 0 },
            { autoSpeak: "C'est mon ami", prompt: "Who are they introducing?", emoji: "🔊", options: [
              { emoji: "👧", label: "Sister" },
              { emoji: "🧒", label: "Friend" },
            ], correctIdx: 1 },
          ],
          successTarget: "Get all 3 right.",
          parentNote: "She's hearing the 'mon/ma' patterns without being taught the rule. That's exactly how immersion works.",
        },
        {
          name: "Do It — Photo Album", icon: "🎯",
          type: "do-it",
          goal: "See a person and build the introduction!",
          quiz: [
            { prompt: "Who is this?", emoji: "👨", options: [
              { french: "C'est mon Papa", label: "C'est mon Papa" },
              { french: "C'est ma Maman", label: "C'est ma Maman" },
            ], correctIdx: 0, autoSpeak: "C'est mon Papa" },
            { prompt: "Who is this?", emoji: "👩", options: [
              { french: "C'est mon Papa", label: "C'est mon Papa" },
              { french: "C'est ma Maman", label: "C'est ma Maman" },
            ], correctIdx: 1, autoSpeak: "C'est ma Maman" },
            { prompt: "Who is this?", emoji: "🧒", options: [
              { french: "C'est mon ami", label: "C'est mon ami" },
              { french: "C'est ma sœur", label: "C'est ma sœur" },
            ], correctIdx: 0, autoSpeak: "C'est mon ami" },
          ],
          successTarget: "Get all 3 right.",
          parentNote: "At dinner, have her introduce everyone at the table in French: 'C'est mon Papa, c'est ma Maman...' Make it a game!",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "At dinner, introduce everyone in French: 'C'est mon Papa, c'est ma Maman...'",
          "When she meets a friend: 'Je m'appelle Sahasra!'",
          "Point at family photos and name everyone in French.",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-2: "Le matin" — Morning Routine
  // ══════════════════════════════════════════════════════
  2: [
    {
      id: 7, title: "Wake Up to Breakfast", subtitle: "The morning in French",
      emoji: "🌅", color: "#FF9800", colorLight: "#FFF3E0",
      objective: "Learn the morning routine words: Réveille-toi, Je me lève, Je me brosse les dents, Je m'habille, Le petit-déjeuner, J'ai faim.",
      readyWhen: "She says 'J'ai faim' at breakfast without prompting.",
      exercises: [
        {
          name: "See It — Morning Story", icon: "👀",
          type: "see-it",
          goal: "Walk through your morning routine — in French!",
          howTo: [
            "Every morning is the same: wake up → brush teeth → get dressed → eat!",
            "Each step has a French phrase. Tap to hear each one.",
            "Tomorrow, try saying one of these for real!",
          ],
          scenes: [
            { emoji: "⏰", french: "Réveille-toi!", phonetic: "ray-VAY twah", english: "Wake up!" },
            { emoji: "🥱", french: "Je me lève", phonetic: "zhuh muh LEV", english: "I'm getting up" },
            { emoji: "🪥", french: "Je me brosse les dents", phonetic: "zhuh muh BROSS lay DAHN", english: "I'm brushing my teeth" },
            { emoji: "👕", french: "Je m'habille", phonetic: "zhuh mah-BEE", english: "I'm getting dressed" },
            { emoji: "🥣", french: "Le petit-déjeuner", phonetic: "luh puh-TEE day-zhuh-NAY", english: "Breakfast" },
            { emoji: "😋", french: "J'ai faim", phonetic: "zhay FAHM", english: "I'm hungry" },
          ],
          successTarget: "Listen to each phrase at least twice. Try saying 'J'ai faim' out loud!",
          parentNote: "Pick ONE phrase to add to the real morning routine tomorrow. Just one. 'J'ai faim' is the easiest because she can say it when she's genuinely hungry and the meaning is real. Don't try all 6 at once.",
        },
        {
          name: "Spot It — Which Step?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French phrase and pick the right morning step.",
          quiz: [
            { autoSpeak: "Je me brosse les dents", prompt: "What are you doing?", emoji: "🔊", options: [
              { emoji: "🪥", label: "Brushing teeth" },
              { emoji: "👕", label: "Getting dressed" },
            ], correctIdx: 0 },
            { autoSpeak: "J'ai faim", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "😋", label: "I'm hungry" },
              { emoji: "🥱", label: "I'm waking up" },
            ], correctIdx: 0 },
            { autoSpeak: "Je m'habille", prompt: "What are you doing?", emoji: "🔊", options: [
              { emoji: "🪥", label: "Brushing teeth" },
              { emoji: "👕", label: "Getting dressed" },
            ], correctIdx: 1 },
            { autoSpeak: "Le petit-déjeuner", prompt: "What is this?", emoji: "🔊", options: [
              { emoji: "🥣", label: "Breakfast" },
              { emoji: "⏰", label: "Wake up time" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "Le petit-déjeuner is a long word — don't expect her to say it yet. Just hearing and recognizing it is the win.",
        },
        {
          name: "Do It — Order the Morning", icon: "🎯",
          type: "do-it-sequence",
          goal: "Put the morning routine in the right order!",
          sequence: [
            { emoji: "⏰", french: "Réveille-toi!" },
            { emoji: "🥱", french: "Je me lève" },
            { emoji: "🪥", french: "Je me brosse les dents" },
            { emoji: "👕", french: "Je m'habille" },
            { emoji: "😋", french: "J'ai faim!" },
            { emoji: "🥣", french: "Le petit-déjeuner" },
          ],
          successTarget: "Get the morning order right!",
          parentNote: "Pick ONE phrase to add to the real morning routine tomorrow. Just one. 'J'ai faim' is the easiest because she can say it when she's genuinely hungry.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Tomorrow morning: say 'J'ai faim' when you're hungry for breakfast.",
          "While brushing teeth, say 'Je me brosse les dents!'",
          "When getting dressed: 'Je m'habille!'",
        ],
      },
    },
    {
      id: 8, title: "I Want...", subtitle: "Je veux — the magic sentence start",
      emoji: "🙋", color: "#FF9800", colorLight: "#FFF3E0",
      objective: "Learn 'Je veux' + things she wants: du lait, des céréales, mon sac.",
      readyWhen: "She says 'Je veux du lait' (or similar) at a real meal.",
      exercises: [
        {
          name: "See It — Je veux...", icon: "👀",
          type: "see-it",
          goal: "Learn the most powerful two words in French: 'Je veux' = I want!",
          howTo: [
            "'Je veux' (zhuh VUH) means 'I want.'",
            "Add anything after it! Je veux du lait = I want milk.",
            "This works for everything — food, toys, activities!",
          ],
          scenes: [
            { emoji: "🥛", french: "Je veux du lait", phonetic: "zhuh vuh doo LAY", english: "I want milk" },
            { emoji: "🥣", french: "Je veux des céréales", phonetic: "zhuh vuh day say-ray-AHL", english: "I want cereal" },
            { emoji: "🎒", french: "Je veux mon sac", phonetic: "zhuh vuh mohn SAHK", english: "I want my bag" },
            { emoji: "🍎", french: "Je veux une pomme", phonetic: "zhuh vuh oon PUM", english: "I want an apple" },
          ],
          successTarget: "Say 'Je veux' three times, then add your own food!",
          parentNote: "This is her first productive sentence pattern. 'Je veux' + noun is incredibly powerful because it works for everything — food, toys, activities. Once this clicks, she can express wants in French.",
        },
        {
          name: "Spot It — What Do They Want?", icon: "👂",
          type: "spot-it",
          goal: "Hear 'Je veux...' + something, and pick what they want.",
          quiz: [
            { autoSpeak: "Je veux du lait", prompt: "What does she want?", emoji: "🔊", options: [
              { emoji: "🥛", label: "Milk" },
              { emoji: "🥣", label: "Cereal" },
            ], correctIdx: 0 },
            { autoSpeak: "Je veux une pomme", prompt: "What does she want?", emoji: "🔊", options: [
              { emoji: "🍎", label: "An apple" },
              { emoji: "🎒", label: "Her bag" },
            ], correctIdx: 0 },
            { autoSpeak: "Je veux des céréales", prompt: "What does she want?", emoji: "🔊", options: [
              { emoji: "🥛", label: "Milk" },
              { emoji: "🥣", label: "Cereal" },
            ], correctIdx: 1 },
          ],
          successTarget: "Get all 3 right.",
          parentNote: "At breakfast tomorrow, point to things and ask 'Tu veux du lait?' (Do you want milk?) — she answers 'Oui!' or 'Non!'",
        },
        {
          name: "Do It — Build Your Order", icon: "🎯",
          type: "do-it-builder",
          goal: "Build a 'Je veux...' sentence for breakfast!",
          builder: {
            slots: [
              { fixed: "Je veux" },
              { answer: "du lait" },
              { fixed: ", s'il te plaît!" },
            ],
            options: ["du lait", "des céréales", "une pomme", "mon sac"],
          },
          successTarget: "Build a complete sentence!",
          parentNote: "Any correct answer works here — the point is she's building a French sentence. 'Je veux' + anything + 's'il te plaît' is polite and functional!",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "At breakfast: 'Je veux du lait, s'il te plaît!'",
          "At snack time: 'Je veux une pomme!' (or whatever she wants)",
          "Parents: ask 'Tu veux du lait?' and wait for 'Oui!' or 'Non!'",
        ],
      },
    },
    {
      id: 9, title: "Let's Go!", subtitle: "Ready, set, out the door!",
      emoji: "🚪", color: "#FF9800", colorLight: "#FFF3E0",
      objective: "Learn Je suis prêt(e), On y va!, and Dépêche-toi! — the leaving phrases.",
      readyWhen: "She says 'On y va!' when the family is heading out the door.",
      exercises: [
        {
          name: "See It — Exit Phrases", icon: "👀",
          type: "see-it",
          goal: "Learn the phrases for leaving the house!",
          howTo: [
            "Every day you leave the house — now you can do it in French!",
            "Je suis prête! = I'm ready! On y va! = Let's go!",
            "Dépêche-toi! = Hurry up! (She'll love saying this to YOU 😄)",
          ],
          scenes: [
            { emoji: "✅", french: "Je suis prête!", phonetic: "zhuh swee PREHT", english: "I'm ready! (girl)" },
            { emoji: "🚗", french: "On y va!", phonetic: "ohn ee VAH", english: "Let's go!" },
            { emoji: "⏰", french: "Dépêche-toi!", phonetic: "day-PESH twah", english: "Hurry up!" },
          ],
          successTarget: "Say 'On y va!' three times with enthusiasm!",
          parentNote: "She WILL start saying 'Dépêche-toi!' to you. Guaranteed. Lean into it — laugh, respond with 'Oui, oui, je suis prêt!' This is acquisition happening in real time.",
        },
        {
          name: "Spot It — What's Happening?", icon: "👂",
          type: "spot-it",
          goal: "Pick the right phrase for each leaving situation.",
          quiz: [
            { prompt: "Everyone has their shoes on, backpacks ready!", emoji: "👟🎒", options: [
              { french: "On y va!", label: "On y va! (Let's go!)" },
              { french: "Dépêche-toi!", label: "Dépêche-toi! (Hurry up!)" },
            ], correctIdx: 0, autoSpeak: "On y va" },
            { prompt: "Your sister is still looking for her shoes...", emoji: "👟😤", options: [
              { french: "Je suis prête!", label: "Je suis prête! (I'm ready!)" },
              { french: "Dépêche-toi!", label: "Dépêche-toi! (Hurry up!)" },
            ], correctIdx: 1, autoSpeak: "Dépêche-toi" },
            { prompt: "You've got your coat and bag — you're all set!", emoji: "🧥✅", options: [
              { french: "Je suis prête!", label: "Je suis prête! (I'm ready!)" },
              { french: "On y va!", label: "On y va! (Let's go!)" },
            ], correctIdx: 0, autoSpeak: "Je suis prête" },
          ],
          successTarget: "Get all 3 right.",
          parentNote: "She WILL start saying 'Dépêche-toi!' to you. Guaranteed. Lean into it!",
        },
        {
          name: "Do It — Out the Door!", icon: "🎯",
          type: "do-it-sequence",
          goal: "Put the leaving routine in order!",
          sequence: [
            { emoji: "👕", french: "Je m'habille" },
            { emoji: "✅", french: "Je suis prête!" },
            { emoji: "⏰", french: "Dépêche-toi!" },
            { emoji: "🚗", french: "On y va!" },
          ],
          successTarget: "Get the right order!",
          parentNote: "At the door tomorrow: say 'On y va!' when everyone is ready to leave. She'll pick it up instantly.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "When you're ready to leave: 'Je suis prête! On y va!'",
          "If someone's slow: 'Dépêche-toi!' (with a smile!)",
          "Parents: respond with 'Oui, oui, on y va!'",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-3: "À table!" — Food & Meals
  // ══════════════════════════════════════════════════════
  3: [
    {
      id: 10, title: "Hungry & Thirsty", subtitle: "J'ai faim, j'ai soif",
      emoji: "🤤", color: "#F59E0B", colorLight: "#FFF8E1",
      objective: "Learn J'ai faim (I'm hungry), J'ai soif (I'm thirsty), and the foods: l'eau, le lait, le pain.",
      readyWhen: "She says 'J'ai faim' or 'J'ai soif' at a real mealtime.",
      exercises: [
        {
          name: "See It — Hungry & Thirsty", icon: "👀",
          type: "see-it",
          goal: "Learn to say when you're hungry or thirsty, and name some foods!",
          howTo: [
            "J'ai faim = I'm hungry. J'ai soif = I'm thirsty.",
            "In French, you 'HAVE hunger' — you don't 'ARE hungry!'",
            "L'eau = water, Le lait = milk, Le pain = bread.",
          ],
          scenes: [
            { emoji: "😋", french: "J'ai faim", phonetic: "zhay FAHM", english: "I'm hungry" },
            { emoji: "🥤", french: "J'ai soif", phonetic: "zhay SWAHF", english: "I'm thirsty" },
            { emoji: "💧", french: "L'eau", phonetic: "LOH", english: "Water" },
            { emoji: "🥛", french: "Le lait", phonetic: "luh LAY", english: "Milk" },
            { emoji: "🍞", french: "Le pain", phonetic: "luh PAHN", english: "Bread" },
          ],
          successTarget: "Say 'J'ai faim' and 'J'ai soif' each 3 times.",
          parentNote: "In French, you say 'I HAVE hunger' instead of 'I AM hungry.' Don't explain this grammar — she doesn't need it. Just let her hear 'J'ai faim' enough times that it sounds natural. She learned Telugu grammar the same way — through hearing, not rules.",
        },
        {
          name: "Spot It — How Do You Feel?", icon: "👂",
          type: "spot-it",
          goal: "Hear the phrase and pick the feeling!",
          quiz: [
            { autoSpeak: "J'ai faim", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "😋", label: "I'm hungry" },
              { emoji: "🥤", label: "I'm thirsty" },
            ], correctIdx: 0 },
            { autoSpeak: "J'ai soif", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "😋", label: "I'm hungry" },
              { emoji: "🥤", label: "I'm thirsty" },
            ], correctIdx: 1 },
            { autoSpeak: "Le lait", prompt: "What is this?", emoji: "🔊", options: [
              { emoji: "🥛", label: "Milk" },
              { emoji: "💧", label: "Water" },
            ], correctIdx: 0 },
            { autoSpeak: "L'eau", prompt: "What is this?", emoji: "🔊", options: [
              { emoji: "💧", label: "Water" },
              { emoji: "🍞", label: "Bread" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "L'eau is a very short word. It might take a few listens to catch it. Replay often!",
        },
        {
          name: "Do It — Mealtime!", icon: "🎯",
          type: "do-it",
          goal: "Pick the right phrase for each mealtime moment.",
          quiz: [
            { prompt: "Your tummy grumbles at lunch 🤤", emoji: "🤤", options: [
              { french: "J'ai faim!", label: "J'ai faim!" },
              { french: "J'ai soif!", label: "J'ai soif!" },
            ], correctIdx: 0, autoSpeak: "J'ai faim" },
            { prompt: "You just ran around outside and need a drink 🏃💦", emoji: "💦", options: [
              { french: "J'ai faim!", label: "J'ai faim!" },
              { french: "J'ai soif!", label: "J'ai soif!" },
            ], correctIdx: 1, autoSpeak: "J'ai soif" },
            { prompt: "You want water at dinner 💧", emoji: "💧", options: [
              { french: "L'eau, s'il te plaît!", label: "L'eau, s'il te plaît!" },
              { french: "Le lait, s'il te plaît!", label: "Le lait, s'il te plaît!" },
            ], correctIdx: 0, autoSpeak: "L'eau, s'il te plaît" },
          ],
          successTarget: "Get all 3 right!",
          parentNote: "At meals, wait a beat before serving and see if she volunteers 'J'ai faim' or 'J'ai soif.' If she does, celebrate!",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Before every meal: 'J'ai faim!'",
          "Ask for water as 'L'eau, s'il te plaît' all day.",
          "Parents: ask 'Tu as faim?' (Are you hungry?) — wait for 'Oui!'",
        ],
      },
    },
    {
      id: 11, title: "At the Table", subtitle: "Food vocabulary",
      emoji: "🍽️", color: "#F59E0B", colorLight: "#FFF8E1",
      objective: "Learn food words: la pomme, le fromage, le riz, and use 'Je veux' to ask for them.",
      readyWhen: "She can name 3 foods in French and ask for one using 'Je veux... s'il te plaît.'",
      exercises: [
        {
          name: "See It — What's on the Table?", icon: "👀",
          type: "see-it",
          goal: "Learn the French names for everyday foods!",
          howTo: [
            "A table set with food — each one labeled in French.",
            "Tap each food to hear its French name.",
            "Some words sound like English! Le riz = rice!",
          ],
          scenes: [
            { emoji: "🍎", french: "La pomme", phonetic: "lah PUM", english: "Apple" },
            { emoji: "🧀", french: "Le fromage", phonetic: "luh froh-MAHZH", english: "Cheese" },
            { emoji: "🍚", french: "Le riz", phonetic: "luh REE", english: "Rice" },
            { emoji: "🍞", french: "Le pain", phonetic: "luh PAHN", english: "Bread" },
            { emoji: "💧", french: "L'eau", phonetic: "LOH", english: "Water" },
            { emoji: "🥛", french: "Le lait", phonetic: "luh LAY", english: "Milk" },
          ],
          successTarget: "Listen to each food word and say it back.",
          parentNote: "Put sticky notes on 3 things in your kitchen with the French word. Leave them there for a week. Passive exposure in the real environment is exactly how immersion classrooms work.",
        },
        {
          name: "Spot It — What's That Food?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French food word and tap the right one!",
          quiz: [
            { autoSpeak: "Le fromage", prompt: "What food is this?", emoji: "🔊", options: [
              { emoji: "🧀", label: "Cheese" },
              { emoji: "🍎", label: "Apple" },
            ], correctIdx: 0 },
            { autoSpeak: "La pomme", prompt: "What food is this?", emoji: "🔊", options: [
              { emoji: "🍚", label: "Rice" },
              { emoji: "🍎", label: "Apple" },
            ], correctIdx: 1 },
            { autoSpeak: "Le riz", prompt: "What food is this?", emoji: "🔊", options: [
              { emoji: "🍚", label: "Rice" },
              { emoji: "🍞", label: "Bread" },
            ], correctIdx: 0 },
            { autoSpeak: "Le pain", prompt: "What food is this?", emoji: "🔊", options: [
              { emoji: "🍞", label: "Bread" },
              { emoji: "🧀", label: "Cheese" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "Sticky notes on your fridge items: 'Le lait' on the milk, 'Le fromage' on the cheese. She'll see them every day!",
        },
        {
          name: "Do It — Order Your Snack", icon: "🎯",
          type: "do-it-matching",
          goal: "Match the French food words to the right foods!",
          pairs: [
            { emoji: "🍎", french: "La pomme", english: "Apple", meaningEmoji: "🍎" },
            { emoji: "🧀", french: "Le fromage", english: "Cheese", meaningEmoji: "🧀" },
            { emoji: "🍚", french: "Le riz", english: "Rice", meaningEmoji: "🍚" },
            { emoji: "🍞", french: "Le pain", english: "Bread", meaningEmoji: "🍞" },
          ],
          successTarget: "Match all 4 foods!",
          parentNote: "At snack time, ask 'Tu veux une pomme ou du fromage?' (apple or cheese?) Even if she answers in English, she heard the French.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Name 3 foods on your plate in French at dinner.",
          "Ask for food using 'Je veux... s'il te plaît!'",
          "Put French sticky notes on 3 kitchen items this week.",
        ],
      },
    },
    {
      id: 12, title: "Yummy or Yucky", subtitle: "Reactions at the table",
      emoji: "😋", color: "#F59E0B", colorLight: "#FFF8E1",
      objective: "Learn C'est bon! (Yummy), Je n'aime pas ça (I don't like that), J'ai fini (I'm done), Encore (More).",
      readyWhen: "She says 'C'est bon!' about food she likes and 'J'ai fini' when done eating.",
      exercises: [
        {
          name: "See It — Food Reactions", icon: "👀",
          type: "see-it",
          goal: "Learn to react to food in French!",
          howTo: [
            "C'est bon! = Yummy! / It's good!",
            "Je n'aime pas ça = I don't like that.",
            "J'ai fini = I'm done. Encore = More!",
          ],
          scenes: [
            { emoji: "😋", french: "C'est bon!", phonetic: "say BOHN", english: "It's good! / Yummy!" },
            { emoji: "😝", french: "Je n'aime pas ça", phonetic: "zhuh NEM pah SAH", english: "I don't like that" },
            { emoji: "✅", french: "J'ai fini", phonetic: "zhay fee-NEE", english: "I'm done / finished" },
            { emoji: "🙋", french: "Encore, s'il te plaît", phonetic: "ahn-KOR seel tuh PLEH", english: "More, please" },
            { emoji: "🔥", french: "C'est chaud!", phonetic: "say SHOH", english: "It's hot!" },
            { emoji: "🥶", french: "C'est froid", phonetic: "say FRWAH", english: "It's cold" },
          ],
          successTarget: "Say 'C'est bon!' about your favourite food and 'J'ai fini' when you're done.",
          parentNote: "'Je n'aime pas ça' is important — it teaches her to express dislike politely in French. At dinner, if she doesn't like something, encourage 'Je n'aime pas ça' instead of just 'ew.' It's polite AND French practice.",
        },
        {
          name: "Spot It — What's the Reaction?", icon: "👂",
          type: "spot-it",
          goal: "See a food reaction and pick the French phrase!",
          quiz: [
            { prompt: "You taste something delicious! 😋", emoji: "😋", options: [
              { french: "C'est bon!", label: "C'est bon!" },
              { french: "Je n'aime pas ça", label: "Je n'aime pas ça" },
            ], correctIdx: 0, autoSpeak: "C'est bon" },
            { prompt: "Ew, you don't like this at all! 😝", emoji: "😝", options: [
              { french: "C'est bon!", label: "C'est bon!" },
              { french: "Je n'aime pas ça", label: "Je n'aime pas ça" },
            ], correctIdx: 1, autoSpeak: "Je n'aime pas ça" },
            { prompt: "Your plate is empty — you're all done! 🍽️", emoji: "🍽️", options: [
              { french: "J'ai fini!", label: "J'ai fini!" },
              { french: "Encore!", label: "Encore!" },
            ], correctIdx: 0, autoSpeak: "J'ai fini" },
            { prompt: "That was SO good — you want more! 🤤", emoji: "🤤", options: [
              { french: "J'ai fini!", label: "J'ai fini!" },
              { french: "Encore, s'il te plaît!", label: "Encore, s'il te plaît!" },
            ], correctIdx: 1, autoSpeak: "Encore, s'il te plaît" },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "The 'encore' → 'oui/non' exchange is a mini conversation in French. Beautiful!",
        },
        {
          name: "Do It — Sort Your Foods", icon: "🎯",
          type: "do-it-sorting",
          goal: "Sort foods into 'C'est bon!' (yummy) or 'Je n'aime pas ça' (no thanks).",
          bins: [
            { label: "C'est bon!", emoji: "😋", color: "#66BB6A" },
            { label: "Je n'aime pas ça", emoji: "😝", color: "#E53935" },
          ],
          cards: [
            { emoji: "🍕", french: "La pizza", phonetic: "lah pee-ZAH", english: "Pizza", bin: 0 },
            { emoji: "🥦", french: "Le brocoli", phonetic: "luh bro-ko-LEE", english: "Broccoli", bin: 1 },
            { emoji: "🍦", french: "La glace", phonetic: "lah GLAHS", english: "Ice cream", bin: 0 },
            { emoji: "🐛", french: "Les insectes", phonetic: "lay zan-SEKT", english: "Bugs", bin: 1 },
          ],
          successTarget: "Sort all 4 foods! (Your answers might be different — that's OK!)",
          parentNote: "The sorting is based on common kid preferences. If she likes broccoli, that's amazing! Let her sort however she wants — the French practice is the point, not the 'right' bin.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "At every meal: say 'J'ai faim' before eating, 'C'est bon' while eating, 'J'ai fini' when done.",
          "If she doesn't like something: 'Je n'aime pas ça' instead of 'ew.'",
          "Want seconds? 'Encore, s'il te plaît!'",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-4: "Comment ça va?" — Feelings & Body
  // ══════════════════════════════════════════════════════
  4: [
    {
      id: 13, title: "How Are You?", subtitle: "Comment ça va? — the daily check-in",
      emoji: "😊", color: "#9C27B0", colorLight: "#F3E5F5",
      objective: "Learn 'Comment ça va?' (How are you?), 'Ça va bien' (I'm good), and 'Ça va mal' (I'm not good).",
      readyWhen: "She answers 'Ça va bien!' when someone asks 'Comment ça va?' — even if the question is in English.",
      exercises: [
        {
          name: "See It — The Daily Question", icon: "👀",
          type: "see-it",
          goal: "Learn the most useful conversation pattern in any language!",
          howTo: [
            "'Comment ça va?' = How are you?",
            "'Ça va bien!' = I'm good! 'Ça va mal...' = I'm not good.",
            "This is a question and answer — practice both parts!",
          ],
          scenes: [
            { emoji: "❓", french: "Comment ça va?", phonetic: "koh-MAHN sah VAH?", english: "How are you?" },
            { emoji: "😊", french: "Ça va bien!", phonetic: "sah vah BYEHN", english: "I'm good!" },
            { emoji: "😔", french: "Ça va mal...", phonetic: "sah vah MAHL", english: "I'm not good..." },
          ],
          successTarget: "Practice the Q&A: Ask 'Comment ça va?' → Answer 'Ça va bien!'",
          parentNote: "Start every car ride with 'Comment ça va?' Even if she answers in English, you asked in French. Over time, the French answer will come. This is the single most useful conversation pattern in any language.",
        },
        {
          name: "Spot It — How Are They?", icon: "👂",
          type: "spot-it",
          goal: "Hear the response and pick how they're feeling.",
          quiz: [
            { autoSpeak: "Ça va bien", prompt: "How are they?", emoji: "🔊", options: [
              { emoji: "😊", label: "Good!" },
              { emoji: "😔", label: "Not good" },
            ], correctIdx: 0 },
            { autoSpeak: "Ça va mal", prompt: "How are they?", emoji: "🔊", options: [
              { emoji: "😊", label: "Good!" },
              { emoji: "😔", label: "Not good" },
            ], correctIdx: 1 },
            { autoSpeak: "Comment ça va", prompt: "What is this?", emoji: "🔊", options: [
              { emoji: "❓", label: "A question: How are you?" },
              { emoji: "😊", label: "An answer: I'm good!" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get all 3 right.",
          parentNote: "'Comment ça va?' at breakfast, after school, and at bedtime — three check-ins in French. The repetition is the magic.",
        },
        {
          name: "Do It — Answer the Question!", icon: "🎯",
          type: "do-it-conversation",
          goal: "Have your first back-and-forth in French!",
          conversation: [
            { speaker: "parent", speakerLabel: "Maman", fixed: "Comment ça va?", english: "How are you?" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Ça va bien!", "Ça va mal..."], english: "I'm good! / I'm not good..." },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Très bien!", english: "Very good!" },
          ],
          successTarget: "Complete the conversation!",
          parentNote: "Start every car ride with 'Comment ça va?' Even if she answers in English, you asked in French. Over time, the French answer will come.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "'Comment ça va?' at breakfast, after school, and at bedtime.",
          "Parents: ask each other too! She'll see French is for everyone.",
          "If she answers in English, that's OK — she heard the French.",
        ],
      },
    },
    {
      id: 14, title: "Big Feelings", subtitle: "Happy, sad, tired, angry, scared",
      emoji: "💜", color: "#9C27B0", colorLight: "#F3E5F5",
      objective: "Learn feeling words: content(e), triste, fatigué(e), fâché(e), J'ai peur.",
      readyWhen: "She can name 3 feelings in French, and uses one naturally to describe how she feels.",
      exercises: [
        {
          name: "See It — Feeling Words", icon: "👀",
          type: "see-it",
          goal: "Learn to name your feelings in French!",
          howTo: [
            "Each feeling has a face and a French word.",
            "Some use 'Je suis' (I am), some use 'J'ai' (I have).",
            "Don't worry about the difference — just feel the words!",
          ],
          scenes: [
            { emoji: "😊", french: "Je suis contente", phonetic: "zhuh swee kohn-TAHNT", english: "I'm happy" },
            { emoji: "😢", french: "Je suis triste", phonetic: "zhuh swee TREEST", english: "I'm sad" },
            { emoji: "😫", french: "Je suis fatiguée", phonetic: "zhuh swee fah-tee-GAY", english: "I'm tired" },
            { emoji: "😠", french: "Je suis fâchée", phonetic: "zhuh swee fah-SHAY", english: "I'm angry/mad" },
            { emoji: "😨", french: "J'ai peur", phonetic: "zhay PUHR", english: "I'm scared" },
          ],
          successTarget: "Listen to each feeling and make the matching face!",
          parentNote: "Having feeling words in French gives her a tool. Some kids find it EASIER to say 'Je suis triste' than 'I'm sad' because the emotional distance of a different language can make hard feelings safer to express. Don't push this — but notice if it happens.",
        },
        {
          name: "Spot It — What Are They Feeling?", icon: "👂",
          type: "spot-it-feelings",
          goal: "See a situation and pick the feeling in French!",
          feelings: [
            { emoji: "😊", french: "Contente" },
            { emoji: "😢", french: "Triste" },
            { emoji: "😫", french: "Fatiguée" },
            { emoji: "😠", french: "Fâchée" },
            { emoji: "😨", french: "J'ai peur" },
          ],
          scenarios: [
            { prompt: "You got a new toy! 🎁", targetIdx: 0 },
            { prompt: "You lost your favourite teddy bear 🧸", targetIdx: 1 },
            { prompt: "It's been a very long day... 😴", targetIdx: 2 },
            { prompt: "Someone took your crayon without asking! ✏️", targetIdx: 3 },
            { prompt: "There's a loud thunderstorm outside ⛈️", targetIdx: 4 },
          ],
          successTarget: "Match 4 out of 5 situations to the right feeling.",
          parentNote: "When she's upset, gently offer: 'Tu es triste?' (Are you sad?) — even in English she'll absorb the French.",
        },
        {
          name: "Do It — Feeling Faces", icon: "🎯",
          type: "do-it",
          goal: "See a face and pick the right French feeling word!",
          quiz: [
            { prompt: "How is she feeling?", emoji: "😊", options: [
              { french: "Je suis contente", label: "Je suis contente" },
              { french: "Je suis triste", label: "Je suis triste" },
            ], correctIdx: 0, autoSpeak: "Je suis contente" },
            { prompt: "How is she feeling?", emoji: "😢", options: [
              { french: "Je suis contente", label: "Je suis contente" },
              { french: "Je suis triste", label: "Je suis triste" },
            ], correctIdx: 1, autoSpeak: "Je suis triste" },
            { prompt: "How is she feeling?", emoji: "😫", options: [
              { french: "Je suis fatiguée", label: "Je suis fatiguée" },
              { french: "J'ai peur", label: "J'ai peur" },
            ], correctIdx: 0, autoSpeak: "Je suis fatiguée" },
            { prompt: "How is she feeling?", emoji: "😨", options: [
              { french: "Je suis fâchée", label: "Je suis fâchée" },
              { french: "J'ai peur", label: "J'ai peur" },
            ], correctIdx: 1, autoSpeak: "J'ai peur" },
          ],
          successTarget: "Get 3 out of 4 right.",
          parentNote: "Having feeling words in French gives her a tool. Some kids find it EASIER to express hard feelings in another language.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "After school: 'Comment ça va? Tu es contente? Fatiguée?'",
          "At bedtime: 'Tu es fatiguée?' → 'Oui, je suis fatiguée!'",
          "When she's upset, gently offer the French feeling word.",
        ],
      },
    },
    {
      id: 15, title: "Hugs & Help", subtitle: "Comfort words in French",
      emoji: "🤗", color: "#9C27B0", colorLight: "#F3E5F5",
      objective: "Learn J'ai mal (I'm hurt), Un câlin (A hug), and comfort phrases.",
      readyWhen: "She asks for 'Un câlin, s'il te plaît' — and gets one every time!",
      exercises: [
        {
          name: "See It — Comfort Words", icon: "👀",
          type: "see-it",
          goal: "Learn the words for when you need comfort!",
          howTo: [
            "J'ai mal = I'm hurt / It hurts.",
            "Un câlin, s'il te plaît = A hug, please!",
            "These are the words for when you need someone to help you feel better.",
          ],
          scenes: [
            { emoji: "🤕", french: "J'ai mal", phonetic: "zhay MAHL", english: "I'm hurt / It hurts" },
            { emoji: "🤗", french: "Un câlin", phonetic: "uhn KAH-lahn", english: "A hug" },
            { emoji: "🙏", french: "Un câlin, s'il te plaît", phonetic: "uhn KAH-lahn seel tuh PLEH", english: "A hug, please" },
          ],
          successTarget: "Say 'Un câlin, s'il te plaît' and get a real hug!",
          parentNote: "'Un câlin, s'il te plaît' might become her favourite phrase. If she asks for a hug in French, always deliver. That's the reward loop that makes language acquisition feel warm.",
        },
        {
          name: "Spot It — What Do They Need?", icon: "👂",
          type: "spot-it",
          goal: "See someone who needs comfort and pick what they'd say.",
          quiz: [
            { prompt: "She fell and scraped her knee 🩹", emoji: "🩹", options: [
              { french: "J'ai mal!", label: "J'ai mal! (I'm hurt!)" },
              { french: "J'ai faim!", label: "J'ai faim! (I'm hungry!)" },
            ], correctIdx: 0, autoSpeak: "J'ai mal" },
            { prompt: "She had a bad day and needs a hug 🥺", emoji: "🥺", options: [
              { french: "Un câlin, s'il te plaît", label: "Un câlin, s'il te plaît!" },
              { french: "Au revoir!", label: "Au revoir!" },
            ], correctIdx: 0, autoSpeak: "Un câlin, s'il te plaît" },
            { prompt: "She stubbed her toe! 🦶", emoji: "🦶😖", options: [
              { french: "J'ai mal!", label: "J'ai mal!" },
              { french: "C'est bon!", label: "C'est bon!" },
            ], correctIdx: 0, autoSpeak: "J'ai mal" },
          ],
          successTarget: "Get all 3 right — and give her a câlin!",
          parentNote: "These are emotional phrases. Practice them when everyone is calm and happy, so they're ready when emotions are high.",
        },
        {
          name: "Do It — Comfort Conversation", icon: "🎯",
          type: "do-it-conversation",
          goal: "Have a comfort conversation in French.",
          conversation: [
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["J'ai mal!", "J'ai faim!"], english: "I'm hurt!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Oh non! Ça va?", english: "Oh no! Are you OK?" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Un câlin, s'il te plaît", "Au revoir!"], english: "A hug, please!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Viens ici, mon cœur. 🤗", english: "Come here, sweetheart." },
          ],
          successTarget: "Complete the comfort conversation!",
          parentNote: "'Un câlin, s'il te plaît' might become her favourite phrase. If she asks for a hug in French, always deliver. That's the reward loop that makes language acquisition feel warm.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Before bed: 'Un câlin, s'il te plaît!' → hug → 'Merci!'",
          "If she bumps something: 'J'ai mal!' (then comfort of course!)",
          "Family hug time: everyone says 'Un câlin!' together.",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-5: "Je vois..." — Colors, Numbers & Describing
  // ══════════════════════════════════════════════════════
  5: [
    {
      id: 16, title: "French Numbers", subtitle: "Un, deux, trois... to dix!",
      emoji: "🔢", color: "#2196F3", colorLight: "#E3F2FD",
      objective: "Count from 1 to 10 in French.",
      readyWhen: "She can count to 10 in French without the app.",
      exercises: [
        {
          name: "See It — Count to 10!", icon: "👀",
          type: "see-it",
          goal: "Hear how France counts! You already know these — now in French!",
          howTo: [
            "You know 1-2-3 in English and Telugu. Now hear them in French!",
            "Tap each number to hear it. Some sound funny!",
            "Count along out loud — use your fingers!",
          ],
          scenes: [
            { emoji: "1️⃣", french: "Un", phonetic: "UHN", english: "One" },
            { emoji: "2️⃣", french: "Deux", phonetic: "DUH", english: "Two" },
            { emoji: "3️⃣", french: "Trois", phonetic: "TRWAH", english: "Three" },
            { emoji: "4️⃣", french: "Quatre", phonetic: "KAT-ruh", english: "Four" },
            { emoji: "5️⃣", french: "Cinq", phonetic: "SAHNK", english: "Five" },
            { emoji: "6️⃣", french: "Six", phonetic: "SEES", english: "Six" },
            { emoji: "7️⃣", french: "Sept", phonetic: "SET", english: "Seven" },
            { emoji: "8️⃣", french: "Huit", phonetic: "WEET", english: "Eight" },
            { emoji: "9️⃣", french: "Neuf", phonetic: "NUHF", english: "Nine" },
            { emoji: "🔟", french: "Dix", phonetic: "DEES", english: "Ten" },
          ],
          successTarget: "Count from 1 to 10 out loud in French!",
          parentNote: "Count stairs in French tomorrow. She already counts them — just switch the language. One staircase a day in French and the numbers will stick within a week.",
        },
        {
          name: "Spot It — What Number?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French number and tap the right digit!",
          quiz: [
            { autoSpeak: "Trois", prompt: "What number?", emoji: "🔊", options: [
              { emoji: "3️⃣", label: "3" },
              { emoji: "5️⃣", label: "5" },
            ], correctIdx: 0 },
            { autoSpeak: "Sept", prompt: "What number?", emoji: "🔊", options: [
              { emoji: "6️⃣", label: "6" },
              { emoji: "7️⃣", label: "7" },
            ], correctIdx: 1 },
            { autoSpeak: "Huit", prompt: "What number?", emoji: "🔊", options: [
              { emoji: "8️⃣", label: "8" },
              { emoji: "4️⃣", label: "4" },
            ], correctIdx: 0 },
            { autoSpeak: "Cinq", prompt: "What number?", emoji: "🔊", options: [
              { emoji: "2️⃣", label: "2" },
              { emoji: "5️⃣", label: "5" },
            ], correctIdx: 1 },
            { autoSpeak: "Dix", prompt: "What number?", emoji: "🔊", options: [
              { emoji: "🔟", label: "10" },
              { emoji: "9️⃣", label: "9" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 4 out of 5 right!",
          parentNote: "Sept (7) and huit (8) are the trickiest. Play them extra!",
        },
        {
          name: "Do It — Match Numbers!", icon: "🎯",
          type: "do-it-matching",
          goal: "Match French numbers to their digits!",
          pairs: [
            { emoji: "1️⃣", french: "Un", english: "1", meaningEmoji: "☝️" },
            { emoji: "3️⃣", french: "Trois", english: "3", meaningEmoji: "🤟" },
            { emoji: "5️⃣", french: "Cinq", english: "5", meaningEmoji: "🖐️" },
            { emoji: "🔟", french: "Dix", english: "10", meaningEmoji: "🙌" },
          ],
          successTarget: "Match all 4 numbers!",
          parentNote: "Count stairs in French tomorrow. One staircase a day and the numbers will stick within a week.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Count stairs in French — every time you go up or down!",
          "Count forks at dinner: 'Un, deux, trois, quatre...'",
          "How many fingers? Hold up a number and name it in French!",
        ],
      },
    },
    {
      id: 17, title: "Color World", subtitle: "Rouge, bleu, vert...",
      emoji: "🌈", color: "#2196F3", colorLight: "#E3F2FD",
      objective: "Learn 7 color words in French: rouge, bleu, vert, jaune, blanc, noir, rose.",
      readyWhen: "She can name 5 colors in French when she sees them.",
      exercises: [
        {
          name: "See It — Rainbow of Colors", icon: "👀",
          type: "see-it",
          goal: "Learn the French names for colors you see every day!",
          howTo: [
            "Rouge is red — like a rose! Bleu is blue — like the sky!",
            "Some are similar to English: Rose = Pink!",
            "Tap each color to hear it!",
          ],
          scenes: [
            { emoji: "🔴", french: "Rouge", phonetic: "ROOZH", english: "Red" },
            { emoji: "🔵", french: "Bleu", phonetic: "BLUH", english: "Blue" },
            { emoji: "🟢", french: "Vert", phonetic: "VEHR", english: "Green" },
            { emoji: "🟡", french: "Jaune", phonetic: "ZHOHN", english: "Yellow" },
            { emoji: "⚪", french: "Blanc", phonetic: "BLAHN", english: "White" },
            { emoji: "⚫", french: "Noir", phonetic: "NWAHR", english: "Black" },
            { emoji: "🩷", french: "Rose", phonetic: "ROHZ", english: "Pink" },
          ],
          successTarget: "Say all 7 colors in French!",
          parentNote: "The 'I Spy' game works perfectly here. 'Je vois quelque chose de rouge!' (I see something red!) — play it in the car, at the grocery store, everywhere.",
        },
        {
          name: "Spot It — What Color?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French color and tap it!",
          quiz: [
            { autoSpeak: "Rouge", prompt: "What color?", emoji: "🔊", options: [
              { emoji: "🔴", label: "Red" },
              { emoji: "🔵", label: "Blue" },
            ], correctIdx: 0 },
            { autoSpeak: "Vert", prompt: "What color?", emoji: "🔊", options: [
              { emoji: "🟡", label: "Yellow" },
              { emoji: "🟢", label: "Green" },
            ], correctIdx: 1 },
            { autoSpeak: "Noir", prompt: "What color?", emoji: "🔊", options: [
              { emoji: "⚫", label: "Black" },
              { emoji: "⚪", label: "White" },
            ], correctIdx: 0 },
            { autoSpeak: "Jaune", prompt: "What color?", emoji: "🔊", options: [
              { emoji: "🟡", label: "Yellow" },
              { emoji: "🩷", label: "Pink" },
            ], correctIdx: 0 },
            { autoSpeak: "Bleu", prompt: "What color?", emoji: "🔊", options: [
              { emoji: "🔵", label: "Blue" },
              { emoji: "🟢", label: "Green" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 4 out of 5 right!",
          parentNote: "Play I Spy in French! 'Je vois quelque chose de rouge!' Even if she answers in English, she's hearing French.",
        },
        {
          name: "Do It — Match the Colors!", icon: "🎯",
          type: "do-it-matching",
          goal: "Match French colors to the right color!",
          pairs: [
            { emoji: "🔴", french: "Rouge", english: "Red", meaningEmoji: "🔴" },
            { emoji: "🔵", french: "Bleu", english: "Blue", meaningEmoji: "🔵" },
            { emoji: "🟢", french: "Vert", english: "Green", meaningEmoji: "🟢" },
            { emoji: "🟡", french: "Jaune", english: "Yellow", meaningEmoji: "🟡" },
            { emoji: "🩷", french: "Rose", english: "Pink", meaningEmoji: "🩷" },
          ],
          successTarget: "Match all 5 colors!",
          parentNote: "Play I Spy in French on the way home today!",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "I Spy in French: 'Je vois quelque chose de bleu!'",
          "Name the colors of clothes as you get dressed.",
          "At dinner: what color is each food? Name them in French!",
        ],
      },
    },
    {
      id: 18, title: "I See Something...", subtitle: "Building descriptions with Je vois",
      emoji: "👁️", color: "#2196F3", colorLight: "#E3F2FD",
      objective: "Learn 'Je vois' (I see) + size (grand/petit) + color to describe things.",
      readyWhen: "She can build a 'Je vois...' sentence combining size and color.",
      exercises: [
        {
          name: "See It — Je vois...", icon: "👀",
          type: "see-it",
          goal: "Learn to describe what you see in French!",
          howTo: [
            "'Je vois' = I see. Add grand (big) or petit (small). Add a color.",
            "Je vois un grand chien noir = I see a big black dog!",
            "Build descriptions layer by layer!",
          ],
          scenes: [
            { emoji: "👁️", french: "Je vois", phonetic: "zhuh VWAH", english: "I see" },
            { emoji: "🐘", french: "Grand", phonetic: "GRAHN", english: "Big" },
            { emoji: "🐁", french: "Petit", phonetic: "puh-TEE", english: "Small" },
            { emoji: "🐕", french: "Je vois un grand chien noir", phonetic: "zhuh VWAH uhn GRAHN shyehn NWAHR", english: "I see a big black dog" },
            { emoji: "🐈", french: "Je vois un petit chat blanc", phonetic: "zhuh VWAH uhn puh-TEE shah BLAHN", english: "I see a small white cat" },
          ],
          successTarget: "Say 'Je vois' + something you can see right now!",
          parentNote: "This is her first CONSTRUCTED sentence — picking from parts to build meaning. It's the same skill as building LEGO. If she can do 'Je vois + size + color + noun' she's genuinely constructing French, not just parroting.",
        },
        {
          name: "Spot It — What Did They See?", icon: "👂",
          type: "spot-it",
          goal: "Hear a description and pick the right picture!",
          quiz: [
            { autoSpeak: "Je vois un grand chien noir", prompt: "What do they see?", emoji: "🔊", options: [
              { emoji: "🐕", label: "A big black dog" },
              { emoji: "🐈", label: "A small white cat" },
            ], correctIdx: 0 },
            { autoSpeak: "Je vois un petit chat blanc", prompt: "What do they see?", emoji: "🔊", options: [
              { emoji: "🐕", label: "A big black dog" },
              { emoji: "🐈", label: "A small white cat" },
            ], correctIdx: 1 },
            { autoSpeak: "Je vois une grande fleur rouge", prompt: "What do they see?", emoji: "🔊", options: [
              { emoji: "🌺", label: "A big red flower" },
              { emoji: "🌸", label: "A small pink flower" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get all 3 right!",
          parentNote: "She's hearing multi-word French descriptions. Even if she can't produce these yet, recognizing them is huge progress.",
        },
        {
          name: "Do It — Build a Description!", icon: "🎯",
          type: "do-it-builder",
          goal: "Build a 'Je vois...' sentence by picking the parts!",
          builder: {
            slots: [
              { fixed: "Je vois" },
              { answer: "un petit" },
              { answer: "chat" },
              { answer: "noir" },
            ],
            options: ["un petit", "un grand", "chat", "chien", "noir", "blanc"],
          },
          successTarget: "Build a complete description!",
          parentNote: "Any combination that makes sense is a win! She's building French sentences from scratch. Celebrate every attempt.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "I Spy in French: 'Je vois quelque chose de bleu!'",
          "Count everything in French for one whole day — stairs, forks, shoes.",
          "Describe your pet or a toy: 'Je vois un petit...' + color!",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-6: "On joue!" — Playing & Activities
  // ══════════════════════════════════════════════════════
  6: [
    {
      id: 19, title: "Let's Play!", subtitle: "Toys and activities in French",
      emoji: "🎮", color: "#4CAF50", colorLight: "#E8F5E9",
      objective: "Learn On joue! (Let's play!), Je veux jouer (I want to play), and toy words.",
      readyWhen: "She says 'On joue!' when she wants to play.",
      exercises: [
        {
          name: "See It — Playtime!", icon: "👀",
          type: "see-it",
          goal: "Learn French words for playing and toys!",
          howTo: [
            "On joue! = Let's play! The most important phrase for recess.",
            "Le ballon = Ball, La poupée = Doll, Le vélo = Bike, Le livre = Book.",
            "Tap each one to hear how to say it!",
          ],
          scenes: [
            { emoji: "🎮", french: "On joue!", phonetic: "ohn ZHOO", english: "Let's play!" },
            { emoji: "⚽", french: "Le ballon", phonetic: "luh bah-LOHN", english: "Ball" },
            { emoji: "🧸", french: "La poupée", phonetic: "lah poo-PAY", english: "Doll" },
            { emoji: "🚲", french: "Le vélo", phonetic: "luh vay-LOH", english: "Bike" },
            { emoji: "📖", french: "Le livre", phonetic: "luh LEEV-ruh", english: "Book" },
          ],
          successTarget: "Say 'On joue!' and name your favourite toy in French!",
          parentNote: "Le vélo and le livre probably map to her actual favourite activities. Have her teach YOU these words — kids retain better when they're the teacher.",
        },
        {
          name: "Spot It — What Toy?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French word and pick the right toy!",
          quiz: [
            { autoSpeak: "Le vélo", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🚲", label: "Bike" },
              { emoji: "⚽", label: "Ball" },
            ], correctIdx: 0 },
            { autoSpeak: "Le ballon", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "📖", label: "Book" },
              { emoji: "⚽", label: "Ball" },
            ], correctIdx: 1 },
            { autoSpeak: "Le livre", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "📖", label: "Book" },
              { emoji: "🧸", label: "Doll" },
            ], correctIdx: 0 },
            { autoSpeak: "La poupée", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🚲", label: "Bike" },
              { emoji: "🧸", label: "Doll" },
            ], correctIdx: 1 },
          ],
          successTarget: "Get 3 out of 4 right!",
          parentNote: "Have her teach you the toy words. 'What's bike in French again?' Kids retain better when they're teaching.",
        },
        {
          name: "Do It — What Do You Want to Play?", icon: "🎯",
          type: "do-it",
          goal: "Build 'Je veux...' sentences for what you want to play with!",
          quiz: [
            { prompt: "You want to ride your bike! 🚲", emoji: "🚲", options: [
              { french: "Je veux le vélo!", label: "Je veux le vélo!" },
              { french: "Je veux le ballon!", label: "Je veux le ballon!" },
            ], correctIdx: 0, autoSpeak: "Je veux le vélo" },
            { prompt: "You want to read a book! 📖", emoji: "📖", options: [
              { french: "Je veux le livre!", label: "Je veux le livre!" },
              { french: "Je veux la poupée!", label: "Je veux la poupée!" },
            ], correctIdx: 0, autoSpeak: "Je veux le livre" },
            { prompt: "You want to play ball! ⚽", emoji: "⚽", options: [
              { french: "Je veux le vélo!", label: "Je veux le vélo!" },
              { french: "Je veux le ballon!", label: "Je veux le ballon!" },
            ], correctIdx: 1, autoSpeak: "Je veux le ballon" },
          ],
          successTarget: "Get all 3 right!",
          parentNote: "Before activities, have her ask in French: 'Je veux le vélo!' before biking, 'Je veux le livre!' before reading.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Before playing: 'On joue!'",
          "Before biking: 'Je veux le vélo!'",
          "Before reading: 'Le livre, s'il te plaît!'",
        ],
      },
    },
    {
      id: 20, title: "Action Words", subtitle: "Run, jump, sing, draw!",
      emoji: "🏃", color: "#4CAF50", colorLight: "#E8F5E9",
      objective: "Learn action verbs: courir (run), sauter (jump), chanter (sing), dessiner (draw).",
      readyWhen: "She responds correctly to 'Saute!' and 'Cours!' in Simon Says.",
      exercises: [
        {
          name: "See It — Action Time!", icon: "👀",
          type: "see-it",
          goal: "Learn French words for actions you do every day!",
          howTo: [
            "Courir = Run, Sauter = Jump, Chanter = Sing, Dessiner = Draw.",
            "These are ACTION words — you DO them!",
            "Tap each one and do the action!",
          ],
          scenes: [
            { emoji: "🏃", french: "Courir", phonetic: "koo-REER", english: "To run" },
            { emoji: "🦘", french: "Sauter", phonetic: "soh-TAY", english: "To jump" },
            { emoji: "🎤", french: "Chanter", phonetic: "shahn-TAY", english: "To sing" },
            { emoji: "✏️", french: "Dessiner", phonetic: "deh-see-NAY", english: "To draw" },
          ],
          successTarget: "Hear each word and DO the action!",
          parentNote: "Play actual Simon Says in French at home. 'Simon dit... saute!' This is the classic immersion classroom game because it connects language directly to body movement, which dramatically improves retention.",
        },
        {
          name: "Spot It — What Action?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French word and pick the action!",
          quiz: [
            { autoSpeak: "Sauter", prompt: "What action?", emoji: "🔊", options: [
              { emoji: "🦘", label: "Jump" },
              { emoji: "🏃", label: "Run" },
            ], correctIdx: 0 },
            { autoSpeak: "Courir", prompt: "What action?", emoji: "🔊", options: [
              { emoji: "🎤", label: "Sing" },
              { emoji: "🏃", label: "Run" },
            ], correctIdx: 1 },
            { autoSpeak: "Chanter", prompt: "What action?", emoji: "🔊", options: [
              { emoji: "🎤", label: "Sing" },
              { emoji: "✏️", label: "Draw" },
            ], correctIdx: 0 },
            { autoSpeak: "Dessiner", prompt: "What action?", emoji: "🔊", options: [
              { emoji: "✏️", label: "Draw" },
              { emoji: "🦘", label: "Jump" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 3 out of 4 right!",
          parentNote: "Simon Says in French ('Simon dit...') connects language to body movement. Dramatic improvement in retention!",
        },
        {
          name: "Do It — Simon Says!", icon: "🎯",
          type: "do-it",
          goal: "Simon Says in French! Pick the right action!",
          quiz: [
            { prompt: "Simon dit: Saute!", emoji: "🎩", options: [
              { emoji: "🦘", label: "Jump!" },
              { emoji: "🏃", label: "Run!" },
              { emoji: "🎤", label: "Sing!" },
            ], correctIdx: 0, autoSpeak: "Saute" },
            { prompt: "Simon dit: Cours!", emoji: "🎩", options: [
              { emoji: "🦘", label: "Jump!" },
              { emoji: "🏃", label: "Run!" },
              { emoji: "✏️", label: "Draw!" },
            ], correctIdx: 1, autoSpeak: "Cours" },
            { prompt: "Simon dit: Chante!", emoji: "🎩", options: [
              { emoji: "🏃", label: "Run!" },
              { emoji: "🎤", label: "Sing!" },
              { emoji: "✏️", label: "Draw!" },
            ], correctIdx: 1, autoSpeak: "Chante" },
            { prompt: "Simon dit: Dessine!", emoji: "🎩", options: [
              { emoji: "🦘", label: "Jump!" },
              { emoji: "🎤", label: "Sing!" },
              { emoji: "✏️", label: "Draw!" },
            ], correctIdx: 2, autoSpeak: "Dessine" },
          ],
          successTarget: "Follow all 4 Simon Says commands!",
          parentNote: "Play actual Simon Says at home — take turns being Simon. Say commands in French!",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Play Simon Says in French — take turns being Simon!",
          "'Simon dit: saute! Simon dit: cours! Dessine!' (No Simon dit = freeze!)",
          "Before activities: 'On va courir!' (We're going to run!) or 'On va dessiner!'",
        ],
      },
    },
    {
      id: 21, title: "Playground Talk", subtitle: "My turn, stop, let's race!",
      emoji: "🛝", color: "#4CAF50", colorLight: "#E8F5E9",
      objective: "Learn playground phrases: C'est mon tour!, Arrête!, On fait la course!, Ensemble!",
      readyWhen: "She uses one of these phrases during real play.",
      exercises: [
        {
          name: "See It — Playground Phrases", icon: "👀",
          type: "see-it",
          goal: "Learn the French phrases you need on the playground!",
          howTo: [
            "C'est mon tour! = It's my turn!",
            "Arrête! = Stop!",
            "On fait la course! = Let's race!",
            "Ensemble! = Together!",
          ],
          scenes: [
            { emoji: "☝️", french: "C'est mon tour!", phonetic: "say mohn TOOR", english: "It's my turn!" },
            { emoji: "✋", french: "Arrête!", phonetic: "ah-REHT", english: "Stop!" },
            { emoji: "🏁", french: "On fait la course!", phonetic: "ohn fay lah KOORS", english: "Let's race!" },
            { emoji: "🤝", french: "Ensemble!", phonetic: "ahn-SAHM-bluh", english: "Together!" },
          ],
          successTarget: "Say each phrase with feeling! (Act it out!)",
          parentNote: "These are her social survival phrases for school. She'll start hearing 'C'est mon tour' and 'Arrête' in the immersion classroom soon. Learning them at home first gives her a huge confidence boost.",
        },
        {
          name: "Spot It — What's Happening?", icon: "👂",
          type: "spot-it",
          goal: "See a playground situation and pick the right phrase!",
          quiz: [
            { prompt: "Your friend won't give you a turn on the swing 😤", emoji: "😤", options: [
              { french: "C'est mon tour!", label: "C'est mon tour! (My turn!)" },
              { french: "On fait la course!", label: "On fait la course! (Let's race!)" },
            ], correctIdx: 0, autoSpeak: "C'est mon tour" },
            { prompt: "You and your friend want to run to the tree 🏃🌳", emoji: "🏁", options: [
              { french: "Arrête!", label: "Arrête! (Stop!)" },
              { french: "On fait la course!", label: "On fait la course! (Let's race!)" },
            ], correctIdx: 1, autoSpeak: "On fait la course" },
            { prompt: "Someone is pushing too hard and you want them to stop ✋", emoji: "✋", options: [
              { french: "Arrête!", label: "Arrête! (Stop!)" },
              { french: "Ensemble!", label: "Ensemble! (Together!)" },
            ], correctIdx: 0, autoSpeak: "Arrête" },
            { prompt: "You want to build a sandcastle with your friend 🏖️", emoji: "🏖️", options: [
              { french: "C'est mon tour!", label: "C'est mon tour!" },
              { french: "Ensemble!", label: "Ensemble! (Together!)" },
            ], correctIdx: 1, autoSpeak: "Ensemble" },
          ],
          successTarget: "Get 3 out of 4 right!",
          parentNote: "She'll recognize 'Arrête' and 'C'est mon tour' at school — hearing them at home first means she won't hear them cold for the first time.",
        },
        {
          name: "Do It — Playground Scenario!", icon: "🎯",
          type: "do-it-conversation",
          goal: "Handle a playground moment in French!",
          conversation: [
            { speaker: "other", speakerLabel: "Friend", fixed: "On joue?", english: "Shall we play?" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Oui! On joue!", "Non, merci."], english: "Yes! Let's play!" },
            { speaker: "other", speakerLabel: "Friend", fixed: "On fait la course!", english: "Let's race!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Oui! On y va!", "Arrête!"], english: "Yes! Let's go!" },
          ],
          successTarget: "Complete the playground conversation!",
          parentNote: "These phrases are her playground survival kit. Practice them at home so they're ready when she needs them at school.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Simon Says in French — take turns being Simon.",
          "Before biking: 'On fait la course!'",
          "When playing: 'C'est mon tour!' and 'Ensemble!'",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-7: "La nature" — Outside, Weather & Animals
  // ══════════════════════════════════════════════════════
  7: [
    {
      id: 22, title: "What's the Weather?", subtitle: "Daily weather report in French",
      emoji: "☀️", color: "#2E7D32", colorLight: "#E8F5E9",
      objective: "Learn weather phrases: Il fait beau, Il fait froid, Il fait chaud, Il pleut, Il neige.",
      readyWhen: "She looks out the window and says the weather in French every morning.",
      exercises: [
        {
          name: "See It — Weather Report", icon: "👀",
          type: "see-it",
          goal: "Learn to say the weather in French!",
          howTo: [
            "Look out the window every morning and say it in French!",
            "Il fait beau = Nice weather. Il fait froid = It's cold.",
            "Il pleut = It's raining. Il neige = It's snowing!",
          ],
          scenes: [
            { emoji: "☀️", french: "Il fait beau", phonetic: "eel fay BOH", english: "It's nice weather" },
            { emoji: "🥶", french: "Il fait froid", phonetic: "eel fay FRWAH", english: "It's cold" },
            { emoji: "🥵", french: "Il fait chaud", phonetic: "eel fay SHOH", english: "It's hot" },
            { emoji: "🌧️", french: "Il pleut", phonetic: "eel PLUH", english: "It's raining" },
            { emoji: "❄️", french: "Il neige", phonetic: "eel NEZH", english: "It's snowing" },
          ],
          successTarget: "Look out the window right now — what's the weather in French?",
          parentNote: "Every single morning, look out the window together and say the weather in French. This takes 5 seconds and builds a daily French habit that costs nothing.",
        },
        {
          name: "Spot It — What's the Weather?", icon: "👂",
          type: "spot-it",
          goal: "Hear the weather phrase and pick the matching weather!",
          quiz: [
            { autoSpeak: "Il pleut", prompt: "What's the weather?", emoji: "🔊", options: [
              { emoji: "🌧️", label: "Raining" },
              { emoji: "☀️", label: "Sunny" },
            ], correctIdx: 0 },
            { autoSpeak: "Il fait beau", prompt: "What's the weather?", emoji: "🔊", options: [
              { emoji: "❄️", label: "Snowing" },
              { emoji: "☀️", label: "Nice weather" },
            ], correctIdx: 1 },
            { autoSpeak: "Il neige", prompt: "What's the weather?", emoji: "🔊", options: [
              { emoji: "❄️", label: "Snowing" },
              { emoji: "🥶", label: "Cold" },
            ], correctIdx: 0 },
            { autoSpeak: "Il fait froid", prompt: "What's the weather?", emoji: "🔊", options: [
              { emoji: "🥶", label: "Cold" },
              { emoji: "🥵", label: "Hot" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get 3 out of 4 right!",
          parentNote: "Morning weather check takes 5 seconds. Do it every day!",
        },
        {
          name: "Do It — Match the Weather!", icon: "🎯",
          type: "do-it-matching",
          goal: "Match French weather phrases to their meanings!",
          pairs: [
            { emoji: "☀️", french: "Il fait beau", english: "Nice weather", meaningEmoji: "☀️" },
            { emoji: "🌧️", french: "Il pleut", english: "It's raining", meaningEmoji: "🌧️" },
            { emoji: "❄️", french: "Il neige", english: "It's snowing", meaningEmoji: "❄️" },
            { emoji: "🥶", french: "Il fait froid", english: "It's cold", meaningEmoji: "🥶" },
          ],
          successTarget: "Match all 4 weather phrases!",
          parentNote: "Tomorrow morning: look out the window and do the weather report in French. Every day. It takes 5 seconds.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Morning weather report in French — look outside and say it!",
          "When dressing for the weather: 'Il fait froid!' = get a coat!",
          "Parents: 'Quel temps fait-il?' (What's the weather?) — she looks and answers!",
        ],
      },
    },
    {
      id: 23, title: "Nature Walk", subtitle: "Trees, flowers, birds & butterflies",
      emoji: "🌳", color: "#2E7D32", colorLight: "#E8F5E9",
      objective: "Learn nature words: l'arbre, la fleur, l'oiseau, le papillon, le soleil.",
      readyWhen: "She spots and names 3 nature things in French on a walk.",
      exercises: [
        {
          name: "See It — Nature Words", icon: "👀",
          type: "see-it",
          goal: "Learn French names for nature things you see on walks!",
          howTo: [
            "L'arbre = Tree, La fleur = Flower, L'oiseau = Bird.",
            "Le papillon = Butterfly — a beautiful French word!",
            "On your next walk, how many can you spot and name in French?",
          ],
          scenes: [
            { emoji: "🌳", french: "L'arbre", phonetic: "LAR-bruh", english: "Tree" },
            { emoji: "🌸", french: "La fleur", phonetic: "lah FLUHR", english: "Flower" },
            { emoji: "🐦", french: "L'oiseau", phonetic: "lwah-ZOH", english: "Bird" },
            { emoji: "🦋", french: "Le papillon", phonetic: "luh pah-pee-YOHN", english: "Butterfly" },
            { emoji: "☀️", french: "Le soleil", phonetic: "luh soh-LAY", english: "Sun" },
          ],
          successTarget: "Say each nature word and look for them outside!",
          parentNote: "On your next real hike or bike ride, challenge her: 'Can you spot un oiseau? Un papillon? Un arbre?' She's doing her nature-explorer hobby in French.",
        },
        {
          name: "Spot It — Nature Hunt!", icon: "👂",
          type: "spot-it",
          goal: "Hear the nature word and spot the right thing!",
          quiz: [
            { autoSpeak: "L'oiseau", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🐦", label: "Bird" },
              { emoji: "🌳", label: "Tree" },
            ], correctIdx: 0 },
            { autoSpeak: "Le papillon", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🌸", label: "Flower" },
              { emoji: "🦋", label: "Butterfly" },
            ], correctIdx: 1 },
            { autoSpeak: "L'arbre", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🌳", label: "Tree" },
              { emoji: "☀️", label: "Sun" },
            ], correctIdx: 0 },
            { autoSpeak: "La fleur", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🐦", label: "Bird" },
              { emoji: "🌸", label: "Flower" },
            ], correctIdx: 1 },
          ],
          successTarget: "Get 3 out of 4 right!",
          parentNote: "'Regarde, un oiseau!' (Look, a bird!) — if she corrects your pronunciation, she's teaching you. That's peak acquisition.",
        },
        {
          name: "Do It — Nature Scavenger Hunt!", icon: "🎯",
          type: "do-it-scavenger",
          goal: "Find and check off nature items in French!",
          items: [
            { emoji: "🌳", french: "L'arbre", english: "Tree" },
            { emoji: "🌸", french: "La fleur", english: "Flower" },
            { emoji: "🐦", french: "L'oiseau", english: "Bird" },
            { emoji: "🦋", french: "Le papillon", english: "Butterfly" },
            { emoji: "☀️", french: "Le soleil", english: "Sun" },
          ],
          successTarget: "Find all 5 nature items!",
          parentNote: "On walks: spot and name 3 things in French. She's doing nature exploration in French!",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "On walks: spot and name 3 nature things in French!",
          "'Regarde, un oiseau!' when you see a bird.",
          "Nature scavenger hunt: find un arbre, une fleur, un oiseau!",
        ],
      },
    },
    {
      id: 24, title: "Animals Everywhere", subtitle: "Le chien, le chat & more!",
      emoji: "🐾", color: "#2E7D32", colorLight: "#E8F5E9",
      objective: "Learn animal words: le chien, le chat, l'oiseau, le papillon, le poisson, le lapin.",
      readyWhen: "She names an animal in French when she sees one on a walk.",
      exercises: [
        {
          name: "See It — Animal Friends", icon: "👀",
          type: "see-it",
          goal: "Learn French names for animals you see every day!",
          howTo: [
            "Le chien = Dog, Le chat = Cat — the most common pets!",
            "Le poisson = Fish, Le lapin = Rabbit.",
            "If you see a dog on a walk: 'Regarde, un chien!'",
          ],
          scenes: [
            { emoji: "🐕", french: "Le chien", phonetic: "luh SHYEHN", english: "Dog" },
            { emoji: "🐈", french: "Le chat", phonetic: "luh SHAH", english: "Cat" },
            { emoji: "🐦", french: "L'oiseau", phonetic: "lwah-ZOH", english: "Bird" },
            { emoji: "🦋", french: "Le papillon", phonetic: "luh pah-pee-YOHN", english: "Butterfly" },
            { emoji: "🐟", french: "Le poisson", phonetic: "luh pwah-SOHN", english: "Fish" },
            { emoji: "🐰", french: "Le lapin", phonetic: "luh lah-PAHN", english: "Rabbit" },
          ],
          successTarget: "Name 4 animals in French!",
          parentNote: "If you see a dog on a walk: 'Regarde, un chien!' (Look, a dog!) If she corrects your pronunciation, she's teaching you — that's peak acquisition.",
        },
        {
          name: "Spot It — What Animal?", icon: "👂",
          type: "spot-it",
          goal: "Hear the French animal name and pick the right one!",
          quiz: [
            { autoSpeak: "Le chien", prompt: "What animal?", emoji: "🔊", options: [
              { emoji: "🐕", label: "Dog" },
              { emoji: "🐈", label: "Cat" },
            ], correctIdx: 0 },
            { autoSpeak: "Le chat", prompt: "What animal?", emoji: "🔊", options: [
              { emoji: "🐕", label: "Dog" },
              { emoji: "🐈", label: "Cat" },
            ], correctIdx: 1 },
            { autoSpeak: "Le lapin", prompt: "What animal?", emoji: "🔊", options: [
              { emoji: "🐰", label: "Rabbit" },
              { emoji: "🐟", label: "Fish" },
            ], correctIdx: 0 },
            { autoSpeak: "Le poisson", prompt: "What animal?", emoji: "🔊", options: [
              { emoji: "🐰", label: "Rabbit" },
              { emoji: "🐟", label: "Fish" },
            ], correctIdx: 1 },
          ],
          successTarget: "Get 3 out of 4 right!",
          parentNote: "On walks, point at animals and name them in French. She learns through real-world labeling.",
        },
        {
          name: "Do It — Animal Match!", icon: "🎯",
          type: "do-it-matching",
          goal: "Match French animal names to the right animals!",
          pairs: [
            { emoji: "🐕", french: "Le chien", english: "Dog", meaningEmoji: "🐕" },
            { emoji: "🐈", french: "Le chat", english: "Cat", meaningEmoji: "🐈" },
            { emoji: "🐰", french: "Le lapin", english: "Rabbit", meaningEmoji: "🐰" },
            { emoji: "🐟", french: "Le poisson", english: "Fish", meaningEmoji: "🐟" },
          ],
          successTarget: "Match all 4 animals!",
          parentNote: "Combine with weather: 'A dog in the rain' = 'Le chien! Il pleut!' Two concepts at once!",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Morning weather report in French!",
          "On walks: spot and name animals in French.",
          "'Regarde, un chien!' every time you see a dog.",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-8: "Le soir" — Evening Routine & Bedtime
  // ══════════════════════════════════════════════════════
  8: [
    {
      id: 25, title: "Coming Home", subtitle: "The after-school return",
      emoji: "🏠", color: "#1565C0", colorLight: "#E3F2FD",
      objective: "Learn 'On rentre à la maison' (We're going home), 'Le dîner' (Dinner), 'Le bain' (Bath).",
      readyWhen: "She says 'On rentre à la maison!' when heading home.",
      exercises: [
        {
          name: "See It — Evening Begins", icon: "👀",
          type: "see-it",
          goal: "Learn the phrases for coming home and the evening!",
          howTo: [
            "'On rentre à la maison!' = We're going home!",
            "Then what happens? Dinner, bath, pyjamas, story, sleep!",
            "Each evening moment has a French phrase.",
          ],
          scenes: [
            { emoji: "🏠", french: "On rentre à la maison", phonetic: "ohn RAHN-truh ah lah may-ZOHN", english: "We're going home" },
            { emoji: "🍽️", french: "Le dîner", phonetic: "luh dee-NAY", english: "Dinner" },
            { emoji: "🛁", french: "Le bain", phonetic: "luh BAHN", english: "Bath" },
            { emoji: "😋", french: "J'ai faim!", phonetic: "zhay FAHM", english: "I'm hungry!" },
          ],
          successTarget: "Say 'On rentre à la maison!' when heading home today.",
          parentNote: "When you pick her up from school or karate: 'On rentre à la maison!' One phrase, every single day, in a real moment. That's how Telugu stuck — same phrase, same moment, every time.",
        },
        {
          name: "Spot It — Evening Moments", icon: "👂",
          type: "spot-it",
          goal: "Hear the French phrase and pick the evening moment!",
          quiz: [
            { autoSpeak: "Le dîner", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🍽️", label: "Dinner" },
              { emoji: "🛁", label: "Bath" },
            ], correctIdx: 0 },
            { autoSpeak: "Le bain", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "🍽️", label: "Dinner" },
              { emoji: "🛁", label: "Bath" },
            ], correctIdx: 1 },
            { autoSpeak: "On rentre à la maison", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "🏠", label: "We're going home" },
              { emoji: "🚗", label: "Let's go!" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get all 3 right!",
          parentNote: "'On rentre à la maison' — say it every single day when heading home. Repetition is the magic.",
        },
        {
          name: "Do It — Evening Order!", icon: "🎯",
          type: "do-it-sequence",
          goal: "Put the evening routine in order!",
          sequence: [
            { emoji: "🏠", french: "On rentre à la maison" },
            { emoji: "😋", french: "J'ai faim!" },
            { emoji: "🍽️", french: "Le dîner" },
            { emoji: "🛁", french: "Le bain" },
          ],
          successTarget: "Get the evening order right!",
          parentNote: "Say 'On rentre à la maison!' every time you head home. Same phrase, same moment, every day.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Heading home: 'On rentre à la maison!'",
          "Before dinner: 'J'ai faim! C'est l'heure du dîner!'",
          "Bath time: 'Le bain!'",
        ],
      },
    },
    {
      id: 26, title: "Bedtime Talk", subtitle: "Pyjamas, stories & sleepy time",
      emoji: "🌙", color: "#1565C0", colorLight: "#E3F2FD",
      objective: "Learn 'Le pyjama', 'Une histoire', 'Lis-moi une histoire', 'Je suis fatiguée'.",
      readyWhen: "She asks for a bedtime story in French: 'Lis-moi une histoire, s'il te plaît!'",
      exercises: [
        {
          name: "See It — Bedtime Words", icon: "👀",
          type: "see-it",
          goal: "Learn the cozy bedtime phrases!",
          howTo: [
            "Le pyjama — she'll notice it's almost the same word!",
            "Une histoire = A story. 'Lis-moi une histoire!' = Read me a story!",
            "Je suis fatiguée = I'm tired.",
          ],
          scenes: [
            { emoji: "👚", french: "Le pyjama", phonetic: "luh pee-zhah-MAH", english: "Pyjamas" },
            { emoji: "📖", french: "Une histoire", phonetic: "oon ees-TWAHR", english: "A story" },
            { emoji: "📖🙏", french: "Lis-moi une histoire", phonetic: "lee MWAH oon ees-TWAHR", english: "Read me a story" },
            { emoji: "😫", french: "Je suis fatiguée", phonetic: "zhuh swee fah-tee-GAY", english: "I'm tired" },
          ],
          successTarget: "Ask for a story in French: 'Lis-moi une histoire, s'il te plaît!'",
          parentNote: "'Lis-moi une histoire' is the phrase that merges French practice with your existing bedtime reading habit. She doesn't need to read in French — she just needs to ASK for the story in French.",
        },
        {
          name: "Spot It — Bedtime Things", icon: "👂",
          type: "spot-it",
          goal: "Hear the bedtime word and pick the right one!",
          quiz: [
            { autoSpeak: "Le pyjama", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "👚", label: "Pyjamas" },
              { emoji: "📖", label: "A story" },
            ], correctIdx: 0 },
            { autoSpeak: "Une histoire", prompt: "What is it?", emoji: "🔊", options: [
              { emoji: "👚", label: "Pyjamas" },
              { emoji: "📖", label: "A story" },
            ], correctIdx: 1 },
            { autoSpeak: "Je suis fatiguée", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "😫", label: "I'm tired" },
              { emoji: "😊", label: "I'm happy" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get all 3 right!",
          parentNote: "Le pyjama is a cognate — it sounds almost the same! She'll love discovering that.",
        },
        {
          name: "Do It — Bedtime Sequence!", icon: "🎯",
          type: "do-it-sequence",
          goal: "Put the bedtime routine in order!",
          sequence: [
            { emoji: "👚", french: "Le pyjama" },
            { emoji: "📖", french: "Lis-moi une histoire!" },
            { emoji: "😫", french: "Je suis fatiguée..." },
            { emoji: "🌙", french: "Bonne nuit!" },
          ],
          successTarget: "Get the bedtime order right!",
          parentNote: "Tonight: have her ask for pyjamas and a story in French. The real-world connection is the magic.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Put on pyjamas: 'Le pyjama!'",
          "Story time: 'Lis-moi une histoire, s'il te plaît!'",
          "When tired: 'Je suis fatiguée...'",
        ],
      },
    },
    {
      id: 27, title: "Goodnight, I Love You", subtitle: "The last words of the day",
      emoji: "💝", color: "#1565C0", colorLight: "#E3F2FD",
      objective: "Learn 'Bonne nuit', 'Je t'aime', 'Fais de beaux rêves', 'Bisou'.",
      readyWhen: "She says 'Bonne nuit, je t'aime!' at bedtime every night.",
      exercises: [
        {
          name: "See It — Goodnight Words", icon: "👀",
          type: "see-it",
          goal: "The most beautiful French phrases — for every bedtime.",
          howTo: [
            "Bonne nuit = Good night. Je t'aime = I love you.",
            "Fais de beaux rêves = Sweet dreams. Bisou = Kiss!",
            "Hear each one slowly, warmly. These are YOUR bedtime words.",
          ],
          scenes: [
            { emoji: "🌙", french: "Bonne nuit", phonetic: "bun NWEE", english: "Good night" },
            { emoji: "❤️", french: "Je t'aime", phonetic: "zhuh TEM", english: "I love you" },
            { emoji: "💭", french: "Fais de beaux rêves", phonetic: "fay duh boh REV", english: "Sweet dreams" },
            { emoji: "😘", french: "Bisou", phonetic: "bee-ZOO", english: "Kiss" },
          ],
          successTarget: "Say 'Bonne nuit, je t'aime!' — and mean it!",
          parentNote: "'Je t'aime' and 'Bonne nuit' will become the most natural French she speaks, because they'll be attached to the warmest moment of her day. Say these to her every single night. Even if you say nothing else in French all day, these two matter.",
        },
        {
          name: "Spot It — What Did They Say?", icon: "👂",
          type: "spot-it",
          goal: "Match the bedtime phrases to their meanings.",
          quiz: [
            { autoSpeak: "Je t'aime", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "❤️", label: "I love you" },
              { emoji: "🌙", label: "Good night" },
            ], correctIdx: 0 },
            { autoSpeak: "Fais de beaux rêves", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "😘", label: "Kiss" },
              { emoji: "💭", label: "Sweet dreams" },
            ], correctIdx: 1 },
            { autoSpeak: "Bisou", prompt: "What does this mean?", emoji: "🔊", options: [
              { emoji: "😘", label: "Kiss" },
              { emoji: "❤️", label: "I love you" },
            ], correctIdx: 0 },
          ],
          successTarget: "Get all 3 right!",
          parentNote: "Say 'Je t'aime' and 'Bonne nuit' every single night. Even if you say nothing else in French all day, these two matter.",
        },
        {
          name: "Do It — Build Your Goodnight!", icon: "🎯",
          type: "do-it-conversation",
          goal: "Build the perfect goodnight in French!",
          conversation: [
            { speaker: "parent", speakerLabel: "Maman", fixed: "Bonne nuit, mon cœur!", english: "Good night, sweetheart!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Bonne nuit, Maman!", "Bonjour, Maman!"], english: "Good night, Mom!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Je t'aime! Fais de beaux rêves.", english: "I love you! Sweet dreams." },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Je t'aime! Bisou!", "Merci! Au revoir!"], english: "I love you! Kiss!" },
          ],
          successTarget: "Complete the goodnight conversation!",
          parentNote: "'Je t'aime' and 'Bonne nuit' will become the most natural French she speaks. They'll be attached to the warmest moment of her day.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Entire bedtime routine in French: pyjamas, story, goodnight, I love you.",
          "Bisou + 'Je t'aime' every night — in three languages if you want!",
          "'Fais de beaux rêves' as the very last thing she hears.",
        ],
      },
    },
  ],

  // ══════════════════════════════════════════════════════
  // LEVEL A-9: "Petites conversations" — Putting It Together
  // ══════════════════════════════════════════════════════
  9: [
    {
      id: 28, title: "Morning Chat", subtitle: "A full morning conversation!",
      emoji: "🌅💬", color: "#FF6F00", colorLight: "#FFF8E1",
      objective: "Have a complete morning conversation in French — from waking up to heading out.",
      readyWhen: "She gets through a morning conversation in French with only 1-2 English words sneaking in.",
      exercises: [
        {
          name: "See It — Morning Script", icon: "👀",
          type: "see-it",
          goal: "See a full morning conversation — all in French!",
          howTo: [
            "This is a real conversation you can have tomorrow morning!",
            "Wake up → greet → ask how she is → breakfast → let's go!",
            "Listen to each line. You know all these words already!",
          ],
          scenes: [
            { emoji: "🌅", french: "Bonjour!", phonetic: "bohn-ZHOOR", english: "Good morning!" },
            { emoji: "❓", french: "Comment ça va?", phonetic: "koh-MAHN sah VAH?", english: "How are you?" },
            { emoji: "😊", french: "Ça va bien!", phonetic: "sah vah BYEHN", english: "I'm good!" },
            { emoji: "😋", french: "J'ai faim!", phonetic: "zhay FAHM", english: "I'm hungry!" },
            { emoji: "🥛", french: "Je veux du lait, s'il te plaît!", phonetic: "zhuh vuh doo LAY seel tuh PLEH", english: "I want milk, please!" },
            { emoji: "😊", french: "Merci!", phonetic: "mair-SEE", english: "Thank you!" },
            { emoji: "✅", french: "Je suis prête!", phonetic: "zhuh swee PREHT", english: "I'm ready!" },
            { emoji: "🚗", french: "On y va!", phonetic: "ohn ee VAH", english: "Let's go!" },
          ],
          successTarget: "Read through the whole conversation and listen to each line!",
          parentNote: "Print this conversation and stick it on the fridge. For one week, try to do the morning in French. You'll both be reading from the script — that's fine. By week two, you'll need the script less.",
        },
        {
          name: "Spot It — Fill the Gaps!", icon: "👂",
          type: "spot-it",
          goal: "The conversation has blanks — pick the right response!",
          quiz: [
            { prompt: "Maman says: 'Bonjour! Comment ça va?' You say:", emoji: "👩❓", options: [
              { french: "Ça va bien!", label: "Ça va bien!" },
              { french: "Au revoir!", label: "Au revoir!" },
            ], correctIdx: 0, autoSpeak: "Ça va bien" },
            { prompt: "Your tummy rumbles. You say:", emoji: "🤤", options: [
              { french: "J'ai faim!", label: "J'ai faim!" },
              { french: "Bonne nuit!", label: "Bonne nuit!" },
            ], correctIdx: 0, autoSpeak: "J'ai faim" },
            { prompt: "Maman gives you milk. You say:", emoji: "🥛", options: [
              { french: "Merci!", label: "Merci!" },
              { french: "Arrête!", label: "Arrête!" },
            ], correctIdx: 0, autoSpeak: "Merci" },
            { prompt: "Everyone has their shoes on. You say:", emoji: "👟", options: [
              { french: "On y va!", label: "On y va!" },
              { french: "J'ai faim!", label: "J'ai faim!" },
            ], correctIdx: 0, autoSpeak: "On y va" },
          ],
          successTarget: "Fill all 4 gaps correctly!",
          parentNote: "This is a review of phrases from across multiple levels. She knows all of these!",
        },
        {
          name: "Do It — Morning Conversation!", icon: "🎯",
          type: "do-it-conversation",
          goal: "Have a complete morning conversation!",
          conversation: [
            { speaker: "parent", speakerLabel: "Maman", fixed: "Bonjour! Réveille-toi!", english: "Good morning! Wake up!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Bonjour, Maman!", "Bonne nuit!"], english: "Good morning, Mom!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Comment ça va?", english: "How are you?" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Ça va bien!", "Ça va mal..."], english: "I'm good!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["J'ai faim!", "J'ai peur!"], english: "I'm hungry!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Tu veux du lait?", english: "Do you want milk?" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Oui! Merci!", "Non, merci!"], english: "Yes! Thank you!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "On y va! Dépêche-toi!", english: "Let's go! Hurry up!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Je suis prête! On y va!", "Bonne nuit!"], english: "I'm ready! Let's go!" },
          ],
          successTarget: "Complete the full morning conversation!",
          parentNote: "Print this conversation and stick it on the fridge. For one week, try the morning in French. By week two, you'll need the script less.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Try the morning conversation for real — use the script on the fridge!",
          "Even if only 3 lines are in French, that's 3 more than yesterday.",
          "Parents: try asking 'Comment ça va?' and 'Tu veux du lait?' every morning.",
        ],
      },
    },
    {
      id: 29, title: "Playground Chat", subtitle: "Meeting friends in French",
      emoji: "🛝💬", color: "#FF6F00", colorLight: "#FFF8E1",
      objective: "Have a playground conversation: greet → play → take turns → say goodbye.",
      readyWhen: "She role-plays the playground conversation with a family member and picks appropriate responses.",
      exercises: [
        {
          name: "See It — Playground Script", icon: "👀",
          type: "see-it",
          goal: "A full playground conversation — greeting to goodbye!",
          howTo: [
            "Meet a friend → decide to play → take turns → say goodbye.",
            "All of these phrases you already know!",
            "Listen to the whole conversation flow.",
          ],
          scenes: [
            { emoji: "👋", french: "Bonjour!", phonetic: "bohn-ZHOOR", english: "Hello!" },
            { emoji: "❓", french: "Comment tu t'appelles?", phonetic: "koh-MAHN too tah-PEL?", english: "What's your name?" },
            { emoji: "👋", french: "Je m'appelle Sahasra!", phonetic: "zhuh mah-PEL Sahasra", english: "My name is Sahasra!" },
            { emoji: "🎮", french: "On joue?", phonetic: "ohn ZHOO?", english: "Shall we play?" },
            { emoji: "🏁", french: "On fait la course!", phonetic: "ohn fay lah KOORS", english: "Let's race!" },
            { emoji: "☝️", french: "C'est mon tour!", phonetic: "say mohn TOOR", english: "It's my turn!" },
            { emoji: "👋", french: "Au revoir!", phonetic: "oh ruh-VWAHR", english: "Goodbye!" },
          ],
          successTarget: "Listen to the whole playground conversation flow!",
          parentNote: "This is the closest thing to real conversation practice. Role-play this at home with family members!",
        },
        {
          name: "Spot It — What Comes Next?", icon: "👂",
          type: "spot-it",
          goal: "Pick the right response in a playground conversation!",
          quiz: [
            { prompt: "A friend says: 'Bonjour! On joue?' You say:", emoji: "👋🎮", options: [
              { french: "Oui! On joue!", label: "Oui! On joue!" },
              { french: "Bonne nuit!", label: "Bonne nuit!" },
            ], correctIdx: 0, autoSpeak: "Oui! On joue!" },
            { prompt: "Your friend says: 'C'est mon tour!' You wait, then say:", emoji: "☝️⏳", options: [
              { french: "C'est mon tour maintenant!", label: "C'est mon tour!" },
              { french: "J'ai faim!", label: "J'ai faim!" },
            ], correctIdx: 0, autoSpeak: "C'est mon tour" },
            { prompt: "Time to go home. You say:", emoji: "🏠👋", options: [
              { french: "Au revoir!", label: "Au revoir!" },
              { french: "Bonjour!", label: "Bonjour!" },
            ], correctIdx: 0, autoSpeak: "Au revoir" },
          ],
          successTarget: "Get all 3 right!",
          parentNote: "Branching conversations mean she's making CHOICES in French, not just following a script. That's the transition from memorization to acquisition.",
        },
        {
          name: "Do It — Playground Conversation!", icon: "🎯",
          type: "do-it-conversation",
          goal: "Have a full playground conversation!",
          conversation: [
            { speaker: "other", speakerLabel: "Friend", fixed: "Bonjour! Comment tu t'appelles?", english: "Hello! What's your name?" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Je m'appelle Sahasra!", "J'ai six ans!"], english: "My name is Sahasra!" },
            { speaker: "other", speakerLabel: "Friend", fixed: "On joue?", english: "Shall we play?" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Oui! On joue!", "Non, merci."], english: "Yes! Let's play!" },
            { speaker: "other", speakerLabel: "Friend", fixed: "On fait la course!", english: "Let's race!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["On y va!", "Arrête!"], english: "Let's go!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "On rentre à la maison!", english: "We're going home!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Au revoir!", "Bonjour!"], english: "Goodbye!" },
          ],
          successTarget: "Complete the full playground conversation!",
          parentNote: "Role-play this at home. The branching paths mean she's making CHOICES in French — that's the transition from memorization to acquisition.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Role-play the playground conversation with a family member.",
          "Practice introducing yourself: 'Je m'appelle Sahasra!'",
          "Use 'Au revoir!' every time someone leaves.",
        ],
      },
    },
    {
      id: 30, title: "Bedtime Chat", subtitle: "The perfect French goodnight",
      emoji: "🌙💬", color: "#FF6F00", colorLight: "#FFF8E1",
      objective: "Have a complete bedtime conversation in French — coming home through sweet dreams.",
      readyWhen: "She does the bedtime routine in French with only a few English words. The family giggles through it together.",
      exercises: [
        {
          name: "See It — Bedtime Script", icon: "👀",
          type: "see-it",
          goal: "A complete bedtime conversation — from dinner to sweet dreams!",
          howTo: [
            "This is tonight's bedtime script!",
            "Come home → dinner → bath → pyjamas → story → goodnight → I love you.",
            "You know ALL of these words. This is the grand finale!",
          ],
          scenes: [
            { emoji: "🏠", french: "On rentre à la maison!", phonetic: "ohn RAHN-truh ah lah may-ZOHN", english: "We're going home!" },
            { emoji: "😋", french: "J'ai faim!", phonetic: "zhay FAHM", english: "I'm hungry!" },
            { emoji: "😊", french: "C'est bon!", phonetic: "say BOHN", english: "It's yummy!" },
            { emoji: "✅", french: "J'ai fini!", phonetic: "zhay fee-NEE", english: "I'm done!" },
            { emoji: "🛁", french: "Le bain!", phonetic: "luh BAHN", english: "Bath time!" },
            { emoji: "👚", french: "Le pyjama!", phonetic: "luh pee-zhah-MAH", english: "Pyjamas!" },
            { emoji: "📖", french: "Lis-moi une histoire, s'il te plaît!", phonetic: "lee MWAH oon ees-TWAHR seel tuh PLEH", english: "Read me a story, please!" },
            { emoji: "🌙", french: "Bonne nuit!", phonetic: "bun NWEE", english: "Good night!" },
            { emoji: "❤️", french: "Je t'aime!", phonetic: "zhuh TEM", english: "I love you!" },
            { emoji: "💭", french: "Fais de beaux rêves!", phonetic: "fay duh boh REV", english: "Sweet dreams!" },
            { emoji: "😘", french: "Bisou!", phonetic: "bee-ZOO", english: "Kiss!" },
          ],
          successTarget: "Listen to the whole bedtime conversation — this is tonight's script!",
          parentNote: "This lesson's output is literally tonight's bedtime script. Try it. If it's messy and you both giggle through it — that's perfect. Joy is the vehicle of acquisition.",
        },
        {
          name: "Spot It — What's Wrong Here?", icon: "👂",
          type: "spot-it",
          goal: "Find the line that doesn't belong in the bedtime conversation!",
          quiz: [
            { prompt: "At bedtime, which one doesn't belong?", emoji: "🌙", options: [
              { french: "Bonne nuit!", label: "Bonne nuit! ✓" },
              { french: "On fait la course!", label: "On fait la course! ✗" },
            ], correctIdx: 1, autoSpeak: "Bonne nuit" },
            { prompt: "After dinner, you're done eating. You say:", emoji: "🍽️", options: [
              { french: "J'ai fini!", label: "J'ai fini! ✓" },
              { french: "Bonjour!", label: "Bonjour! ✗" },
            ], correctIdx: 0, autoSpeak: "J'ai fini" },
            { prompt: "The very last thing before sleep:", emoji: "😴", options: [
              { french: "Je t'aime! Fais de beaux rêves!", label: "Je t'aime! Fais de beaux rêves!" },
              { french: "J'ai faim!", label: "J'ai faim!" },
            ], correctIdx: 0, autoSpeak: "Je t'aime" },
          ],
          successTarget: "Spot all 3 odd ones out!",
          parentNote: "She knows all these phrases from earlier levels. This is pure review wrapped in a new format.",
        },
        {
          name: "Do It — Tonight's Bedtime!", icon: "🎯",
          type: "do-it-conversation",
          goal: "Build tonight's bedtime conversation — then actually use it!",
          conversation: [
            { speaker: "parent", speakerLabel: "Maman", fixed: "C'est l'heure du pyjama!", english: "Time for pyjamas!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Le pyjama!", "Le bain!"], english: "Pyjamas!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Lis-moi une histoire, s'il te plaît!", "On y va!"], english: "Read me a story, please!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Bonne nuit, mon cœur.", english: "Good night, sweetheart." },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Bonne nuit, Maman! Je t'aime!", "Bonjour!"], english: "Good night, Mom! I love you!" },
            { speaker: "parent", speakerLabel: "Maman", fixed: "Je t'aime aussi. Fais de beaux rêves!", english: "I love you too. Sweet dreams!" },
            { speaker: "child", speakerLabel: "You", fixed: null, choices: ["Bisou! 😘", "Merci!"], english: "Kiss!" },
          ],
          successTarget: "Complete the bedtime conversation — then try it for real tonight!",
          parentNote: "This is literally tonight's script. Try it. If it's messy and you both giggle through it — that's perfect. Joy is the vehicle of acquisition.",
        },
      ],
      dailyPractice: {
        title: "Today's French at Home",
        steps: [
          "Pick one conversation (morning, playground, or bedtime) and try it for real today.",
          "Family challenge: see how many French phrases you can use in one meal!",
          "Bedtime in French: 'Bonne nuit, je t'aime, fais de beaux rêves, bisou!'",
        ],
      },
    },
  ],
};

// Flat list for iteration
const ALL_LESSONS = Object.values(LESSONS_BY_LEVEL).flat();

// ─── Exercise Component ─────────────────────────────────
function Exercise({ ex, lessonColor }) {
  const [showAnswer, setShowAnswer] = useState({});
  const toggleAnswer = (i) => setShowAnswer(p => ({ ...p, [i]: !p[i] }));

  // Auto-pronounce on mount for exercises with autoSpeak
  useEffect(() => {
    if (ex.scenes && ex.scenes[0]) {
      setTimeout(() => speak(ex.scenes[0].french), 500);
    }
  }, []);

  const renderExerciseContent = () => {
    switch (ex.type) {
      case "see-it":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
            {ex.scenes.map((scene, i) => (
              <SceneCard key={i} {...scene} color={lessonColor} />
            ))}
          </div>
        );

      case "spot-it":
      case "do-it":
        return ex.quiz ? (
          <div style={{ marginTop: 12 }}>
            <TapQuiz questions={ex.quiz} color={lessonColor} />
          </div>
        ) : null;

      case "spot-it-feelings":
        return (
          <div style={{ marginTop: 12 }}>
            {ex.scenarios && (
              <FeelingPickerExercise
                feelings={ex.feelings}
                scenarios={ex.scenarios}
                color={lessonColor}
              />
            )}
          </div>
        );

      case "do-it-matching":
        return ex.pairs ? (
          <div style={{ marginTop: 12 }}>
            <MatchingGrid pairs={ex.pairs} color={lessonColor} />
          </div>
        ) : null;

      case "do-it-builder":
        return ex.builder ? (
          <div style={{ marginTop: 12 }}>
            <PhraseBuilder
              slots={ex.builder.slots}
              options={ex.builder.options}
              color={lessonColor}
            />
          </div>
        ) : null;

      case "do-it-conversation":
        return ex.conversation ? (
          <div style={{ marginTop: 12 }}>
            <ConversationFlow lines={ex.conversation} color={lessonColor} />
          </div>
        ) : null;

      case "do-it-sorting":
        return ex.bins && ex.cards ? (
          <div style={{ marginTop: 12 }}>
            <SortingBins bins={ex.bins} cards={ex.cards} color={lessonColor} />
          </div>
        ) : null;

      case "do-it-sequence":
        return ex.sequence ? (
          <div style={{ marginTop: 12 }}>
            <SequenceStrip steps={ex.sequence} color={lessonColor} />
          </div>
        ) : null;

      case "do-it-scavenger":
        return ex.items ? (
          <div style={{ marginTop: 12 }}>
            <ScavengerChecklist items={ex.items} color={lessonColor} />
          </div>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div style={{
      background: "white", borderRadius: 24, padding: "24px 24px 20px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.04)", borderLeft: `5px solid ${lessonColor}`, marginBottom: 16,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div style={{
          fontSize: 30, minWidth: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center",
          background: lessonColor + "15", borderRadius: 16,
        }}>{ex.icon}</div>
        <div>
          <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 22, fontWeight: 700, color: "#2D3436" }}>{ex.name}</div>
          <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 17, color: "#666" }}>{ex.goal}</div>
        </div>
      </div>

      {ex.howTo && (
        <div style={{ marginBottom: 16 }}>
          {ex.howTo.map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "5px 0" }}>
              <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 15, fontWeight: 700, color: lessonColor, minWidth: 26, textAlign: "right" }}>{i + 1}.</div>
              <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 17, color: "#444", lineHeight: 1.55 }}>{step}</div>
            </div>
          ))}
        </div>
      )}

      {renderExerciseContent()}

      {ex.successTarget && (
        <div style={{ background: "#E8F5E9", borderRadius: 14, padding: "12px 16px", marginTop: 12, border: "2px dashed #66BB6A44" }}>
          <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 16, fontWeight: 700, color: "#43A047" }}>✅ Goal: </span>
          <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: 17, color: "#444" }}>{ex.successTarget}</span>
        </div>
      )}

      {ex.parentNote && (
        <div style={{ background: "#FFF8E1", borderRadius: 14, padding: "12px 16px", marginTop: 8, border: "2px dashed #F59E0B33" }}>
          <span style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 16, fontWeight: 700, color: "#F59E0B" }}>👩‍👧 Parent Note: </span>
          <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: 16, color: "#666" }}>{ex.parentNote}</span>
        </div>
      )}
    </div>
  );
}

// ─── Feeling Picker Exercise (with scenarios) ───────────
function FeelingPickerExercise({ feelings, scenarios, color }) {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [score, setScore] = useState(0);

  const scenario = scenarios[currentScenario];
  if (!scenario) return (
    <div style={{ textAlign: "center", padding: 18, fontFamily: "'Fredoka', sans-serif", fontSize: 22, color: "#43A047" }}>
      🎉 All done! {score}/{scenarios.length} correct!
    </div>
  );

  return (
    <div>
      <div style={{
        textAlign: "center", padding: "14px 18px", marginBottom: 14,
        background: "#FAFAFA", borderRadius: 18,
      }}>
        <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 18, color: "#555" }}>{scenario.prompt}</div>
      </div>
      <FeelingPicker
        feelings={feelings}
        targetIdx={scenario.targetIdx}
        onCorrect={() => {
          setScore(score + 1);
          setTimeout(() => setCurrentScenario(currentScenario + 1), 800);
        }}
        color={color}
      />
    </div>
  );
}

// ─── Lesson Page ────────────────────────────────────────
function LessonPage({ lesson, progress, setProgress }) {
  const key = `lesson${lesson.id}`;
  const done = progress[key] || false;

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 20px 40px" }}>
      <div style={{
        textAlign: "center", padding: "28px 20px 20px",
        background: `linear-gradient(135deg, ${lesson.color}15, ${lesson.color}05)`,
        borderRadius: 28, marginBottom: 20, position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -20, right: -20, fontSize: 100, opacity: 0.06 }}>{lesson.emoji}</div>
        <div style={{ fontSize: 50, marginBottom: 6 }}>{lesson.emoji}</div>
        <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 16, color: lesson.color, opacity: 0.6 }}>Lesson {lesson.id} of {ALL_LESSONS.length}</div>
        <h2 style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 32, fontWeight: 700, color: lesson.color, margin: "2px 0 6px" }}>{lesson.title}</h2>
        <p style={{ fontFamily: "'Nunito', sans-serif", fontSize: 19, color: "#666", margin: 0 }}>{lesson.subtitle}</p>
      </div>

      <div style={{ background: lesson.color + "12", borderRadius: 20, padding: "18px 22px", marginBottom: 14, border: `2px solid ${lesson.color}33` }}>
        <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 18, fontWeight: 700, color: lesson.color, marginBottom: 6 }}>🎯 Objective</div>
        <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 18, color: "#444", lineHeight: 1.5 }}>{lesson.objective}</div>
      </div>

      <div style={{ background: "#E8F5E9", borderRadius: 20, padding: "18px 22px", marginBottom: 22, border: "2px solid #66BB6A33" }}>
        <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 18, fontWeight: 700, color: "#43A047", marginBottom: 6 }}>✅ Move On When...</div>
        <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 18, color: "#444", lineHeight: 1.5 }}>{lesson.readyWhen}</div>
      </div>

      <h3 style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 24, fontWeight: 700, color: "#2D3436", marginBottom: 14 }}>Exercises</h3>
      {lesson.exercises.map((ex, i) => <Exercise key={i} ex={ex} lessonColor={lesson.color} />)}

      {lesson.dailyPractice && (
        <div style={{ background: "linear-gradient(135deg, #F5F5F5, #FAFAFA)", borderRadius: 24, padding: "22px 24px", marginTop: 20, border: "2px solid #E0E0E0" }}>
          <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 21, fontWeight: 700, color: "#2D3436", marginBottom: 12 }}>📋 {lesson.dailyPractice.title}</div>
          {lesson.dailyPractice.steps.map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 0" }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8, border: "2px solid #CCC",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, color: "#CCC", fontFamily: "'Fredoka', sans-serif", fontWeight: 700, flexShrink: 0, marginTop: 2,
              }}>{i + 1}</div>
              <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 17, color: "#555", lineHeight: 1.5 }}>{step}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ textAlign: "center", marginTop: 28 }}>
        <button onClick={() => setProgress({ ...progress, [key]: !done })} style={{
          fontFamily: "'Fredoka', sans-serif", fontSize: 20, fontWeight: 700,
          padding: "14px 36px", borderRadius: 20, border: "none", cursor: "pointer",
          background: done ? "#66BB6A" : lesson.color, color: "white",
          boxShadow: `0 4px 16px ${(done ? "#66BB6A" : lesson.color)}33`,
        }}>{done ? "✅ Lesson Complete!" : "Mark as Done ✓"}</button>
      </div>
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────
export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [progress, setProgress] = useState({});
  const [currentLevel, setCurrentLevel] = useState(0);
  const topRef = useRef(null);

  // Load voices on mount
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
  }, []);

  useEffect(() => {
    if (topRef.current) topRef.current.scrollIntoView({ behavior: "smooth" });
  }, [currentPage]);

  const level = LEVELS.find(l => l.id === currentLevel) || LEVELS[0];
  const levelLessons = LESSONS_BY_LEVEL[currentLevel] || [];
  const completedCount = levelLessons.filter(l => progress[`lesson${l.id}`]).length;
  const navItems = [
    { id: "home", label: "Home", emoji: "🏠" },
    ...levelLessons.map(l => ({ id: `lesson${l.id}`, label: `L${l.id}`, emoji: l.emoji })),
  ];

  const speechAvailable = typeof window !== "undefined" && "speechSynthesis" in window;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(170deg, #FFFDF5 0%, #F5F0FF 40%, #F0F8FF 100%)", fontFamily: "'Nunito', sans-serif", paddingBottom: 80 }}>
      <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>
      <div ref={topRef} />

      {!speechAvailable && (
        <div style={{
          background: "#FFF3E0", padding: "10px 16px", textAlign: "center",
          fontFamily: "'Nunito', sans-serif", fontSize: 14, color: "#E65100",
          borderBottom: "2px solid #FFE0B2",
        }}>
          🔇 Speech not available in this browser. Use Chrome for pronunciation! Phonetic guides shown below each word.
        </div>
      )}

      <div style={{ textAlign: "center", padding: "22px 20px 10px" }}>
        <h1 style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 34, fontWeight: 700, color: "#2D3436" }}>🇫🇷 Our French Adventure</h1>
        <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 15, color: "#999", marginTop: 2 }}>Our family learns French together!</div>
        {completedCount > 0 && (
          <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 16, color: "#66BB6A", marginTop: 3 }}>✅ {completedCount}/{levelLessons.length} lessons complete</div>
        )}

        {/* Level Switcher */}
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 10, flexWrap: "wrap" }}>
          {LEVELS.map(lv => (
            <button key={lv.id} onClick={() => { setCurrentLevel(lv.id); setCurrentPage("home"); }} style={{
              fontFamily: "'Fredoka', sans-serif", fontSize: 13, fontWeight: 600,
              padding: "6px 14px", borderRadius: 20, border: "2px solid",
              borderColor: currentLevel === lv.id ? lv.color : "#E0E0E0",
              background: currentLevel === lv.id ? lv.color + "18" : "white",
              color: currentLevel === lv.id ? lv.color : "#999",
              cursor: "pointer", transition: "all 0.2s ease",
            }}>{lv.emoji} A-{lv.id}</button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, padding: "6px 10px", overflowX: "auto", justifyContent: "center", flexWrap: "wrap" }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setCurrentPage(item.id)} style={{
            fontFamily: "'Fredoka', sans-serif", fontSize: 14, fontWeight: 600,
            padding: "7px 12px", borderRadius: 12, border: "none", cursor: "pointer",
            background: currentPage === item.id ? "#2D3436" : "white",
            color: currentPage === item.id ? "white" : "#AAA",
            boxShadow: currentPage === item.id ? "0 3px 10px rgba(0,0,0,0.15)" : "0 1px 3px rgba(0,0,0,0.06)",
            transition: "all 0.2s ease", whiteSpace: "nowrap",
          }}>{item.emoji} {item.label}</button>
        ))}
      </div>

      <div style={{ animation: "fadeIn 0.3s ease", marginTop: 14 }}>
        {currentPage === "home" && (
          <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 20px" }}>
            <div style={{
              textAlign: "center", padding: "36px 20px 28px",
              background: `linear-gradient(135deg, ${level.color}11, ${level.color}08)`,
              borderRadius: 28, marginBottom: 20,
            }}>
              <div style={{ fontSize: 64, marginBottom: 10 }}>{level.emoji}</div>
              <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 15, color: level.color, opacity: 0.7, marginBottom: 2 }}>Level A-{level.id}</div>
              <h2 style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 28, fontWeight: 700, color: "#2D3436", margin: "0 0 8px" }}>
                {level.title}
              </h2>
              <p style={{ fontFamily: "'Nunito', sans-serif", fontSize: 19, color: "#666", lineHeight: 1.5, margin: "0 0 12px" }}>
                {level.subtitle}
              </p>
              <div style={{
                fontFamily: "'Nunito', sans-serif", fontSize: 16, color: "#999",
                background: "#F5F5F5", borderRadius: 14, padding: "10px 18px", display: "inline-block",
              }}>
                🔑 Each lesson: <strong>Hear</strong> → <strong>See</strong> → <strong>Use</strong> → <strong>Practice at home</strong>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {levelLessons.map((lesson, i) => {
                const done = progress[`lesson${lesson.id}`];
                return (
                  <div key={lesson.id} onClick={() => setCurrentPage(`lesson${lesson.id}`)} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    background: "white", borderRadius: 20, padding: "16px 20px",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.04)", cursor: "pointer",
                    border: `2px solid ${done ? "#66BB6A33" : lesson.color + "22"}`,
                    animation: "fadeSlideUp 0.4s ease-out both", animationDelay: `${i * 0.05}s`,
                  }}>
                    <div style={{
                      fontSize: 30, minWidth: 52, height: 52,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: done ? "#E8F5E9" : lesson.colorLight, borderRadius: 16,
                    }}>{done ? "✅" : lesson.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 19, fontWeight: 600, color: "#2D3436" }}>
                        {lesson.title}
                      </div>
                      <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 15, color: "#999" }}>
                        {lesson.subtitle}
                      </div>
                    </div>
                    <div style={{ fontSize: 20, color: "#CCC" }}>→</div>
                  </div>
                );
              })}
            </div>

            {/* What you need */}
            <div style={{
              background: "#F0FFFE", borderRadius: 22, padding: "20px 24px",
              border: "2px solid #4ECDC433",
            }}>
              <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 20, fontWeight: 700, color: "#4ECDC4", marginBottom: 10 }}>
                🛒 What You Need
              </div>
              {[
                { label: "REQUIRED", item: "A device with speakers (phone, tablet, or laptop)", color: "#E53935" },
                { label: "FREE", item: "Chrome browser for best French pronunciation", color: "#66BB6A" },
                { label: "HELPFUL", item: "Sticky notes for French labels around the house", color: "#F59E0B" },
                { label: "OPTIONAL", item: "Nothing else! The whole family learns together, zero prep", color: "#2196F3" },
              ].map((row, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}>
                  <span style={{
                    fontFamily: "'Fredoka', sans-serif", fontSize: 12, fontWeight: 700, color: row.color,
                    background: row.color + "15", padding: "3px 10px", borderRadius: 8, minWidth: 70, textAlign: "center",
                  }}>{row.label}</span>
                  <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: 17, color: "#555" }}>{row.item}</span>
                </div>
              ))}
            </div>

            {/* Philosophy note */}
            <div style={{
              background: "#FFF8E1", borderRadius: 22, padding: "20px 24px", marginTop: 16,
              border: "2px solid #F59E0B33",
            }}>
              <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 20, fontWeight: 700, color: "#F59E0B", marginBottom: 8 }}>
                💡 How This Works
              </div>
              <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 16, color: "#666", lineHeight: 1.6 }}>
                This is NOT a drill app. Every word and phrase is something Sahasra can <strong>actually try tonight at home</strong>.
                The whole family learns together — parents included! Nobody needs to know French to start.
                She learned Telugu through warm immersion. French will work the same way — through real moments, not flashcards.
              </div>
            </div>
          </div>
        )}

        {ALL_LESSONS.map(l => (
          currentPage === `lesson${l.id}` && <LessonPage key={l.id} lesson={l} progress={progress} setProgress={setProgress} />
        ))}
      </div>
    </div>
  );
}
