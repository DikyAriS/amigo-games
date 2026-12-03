import React from 'react';
import { Volume2 } from 'lucide-react';
import { SoundManager } from '../audio/soundManager';

interface InstructionBarProps {
  instruction: string;
  speechText?: string;
}

export const InstructionBar: React.FC<InstructionBarProps> = ({
  instruction,
  speechText,
}) => {
  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToSpeak = speechText || instruction;
    SoundManager.getInstance().speakInstruction(textToSpeak);
  };

  return (
    <div className="instruction-bar">
      <button
        onClick={handleSpeak}
        className="speaker-btn"
        title="Dengarkan Instruksi (Audio)"
      >
        <Volume2 size={22} strokeWidth={2.6} />
      </button>
      <span className="instruction-text">{instruction}</span>
    </div>
  );
};
