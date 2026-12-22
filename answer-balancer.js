function cloneQuestion(q) {
  return {
    ...q,
    options: Array.isArray(q.options) ? [...q.options] : [],
    hints: Array.isArray(q.hints) ? [...q.hints] : []
  };
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 每個教授的題庫內強制平均分配 A(0)、B(1)、C(2)、D(3)，
 * 回傳新的 questioners 陣列與答案分布，避免原地突變原始題庫。
 */
function rebalanceQuestionersAnswers(questioners) {
  if (!Array.isArray(questioners)) return { distribution: {}, questioners: [] };

  const counts = [0, 0, 0, 0];

  const balancedQuestioners = questioners.map((npc, nIdx) => {
    const questions = Array.isArray(npc.questions) ? npc.questions : [];
    const total = questions.length;
    const slots = [];
    for (let i = 0; i < total; i++) {
      slots.push((i + nIdx) % 4);
    }
    const shuffledSlots = shuffleArray(slots);

    const balancedQuestions = questions.map((rawQ, qIdx) => {
      const q = cloneQuestion(rawQ);
      const len = q.options.length;
      if (len < 2) return q;

      const safeOldIdx =
        Number.isInteger(q.answer) && q.answer >= 0 && q.answer < len ? q.answer : 0;
      const correctOption = q.options[safeOldIdx];

      const distractors = shuffleArray(
        q.options.filter((opt, i) => i !== safeOldIdx && opt !== correctOption)
      );

      const targetSlot = shuffledSlots[qIdx % shuffledSlots.length] % len;
      const nextOptions = new Array(len);
      nextOptions[targetSlot] = correctOption;

      let dPtr = 0;
      for (let i = 0; i < len; i++) {
        if (i === targetSlot) continue;
        nextOptions[i] = distractors[dPtr++] ?? `選項 ${i + 1}`;
      }

      q.options = nextOptions;
      q.answer = targetSlot;
      if (targetSlot < 4) counts[targetSlot] += 1;
      return q;
    });

    return {
      ...npc,
      questions: balancedQuestions
    };
  });

  return {
    distribution: { A: counts[0], B: counts[1], C: counts[2], D: counts[3] },
    questioners: balancedQuestioners
  };
}

function shuffleQuestionOptions(question) {
  return cloneQuestion(question);
}

if (typeof window !== 'undefined') {
  window.rebalanceQuestionersAnswers = rebalanceQuestionersAnswers;
  window.shuffleQuestionOptions = shuffleQuestionOptions;
}