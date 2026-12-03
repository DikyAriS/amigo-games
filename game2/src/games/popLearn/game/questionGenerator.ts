import { Question, GameMode } from '../../../types/game';

export class QuestionGenerator {
  // Generate a list of questions for a session
  public static generateQuestions(mode: GameMode = 'math_mixed', count: number = 20): Question[] {
    const questions: Question[] = [];
    for (let i = 0; i < count; i++) {
      let qMode = mode;
      if (mode === 'math_mixed') {
        const rand = Math.random();
        if (rand < 0.5) qMode = 'math_addition';
        else qMode = 'math_subtraction';
      }
      questions.push(this.createSingleQuestion(qMode, i));
    }
    return questions;
  }

  private static createSingleQuestion(mode: GameMode, index: number): Question {
    if (mode === 'letters') {
      return this.generateLetterQuestion(index);
    } else if (mode === 'math_subtraction') {
      return this.generateSubtractionQuestion(index);
    } else {
      return this.generateAdditionQuestion(index);
    }
  }

  // Math Addition: a + b = c (results 0 to 12)
  private static generateAdditionQuestion(index: number): Question {
    const a = Math.floor(Math.random() * 6); // 0..5
    const b = Math.floor(Math.random() * 6); // 0..5
    const correct = a + b;
    const correctAnswerStr = correct.toString();

    const options = this.generateNumberOptions(correct, 0, 15);

    return {
      id: `add_${index}_${Date.now()}_${Math.random()}`,
      prompt: `${a} + ${b} = ?`,
      shortPrompt: `${a} + ${b}`,
      badgeText: `?`,
      correctAnswer: correctAnswerStr,
      options,
      mode: 'math_addition',
    };
  }

  // Math Subtraction: a - b = c (non-negative, a >= b, results 0 to 10)
  private static generateSubtractionQuestion(index: number): Question {
    const a = Math.floor(Math.random() * 10) + 1; // 1..10
    const b = Math.floor(Math.random() * (a + 1)); // 0..a
    const correct = a - b;
    const correctAnswerStr = correct.toString();

    const options = this.generateNumberOptions(correct, 0, 10);

    return {
      id: `sub_${index}_${Date.now()}_${Math.random()}`,
      prompt: `${a} - ${b} = ?`,
      shortPrompt: `${a} - ${b}`,
      badgeText: `?`,
      correctAnswer: correctAnswerStr,
      options,
      mode: 'math_subtraction',
    };
  }

  // Letter Recognition: "TOUCH LETTER 'B'" matching image.png!
  private static generateLetterQuestion(index: number): Question {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const targetIdx = Math.floor(Math.random() * letters.length);
    const targetLetter = letters[targetIdx];

    const distractorLetters = letters.filter(l => l !== targetLetter);
    // Shuffle distractors
    for (let i = distractorLetters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [distractorLetters[i], distractorLetters[j]] = [distractorLetters[j], distractorLetters[i]];
    }

    const options = [targetLetter, distractorLetters[0], distractorLetters[1], distractorLetters[2]];
    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    return {
      id: `letter_${index}_${Date.now()}_${Math.random()}`,
      prompt: `TOUCH LETTER '${targetLetter}'`,
      shortPrompt: `Huruf '${targetLetter}'`,
      badgeText: targetLetter,
      correctAnswer: targetLetter,
      options,
      mode: 'letters',
    };
  }

  private static generateNumberOptions(correct: number, min: number, max: number): string[] {
    const optionsSet = new Set<number>();
    optionsSet.add(correct);

    // Potential smart offsets (+1, -1, +2, -2, etc.)
    const offsets = [-1, 1, -2, 2, -3, 3, 4, -4];
    // Shuffle offsets
    for (let i = offsets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [offsets[i], offsets[j]] = [offsets[j], offsets[i]];
    }

    for (const offset of offsets) {
      if (optionsSet.size >= 4) break;
      const candidate = correct + offset;
      if (candidate >= min && candidate <= max && !optionsSet.has(candidate)) {
        optionsSet.add(candidate);
      }
    }

    // If still less than 4, pick random in bounds
    let fallback = min;
    while (optionsSet.size < 4 && fallback <= max + 5) {
      if (!optionsSet.has(fallback)) {
        optionsSet.add(fallback);
      }
      fallback++;
    }

    const array = Array.from(optionsSet);
    // Shuffle options
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }

    return array.map(n => n.toString());
  }
}
